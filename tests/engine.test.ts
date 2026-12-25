import { describe, expect, it } from "vitest";
import { defaultUIConfig, seedBugs, seedTasks } from "../src/data/seedData";
import { parseCommand } from "../src/utils/commandParser";
import { applyOperations, sortWidgets } from "../src/utils/operations";
import { getLiftScore } from "../src/utils/liftScore";
import { getSuggestion } from "../src/utils/suggestion";

const run = (input: string, config = defaultUIConfig) =>
  applyOperations(config, parseCommand(input).operations);

describe("applyOperations", () => {
  it("never changes the config it receives (regression: optimize broke the factory defaults)", () => {
    const before = JSON.stringify(defaultUIConfig);
    run("optimize workspace");
    expect(JSON.stringify(defaultUIConfig)).toBe(before);
  });

  it("optimize workspace applies all six changes", () => {
    const c = run("optimize workspace");
    expect(c.dashboard.density).toBe("compact");
    expect(c.tasks.viewMode).toBe("kanban");
    expect(c.modules.kanban).toBe(true);
    expect(c.modules.sprintSummary).toBe(true);
    expect(c.bugs).toEqual({ showSeverity: true, highlightCritical: true });
    expect(sortWidgets(c.dashboard.widgets)[0].type).toBe("bugs");
  });

  it("keeps widget order numbers unique after a move", () => {
    const orders = run("move bugs to top").dashboard.widgets.map((w) => w.order);
    expect(new Set(orders).size).toBe(orders.length);
  });
});

describe("parseCommand", () => {
  it.each([
    ["enable kanban view", "Task view set to kanban"],
    ["disable kanban view", "Task view set to list"],
    ["don't show kanban", "Task view set to list"],
    ["switch to list view", "Task view set to list"],
    ["switch to neon purple theme", "Theme preset set to neon_purple"],
    ["Switch to NEON GREEN theme", "Theme preset set to neon_green"],
    ["make dashboard minimal", "Dashboard density set to minimal"],
    ["make dashboard normal", "Dashboard density set to normal"],
    ["switch to list layout", "Dashboard layout set to list"],
    ["hide bug severity", "Bug severity badges hidden"],
    ["stop highlighting critical bugs", "Critical bug highlighting disabled"],
    ["move bugs to top", "Bugs widget moved to top"],
    ["enable analytics", "Module 'analytics' enabled"],
    ["disable sprint summary", "Module 'sprintSummary' disabled"],
    ["enable release notes", "Module 'releaseNotes' enabled"],
    ["sort tasks by priority", "Task sorting by priority enabled"],
    ["kanban görünümünü aç", "Task view set to kanban"],
    ["KANBANI KAPAT", "Task view set to list"],
    ["mor temaya geç", "Theme preset set to neon_purple"],
    ["hataları üste taşı", "Bugs widget moved to top"],
    ["kritik hataları öne çıkar", "Critical bug highlighting enabled"],
    ["son değişikliği geri al", "Reverting last change"],
    ["ayarları sıfırla", "Restoring factory defaults"],
  ])("%s", (input, description) => {
    expect(parseCommand(input).operations[0]?.description).toBe(description);
  });

  it("runs several commands in one line", () => {
    const c = run("enable kanban view and switch to purple theme, make dashboard compact");
    expect([c.tasks.viewMode, c.theme.preset, c.dashboard.density]).toEqual([
      "kanban",
      "neon_purple",
      "compact",
    ]);
  });

  it("understands the sentence from the project goal", () => {
    const c = run("I have too many tasks, make this easier to manage");
    expect(c.tasks).toMatchObject({ viewMode: "kanban", sortByPriority: true });
    expect(c.dashboard.density).toBe("compact");
  });

  it.each(["make me a coffee", "asdf"])("rejects: %s", (input) => {
    const r = parseCommand(input);
    expect(r.recognized).toBe(false);
    expect(r.operations).toEqual([]);
    expect(r.logs[0].level).toBe("ERR");
  });

  it("applies the known part and warns about the rest", () => {
    const r = parseCommand("enable kanban view and make me a coffee");
    expect(r.operations).toHaveLength(1);
    expect(r.logs.at(-1)).toEqual({ level: "WARN", message: "Ignored: make me a coffee" });
  });
});

describe("lift score", () => {
  it("goes from 75 kg by default to exactly 3x (135 kg) after optimize workspace", () => {
    expect(getLiftScore(defaultUIConfig).kg).toBe(75);
    const lift = getLiftScore(run("optimize workspace"));
    expect(lift.kg).toBe(135);
    expect(lift.kg).toBe(lift.target);
  });
});

describe("suggestions", () => {
  it("points at critical bugs first, then open tasks, then stays quiet", () => {
    let config = defaultUIConfig;
    const first = getSuggestion(config, seedTasks, seedBugs);
    expect(first?.command).toBe("highlight critical bugs");
    config = run(first!.command, config);
    const second = getSuggestion(config, seedTasks, seedBugs);
    expect(second?.command).toBe("enable kanban view");
    config = run(second!.command, config);
    expect(getSuggestion(config, seedTasks, seedBugs)).toBeNull();
  });
});
