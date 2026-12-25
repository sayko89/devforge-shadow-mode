import { DensityMode, LogEntry, Operation, OperationAction } from "../types";

export interface ParseResult {
  recognized: boolean;
  operations: Operation[];
  logs: Pick<LogEntry, "level" | "message">[];
  response: string;
}

interface Rule {
  /** Tested against the folded clause (lower case, no Turkish diacritics). */
  match: RegExp;
  operations?: (off: boolean) => Operation[];
  response: string | ((off: boolean) => string);
}

/** Lower-cases and maps Turkish letters to ASCII so "KANBANI AÇ" and "kanbani ac" are the same. */
export const fold = (input: string): string =>
  input
    .toLowerCase()
    .replace(/ı/g, "i")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’`]/g, "'")
    .replace(/\s+/g, " ")
    .trim();

const op = (action: OperationAction, description: string): Operation => ({ ...action, description });

const OFF = /\b(disable|hide|stop|off|remove|don't|dont|do not|without|kapat|gizle|kaldir)\b/;

const kanban = (off: boolean) =>
  op(
    { type: "set_task_view", payload: { viewMode: off ? "list" : "kanban" } },
    `Task view set to ${off ? "list" : "kanban"}`
  );
const density = (value: DensityMode) =>
  op({ type: "set_density", payload: { density: value } }, `Dashboard density set to ${value}`);
const highlight = (off: boolean) =>
  op(
    { type: "highlight_critical_bugs", payload: { enabled: !off } },
    `Critical bug highlighting ${off ? "disabled" : "enabled"}`
  );
const severity = (off: boolean) =>
  op(
    { type: "toggle_bug_severity", payload: { enabled: !off } },
    `Bug severity badges ${off ? "hidden" : "shown"}`
  );
const prioritySort = (off: boolean) =>
  op(
    { type: "sort_tasks_by_priority", payload: { enabled: !off } },
    `Task sorting by priority ${off ? "disabled" : "enabled"}`
  );
const moduleSwitch = (module: "sprintSummary" | "analytics" | "releaseNotes", off: boolean) =>
  op(
    { type: off ? "disable_module" : "enable_module", payload: { module } },
    `Module '${module}' ${off ? "disabled" : "enabled"}`
  );
const bugsFirst = () =>
  op({ type: "move_widget_to_top", payload: { widget: "bugs" } }, "Bugs widget moved to top");

export const HELP_TEXT = [
  "optimize workspace",
  "enable | disable kanban view",
  "switch to neon green | purple theme",
  "make dashboard minimal | compact | normal",
  "switch to grid | list layout",
  "move bugs to top",
  "highlight critical bugs",
  "show | hide bug severity",
  "sort tasks by priority",
  "enable | disable sprint summary, analytics, release notes",
  "add [critical] task | bug <title> [@project]",
  "start | review | finish | reopen | delete task <title>",
  "investigate | resolve | reopen | delete bug <title>",
  "import issues owner/repo",
  "show system state",
  "undo last change",
  "reset config | reset data",
].join("\n");

/** Order matters: the first matching rule wins for a clause. */
const RULES: Rule[] = [
  { match: /^(help|commands|yardim|komutlar)$/, response: HELP_TEXT },
  {
    match: /^undo\b|\bgeri al\b/,
    operations: () => [op({ type: "undo_last_change", payload: {} }, "Reverting last change")],
    response: "Previous configuration restored.",
  },
  {
    match: /^(reset|factory reset)\b|\b(sifirla|fabrika ayarlari)\b/,
    operations: () => [op({ type: "reset_config", payload: {} }, "Restoring factory defaults")],
    response: "All settings restored to defaults.",
  },
  {
    match: /\b(optimi[sz]e|calisma alanini duzenle)\b/,
    operations: () => [
      density("compact"),
      kanban(false),
      moduleSwitch("sprintSummary", false),
      severity(false),
      highlight(false),
      bugsFirst(),
    ],
    response: "Workspace optimized.",
  },
  {
    match: /too many tasks|easier to manage|cok (fazla )?(gorev|is)/,
    operations: () => [kanban(false), density("compact"), prioritySort(false)],
    response: "Backlog reorganized: board view, compact cards, highest priority first.",
  },
  {
    match: /\b(system state|sistem durumu)\b/,
    response: "Live configuration is on the SYSTEM tab.",
  },
  {
    match: /\bkanban/,
    operations: (off) => [kanban(off)],
    response: (off) => (off ? "List view activated." : "Kanban view activated."),
  },
  {
    match: /\blist view\b|\bliste gorunumu/,
    operations: () => [kanban(true)],
    response: "List view activated.",
  },
  {
    match: /\b(purple|mor)\b/,
    operations: () => [
      op({ type: "set_theme", payload: { preset: "neon_purple" } }, "Theme preset set to neon_purple"),
    ],
    response: "Neon purple theme applied.",
  },
  {
    match: /\b(green|yesil)\b/,
    operations: () => [
      op({ type: "set_theme", payload: { preset: "neon_green" } }, "Theme preset set to neon_green"),
    ],
    response: "Neon green theme applied.",
  },
  {
    match: /\bbugs?\b.*\b(top|first|up)\b|\b(bug|hata)\w*\b.*\b(uste|one al|basa)\b/,
    operations: () => [bugsFirst()],
    response: "Bugs widget is now first on the dashboard.",
  },
  {
    match: /\bcritical\b|\bkritik\b/,
    // A highlighted bug without its badge is hard to read, so highlighting also shows severity.
    operations: (off) => (off ? [highlight(true)] : [highlight(false), severity(false)]),
    response: (off) => (off ? "Critical bug highlighting off." : "Critical bugs highlighted."),
  },
  {
    match: /\bseverity\b|\bonem derecesi/,
    operations: (off) => [severity(off)],
    response: (off) => (off ? "Severity badges hidden." : "Severity badges visible."),
  },
  {
    match: /\bpriority\b|\boncelig/,
    operations: (off) => [prioritySort(off)],
    response: (off) => (off ? "Tasks back in default order." : "Tasks sorted by priority."),
  },
  {
    match: /\bsprint\b/,
    operations: (off) => [moduleSwitch("sprintSummary", off)],
    response: (off) => (off ? "Sprint summary off." : "Sprint summary online."),
  },
  {
    match: /\b(analytics|analitik)\b/,
    operations: (off) => [moduleSwitch("analytics", off)],
    response: (off) => (off ? "Analytics off." : "Analytics online."),
  },
  {
    match: /\brelease notes?\b|\bsurum notlari/,
    operations: (off) => [moduleSwitch("releaseNotes", off)],
    response: (off) => (off ? "Release notes off." : "Release notes online."),
  },
  {
    match: /\bminimal\b/,
    operations: () => [density("minimal")],
    response: "Dashboard set to minimal.",
  },
  {
    match: /\b(compact|kompakt)\b/,
    operations: () => [density("compact")],
    response: "Dashboard set to compact.",
  },
  {
    match: /\bnormal\b/,
    operations: () => [density("normal")],
    response: "Dashboard set to normal.",
  },
  {
    match: /\bgrid\b|\bizgara\b/,
    operations: () => [
      op({ type: "set_dashboard_layout", payload: { layout: "grid" } }, "Dashboard layout set to grid"),
    ],
    response: "Grid layout applied.",
  },
  {
    match: /\blist layout\b/,
    operations: () => [
      op({ type: "set_dashboard_layout", payload: { layout: "list" } }, "Dashboard layout set to list"),
    ],
    response: "List layout applied.",
  },
];

const CLAUSE_SEPARATOR = /\s*[,;]\s*|\s+(?:and|then|ve|sonra)\s+/;

export const parseCommand = (input: string): ParseResult => {
  const clauses = fold(input).split(CLAUSE_SEPARATOR).filter(Boolean);
  const operations: Operation[] = [];
  const responses: string[] = [];
  const unknown: string[] = [];

  for (const clause of clauses) {
    const rule = RULES.find((r) => r.match.test(clause));
    if (!rule) {
      unknown.push(clause);
      continue;
    }
    const off = OFF.test(clause);
    for (const next of rule.operations?.(off) ?? []) {
      if (!operations.some((o) => o.description === next.description)) operations.push(next);
    }
    const text = typeof rule.response === "function" ? rule.response(off) : rule.response;
    if (!responses.includes(text)) responses.push(text);
  }

  if (responses.length === 0) {
    return {
      recognized: false,
      operations: [],
      logs: [{ level: "ERR", message: `Unknown command: ${input}` }],
      response: `Command '${input}' not recognized. Type 'help' for the command list.`,
    };
  }

  return {
    recognized: true,
    operations,
    logs: [
      ...operations.map((o) => ({ level: "SYS" as const, message: o.description })),
      ...unknown.map((u) => ({ level: "WARN" as const, message: `Ignored: ${u}` })),
    ],
    response: responses.join(" "),
  };
};
