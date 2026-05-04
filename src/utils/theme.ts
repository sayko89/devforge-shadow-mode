import { useConfigStore } from "../store/useConfigStore";
import { COLORS, THEME_PRESETS } from "../constants/theme";

export const useTheme = () => {
  const preset = useConfigStore((s) => s.uiConfig.theme.preset);
  
  const base = COLORS.dark;
  const overrides = THEME_PRESETS[preset] || THEME_PRESETS.default;
  
  return {
    ...base,
    ...overrides,
  };
};
