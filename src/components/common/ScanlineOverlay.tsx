import React from "react";
import { StyleSheet, View } from "react-native";

export const ScanlineOverlay: React.FC = () => {
  return (
    <View style={styles.container} pointerEvents="none">
      <View style={styles.scanlines} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
  },
  scanlines: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "transparent",
    opacity: 0.03,
    // Note: In a real app we'd use a tiled image or an SVG for better scanline effect
    // For simplicity, we just provide the layer here
    borderBottomWidth: 1,
    borderColor: "#ffffff",
  },
});
