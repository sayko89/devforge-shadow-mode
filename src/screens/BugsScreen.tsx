import React, { useMemo } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppStore } from "../store/useAppStore";
import { useTheme } from "../utils/theme";
import { BugItem } from "../components/bugs/BugItem";
import { PRIORITY_ORDER, UI_SPACING } from "../constants/theme";

export const BugsScreen: React.FC = () => {
  const colors = useTheme();
  const insets = useSafeAreaInsets();
  const { bugs } = useAppStore();

  const sortedBugs = useMemo(
    () => [...bugs].sort((a, b) => PRIORITY_ORDER[a.severity] - PRIORITY_ORDER[b.severity]),
    [bugs]
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + UI_SPACING.lg }]}>
        <Text style={[styles.title, { color: colors.destructive }]}>BUG TRACKER</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          SORTED BY SEVERITY / TAP A STATUS TO MOVE IT
        </Text>
      </View>
      <View style={styles.content}>
        <FlatList
          data={sortedBugs}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <BugItem bug={item} />}
          contentContainerStyle={{ paddingBottom: insets.bottom + UI_SPACING.xl }}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    paddingHorizontal: UI_SPACING.lg,
    marginBottom: UI_SPACING.md,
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
  content: {
    flex: 1,
    paddingHorizontal: UI_SPACING.md,
  },
});
