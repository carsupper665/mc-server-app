import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { PixelIconCog } from "../../components/PixelIcons";
import { Screen } from "../../components/Screen";
import { SectionHeader } from "../../components/SectionHeader";
import { useAuth } from "../../lib/auth";
import { useTheme } from "../../lib/theme";

export default function SettingsScreen() {
  const { signOut, busy } = useAuth();
  const { theme, themeName, setTheme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <Screen>
      <View style={styles.header}>
        <PixelIconCog size={26} />
        <SectionHeader title="Settings" subtitle="末影科技 / 暖陽櫻花" />
      </View>

      <Card>
        <View style={styles.cardBody}>
          <Text style={styles.title}>Theme</Text>
          <View style={styles.segmented}>
            <Pressable
              style={[styles.segment, themeName === "dark" && styles.segmentActive]}
              onPress={() => setTheme("dark")}
            >
              <Text style={styles.segmentText}>Ender Tech</Text>
            </Pressable>
            <Pressable
              style={[styles.segment, themeName === "light" && styles.segmentActive]}
              onPress={() => setTheme("light")}
            >
              <Text style={styles.segmentText}>Sakura Glow</Text>
            </Pressable>
          </View>
        </View>
      </Card>

      <Card>
        <View style={styles.cardBody}>
          <Text style={styles.title}>Session</Text>
          <Text style={styles.copy}>登出會清除登入憑證，下次需要重新驗證。</Text>
          <Button title={busy ? "Signing out" : "Sign Out"} onPress={signOut} variant="ghost" />
        </View>
      </Card>
    </Screen>
  );
}

const createStyles = (theme: ReturnType<typeof useTheme>["theme"]) =>
  StyleSheet.create({
    header: {
      paddingTop: theme.spacing.xxl,
      marginBottom: theme.spacing.lg,
      gap: theme.spacing.sm,
    },
    cardBody: {
      gap: theme.spacing.md,
    },
    title: {
      color: theme.colors.text,
      fontFamily: theme.fonts.pixel,
      fontSize: 18,
      letterSpacing: 1,
    },
    copy: {
      color: theme.colors.muted,
      fontFamily: theme.fonts.pixel,
      fontSize: 14,
    },
    segmented: {
      flexDirection: "row",
      borderWidth: theme.border.width,
      borderColor: theme.colors.borderStrong,
    },
    segment: {
      flex: 1,
      paddingVertical: theme.spacing.sm,
      alignItems: "center",
      backgroundColor: theme.colors.panelAlt,
    },
    segmentActive: {
      backgroundColor: theme.colors.accent,
    },
    segmentText: {
      color: theme.colors.text,
      fontFamily: theme.fonts.pixel,
      letterSpacing: 1,
      textTransform: "uppercase",
    },
  });
