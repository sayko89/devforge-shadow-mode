import { Bug, Task, UIConfig } from "../types";

export interface Suggestion {
  message: string;
  command: string;
}

export const isOpenBug = (bug: Bug) => bug.status === "open" || bug.status === "investigating";

/** One hint at a time, taken from the data. Null when there is nothing useful to say. */
export const getSuggestion = (config: UIConfig, tasks: Task[], bugs: Bug[]): Suggestion | null => {
  const critical = bugs.filter((b) => b.severity === "critical" && isOpenBug(b)).length;
  if (critical > 0 && !config.bugs.highlightCritical) {
    return {
      message: `${critical} critical ${critical === 1 ? "bug is" : "bugs are"} open.`,
      command: "highlight critical bugs",
    };
  }
  const open = tasks.filter((t) => t.status !== "done").length;
  if (open >= 5 && config.tasks.viewMode === "list") {
    return { message: `${open} tasks are open.`, command: "enable kanban view" };
  }
  return null;
};
