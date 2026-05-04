import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { defaultUIConfig } from "../data/seedData";
import { UIConfig, CommandEntry, Operation } from "../types";
import { parseCommand } from "../utils/commandParser";
import { applyOperations } from "../utils/operations";
import { useAppStore } from "./useAppStore";

interface ConfigState {
  uiConfig: UIConfig;
  previousConfig: UIConfig | null;
  commandHistory: CommandEntry[];
  executeCommand: (input: string) => void;
  resetConfig: () => void;
  undoLastChange: () => void;
}

export const useConfigStore = create<ConfigState>()(
  persist(
    (set, get) => ({
      uiConfig: defaultUIConfig,
      previousConfig: null,
      commandHistory: [],

      executeCommand: (input: string) => {
        const { uiConfig, previousConfig, commandHistory } = get();
        const { addLog } = useAppStore.getState();

        const parseResult = parseCommand(input, uiConfig);
        
        // Add logs from parse result
        parseResult.logs.forEach(log => addLog(log.level, log.message));

        const commandEntry: CommandEntry = {
          id: Math.random().toString(36).substring(7),
          input,
          operations: parseResult.operations,
          response: parseResult.response,
          timestamp: new Date().toISOString(),
          success: parseResult.operations.length > 0 || !parseResult.response.includes("not recognized"),
        };

        let newConfig = { ...uiConfig };
        let newPreviousConfig = previousConfig;

        if (parseResult.operations.some(op => op.type === "reset_config")) {
          newConfig = defaultUIConfig;
          newPreviousConfig = null;
        } else if (parseResult.operations.some(op => op.type === "undo_last_change")) {
          if (previousConfig) {
            newConfig = previousConfig;
          }
        } else if (parseResult.operations.length > 0) {
          newPreviousConfig = { ...uiConfig };
          newConfig = applyOperations(uiConfig, parseResult.operations);
        }

        set({
          uiConfig: newConfig,
          previousConfig: newPreviousConfig,
          commandHistory: [commandEntry, ...commandHistory].slice(0, 50),
        });
      },

      resetConfig: () => set({ uiConfig: defaultUIConfig, previousConfig: null }),
      
      undoLastChange: () => {
        const { previousConfig } = get();
        if (previousConfig) {
          set({ uiConfig: previousConfig, previousConfig: null });
        }
      },
    }),
    {
      name: "devforge-config-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
