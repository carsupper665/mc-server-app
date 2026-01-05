import { useEffect, useMemo, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { useTheme } from "../lib/theme";

type PillProps = {
  label: string;
  tone?: "running" | "stopped" | "neutral" | "warning";
  flicker?: boolean;
};

export function Pill({ label, tone = "neutral", flicker }: PillProps) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const glow = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    if (!flicker) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1, duration: 450, useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0.4, duration: 450, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [flicker, glow]);

  const toneStyle =
    tone === "running"
      ? styles.running
      : tone === "stopped"
      ? styles.stopped
      : tone === "warning"
      ? styles.warning
      : styles.neutral;

  return (
    <View style={[styles.base, toneStyle]}>
      {flicker ? (
        <Animated.View style={[styles.spark, { opacity: glow }]} />
      ) : null}
      <Text style={styles.text}>{label}</Text>
    </View>
  );
}

const createStyles = (theme: ReturnType<typeof useTheme>["theme"]) =>
  StyleSheet.create({
    base: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.xs,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 4,
      borderWidth: theme.border.width,
    },
    text: {
      color: theme.colors.text,
      fontFamily: theme.fonts.pixel,
      fontSize: 14,
      letterSpacing: 0.8,
      textTransform: "uppercase",
    },
    spark: {
      width: 8,
      height: 8,
      backgroundColor: theme.colors.accentAlt,
    },
    running: {
      borderColor: theme.colors.accentAlt,
      backgroundColor: "rgba(57, 255, 136, 0.15)",
    },
    stopped: {
      borderColor: theme.colors.danger,
      backgroundColor: "rgba(255, 95, 109, 0.2)",
    },
    warning: {
      borderColor: theme.colors.warning,
      backgroundColor: "rgba(255, 179, 71, 0.2)",
    },
    neutral: {
      borderColor: theme.colors.borderStrong,
      backgroundColor: theme.colors.panelAlt,
    },
  });
