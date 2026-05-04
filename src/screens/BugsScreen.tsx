import React, { useMemo } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppStore } from "../store/useAppStore";
import { useConfigStore } from "../store/useConfigStore";
import { useTheme } from "../utils/theme";
import { BugItem } from "../components/bugs/BugItem";
import { UI_SPACING } from "../constants/theme";

export const BugsScreen: React.FC = () => {
  const colors = useTheme();
  const insets = useSafeAreaInsets();
  const { bugs } = useAppStore();
  const { uiConfig } = useConfigStore();

  const sortedBugs = useMemo(() => {
    // If we have a command to "move bugs to top", we'd handle it here if it was in the config.
    // For now we just show them based on severity.
    return [...bugs].sort((a, b) => {
      const order = { critical: 0, high: 1, medium: 2, low: 3 };
      return order[a.severity] - order[b.severity];
    });
  }, [bugs]);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + UI_SPACING.lg }]}>
        <Text style={[styles.title, { color: colors.destructive }]}>TERMINAL ERRORS</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          CRITICAL VULNERABILITIES & BUGS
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
  content: {
    flex: 1,
    paddingHorizontal: UI_SPACING.md,
  },
});
