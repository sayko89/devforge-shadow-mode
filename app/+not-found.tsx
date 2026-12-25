import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Link } from "expo-router";
import { useTheme } from "../src/utils/theme";
import { UI_SPACING } from "../src/constants/theme";

export default function NotFound() {
  const colors = useTheme();

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Text style={[styles.text, { color: colors.destructive }]}>[ERR] Route not found</Text>
      <Link href="/" style={[styles.text, { color: colors.primary }]}>
        {"> return to terminal"}
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: UI_SPACING.lg,
  },
  text: {
    fontFamily: "SpaceMono",
    fontSize: 14,
  },
});
