import React from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring } from "react-native-reanimated";
import { useTheme } from "../../utils/theme";
import { UI_RADIUS, UI_SPACING } from "../../constants/theme";

interface CommandChipProps {
  label: string;
  onPress: (command: string) => void;
}

export const CommandChip: React.FC<CommandChipProps> = ({ label, onPress }) => {
  const colors = useTheme();
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    scale.value = withSequence(withSpring(0.95), withSpring(1));
    onPress(label);
  };

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPress={handlePress}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.chip,
          {
            backgroundColor: pressed ? colors.primary + "22" : colors.muted,
            borderColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.text, { color: colors.primary }]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: UI_SPACING.md,
    paddingVertical: UI_SPACING.sm,
    borderRadius: UI_RADIUS.sm,
    borderWidth: 1,
    marginRight: UI_SPACING.sm,
    marginBottom: UI_SPACING.sm,
  },
  text: {
    fontFamily: "SpaceMono",
    fontSize: 10,
    letterSpacing: 0.5,
  },
});
