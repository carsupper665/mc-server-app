import { useMemo, useState } from "react";
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from "react-native";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Field } from "../../components/Field";
import { Screen } from "../../components/Screen";
import { SectionHeader } from "../../components/SectionHeader";
import { PixelIconServer } from "../../components/PixelIcons";
import { useAuth } from "../../lib/auth";
import { useTheme } from "../../lib/theme";

export default function LoginScreen() {
  const { login, busy, error } = useAuth();
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.container}
      >
        <View style={styles.hero}>
          <PixelIconServer size={32} />
          <SectionHeader title="Server Console" subtitle="登入你的方塊艦隊控制台" />
          <Text style={styles.heroCopy}>
            使用帳號或 Email 登入。完成驗證後會用 Cookie 自動保持登入狀態。
          </Text>
        </View>

        <Card>
          <View style={styles.form}>
            <Field
              label="Username or Email"
              value={identifier}
              onChangeText={setIdentifier}
              placeholder="steve 或 steve@block.net"
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <Field
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Your password"
              secureTextEntry
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <Button
              title={busy ? "Signing In" : "Enter"}
              onPress={() => login(identifier.trim(), password)}
              loading={busy}
              disabled={!identifier.trim() || !password}
              variant="accent"
            />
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
    heroCopy: {
      color: theme.colors.muted,
      fontFamily: theme.fonts.pixel,
      fontSize: 16,
      lineHeight: 20,
    },
    form: {
      gap: theme.spacing.md,
    },
    error: {
      color: theme.colors.danger,
      fontFamily: theme.fonts.pixel,
      fontSize: 14,
    },
  });
