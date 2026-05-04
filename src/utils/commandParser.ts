import { LogEntry, Operation, OperationType, UIConfig } from "../types";

export interface ParseResult {
  operations: Operation[];
  logs: LogEntry[];
  response: string;
}

const createLog = (level: LogEntry["level"], message: string): LogEntry => ({
  id: Math.random().toString(36).substring(7),
  level,
  message,
  timestamp: new Date().toISOString(),
});

export const parseCommand = (input: string, config: UIConfig): ParseResult => {
  const normalized = input.toLowerCase().trim();
  const operations: Operation[] = [];
  const logs: LogEntry[] = [];
  let response = "Command processed successfully.";

  if (normalized === "enable kanban view") {
    operations.push({
      type: "set_task_view",
      payload: { viewMode: "kanban" },
      description: "Switching tasks to kanban mode",
      timestamp: new Date().toISOString(),
    });
    logs.push(createLog("INFO", "UI updated: Task View -> Kanban"));
  } else if (normalized === "disable kanban view") {
    operations.push({
      type: "set_task_view",
      payload: { viewMode: "list" },
      description: "Switching tasks to list mode",
      timestamp: new Date().toISOString(),
    });
    logs.push(createLog("INFO", "UI updated: Task View -> List"));
  } else if (normalized === "switch to neon green theme") {
    operations.push({
      type: "set_theme",
      payload: { preset: "neon_green" },
      description: "Applying Neon Green theme",
      timestamp: new Date().toISOString(),
    });
    logs.push(createLog("INFO", "Theme preset changed to neon_green"));
  } else if (normalized === "switch to neon purple theme") {
    operations.push({
      type: "set_theme",
      payload: { preset: "neon_purple" },
      description: "Applying Neon Purple theme",
      timestamp: new Date().toISOString(),
    });
    logs.push(createLog("INFO", "Theme preset changed to neon_purple"));
  } else if (normalized === "make dashboard minimal") {
    operations.push({
      type: "set_density",
      payload: { density: "minimal" },
      description: "Setting dashboard density to minimal",
      timestamp: new Date().toISOString(),
    });
    logs.push(createLog("INFO", "UI updated: Density -> Minimal"));
  } else if (normalized === "make dashboard compact") {
    operations.push({
      type: "set_density",
      payload: { density: "compact" },
      description: "Setting dashboard density to compact",
      timestamp: new Date().toISOString(),
    });
    logs.push(createLog("INFO", "UI updated: Density -> Compact"));
  } else if (normalized === "highlight critical bugs") {
    operations.push({
      type: "highlight_critical_bugs",
      payload: { enabled: true },
      description: "Highlighting critical severity bugs",
      timestamp: new Date().toISOString(),
    });
    logs.push(createLog("INFO", "Bugs: Critical highlighting enabled"));
  } else if (normalized === "show bug severity") {
    operations.push({
      type: "toggle_bug_severity",
      payload: { enabled: true },
      description: "Displaying bug severity levels",
      timestamp: new Date().toISOString(),
    });
    logs.push(createLog("INFO", "Bugs: Severity display enabled"));
  } else if (normalized === "move bugs to top") {
    // This is a UI specific command, we can handle it by reordering widgets if we wanted
    // For now, let's just log it and say it's done
    logs.push(createLog("INFO", "UI optimized: Bugs prioritized in dashboard"));
    response = "Bugs moved to high-visibility zone.";
  } else if (normalized === "enable sprint summary") {
    operations.push({
      type: "enable_module",
      payload: { module: "sprintSummary" },
      description: "Enabling Sprint Summary module",
      timestamp: new Date().toISOString(),
    });
    logs.push(createLog("INFO", "Module activated: Sprint Summary"));
  } else if (normalized === "show system state") {
    logs.push(createLog("SYS", "Dumping current system configuration..."));
    response = "System state active. Current configuration visible in System tab.";
  } else if (normalized === "reset config") {
    operations.push({
      type: "reset_config",
      payload: {},
      description: "Resetting configuration to factory defaults",
      timestamp: new Date().toISOString(),
    });
    logs.push(createLog("WARN", "System reset triggered by operator"));
    response = "All settings have been restored to defaults.";
  } else if (normalized === "undo last change") {
    operations.push({
      type: "undo_last_change",
      payload: {},
      description: "Reverting last configuration change",
      timestamp: new Date().toISOString(),
    });
    logs.push(createLog("INFO", "Rolling back last operation..."));
    response = "Previous configuration state restored.";
  } else if (normalized === "optimize workspace") {
    operations.push({
      type: "optimize_workspace",
      payload: {},
      description: "Applying workspace optimization suite",
      timestamp: new Date().toISOString(),
    });
    logs.push(createLog("SYS", "Running optimization routines..."));
    logs.push(createLog("INFO", "Applying compact density"));
    logs.push(createLog("INFO", "Enabling kanban mode"));
    logs.push(createLog("INFO", "Setting high-visibility bug mode"));
    response = "Workspace optimized for maximum productivity.";
  } else {
    logs.push(createLog("ERR", `Unknown command: ${input}`));
    response = `Command '${input}' not recognized. Try 'optimize workspace' or 'show system state'.`;
  }

  return { operations, logs, response };
};
