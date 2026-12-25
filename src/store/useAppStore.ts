import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { seedProjects, seedTasks, seedBugs } from "../data/seedData";
import { Project, Task, Bug, LogEntry } from "../types";
import { createId } from "../utils/id";

interface AppState {
  projects: Project[];
  tasks: Task[];
  bugs: Bug[];
  logs: LogEntry[];
  addLog: (level: LogEntry["level"], message: string) => void;
}

const createLog = (level: LogEntry["level"], message: string): LogEntry => ({
  id: createId(),
  level,
  message,
  timestamp: new Date().toISOString(),
});

const seed = { projects: seedProjects, tasks: seedTasks, bugs: seedBugs };

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      ...seed,
      logs: [
        createLog("SYS", "DevForge Shadow Mode initialized"),
        createLog("INFO", "All modules online. Awaiting input."),
      ],
      addLog: (level, message) =>
        set((state) => ({
          logs: [...state.logs, createLog(level, message)].slice(-100),
        })),
    }),
    {
      name: "devforge-app-storage",
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      // v0 could not edit its data, so replacing that copy with the new seed loses nothing.
      migrate: (persisted) => ({ ...(persisted as AppState), ...seed }),
    }
  )
);
