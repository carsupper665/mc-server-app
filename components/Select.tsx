import { useMemo, useState } from "react";
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useTheme } from "../lib/theme";

type Option = { label: string; value: string };

type SelectProps = {
  label: string;
  value?: string;
  placeholder?: string;
  options: Option[];
  onChange: (value: string) => void;
};

export function Select({ label, value, placeholder, options, onChange }: SelectProps) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [open, setOpen] = useState(false);

  const display = useMemo(() => {
    const match = options.find((option) => option.value === value);
    return match?.label || value || placeholder || "Select";
  }, [options, value, placeholder]);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <Pressable style={styles.trigger} onPress={() => setOpen(true)}>
        <Text style={styles.triggerText}>{display}</Text>
        <Text style={styles.chevron}>▼</Text>
      </Pressable>
      <Modal transparent visible={open} animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.backdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setOpen(false)} />
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>{label}</Text>
            <FlatList
              data={options}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <Pressable
                  style={styles.option}
                  onPress={() => {
                    onChange(item.value);
                    setOpen(false);
                  }}
                >
                  <Text style={styles.optionText}>{item.label}</Text>
                </Pressable>
              )}
            />
          </View>
        </View>
      </Modal>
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
    trigger: {
      borderWidth: theme.border.width,
      borderColor: theme.colors.borderStrong,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      backgroundColor: theme.colors.panelAlt,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    triggerText: {
      color: theme.colors.text,
      fontFamily: theme.fonts.pixel,
      fontSize: 16,
    },
    chevron: {
      color: theme.colors.muted,
      fontSize: 12,
    },
    backdrop: {
      flex: 1,
      backgroundColor: "rgba(0, 0, 0, 0.55)",
      justifyContent: "center",
      padding: theme.spacing.lg,
    },
    sheet: {
      backgroundColor: theme.colors.panel,
      borderWidth: theme.border.width,
      borderColor: theme.colors.borderStrong,
      padding: theme.spacing.lg,
      maxHeight: "70%",
    },
    sheetTitle: {
      color: theme.colors.text,
      fontFamily: theme.fonts.pixel,
      fontSize: 18,
      marginBottom: theme.spacing.sm,
    },
    option: {
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    optionText: {
      color: theme.colors.text,
      fontFamily: theme.fonts.pixel,
      fontSize: 16,
    },
  });
