import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useConfigStore } from "../../store/useConfigStore";
import { useTheme } from "../../utils/theme";
import { getLiftScore } from "../../utils/liftScore";
import { UI_RADIUS, UI_SPACING } from "../../constants/theme";

export const LiftScorePanel: React.FC = () => {
  const colors = useTheme();
  const lift = getLiftScore(useConfigStore((s) => s.uiConfig));
  const progress = Math.min(100, Math.round((lift.kg / lift.target) * 100));

  return (
    <View style={[styles.container, { borderColor: colors.border, backgroundColor: colors.card }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.accent }]}>LIFT SCORE</Text>
        <Text style={[styles.score, { color: colors.primary }]}>
          {lift.kg}kg <Text style={{ color: colors.mutedForeground }}>/ {lift.target}kg</Text>
        </Text>
      </View>
      <View style={[styles.track, { backgroundColor: colors.muted }]}>
        <View style={[styles.fill, { width: `${progress}%`, backgroundColor: colors.primary }]} />
      </View>
      <View style={styles.stats}>
        <Text style={[styles.stat, { color: colors.mutedForeground }]}>
          FEAT <Text style={{ color: colors.primary }}>{lift.active}/{lift.total}</Text>
        </Text>
        <Text style={[styles.stat, { color: colors.mutedForeground }]}>
          MODS <Text style={{ color: colors.primary }}>{lift.modulesOn}/{lift.modulesTotal}</Text>
        </Text>
        <Text style={[styles.stat, { color: colors.accent }]}>3x BW TARGET</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: UI_RADIUS.md,
    borderWidth: 1,
    padding: UI_SPACING.md,
    marginBottom: UI_SPACING.sm,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: UI_SPACING.sm,
  },
  title: {
    fontFamily: "SpaceMonoBold",
    fontSize: 10,
    letterSpacing: 2,
  },
  score: {
    fontFamily: "SpaceMonoBold",
    fontSize: 14,
  },
  track: {
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
    marginBottom: UI_SPACING.sm,
  },
  fill: {
    height: "100%",
  },
  stats: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  stat: {
    fontFamily: "SpaceMono",
    fontSize: 9,
    letterSpacing: 1,
  },
});
