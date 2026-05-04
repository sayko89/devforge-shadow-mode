import React from "react";
import { StyleSheet, View, ViewProps } from "react-native";
import { useTheme } from "../../utils/theme";
import { UI_RADIUS, UI_SPACING } from "../../constants/theme";

interface GlowCardProps extends ViewProps {
  children: React.ReactNode;
  intensity?: number;
}

export const GlowCard: React.FC<GlowCardProps> = ({ children, style, intensity = 0.15, ...props }) => {
  const colors = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          shadowColor: colors.primary,
          shadowOpacity: intensity,
        },
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: UI_RADIUS.md,
    borderWidth: 1,
    padding: UI_SPACING.md,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 3,
  },
});
