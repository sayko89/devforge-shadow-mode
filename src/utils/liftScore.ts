import { UIConfig } from "../types";
import { sortWidgets } from "./operations";

export const BASE_KG = 45;
export const TARGET_KG = BASE_KG * 3;
const KG_PER_FEATURE = 15;

/** Symbolic score: six command-driven features take the app from 45 kg to 3x (135 kg). */
export const getLiftScore = (config: UIConfig) => {
  const features = [
    config.tasks.viewMode === "kanban",
    config.dashboard.density !== "normal",
    config.modules.sprintSummary,
    config.bugs.showSeverity,
    config.bugs.highlightCritical,
    sortWidgets(config.dashboard.widgets)[0]?.type === "bugs",
  ];
  const active = features.filter(Boolean).length;
  const modules = Object.values(config.modules);
  return {
    kg: BASE_KG + active * KG_PER_FEATURE,
    target: TARGET_KG,
    active,
    total: features.length,
    modulesOn: modules.filter(Boolean).length,
    modulesTotal: modules.length,
  };
};
