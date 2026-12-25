import { beforeEach, describe, expect, it, vi } from "vitest";
import { defaultUIConfig } from "../src/data/seedData";

vi.mock("@react-native-async-storage/async-storage", () => ({
  default: { getItem: async () => null, setItem: async () => {}, removeItem: async () => {} },
}));

const { useConfigStore } = await import("../src/store/useConfigStore");
const { useAppStore } = await import("../src/store/useAppStore");

const run = (input: string) => useConfigStore.getState().executeCommand(input);
const state = () => useConfigStore.getState();

describe("config store", () => {
  beforeEach(() =>
    useConfigStore.setState({ uiConfig: defaultUIConfig, undoStack: [], commandHistory: [] })
  );

  it("undo restores the config from before optimize workspace", () => {
    run("optimize workspace");
    expect(state().uiConfig.tasks.viewMode).toBe("kanban");
    run("undo last change");
    expect(state().uiConfig).toEqual(defaultUIConfig);
  });

  it("undo walks back one step at a time, then says there is nothing left", () => {
    run("enable kanban view");
    run("switch to neon purple theme");
    run("undo last change");
    expect(state().uiConfig.theme.preset).toBe("neon_green");
    expect(state().uiConfig.tasks.viewMode).toBe("kanban");
    run("undo last change");
    expect(state().uiConfig).toEqual(defaultUIConfig);
    run("undo last change");
    expect(state().commandHistory[0]).toMatchObject({ response: "Nothing to undo.", success: false });
  });

  it("reset returns to defaults and can itself be undone", () => {
    run("optimize workspace");
    const optimized = state().uiConfig;
    run("reset config");
    expect(state().uiConfig).toEqual(defaultUIConfig);
    run("undo last change");
    expect(state().uiConfig).toEqual(optimized);
  });

  it("a repeated command does not fill the undo stack", () => {
    run("enable kanban view");
    run("enable kanban view");
    expect(state().undoStack).toHaveLength(1);
    expect(state().commandHistory[0].response).toBe("Already active. No changes made.");
  });

  it("logs unknown commands as errors and leaves the config alone", () => {
    run("make me a coffee");
    expect(state().uiConfig).toBe(defaultUIConfig);
    expect(state().commandHistory[0].success).toBe(false);
    expect(useAppStore.getState().logs.at(-1)?.level).toBe("ERR");
  });
});
