import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppStore } from "../store/useAppStore";
import { useConfigStore } from "../store/useConfigStore";
import { useTheme } from "../utils/theme";
import { ProjectCard } from "../components/dashboard/ProjectCard";
import { UI_SPACING } from "../constants/theme";

export const DashboardScreen: React.FC = () => {
  const colors = useTheme();
  const insets = useSafeAreaInsets();
  const { projects } = useAppStore();
  const { uiConfig } = useConfigStore();

  const isCompact = uiConfig.dashboard.density === "compact";
  const isMinimal = uiConfig.dashboard.density === "minimal";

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
            ACTIVE DEPLOYMENTS & SERVICES
          </Text>
        </View>

        {!isMinimal && (
          <View style={styles.grid}>
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </View>
        )}

        {isMinimal && (
          <View style={styles.minimalList}>
            {projects.map((project) => (
              <View key={project.id} style={[styles.minimalItem, { borderBottomColor: colors.border }]}>
                <Text style={[styles.minimalName, { color: colors.primary }]}>{project.name}</Text>
                <Text style={[styles.minimalStatus, { color: colors.accent }]}>{project.progress}%</Text>
              </View>
            ))}
          </View>
        )}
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
    letterSpacing: 4,
  },
  subtitle: {
    fontFamily: "SpaceMono",
    fontSize: 10,
    letterSpacing: 2,
    marginTop: 4,
  },
  grid: {
    gap: UI_SPACING.md,
  },
  minimalList: {
    gap: 0,
  },
  minimalItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: UI_SPACING.md,
    borderBottomWidth: 1,
  },
  minimalName: {
    fontFamily: "SpaceMono",
    fontSize: 14,
  },
  minimalStatus: {
    fontFamily: "SpaceMono",
    fontSize: 14,
    fontWeight: "bold",
  },
});
