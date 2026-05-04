import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppStore } from "../store/useAppStore";
import { useTheme } from "../utils/theme";
import { ProjectCard } from "../components/dashboard/ProjectCard";
import { UI_SPACING } from "../constants/theme";

export const ProjectsScreen: React.FC = () => {
  const colors = useTheme();
  const insets = useSafeAreaInsets();
  const { projects } = useAppStore();

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + UI_SPACING.lg, paddingBottom: insets.bottom + UI_SPACING.xl }
        ]}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.primary }]}>PROJECTS</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            SERVICE INVENTORY & REPOSITORIES
          </Text>
        </View>

        <View style={styles.grid}>
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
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
  grid: {
    gap: UI_SPACING.md,
  },
});
