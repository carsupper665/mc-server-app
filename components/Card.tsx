import { ReactNode, useMemo } from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import { PixelPattern } from "./PixelPattern";
import { useTheme } from "../lib/theme";

type CardProps = {
  children: ReactNode;
  style?: ViewStyle | ViewStyle[];
};

export function Card({ children, style }: CardProps) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={[styles.card, style]}>
      <PixelPattern color={theme.colors.pixelDust} size={12} opacity={0.18} />
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const createStyles = (theme: ReturnType<typeof useTheme>["theme"]) =>
  StyleSheet.create({
    card: {
      borderWidth: theme.border.width,
      borderColor: theme.colors.borderStrong,
      backgroundColor: theme.colors.panel,
      overflow: "hidden",
      shadowColor: theme.colors.shadow,
      shadowOpacity: 0.2,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 4 },
      elevation: 4,
    },
    content: {
      padding: theme.spacing.lg,
    },
  });
