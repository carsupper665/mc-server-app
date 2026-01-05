import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "../lib/theme";

type SectionHeaderProps = {
  title: string;
  subtitle?: string;
};

export function SectionHeader({ title, subtitle }: SectionHeaderProps) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const createStyles = (theme: ReturnType<typeof useTheme>["theme"]) =>
  StyleSheet.create({
    wrapper: {
      gap: theme.spacing.xs,
    },
    title: {
      color: theme.colors.text,
      fontFamily: theme.fonts.pixel,
      fontSize: 28,
      letterSpacing: 1,
      textTransform: "uppercase",
    },
    subtitle: {
      color: theme.colors.muted,
      fontFamily: theme.fonts.pixel,
      fontSize: 14,
      letterSpacing: 0.5,
    },
  });
