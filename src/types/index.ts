export type ProjectStatus = "active" | "paused" | "completed" | "archived";
export type TaskStatus = "todo" | "in_progress" | "review" | "done";
export type BugStatus = "open" | "investigating" | "resolved" | "closed";
export type Priority = "critical" | "high" | "medium" | "low";
export type Severity = "critical" | "high" | "medium" | "low";
export type TaskViewMode = "list" | "kanban";
export type DashboardLayout = "grid" | "list" | "compact";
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
  startDate: string;
  targetDate: string;
  taskCount: number;
  bugCount: number;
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

export interface Widget {
  id: string;
  type: "projects" | "tasks" | "bugs" | "sprint" | "roadmap";
  label: string;
  enabled: boolean;
  order: number;
}

export interface UIConfig {
  theme: {
    mode: ThemeMode;
    preset: ThemePreset;
  };
  modules: {
    kanban: boolean;
    analytics: boolean;
    releaseNotes: boolean;
    sprintSummary: boolean;
  };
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

export type OperationType =
  | "enable_module"
  | "disable_module"
  | "set_theme"
  | "set_theme_mode"
  | "set_dashboard_layout"
  | "set_density"
  | "reorder_widgets"
  | "set_task_view"
  | "toggle_bug_severity"
  | "highlight_critical_bugs"
  | "reset_config"
  | "undo_last_change"
  | "optimize_workspace";

export interface Operation {
  type: OperationType;
  payload: Record<string, unknown>;
  description: string;
  timestamp: string;
}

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
