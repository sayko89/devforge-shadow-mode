import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Bug } from "../../types";
import { useTheme } from "../../utils/theme";
import { GlowCard } from "../common/GlowCard";
import { useConfigStore } from "../../store/useConfigStore";
import { UI_RADIUS, UI_SPACING } from "../../constants/theme";

interface BugItemProps {
  bug: Bug;
}

export const BugItem: React.FC<BugItemProps> = ({ bug }) => {
  const colors = useTheme();
  const { uiConfig, advanceItem } = useConfigStore();

  const isCritical = bug.severity === "critical";
  const shouldHighlight = uiConfig.bugs.highlightCritical && isCritical;

  return (
    <GlowCard
      style={[
        styles.card,
        shouldHighlight && { borderColor: colors.destructive, borderWidth: 2 }
      ]}
      intensity={shouldHighlight ? 0.3 : 0.1}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: shouldHighlight ? colors.destructive : colors.text }]}>
          {bug.title}
        </Text>
        {uiConfig.bugs.showSeverity && (
          <View style={[styles.severityBadge, { backgroundColor: isCritical ? colors.destructive + "22" : colors.muted }]}>
            <Text style={[styles.severityText, { color: isCritical ? colors.destructive : colors.mutedForeground }]}>
              {bug.severity.toUpperCase()}
            </Text>
          </View>
        )}
      </View>
      <View style={styles.footer}>
        <Text style={[styles.project, { color: colors.mutedForeground }]}>{bug.projectName}</Text>
        <Pressable
          onPress={() => advanceItem("bug", bug.id)}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={`Change status of ${bug.title}, now ${bug.status.replace("_", " ")}`}
        >
          <Text style={[styles.status, { color: colors.warning }]}>{bug.status}</Text>
        </Pressable>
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
    alignItems: "flex-start",
    marginBottom: UI_SPACING.sm,
  },
  title: {
    fontFamily: "SpaceMonoBold",
    fontSize: 14,
    flex: 1,
    marginRight: UI_SPACING.sm,
  },
  severityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: UI_RADIUS.sm,
  },
  severityText: {
    fontFamily: "SpaceMonoBold",
    fontSize: 9,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  project: {
    fontFamily: "SpaceMono",
    fontSize: 10,
  },
  status: {
    fontFamily: "SpaceMono",
    fontSize: 10,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
});
