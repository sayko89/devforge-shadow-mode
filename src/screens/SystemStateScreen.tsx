import React, { useState } from "react";
import * as Clipboard from "expo-clipboard";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppStore } from "../store/useAppStore";
import { useConfigStore } from "../store/useConfigStore";
import { useTheme } from "../utils/theme";
import { GlowCard } from "../components/common/GlowCard";
import { sortWidgets } from "../utils/operations";
import { UI_RADIUS, UI_SPACING } from "../constants/theme";

const ConfigRow: React.FC<{ label: string; value: string | boolean }> = ({ label, value }) => {
  const colors = useTheme();
  const text = typeof value === "boolean" ? (value ? "ENABLED" : "DISABLED") : value.toUpperCase();
  return (
    <View style={[styles.row, { borderBottomColor: colors.border }]}>
      <Text style={[styles.label, { color: colors.mutedForeground }]}>{label}</Text>
      <Text style={[styles.value, { color: colors.primary }]}>{text}</Text>
    </View>
  );
};

export const SystemStateScreen: React.FC = () => {
  const colors = useTheme();
  const insets = useSafeAreaInsets();
  const { uiConfig, undoStack, executeCommand } = useConfigStore();
  const addLog = useAppStore((s) => s.addLog);
  const [copyLabel, setCopyLabel] = useState("COPY CONFIG");

  const copyConfig = async () => {
    try {
      await Clipboard.setStringAsync(JSON.stringify(uiConfig, null, 2));
      addLog("INFO", "Configuration copied to clipboard");
      setCopyLabel("COPIED");
    } catch {
      setCopyLabel("COPY FAILED");
    }
    setTimeout(() => setCopyLabel("COPY CONFIG"), 1500);
  };

  const actions = [
    { label: copyLabel, onPress: copyConfig, disabled: false },
    {
      label: `UNDO (${undoStack.length})`,
      onPress: () => executeCommand("undo last change"),
      disabled: undoStack.length === 0,
    },
    { label: "RESET", onPress: () => executeCommand("reset config"), disabled: false },
  ];

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + UI_SPACING.lg, paddingBottom: insets.bottom + UI_SPACING.xl }
        ]}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.primary }]}>SYSTEM STATE</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            LIVE CONFIGURATION DUMP
          </Text>
        </View>

        <View style={styles.actions}>
          {actions.map(({ label, onPress, disabled }, i) => (
            <Pressable
              key={i}
              onPress={onPress}
              disabled={disabled}
              accessibilityRole="button"
              style={[
                styles.action,
                { borderColor: colors.border, backgroundColor: colors.muted },
                disabled && styles.disabled,
              ]}
            >
              <Text style={[styles.actionText, { color: colors.primary }]}>{label}</Text>
            </Pressable>
          ))}
        </View>

        <GlowCard style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.accent }]}>THEME ENGINE</Text>
          <ConfigRow label="Preset" value={uiConfig.theme.preset} />
          <ConfigRow label="Mode" value={uiConfig.theme.mode} />
        </GlowCard>

        <GlowCard style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.accent }]}>MODULES</Text>
          <ConfigRow label="Kanban View" value={uiConfig.modules.kanban} />
          <ConfigRow label="Sprint Summary" value={uiConfig.modules.sprintSummary} />
          <ConfigRow label="Analytics" value={uiConfig.modules.analytics} />
          <ConfigRow label="Release Notes" value={uiConfig.modules.releaseNotes} />
        </GlowCard>

        <GlowCard style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.accent }]}>DASHBOARD</Text>
          <ConfigRow label="Density" value={uiConfig.dashboard.density} />
          <ConfigRow label="Layout" value={uiConfig.dashboard.layout} />
          {sortWidgets(uiConfig.dashboard.widgets).map((w, i) => (
            <ConfigRow key={w.id} label={`Widget ${i + 1}`} value={w.label} />
          ))}
        </GlowCard>

        <GlowCard style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.accent }]}>TASKS</Text>
          <ConfigRow label="View Mode" value={uiConfig.tasks.viewMode} />
          <ConfigRow label="Sort By Priority" value={uiConfig.tasks.sortByPriority} />
          <ConfigRow label="Estimated Hours" value={uiConfig.tasks.showEstimatedHours} />
        </GlowCard>

        <GlowCard style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.accent }]}>BUGS</Text>
          <ConfigRow label="Highlight Critical" value={uiConfig.bugs.highlightCritical} />
          <ConfigRow label="Show Severity" value={uiConfig.bugs.showSeverity} />
        </GlowCard>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    paddingHorizontal: UI_SPACING.lg,
  },
  header: {
    marginBottom: UI_SPACING.xl,
  },
  title: {
    fontFamily: "SpaceMonoBold",
    fontSize: 24,
    letterSpacing: 2,
  },
  subtitle: {
    fontFamily: "SpaceMono",
    fontSize: 10,
    letterSpacing: 1,
    marginTop: 4,
  },
  actions: {
    flexDirection: "row",
    gap: UI_SPACING.sm,
    marginBottom: UI_SPACING.md,
  },
  action: {
    flex: 1,
    alignItems: "center",
    paddingVertical: UI_SPACING.md,
    borderWidth: 1,
    borderRadius: UI_RADIUS.sm,
  },
  actionText: {
    fontFamily: "SpaceMonoBold",
    fontSize: 10,
  },
  disabled: {
    opacity: 0.4,
  },
  section: {
    marginBottom: UI_SPACING.md,
  },
  sectionTitle: {
    fontFamily: "SpaceMonoBold",
    fontSize: 12,
    marginBottom: UI_SPACING.md,
    letterSpacing: 2,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: UI_SPACING.sm,
    borderBottomWidth: 1,
  },
  label: {
    fontFamily: "SpaceMono",
    fontSize: 11,
  },
  value: {
    fontFamily: "SpaceMonoBold",
    fontSize: 11,
  },
});
