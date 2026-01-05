import { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "../lib/theme";

type ChunkBarProps = {
  value?: number;
  max?: number;
  chunks?: number;
  color?: string;
  emptyColor?: string;
};

export function ChunkBar({
  value = 0,
  max = 100,
  chunks = 12,
  color,
  emptyColor,
}: ChunkBarProps) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const safeMax = max <= 0 ? 1 : max;
  const filled = Math.max(0, Math.min(chunks, Math.round((value / safeMax) * chunks)));

  return (
    <View style={styles.row}>
      {Array.from({ length: chunks }).map((_, index) => (
        <View
          key={index}
          style={[
            styles.chunk,
            {
              backgroundColor:
                index < filled
                  ? color || theme.colors.accentAlt
                  : emptyColor || theme.colors.panelAlt,
              borderColor: theme.colors.border,
            },
          ]}
        />
      ))}
    </View>
  );
}

const createStyles = (theme: ReturnType<typeof useTheme>["theme"]) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      gap: theme.spacing.xs,
      alignItems: "center",
      flexWrap: "wrap",
    },
    chunk: {
      width: 10,
      height: 10,
      borderWidth: 1,
    },
  });
