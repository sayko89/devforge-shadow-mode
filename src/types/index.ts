export type ProjectStatus = "active" | "paused" | "completed" | "archived";
export type TaskStatus = "todo" | "in_progress" | "review" | "done";
export type BugStatus = "open" | "investigating" | "resolved" | "closed";
export type Priority = "critical" | "high" | "medium" | "low";
export type Severity = "critical" | "high" | "medium" | "low";
export type TaskViewMode = "list" | "kanban";
export type DashboardLayout = "grid" | "list";
export type ThemeMode = "dark";
export type ThemePreset = "neon_green" | "neon_purple" | "default";
export type DensityMode = "normal" | "compact" | "minimal";

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  tags: string[];
  progress: number;
  /** Set for projects created by "import issues". */
  source?: "github";
  startDate: string;
  targetDate: string;
}

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  projectId: string;
  projectName: string;
  priority: Priority;
  estimatedHours?: number;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Bug {
  id: string;
  title: string;
  status: BugStatus;
  projectId: string;
  projectName: string;
  severity: Severity;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export type WidgetType =
  | "projects"
  | "tasks"
  | "bugs"
  | "sprint"
  | "roadmap"
  | "analytics"
  | "releaseNotes";

export interface Widget {
  id: string;
  type: WidgetType;
  label: string;
  enabled: boolean;
  order: number;
}

export type ModuleName = "kanban" | "analytics" | "releaseNotes" | "sprintSummary";

export interface UIConfig {
  theme: {
    mode: ThemeMode;
    preset: ThemePreset;
  };
  modules: Record<ModuleName, boolean>;
  dashboard: {
    layout: DashboardLayout;
    density: DensityMode;
    widgets: Widget[];
  };
  bugs: {
    showSeverity: boolean;
    highlightCritical: boolean;
  };
  tasks: {
    viewMode: TaskViewMode;
    sortByPriority: boolean;
    showEstimatedHours: boolean;
  };
}

/** Every change to UIConfig is one of these. The payload type follows the operation type. */
export type OperationAction =
  | { type: "enable_module"; payload: { module: ModuleName } }
  | { type: "disable_module"; payload: { module: ModuleName } }
  | { type: "set_theme"; payload: { preset: ThemePreset } }
  | { type: "set_dashboard_layout"; payload: { layout: DashboardLayout } }
  | { type: "set_density"; payload: { density: DensityMode } }
  | { type: "move_widget_to_top"; payload: { widget: WidgetType } }
  | { type: "set_task_view"; payload: { viewMode: TaskViewMode } }
  | { type: "sort_tasks_by_priority"; payload: { enabled: boolean } }
  | { type: "toggle_bug_severity"; payload: { enabled: boolean } }
  | { type: "highlight_critical_bugs"; payload: { enabled: boolean } }
  | { type: "reset_config"; payload: Record<string, never> }
  | { type: "undo_last_change"; payload: Record<string, never> };

export type OperationType = OperationAction["type"];

export type Operation = OperationAction & { description: string };

export interface CommandEntry {
  id: string;
  input: string;
  operations: Operation[];
  response: string;
  timestamp: string;
  success: boolean;
}

export interface LogEntry {
  id: string;
  level: "SYS" | "INFO" | "WARN" | "ERR";
  message: string;
  timestamp: string;
}
