import { ReactNode, useMemo } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import * as Haptics from "expo-haptics";
import { useTheme } from "../lib/theme";

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: "primary" | "ghost" | "danger" | "accent";
  loading?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
};

export function Button({
  title,
  onPress,
  variant = "primary",
  loading,
  disabled,
  icon,
}: ButtonProps) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const isDisabled = disabled || loading;

  const handlePress = () => {
    if (isDisabled) return;
    if (Platform.OS !== "web") {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onPress();
  };

  const variantStyle =
    variant === "danger"
      ? styles.danger
      : variant === "ghost"
      ? styles.ghost
      : variant === "accent"
      ? styles.accent
      : styles.primary;

  return (
    <Pressable
      onPress={handlePress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        variantStyle,
        pressed && styles.pressed,
        isDisabled && styles.disabled,
      ]}
    >
      <View style={styles.inner}>
        {icon ? <View style={styles.icon}>{icon}</View> : null}
        <Text style={styles.text}>{loading ? "..." : title}</Text>
      </View>
    </Pressable>
  );
}

const createStyles = (theme: ReturnType<typeof useTheme>["theme"]) =>
  StyleSheet.create({
    base: {
      borderWidth: theme.border.width,
      borderBottomWidth: theme.border.width + 2,
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.lg,
      alignItems: "center",
      justifyContent: "center",
    },
    inner: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.sm,
    },
    icon: {
      marginTop: 2,
    },
    text: {
      fontFamily: theme.fonts.pixel,
      fontSize: 16,
      letterSpacing: 1,
      color: theme.colors.text,
      textTransform: "uppercase",
    },
    primary: {
      backgroundColor: theme.colors.panelAlt,
      borderColor: theme.colors.borderStrong,
    },
    accent: {
      backgroundColor: theme.colors.accent,
      borderColor: theme.colors.borderStrong,
    },
    danger: {
      backgroundColor: theme.colors.danger,
      borderColor: theme.colors.borderStrong,
    },
    ghost: {
      backgroundColor: "transparent",
      borderColor: theme.colors.border,
    },
    pressed: {
      transform: [{ translateY: 2 }],
      borderBottomWidth: theme.border.width,
    },
    disabled: {
      opacity: 0.6,
    },
  });
