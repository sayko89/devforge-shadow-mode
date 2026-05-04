import { Operation, OperationType, UIConfig } from "../types";

export const applyOperations = (config: UIConfig, operations: Operation[]): UIConfig => {
  let newConfig = { ...config };

  operations.forEach((op) => {
    switch (op.type) {
      case "enable_module":
        newConfig.modules = {
          ...newConfig.modules,
          [op.payload.module as string]: true,
        };
        break;
      case "disable_module":
        newConfig.modules = {
          ...newConfig.modules,
          [op.payload.module as string]: false,
        };
        break;
      case "set_theme":
        newConfig.theme = {
          ...newConfig.theme,
          preset: op.payload.preset as any,
        };
        break;
      case "set_dashboard_layout":
        newConfig.dashboard = {
          ...newConfig.dashboard,
          layout: op.payload.layout as any,
        };
        break;
      case "set_density":
        newConfig.dashboard = {
          ...newConfig.dashboard,
          density: op.payload.density as any,
        };
        break;
      case "set_task_view":
        newConfig.tasks = {
          ...newConfig.tasks,
          viewMode: op.payload.viewMode as any,
        };
        break;
      case "toggle_bug_severity":
        newConfig.bugs = {
          ...newConfig.bugs,
          showSeverity: op.payload.enabled as boolean,
        };
        break;
      case "highlight_critical_bugs":
        newConfig.bugs = {
          ...newConfig.bugs,
          highlightCritical: op.payload.enabled as boolean,
        };
        break;
      case "optimize_workspace":
        // Optimize workspace applies multiple changes
        newConfig.dashboard.density = "compact";
        newConfig.tasks.viewMode = "kanban";
        newConfig.bugs.highlightCritical = true;
        break;
    }
  });

  return newConfig;
};
