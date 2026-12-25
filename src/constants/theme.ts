export const COLORS = {
  dark: {
    text: "#e8f5e8",
    tint: "#00ff88",

    background: "#0a0c0a",
    foreground: "#e8f5e8",

    card: "#111411",
    cardForeground: "#e8f5e8",

    primary: "#00ff88",
    primaryForeground: "#0a0c0a",

    secondary: "#1a1f1a",
    secondaryForeground: "#b8d4b8",

    muted: "#141914",
    mutedForeground: "#6b7f6b",

    accent: "#a855f7",
    accentForeground: "#f3e8ff",

    destructive: "#ff4444",
    destructiveForeground: "#ffffff",

    border: "#1e2a1e",
    input: "#1a1f1a",

    success: "#00ff88",
    warning: "#ffaa00",
    info: "#00aaff",

    neonGreen: "#00ff88",
    neonPurple: "#a855f7",
    dimGreen: "#00aa55",
    dimPurple: "#7c3aed",
    terminalBg: "#060806",
    terminalText: "#00ff88",
    sysLog: "#4ade80",
    highlight: "#1a2e1a",
  },
};

export const THEME_PRESETS = {
  neon_green: {
    primary: "#00ff88",
    primaryForeground: "#0a0c0a",
    accent: "#a855f7",
    neonGreen: "#00ff88",
    neonPurple: "#a855f7",
    terminalText: "#00ff88",
    sysLog: "#4ade80",
  },
  neon_purple: {
    primary: "#a855f7",
    primaryForeground: "#f3e8ff",
    accent: "#00ff88",
    neonGreen: "#00ff88",
    neonPurple: "#a855f7",
    terminalText: "#a855f7",
    sysLog: "#c084fc",
  },
  default: {
    primary: "#00ff88",
    primaryForeground: "#0a0c0a",
    accent: "#a855f7",
    neonGreen: "#00ff88",
    neonPurple: "#a855f7",
    terminalText: "#00ff88",
    sysLog: "#4ade80",
  },
};

/** Lower comes first. Used for both task priority and bug severity. */
export const PRIORITY_ORDER = { critical: 0, high: 1, medium: 2, low: 3 } as const;

export const UI_SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
};

export const UI_RADIUS = {
  sm: 4,
  md: 6,
  lg: 8,
  full: 9999,
};
