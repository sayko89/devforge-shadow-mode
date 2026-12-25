import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { DensityMode, Priority, Widget } from "../../types";
import { useAppStore } from "../../store/useAppStore";
import { useConfigStore } from "../../store/useConfigStore";
import { useTheme } from "../../utils/theme";
import { getProgress } from "../../utils/github";
import { isOpenBug } from "../../utils/suggestion";
import { UI_SPACING } from "../../constants/theme";
import { GlowCard } from "../common/GlowCard";
import { ProjectCard } from "./ProjectCard";

interface DashboardWidgetProps {
  widget: Widget;
  density: DensityMode;
}

/** Imports can bring dozens of items; the widget shows the first few and the full count. */
const MAX_ROWS = 5;
const PRIORITIES: Priority[] = ["critical", "high", "medium", "low"];

const Bar: React.FC<{ value: number }> = ({ value }) => {
  const colors = useTheme();
  return (
    <View style={[styles.track, { backgroundColor: colors.muted }]}>
      <View style={[styles.fill, { width: `${value}%`, backgroundColor: colors.primary }]} />
    </View>
  );
};

const Row: React.FC<{ label: string; value: string; color?: string }> = ({ label, value, color }) => {
  const colors = useTheme();
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, { color: color ?? colors.text }]} numberOfLines={1}>
        {label}
      </Text>
      <Text style={[styles.rowValue, { color: colors.mutedForeground }]}>{value}</Text>
    </View>
  );
};

export const DashboardWidget: React.FC<DashboardWidgetProps> = ({ widget, density }) => {
  const colors = useTheme();
  const router = useRouter();
  const { projects, tasks, bugs } = useAppStore();
  const highlightCritical = useConfigStore((s) => s.uiConfig.bugs.highlightCritical);

  const minimal = density === "minimal";
  const detailed = density === "normal";
  const percent = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);

  const activeProjects = projects.filter((p) => p.status === "active");
  const openTasks = tasks.filter((t) => t.status !== "done");
  const doneTasks = tasks.filter((t) => t.status === "done");
  const criticalBugs = bugs.filter((b) => b.severity === "critical" && isOpenBug(b));
  const roadmap = projects.length
    ? Math.round(projects.reduce((sum, p) => sum + getProgress(p, tasks, bugs), 0) / projects.length)
    : 0;

  let summary: string;
  let body: React.ReactNode = null;
  let alert = false;

  switch (widget.type) {
    case "projects":
      summary = String(activeProjects.length);
      body = (
        <View style={styles.stack}>
          {activeProjects.map((p) => (
            <ProjectCard key={p.id} project={p} compact={!detailed} />
          ))}
        </View>
      );
      break;
    case "tasks":
      summary = String(openTasks.length);
      body = (["todo", "in_progress", "review"] as const).map((status) => (
        <Row
          key={status}
          label={status.replace("_", " ")}
          value={String(tasks.filter((t) => t.status === status).length)}
        />
      ));
      break;
    case "bugs":
      summary = String(criticalBugs.length);
      alert = highlightCritical && criticalBugs.length > 0;
      body = criticalBugs.slice(0, MAX_ROWS).map((b) => (
        <Row
          key={b.id}
          label={b.title}
          value={detailed ? b.projectName : b.status}
          color={alert ? colors.destructive : undefined}
        />
      ));
      break;
    case "sprint":
      summary = `${doneTasks.length}/${tasks.length}`;
      body = (
        <>
          <Bar value={percent(doneTasks.length, tasks.length)} />
          {detailed && (
            <Row
              label="hours left"
              value={`${openTasks.reduce((sum, t) => sum + (t.estimatedHours ?? 0), 0)}h`}
            />
          )}
        </>
      );
      break;
    case "roadmap":
      summary = `${roadmap}%`;
      body = detailed ? (
        projects.map((p) => <Row key={p.id} label={p.name} value={`${getProgress(p, tasks, bugs)}%`} />)
      ) : (
        <Bar value={roadmap} />
      );
      break;
    case "analytics":
      summary = `${tasks.length + bugs.length} items`;
      body = PRIORITIES.map((priority) => {
        const count = openTasks.filter((t) => t.priority === priority).length;
        return (
          <View key={priority}>
            <Row label={priority} value={`${count} open`} />
            <Bar value={percent(count, openTasks.length)} />
          </View>
        );
      });
      break;
    case "releaseNotes":
      summary = String(doneTasks.length);
      body = doneTasks.slice(0, MAX_ROWS).map((t) => <Row key={t.id} label={t.title} value={t.projectName} />);
      break;
  }

  const header = (
    <View style={styles.header}>
      <Text style={[styles.label, { color: alert ? colors.destructive : colors.accent }]}>
        {widget.label.toUpperCase()}
      </Text>
      <Text style={[styles.summary, { color: alert ? colors.destructive : colors.primary }]}>
        {summary}
      </Text>
    </View>
  );

  if (minimal) {
    return <View style={[styles.minimal, { borderBottomColor: colors.border }]}>{header}</View>;
  }

  return (
    <GlowCard
      style={[!detailed && styles.compact, alert && { borderColor: colors.destructive, borderWidth: 2 }]}
    >
      {header}
      <View style={styles.body}>{body}</View>
      {widget.type === "projects" && (
        <Pressable
          onPress={() => router.push("/projects")}
          accessibilityRole="link"
          style={styles.more}
        >
          <Text style={[styles.rowValue, { color: colors.primary }]}>
            {`> all ${projects.length} projects`}
          </Text>
        </Pressable>
      )}
    </GlowCard>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: UI_SPACING.sm,
  },
  label: {
    fontFamily: "SpaceMonoBold",
    fontSize: 11,
    letterSpacing: 1,
    flexShrink: 1,
  },
  summary: {
    fontFamily: "SpaceMonoBold",
    fontSize: 14,
  },
  body: {
    marginTop: UI_SPACING.sm,
    gap: UI_SPACING.xs,
  },
  stack: {
    gap: UI_SPACING.sm,
  },
  compact: {
    padding: UI_SPACING.sm,
  },
  minimal: {
    paddingVertical: UI_SPACING.md,
    borderBottomWidth: 1,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: UI_SPACING.sm,
  },
  rowLabel: {
    fontFamily: "SpaceMono",
    fontSize: 11,
    flex: 1,
  },
  rowValue: {
    fontFamily: "SpaceMono",
    fontSize: 10,
  },
  track: {
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
  },
  more: {
    paddingTop: UI_SPACING.md,
  },
});
