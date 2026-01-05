import { useMemo, useState } from "react";
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from "react-native";
import { Link } from "expo-router";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Field } from "../../components/Field";
import { Screen } from "../../components/Screen";
import { SectionHeader } from "../../components/SectionHeader";
import { PixelIconTerminal } from "../../components/PixelIcons";
import { useAuth } from "../../lib/auth";
import { useTheme } from "../../lib/theme";

export default function VerifyScreen() {
  const { verify, busy, error, notice } = useAuth();
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [code, setCode] = useState("");

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.container}
      >
        <View style={styles.hero}>
          <PixelIconTerminal size={30} />
          <SectionHeader title="Verify Login" subtitle="輸入 Email 驗證碼" />
          {notice ? <Text style={styles.notice}>{notice}</Text> : null}
        </View>

        <Card>
          <View style={styles.form}>
            <Field
              label="Verification Code"
              value={code}
              onChangeText={setCode}
              placeholder="123456"
              keyboardType="numeric"
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <Button
              title={busy ? "Verifying" : "Verify"}
              onPress={() => verify(code.trim())}
              loading={busy}
              disabled={code.trim().length < 6}
              variant="accent"
            />
            <Link href="/(auth)/login" style={styles.link}>
              返回登入頁
            </Link>
          </View>
        </Card>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const createStyles = (theme: ReturnType<typeof useTheme>["theme"]) =>
  StyleSheet.create({
    container: {
      flex: 1,
      paddingTop: theme.spacing.xxl,
      gap: theme.spacing.xl,
    },
    hero: {
      gap: theme.spacing.sm,
    },
    notice: {
      color: theme.colors.muted,
      fontFamily: theme.fonts.pixel,
      fontSize: 14,
    },
    form: {
      gap: theme.spacing.md,
    },
    error: {
      color: theme.colors.danger,
      fontFamily: theme.fonts.pixel,
      fontSize: 14,
    },
    link: {
      color: theme.colors.accent,
      fontFamily: theme.fonts.pixel,
      fontSize: 14,
      textAlign: "center",
    },
  });
