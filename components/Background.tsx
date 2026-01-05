import { StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { PixelPattern } from "./PixelPattern";
import { useTheme } from "../lib/theme";

export function Background() {
  const { theme } = useTheme();
  const colors =
    theme.name === "dark"
      ? [theme.colors.bg, "#17121f", theme.colors.panelAlt]
      : [theme.colors.bg, "#fff1f3", theme.colors.panelAlt];

  return (
    <LinearGradient colors={colors} style={StyleSheet.absoluteFill}>
      <PixelPattern color={theme.colors.pixelDust} size={14} opacity={0.2} />
      <PixelPattern color={theme.colors.pixelDustAlt} size={20} opacity={0.14} />
    </LinearGradient>
  );
}
