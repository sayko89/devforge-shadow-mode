import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ModuleName, WidgetType } from "../types";
import { useConfigStore } from "../store/useConfigStore";
import { useTheme } from "../utils/theme";
import { sortWidgets } from "../utils/operations";
import { DashboardWidget } from "../components/dashboard/DashboardWidget";
import { UI_SPACING } from "../constants/theme";

export const DashboardScreen: React.FC = () => {
  const colors = useTheme();
  const insets = useSafeAreaInsets();
  const { modules, dashboard } = useConfigStore((s) => s.uiConfig);

  const moduleOf: Partial<Record<WidgetType, ModuleName>> = {
    sprint: "sprintSummary",
    analytics: "analytics",
    releaseNotes: "releaseNotes",
  };
  const widgets = sortWidgets(dashboard.widgets).filter((w) => {
    const module = moduleOf[w.type];
    return w.enabled && (!module || modules[module]);
  });

  const minimal = dashboard.density === "minimal";
  // Bugs and projects hold long titles, so they keep the full width in grid layout.
  const isHalf = (type: WidgetType) =>
    !minimal && dashboard.layout === "grid" && type !== "projects" && type !== "bugs";

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + UI_SPACING.lg, paddingBottom: insets.bottom + UI_SPACING.xl }
        ]}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.primary }]}>OPERATIONS</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            {`${dashboard.density.toUpperCase()} / ${dashboard.layout.toUpperCase()}`}
          </Text>
        </View>

        <View style={[styles.widgets, !minimal && styles.spaced]}>
          {widgets.map((widget) => (
            <View key={widget.id} style={isHalf(widget.type) ? styles.half : styles.full}>
              <DashboardWidget widget={widget} density={dashboard.density} />
            </View>
          ))}
        </View>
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
    letterSpacing: 4,
  },
  subtitle: {
    fontFamily: "SpaceMono",
    fontSize: 10,
    letterSpacing: 2,
    marginTop: 4,
  },
  widgets: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  spaced: {
    gap: UI_SPACING.md,
  },
  full: {
    width: "100%",
  },
  half: {
    flexGrow: 1,
    flexBasis: "45%",
  },
});
