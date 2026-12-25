import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { defaultUIConfig, seedBugs, seedProjects, seedTasks } from "../data/seedData";
import { UIConfig, CommandEntry } from "../types";
import { parseCommand } from "../utils/commandParser";
import {
  AppData,
  applyDataCommand,
  DataCommand,
  nextBugStatus,
  nextTaskStatus,
  parseDataCommand,
  setStatus,
} from "../utils/dataCommands";
import { fetchIssues, mergeIssues } from "../utils/github";
import { applyOperations, isSameConfig } from "../utils/operations";
import { createId } from "../utils/id";
import { useAppStore } from "./useAppStore";

const MAX_UNDO = 20;
const MAX_COMMANDS = 50;

/** State before a change. `data` is only stored when the change touched projects, tasks or bugs. */
interface Snapshot {
  uiConfig: UIConfig;
  data?: AppData;
}

interface ConfigState {
  uiConfig: UIConfig;
  /** Newest last. Each undo takes one step back. */
  undoStack: Snapshot[];
  commandHistory: CommandEntry[];
  executeCommand: (input: string) => Promise<void>;
  advanceItem: (kind: "task" | "bug", id: string) => void;
}

const currentData = (): AppData => {
  const { projects, tasks, bugs } = useAppStore.getState();
  return { projects, tasks, bugs };
};

export const useConfigStore = create<ConfigState>()(
  persist(
    (set, get) => {
      const record = (entry: Pick<CommandEntry, "input" | "response" | "success" | "operations">) =>
        set((s) => ({
          commandHistory: [
            { ...entry, id: createId(), timestamp: new Date().toISOString() },
            ...s.commandHistory,
          ].slice(0, MAX_COMMANDS),
        }));

      const commitData = (next: AppData, message: string) => {
        const before: Snapshot = { uiConfig: get().uiConfig, data: currentData() };
        useAppStore.setState(next);
        useAppStore.getState().addLog("SYS", message);
        set((s) => ({ undoStack: [...s.undoStack, before].slice(-MAX_UNDO) }));
      };

      const runDataCommand = async (input: string, command: DataCommand) => {
        const { addLog } = useAppStore.getState();
        const reply = (response: string, success: boolean) =>
          record({ input, response, success, operations: [] });

        if (command.type === "import") {
          addLog("INFO", `Fetching issues from ${command.repo}...`);
          try {
            const issues = await fetchIssues(command.repo);
            if (issues.length === 0) {
              addLog("WARN", `${command.repo} has no open issues`);
              reply(`${command.repo} has no open issues. Nothing imported.`, false);
              return;
            }
            const message = `Imported ${issues.length} open issues from ${command.repo}`;
            commitData(mergeIssues(currentData(), command.repo, issues), message);
            reply(`${message}.`, true);
          } catch (error) {
            const message = error instanceof Error ? error.message : "Import failed.";
            addLog("ERR", message);
            reply(message, false);
          }
          return;
        }

        if (command.type === "reset_data") {
          const seed = { projects: seedProjects, tasks: seedTasks, bugs: seedBugs };
          commitData(seed, "Sample data restored");
          reply("Sample data restored.", true);
          return;
        }

        const result = applyDataCommand(command, currentData());
        if (result.ok) commitData(result.data, result.message);
        else addLog("ERR", result.message);
        reply(result.ok ? `${result.message}.` : result.message, result.ok);
      };

      return {
        uiConfig: defaultUIConfig,
        undoStack: [],
        commandHistory: [],

        advanceItem: (kind, id) => {
          const data = currentData();
          const task = kind === "task" ? data.tasks.find((t) => t.id === id) : undefined;
          const bug = kind === "bug" ? data.bugs.find((b) => b.id === id) : undefined;
          const status = task ? nextTaskStatus(task.status) : bug ? nextBugStatus(bug.status) : null;
          if (!status) return;
          commitData(
            setStatus(data, kind, id, status),
            `Moved ${kind} '${(task ?? bug)!.title}' to ${status.replace("_", " ")}`
          );
        },

        executeCommand: async (input) => {
          const dataCommand = parseDataCommand(input);
          if (dataCommand) return runDataCommand(input, dataCommand);

          const { uiConfig, undoStack } = get();
          const { addLog } = useAppStore.getState();
          const { recognized, operations, logs, response } = parseCommand(input);

          let nextConfig = uiConfig;
          let nextStack = undoStack;
          let message = response;
          let success = recognized;
          let changed = false;

          if (operations.some((o) => o.type === "undo_last_change")) {
            const previous = undoStack[undoStack.length - 1];
            if (previous) {
              nextConfig = previous.uiConfig;
              nextStack = undoStack.slice(0, -1);
              if (previous.data) useAppStore.setState(previous.data);
              changed = true;
            } else {
              message = "Nothing to undo.";
              success = false;
            }
          } else if (operations.length > 0) {
            const start = operations.some((o) => o.type === "reset_config") ? defaultUIConfig : uiConfig;
            nextConfig = applyOperations(start, operations);
            if (isSameConfig(nextConfig, uiConfig)) {
              message = "Already active. No changes made.";
              nextConfig = uiConfig;
            } else {
              nextStack = [...undoStack, { uiConfig }].slice(-MAX_UNDO);
              changed = true;
            }
          }

          if (changed || operations.length === 0) {
            logs.forEach((log) => addLog(log.level, log.message));
          } else {
            addLog(success ? "INFO" : "WARN", message);
          }

          set({ uiConfig: nextConfig, undoStack: nextStack });
          record({ input, operations: changed ? operations : [], response: message, success });
        },
      };
    },
    {
      name: "devforge-config-storage",
      version: 2,
      storage: createJSONStorage(() => AsyncStorage),
      migrate: (persisted, version) => {
        const old = persisted as ConfigState;
        return {
          ...old,
          // v0 configs lack widgets that later versions render, and may hold defaults corrupted
          // by the old "optimize workspace", so they start over.
          uiConfig: version < 1 ? defaultUIConfig : old.uiConfig,
          undoStack: [], // v2 changed the shape of undo entries.
        };
      },
    }
  )
);
