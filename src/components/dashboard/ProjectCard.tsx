import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Project } from "../../types";
import { useTheme } from "../../utils/theme";
import { GlowCard } from "../common/GlowCard";
import { UI_RADIUS, UI_SPACING } from "../../constants/theme";

interface ProjectCardProps {
  project: Project;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  const colors = useTheme();

  return (
    <GlowCard style={styles.card}>
      <View style={styles.header}>
        <Text style={[styles.name, { color: colors.primary }]}>{project.name}</Text>
        <View style={[styles.badge, { backgroundColor: colors.muted }]}>
          <Text style={[styles.badgeText, { color: colors.primary }]}>{project.status}</Text>
        </View>
      </View>
      <Text style={[styles.desc, { color: colors.mutedForeground }]} numberOfLines={2}>
        {project.description}
      </Text>
      <View style={styles.footer}>
        <View style={styles.progressContainer}>
          <View style={[styles.progressBar, { backgroundColor: colors.muted }]}>
            <View style={[styles.progressFill, { width: `${project.progress}%`, backgroundColor: colors.primary }]} />
          </View>
          <Text style={[styles.progressText, { color: colors.mutedForeground }]}>{project.progress}%</Text>
        </View>
        <View style={styles.stats}>
          <Text style={[styles.stat, { color: colors.accent }]}>T:{project.taskCount}</Text>
          <Text style={[styles.stat, { color: colors.destructive }]}>B:{project.bugCount}</Text>
        </View>
      </View>
    </GlowCard>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: UI_SPACING.md,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: UI_SPACING.sm,
  },
  name: {
    fontFamily: "SpaceMono",
    fontSize: 16,
    fontWeight: "bold",
  },
  badge: {
    paddingHorizontal: UI_SPACING.sm,
    paddingVertical: 2,
    borderRadius: UI_RADIUS.sm,
  },
  badgeText: {
    fontFamily: "SpaceMono",
    fontSize: 10,
    textTransform: "uppercase",
  },
  desc: {
    fontFamily: "SpaceMono",
    fontSize: 12,
    marginBottom: UI_SPACING.md,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  progressContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    marginRight: UI_SPACING.md,
  },
  progressBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
    marginRight: UI_SPACING.sm,
  },
  progressFill: {
    height: "100%",
  },
  progressText: {
    fontFamily: "SpaceMono",
    fontSize: 10,
  },
  stats: {
    flexDirection: "row",
    gap: UI_SPACING.sm,
  },
  stat: {
    fontFamily: "SpaceMono",
    fontSize: 10,
    fontWeight: "bold",
  },
});
