import { ReactNode, useMemo } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { useTheme } from "../lib/theme";

type FieldProps = {
  label: string;
  value: string;
  placeholder?: string;
  onChangeText: (value: string) => void;
  secureTextEntry?: boolean;
  multiline?: boolean;
  numberOfLines?: number;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  autoCorrect?: boolean;
  keyboardType?: "default" | "email-address" | "numeric" | "phone-pad";
  rightElement?: ReactNode;
};

export function Field({
  label,
  value,
  placeholder,
  onChangeText,
  secureTextEntry,
  multiline,
  numberOfLines,
  autoCapitalize = "none",
  autoCorrect = false,
  keyboardType,
  rightElement,
}: FieldProps) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputRow}>
        <TextInput
          value={value}
          placeholder={placeholder}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry}
          multiline={multiline}
          numberOfLines={numberOfLines}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          keyboardType={keyboardType}
          placeholderTextColor={theme.colors.muted}
          style={[styles.input, multiline && styles.multiline]}
        />
        {rightElement}
      </View>
    </View>
  );
}

const createStyles = (theme: ReturnType<typeof useTheme>["theme"]) =>
  StyleSheet.create({
    wrapper: {
      gap: theme.spacing.xs,
    },
    label: {
      color: theme.colors.muted,
      fontFamily: theme.fonts.pixel,
      letterSpacing: 1,
      fontSize: 12,
      textTransform: "uppercase",
    },
    inputRow: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.colors.panelAlt,
      borderWidth: theme.border.width,
      borderColor: theme.colors.borderStrong,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    input: {
      flex: 1,
      color: theme.colors.text,
      fontFamily: theme.fonts.mono,
      fontSize: 16,
    },
    multiline: {
      minHeight: 120,
      textAlignVertical: "top",
    },
  });
