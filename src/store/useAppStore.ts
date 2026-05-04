import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { seedProjects, seedTasks, seedBugs } from "../data/seedData";
import { Project, Task, Bug, LogEntry } from "../types";

interface AppState {
  projects: Project[];
  tasks: Task[];
  bugs: Bug[];
  logs: LogEntry[];
  addLog: (level: LogEntry["level"], message: string) => void;
  clearLogs: () => void;
}

const createLog = (level: LogEntry["level"], message: string): LogEntry => ({
  id: Math.random().toString(36).substring(7),
  level,
  message,
  timestamp: new Date().toISOString(),
});

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      projects: seedProjects,
      tasks: seedTasks,
      bugs: seedBugs,
      logs: [
        createLog("SYS", "DevForge Shadow Mode initialized"),
        createLog("INFO", "All modules online. Awaiting input."),
      ],
      addLog: (level, message) =>
        set((state) => ({
          logs: [...state.logs, createLog(level, message)].slice(-100),
        })),
      clearLogs: () => set({ logs: [] }),
    }),
    {
      name: "devforge-app-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
