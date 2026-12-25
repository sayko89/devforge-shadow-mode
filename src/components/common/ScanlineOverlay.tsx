import React from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Defs, Line, Pattern, Rect } from "react-native-svg";

export const ScanlineOverlay: React.FC = () => (
  <View style={styles.container}>
    <Svg width="100%" height="100%">
      <Defs>
        <Pattern id="scanlines" width={4} height={4} patternUnits="userSpaceOnUse">
          <Line x1={0} y1={0.5} x2={4} y2={0.5} stroke="#ffffff" strokeWidth={1} />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#scanlines)" />
    </Svg>
  </View>
);

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
    opacity: 0.03,
    pointerEvents: "none",
  },
});
