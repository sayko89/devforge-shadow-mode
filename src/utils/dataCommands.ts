import { Bug, BugStatus, Priority, Project, Task, TaskStatus } from "../types";
import { fold } from "./commandParser";
import { createId } from "./id";

export interface AppData {
  projects: Project[];
  tasks: Task[];
  bugs: Bug[];
}

type Kind = "task" | "bug";
type Status = TaskStatus | BugStatus;

export type DataCommand =
  | { type: "add"; kind: Kind; title: string; priority: Priority; project?: string }
  | { type: "move"; kind: Kind; query: string; status: Status }
  | { type: "delete"; kind: Kind; query: string }
  | { type: "import"; repo: string }
  | { type: "reset_data" };

export type DataResult = { ok: true; data: AppData; message: string } | { ok: false; message: string };

const PRIORITY_WORDS: Record<string, Priority> = {
  critical: "critical",
  high: "high",
  medium: "medium",
  low: "low",
  kritik: "critical",
  yuksek: "high",
  orta: "medium",
  dusuk: "low",
};
const LEVEL = "critical|high|medium|low|kritik|y[üu]ksek|orta|d[üu][şs][üu]k";

const ADD_EN = new RegExp(`^(?:add|new|create)\\s+(?:an?\\s+)?(?:(${LEVEL})\\s+)?(task|bug)\\s*:?\\s+(.+)$`, "i");
const ADD_TR = new RegExp(`^(?:(${LEVEL})\\s+)?(g[öo]rev|hata)\\s+ekle\\s*:?\\s+(.+)$`, "i");
const MOVE_EN = /^(start|review|finish|complete|reopen|investigate|resolve|close|delete|remove)\s+(task|bug)\s*:?\s+(.+)$/i;
const MOVE_TR = /^(g[öo]revi|hatay[ıi])\s+(ba[şs]lat|incele|bitir|[çc][öo]z|a[çc]|sil)\s*:?\s+(.+)$/i;
const IMPORT = /^import\s+(?:github\s+)?issues\s+(?:from\s+)?(?:https?:\/\/github\.com\/)?([\w.-]+\/[\w.-]+?)(?:\.git|\/issues)?\/?$/i;

const TASK_VERBS: Record<string, TaskStatus> = {
  start: "in_progress",
  review: "review",
  finish: "done",
  complete: "done",
  close: "done",
  resolve: "done",
  reopen: "todo",
  baslat: "in_progress",
  incele: "review",
  bitir: "done",
  coz: "done",
  ac: "todo",
};
const BUG_VERBS: Record<string, BugStatus> = {
  start: "investigating",
  investigate: "investigating",
  review: "investigating",
  resolve: "resolved",
  finish: "resolved",
  complete: "resolved",
  close: "closed",
  reopen: "open",
  baslat: "investigating",
  incele: "investigating",
  coz: "resolved",
  bitir: "resolved",
  ac: "open",
};

/**
 * Commands that edit projects, tasks and bugs. They take the whole line as typed, so a title may
 * contain "and", commas or capital letters. Returns null when the line is not a data command.
 */
export const parseDataCommand = (raw: string): DataCommand | null => {
  const input = raw.trim();
  if (/^(reset data|verileri sifirla)$/.test(fold(input))) return { type: "reset_data" };

  const repo = input.match(IMPORT);
  if (repo) return { type: "import", repo: repo[1] };

  const add = input.match(ADD_EN) ?? input.match(ADD_TR);
  if (add) {
    const [, level, noun, rest] = add;
    let priority = level ? PRIORITY_WORDS[fold(level)] : undefined;
    let project: string | undefined;
    const words = rest.split(/\s+/).filter((word) => {
      const flag = word.startsWith("!") ? PRIORITY_WORDS[fold(word.slice(1))] : undefined;
      if (flag) priority = flag;
      const isProject = /^@\S/.test(word);
      if (isProject) project = word.slice(1);
      return !flag && !isProject;
    });
    return {
      type: "add",
      kind: /^(bug|hata)$/i.test(noun) ? "bug" : "task",
      title: words.join(" "),
      priority: priority ?? "medium",
      project,
    };
  }

  const en = input.match(MOVE_EN);
  const tr = en ? null : input.match(MOVE_TR);
  if (en || tr) {
    const verb = fold(en ? en[1] : tr![2]);
    const kind: Kind = /^(bug|hata)/.test(fold(en ? en[2] : tr![1])) ? "bug" : "task";
    const query = (en ?? tr)![3];
    if (verb === "delete" || verb === "remove" || verb === "sil") return { type: "delete", kind, query };
    const status = (kind === "bug" ? BUG_VERBS : TASK_VERBS)[verb];
    return status ? { type: "move", kind, query, status } : null;
  }
  return null;
};

const findOne = <T extends { title: string }>(items: T[], query: string, kind: Kind): T | string => {
  const q = fold(query);
  const exact = items.filter((i) => fold(i.title) === q);
  const found = exact.length > 0 ? exact : items.filter((i) => fold(i.title).includes(q));
  if (found.length === 0) return `No ${kind} matches '${query}'.`;
  if (found.length > 1) return `${found.length} ${kind}s match '${query}'. Type more of the title.`;
  return found[0];
};

export const setStatus = (data: AppData, kind: Kind, id: string, status: Status): AppData => {
  const update = <T extends { id: string }>(items: T[]): T[] =>
    items.map((i) => (i.id === id ? { ...i, status, updatedAt: new Date().toISOString() } : i));
  return kind === "task"
    ? { ...data, tasks: update(data.tasks) }
    : { ...data, bugs: update(data.bugs) };
};

const TASK_FLOW: TaskStatus[] = ["todo", "in_progress", "review", "done"];
const BUG_FLOW: BugStatus[] = ["open", "investigating", "resolved"];

export const nextTaskStatus = (s: TaskStatus) => TASK_FLOW[(TASK_FLOW.indexOf(s) + 1) % TASK_FLOW.length];
export const nextBugStatus = (s: BugStatus) => BUG_FLOW[(BUG_FLOW.indexOf(s) + 1) % BUG_FLOW.length];

export const applyDataCommand = (
  command: Exclude<DataCommand, { type: "import" } | { type: "reset_data" }>,
  data: AppData
): DataResult => {
  if (command.type === "add") {
    const { kind, title, priority } = command;
    if (!title) return { ok: false, message: `The ${kind} needs a title.` };
    let project = { id: "inbox", name: "Inbox" };
    if (command.project) {
      const q = fold(command.project);
      const found = data.projects.find((p) => fold(p.name).replace(/\s/g, "").includes(q));
      if (!found) return { ok: false, message: `No project matches '@${command.project}'.` };
      project = found;
    }
    const now = new Date().toISOString();
    const base = {
      id: createId(),
      title,
      projectId: project.id,
      projectName: project.name,
      tags: [],
      createdAt: now,
      updatedAt: now,
    };
    return {
      ok: true,
      message: `Added ${priority} ${kind} '${title}' to ${project.name}`,
      data:
        kind === "task"
          ? { ...data, tasks: [{ ...base, status: "todo", priority }, ...data.tasks] }
          : { ...data, bugs: [{ ...base, status: "open", severity: priority }, ...data.bugs] },
    };
  }

  const { kind, query } = command;
  const item = findOne<Task | Bug>(kind === "task" ? data.tasks : data.bugs, query, kind);
  if (typeof item === "string") return { ok: false, message: item };

  if (command.type === "delete") {
    return {
      ok: true,
      message: `Deleted ${kind} '${item.title}'`,
      data: {
        ...data,
        tasks: data.tasks.filter((t) => t !== item),
        bugs: data.bugs.filter((b) => b !== item),
      },
    };
  }
  const label = command.status.replace("_", " ");
  if (item.status === command.status) {
    return { ok: false, message: `'${item.title}' is already ${label}.` };
  }
  return {
    ok: true,
    message: `Moved ${kind} '${item.title}' to ${label}`,
    data: setStatus(data, kind, item.id, command.status),
  };
};
