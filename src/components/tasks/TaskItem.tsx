import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Task } from "../../types";
import { useConfigStore } from "../../store/useConfigStore";
import { useTheme } from "../../utils/theme";
import { GlowCard } from "../common/GlowCard";
import { UI_RADIUS, UI_SPACING } from "../../constants/theme";

interface TaskItemProps {
  task: Task;
}

export const TaskItem: React.FC<TaskItemProps> = ({ task }) => {
  const colors = useTheme();
  const advanceItem = useConfigStore((s) => s.advanceItem);
  const showHours = useConfigStore((s) => s.uiConfig.tasks.showEstimatedHours);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical": return colors.destructive;
      case "high": return colors.warning;
      case "medium": return colors.info;
      default: return colors.mutedForeground;
    }
  };

  return (
    <GlowCard style={styles.card} intensity={0.1}>
      <View style={styles.header}>
        <View style={[styles.priorityDot, { backgroundColor: getPriorityColor(task.priority) }]} />
        <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>{task.title}</Text>
      </View>
      <View style={styles.footer}>
        <Text style={[styles.project, { color: colors.mutedForeground }]}>
          {task.projectName}
          {showHours && task.estimatedHours ? ` / ${task.estimatedHours}h` : ""}
        </Text>
        <Pressable
          onPress={() => advanceItem("task", task.id)}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={`Change status of ${task.title}, now ${task.status.replace("_", " ")}`}
          style={[styles.statusBadge, { backgroundColor: colors.muted }]}
        >
          <Text style={[styles.statusText, { color: colors.primary }]}>{task.status.replace("_", " ")}</Text>
        </Pressable>
      </View>
    </GlowCard>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: UI_SPACING.sm,
    padding: UI_SPACING.sm,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: UI_SPACING.xs,
  },
  priorityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: UI_SPACING.sm,
  },
  title: {
    fontFamily: "SpaceMono",
    fontSize: 14,
    flex: 1,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginLeft: 14,
  },
  project: {
    fontFamily: "SpaceMono",
    fontSize: 10,
  },
  statusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: UI_RADIUS.sm,
  },
  statusText: {
    fontFamily: "SpaceMono",
    fontSize: 9,
    textTransform: "uppercase",
  },
});
