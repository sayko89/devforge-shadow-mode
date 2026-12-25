import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defaultUIConfig, seedBugs, seedProjects, seedTasks } from "../src/data/seedData";
import { applyDataCommand, parseDataCommand } from "../src/utils/dataCommands";
import { getProgress, GitHubIssue, mergeIssues } from "../src/utils/github";

vi.mock("@react-native-async-storage/async-storage", () => ({
  default: { getItem: async () => null, setItem: async () => {}, removeItem: async () => {} },
}));

const { useConfigStore } = await import("../src/store/useConfigStore");
const { useAppStore } = await import("../src/store/useAppStore");

const seed = { projects: seedProjects, tasks: seedTasks, bugs: seedBugs };
const run = (input: string) => useConfigStore.getState().executeCommand(input);
const app = () => useAppStore.getState();
const last = () => useConfigStore.getState().commandHistory[0];
const issue = (number: number, title: string, labels: string[] = [], pr = false): GitHubIssue => ({
  number,
  title,
  created_at: "2026-12-01T00:00:00Z",
  updated_at: "2026-12-01T00:00:00Z",
  labels: labels.map((name) => ({ name })),
  ...(pr ? { pull_request: {} } : {}),
});

beforeEach(() => {
  useConfigStore.setState({ uiConfig: defaultUIConfig, undoStack: [], commandHistory: [] });
  useAppStore.setState(seed);
});
afterEach(() => vi.unstubAllGlobals());

describe("parseDataCommand", () => {
  it("keeps the title as typed, including 'and', commas and capitals", () => {
    expect(parseDataCommand("add task Fix Login and signup, then deploy")).toMatchObject({
      type: "add",
      kind: "task",
      title: "Fix Login and signup, then deploy",
      priority: "medium",
    });
  });

  it.each([
    ["add critical bug Login crash @forge", "bug", "Login crash", "critical", "forge"],
    ["add task Write docs !low", "task", "Write docs", "low", undefined],
    ["kritik hata ekle Giriş çöküyor", "bug", "Giriş çöküyor", "critical", undefined],
    ["görev ekle Rapor yaz", "task", "Rapor yaz", "medium", undefined],
  ])("%s", (input, kind, title, priority, project) => {
    expect(parseDataCommand(input)).toEqual({ type: "add", kind, title, priority, project });
  });

  it.each([
    ["finish task load balancer", { type: "move", kind: "task", query: "load balancer", status: "done" }],
    ["resolve bug memory leak", { type: "move", kind: "bug", query: "memory leak", status: "resolved" }],
    ["görevi bitir auth", { type: "move", kind: "task", query: "auth", status: "done" }],
    ["hatayı sil race", { type: "delete", kind: "bug", query: "race" }],
    ["import issues expo/expo", { type: "import", repo: "expo/expo" }],
    ["import issues from https://github.com/expo/expo/issues", { type: "import", repo: "expo/expo" }],
  ])("%s", (input, expected) => {
    expect(parseDataCommand(input)).toEqual(expected);
  });

  it.each(["enable kanban view", "highlight critical bugs", "move bugs to top", "reset config"])(
    "leaves UI commands alone: %s",
    (input) => expect(parseDataCommand(input)).toBeNull()
  );
});

describe("applyDataCommand", () => {
  it("refuses an ambiguous title and an unknown project", () => {
    const many = applyDataCommand({ type: "delete", kind: "task", query: "a" }, seed);
    expect(many.ok).toBe(false);
    expect(many.message).toMatch(/tasks match/);
    const project = applyDataCommand(
      { type: "add", kind: "task", title: "x", priority: "low", project: "nope" },
      seed
    );
    expect(project.ok).toBe(false);
  });
});

describe("data commands in the store", () => {
  it("adds a bug to a project, and undo removes it", async () => {
    await run("add critical bug Login crash @forge");
    expect(app().bugs[0]).toMatchObject({ title: "Login crash", severity: "critical", projectName: "Forge CLI" });
    await run("undo last change");
    expect(app().bugs).toEqual(seedBugs);
  });

  it("undoes UI and data changes in the order they were made", async () => {
    await run("enable kanban view");
    await run("finish task auth middleware");
    expect(app().tasks.find((t) => t.id === "t6")?.status).toBe("done");
    await run("undo last change");
    expect(app().tasks).toEqual(seedTasks);
    expect(useConfigStore.getState().uiConfig.tasks.viewMode).toBe("kanban");
    await run("undo last change");
    expect(useConfigStore.getState().uiConfig).toEqual(defaultUIConfig);
  });

  it("tapping a status moves the item to the next step", () => {
    useConfigStore.getState().advanceItem("bug", "b1");
    expect(app().bugs.find((b) => b.id === "b1")?.status).toBe("investigating");
  });

  it("reset data brings the samples back", async () => {
    await run("delete bug memory leak");
    expect(app().bugs).toHaveLength(seedBugs.length - 1);
    await run("reset data");
    expect(app().bugs).toEqual(seedBugs);
  });
});

describe("GitHub import", () => {
  const issues = [issue(1, "Crash", ["bug", "P0"]), issue(2, "Docs", ["low"]), issue(3, "A PR", [], true)];
  const respond = (status: number, body: unknown = []) =>
    vi.stubGlobal("fetch", async () => new Response(JSON.stringify(body), { status }));

  it("turns bug labels into bugs, the rest into tasks, and skips pull requests", async () => {
    respond(200, issues);
    await run("import issues me/demo");
    expect(app().projects[0]).toMatchObject({ name: "demo", source: "github" });
    expect(app().bugs[0]).toMatchObject({ title: "#1 Crash", severity: "critical" });
    expect(app().tasks[0]).toMatchObject({ title: "#2 Docs", priority: "low" });
    expect(last().response).toBe("Imported 2 open issues from me/demo.");
    await run("undo last change");
    expect(app().projects).toEqual(seedProjects);
  });

  it("does not duplicate items on a second import", () => {
    const once = mergeIssues(seed, "me/demo", issues.slice(0, 2));
    const twice = mergeIssues(once, "me/demo", issues.slice(0, 2));
    expect(twice.tasks).toHaveLength(once.tasks.length);
    expect(twice.projects).toHaveLength(once.projects.length);
    expect(getProgress(twice.projects[0], twice.tasks, twice.bugs)).toBe(0);
  });

  it.each([
    [404, /not found or private/],
    [403, /rate limit/],
    [500, /status 500/],
  ])("explains a %i answer and changes nothing", async (status, message) => {
    respond(status);
    await run("import issues me/demo");
    expect(last().response).toMatch(message);
    expect(last().success).toBe(false);
    expect(app().tasks).toEqual(seedTasks);
  });
});
