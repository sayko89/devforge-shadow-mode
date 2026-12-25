import { Operation, UIConfig, Widget, WidgetType } from "../types";

export const sortWidgets = (widgets: Widget[]): Widget[] =>
  [...widgets].sort((a, b) => a.order - b.order);

const moveToTop = (widgets: Widget[], type: WidgetType): Widget[] => {
  const sorted = sortWidgets(widgets);
  return [
    ...sorted.filter((w) => w.type === type),
    ...sorted.filter((w) => w.type !== type),
  ].map((w, order) => ({ ...w, order }));
};

/** Pure: returns a new config and never writes to the one it was given. */
const applyOperation = (config: UIConfig, op: Operation): UIConfig => {
  switch (op.type) {
    case "enable_module":
    case "disable_module": {
      const enabled = op.type === "enable_module";
      return { ...config, modules: { ...config.modules, [op.payload.module]: enabled } };
    }
    case "set_theme":
      return { ...config, theme: { ...config.theme, preset: op.payload.preset } };
    case "set_dashboard_layout":
      return { ...config, dashboard: { ...config.dashboard, layout: op.payload.layout } };
    case "set_density":
      return { ...config, dashboard: { ...config.dashboard, density: op.payload.density } };
    case "move_widget_to_top":
      return {
        ...config,
        dashboard: {
          ...config.dashboard,
          widgets: moveToTop(config.dashboard.widgets, op.payload.widget),
        },
      };
    case "set_task_view":
      return {
        ...config,
        // The kanban module flag and the task view describe the same thing; keep them together.
        modules: { ...config.modules, kanban: op.payload.viewMode === "kanban" },
        tasks: { ...config.tasks, viewMode: op.payload.viewMode },
      };
    case "sort_tasks_by_priority":
      return { ...config, tasks: { ...config.tasks, sortByPriority: op.payload.enabled } };
    case "toggle_bug_severity":
      return { ...config, bugs: { ...config.bugs, showSeverity: op.payload.enabled } };
    case "highlight_critical_bugs":
      return { ...config, bugs: { ...config.bugs, highlightCritical: op.payload.enabled } };
    case "reset_config":
    case "undo_last_change":
      return config; // Handled by the store, which owns the history.
  }
};

export const applyOperations = (config: UIConfig, operations: Operation[]): UIConfig =>
  operations.reduce(applyOperation, config);

export const isSameConfig = (a: UIConfig, b: UIConfig): boolean =>
  JSON.stringify(a) === JSON.stringify(b);
