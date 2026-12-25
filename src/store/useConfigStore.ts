import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { defaultUIConfig } from "../data/seedData";
import { UIConfig, CommandEntry } from "../types";
import { parseCommand } from "../utils/commandParser";
import { applyOperations, isSameConfig } from "../utils/operations";
import { createId } from "../utils/id";
import { useAppStore } from "./useAppStore";

const MAX_UNDO = 20;
const MAX_COMMANDS = 50;

interface ConfigState {
  uiConfig: UIConfig;
  /** Earlier configs, newest last. Each undo takes one step back. */
  undoStack: UIConfig[];
  commandHistory: CommandEntry[];
  executeCommand: (input: string) => void;
}

export const useConfigStore = create<ConfigState>()(
  persist(
    (set, get) => ({
      uiConfig: defaultUIConfig,
      undoStack: [],
      commandHistory: [],

      executeCommand: (input) => {
        const { uiConfig, undoStack, commandHistory } = get();
        const { addLog } = useAppStore.getState();
        const { recognized, operations, logs, response } = parseCommand(input);

        let nextConfig = uiConfig;
        let nextStack = undoStack;
        let message = response;
        let success = recognized;

        if (operations.some((o) => o.type === "undo_last_change")) {
          const previous = undoStack[undoStack.length - 1];
          if (previous) {
            nextConfig = previous;
            nextStack = undoStack.slice(0, -1);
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
            nextStack = [...undoStack, uiConfig].slice(-MAX_UNDO);
          }
        }

        const changed = nextConfig !== uiConfig;
        if (changed || operations.length === 0) {
          logs.forEach((log) => addLog(log.level, log.message));
        } else {
          addLog(success ? "INFO" : "WARN", message);
        }

        const entry: CommandEntry = {
          id: createId(),
          input,
          operations: changed ? operations : [],
          response: message,
          timestamp: new Date().toISOString(),
          success,
        };

        set({
          uiConfig: nextConfig,
          undoStack: nextStack,
          commandHistory: [entry, ...commandHistory].slice(0, MAX_COMMANDS),
        });
      },
    }),
    {
      name: "devforge-config-storage",
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      // v0 configs lack widgets that v1 renders, and may hold defaults corrupted by the old
      // "optimize workspace". Start the config over and keep the command history.
      migrate: (persisted) => ({
        ...(persisted as ConfigState),
        uiConfig: defaultUIConfig,
        undoStack: [],
      }),
    }
  )
);
