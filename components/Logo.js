import { StyleSheet, Text, View } from "react-native";
import Svg, { Line, Rect } from "react-native-svg";

export default function Logo({ size = 32 }) {
  return (
    <View style={styles.container}>
      <Svg width={size} height={size} viewBox="0 0 48 48">
        <Rect x="2" y="2" width="44" height="44" rx="12" fill="#2563EB" />
        <Line
          x1="15"
          y1="24"
          x2="33"
          y2="24"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <Rect x="11" y="16.5" width="4" height="15" rx="1.5" fill="#FFFFFF" />
        <Rect x="33" y="16.5" width="4" height="15" rx="1.5" fill="#FFFFFF" />
        <Rect x="7" y="19.5" width="3.5" height="9" rx="1.2" fill="#FFFFFF" />
        <Rect
          x="37.5"
          y="19.5"
          width="3.5"
          height="9"
          rx="1.2"
          fill="#FFFFFF"
        />
      </Svg>
      <View style={styles.textGroup}>
        <Text style={styles.brand}>FitApp</Text>
        <Text style={styles.screenTitle}>Inicio</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  textGroup: {
    justifyContent: "center",
  },
  brand: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
    lineHeight: 18,
  },
  screenTitle: {
    fontSize: 11,
    fontWeight: "500",
    color: "#6B7280",
    lineHeight: 13,
  },
});
