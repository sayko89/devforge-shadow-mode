import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useConfigStore } from "../store/useConfigStore";
import { useTheme } from "../utils/theme";
import { GlowCard } from "../components/common/GlowCard";
import { UI_SPACING } from "../constants/theme";

export const SystemStateScreen: React.FC = () => {
  const colors = useTheme();
  const insets = useSafeAreaInsets();
  const { uiConfig } = useConfigStore();

  const ConfigRow = ({ label, value }: { label: string; value: any }) => (
    <View style={[styles.row, { borderBottomColor: colors.border }]}>
      <Text style={[styles.label, { color: colors.mutedForeground }]}>{label}</Text>
      <Text style={[styles.value, { color: colors.primary }]}>
        {typeof value === "boolean" ? (value ? "ENABLED" : "DISABLED") : String(value).toUpperCase()}
      </Text>
    </View>
  );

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
        </GlowCard>

        <GlowCard style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.accent }]}>DASHBOARD</Text>
          <ConfigRow label="Density" value={uiConfig.dashboard.density} />
          <ConfigRow label="Layout" value={uiConfig.dashboard.layout} />
        </GlowCard>

        <GlowCard style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.accent }]}>DEBUGGER</Text>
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
    fontFamily: "SpaceMono",
    fontSize: 24,
    fontWeight: "bold",
    letterSpacing: 2,
  },
  subtitle: {
    fontFamily: "SpaceMono",
    fontSize: 10,
    letterSpacing: 1,
    marginTop: 4,
  },
  section: {
    marginBottom: UI_SPACING.md,
  },
  sectionTitle: {
    fontFamily: "SpaceMono",
    fontSize: 12,
    fontWeight: "bold",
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
    fontFamily: "SpaceMono",
    fontSize: 11,
    fontWeight: "bold",
  },
});
