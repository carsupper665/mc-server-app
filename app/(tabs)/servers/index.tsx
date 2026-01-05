import { useCallback, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { Card } from "../../../components/Card";
import { Pill } from "../../../components/Pill";
import { PixelIconServer } from "../../../components/PixelIcons";
import { Screen } from "../../../components/Screen";
import { SectionHeader } from "../../../components/SectionHeader";
import { formatDate } from "../../../lib/format";
import { useTheme } from "../../../lib/theme";
import * as api from "../../../lib/api";
import type { ServerInfo } from "../../../lib/types";

export default function ServersScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [servers, setServers] = useState<ServerInfo[]>([]);
  const [statusMap, setStatusMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const loadServers = useCallback(async () => {
    setLoading(true);
    setError(undefined);
    const result = await api.getMyServers();
    if (!result.ok || !result.data) {
      setError(result.error || "Failed to load servers.");
      setLoading(false);
      return;
    }

    setServers(result.data);

    const statusEntries = await Promise.all(
      result.data.map(async (server) => {
        const status = await api.getServerStatus(server.server_id);
        return [server.server_id, status.data?.status || "unknown"] as const;
      })
    );

    setStatusMap(Object.fromEntries(statusEntries));
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadServers();
    }, [loadServers])
  );

  return (
    <Screen>
      <View style={styles.header}>
        <SectionHeader title="My Servers" subtitle="方塊指揮艦隊" />
        <Pressable style={styles.refresh} onPress={loadServers}>
          <Text style={styles.refreshText}>{loading ? "..." : "Refresh"}</Text>
        </Pressable>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {servers.length === 0 && !loading ? (
        <Card>
          <Text style={styles.emptyTitle}>No servers yet</Text>
          <Text style={styles.emptyCopy}>前往 Create 建立你的第一個世界。</Text>
        </Card>
      ) : (
        <View style={styles.list}>
          {servers.map((server) => {
            const status = statusMap[server.server_id] || "unknown";
            const tone = status === "running" ? "running" : status === "stopped" ? "stopped" : "neutral";
            return (
              <Pressable
                key={server.server_id}
                onPress={() =>
                  router.push({
                    pathname: "/(tabs)/servers/[serverId]",
                    params: { serverId: server.server_id, name: server.display_name },
                  })
                }
              >
                <Card>
                  <View style={styles.cardTop}>
                    <View style={styles.cardTitleRow}>
                      <PixelIconServer size={20} />
                      <Text style={styles.cardTitle}>{server.display_name}</Text>
                    </View>
                    <Pill
                      label={status}
                      tone={tone as "running" | "stopped" | "neutral"}
                      flicker={status === "running"}
                    />
                  </View>
                  <Text style={styles.cardMeta}>ID: {server.server_id}</Text>
                  <Text style={styles.cardMeta}>Created: {formatDate(server.created_at)}</Text>
                </Card>
              </Pressable>
            );
          })}
        </View>
      )}
    </Screen>
  );
}

const createStyles = (theme: ReturnType<typeof useTheme>["theme"]) =>
  StyleSheet.create({
    header: {
      paddingTop: theme.spacing.xxl,
      gap: theme.spacing.sm,
      marginBottom: theme.spacing.lg,
    },
    refresh: {
      alignSelf: "flex-start",
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
      borderWidth: theme.border.width,
      borderColor: theme.colors.borderStrong,
      backgroundColor: theme.colors.panelAlt,
    },
    refreshText: {
      color: theme.colors.text,
      fontFamily: theme.fonts.pixel,
      fontSize: 12,
      letterSpacing: 1,
      textTransform: "uppercase",
    },
    error: {
      color: theme.colors.danger,
      fontFamily: theme.fonts.pixel,
      marginBottom: theme.spacing.md,
    },
    list: {
      gap: theme.spacing.md,
    },
    cardTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      gap: theme.spacing.md,
    },
    cardTitleRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.sm,
    },
    cardTitle: {
      color: theme.colors.text,
      fontFamily: theme.fonts.pixel,
      fontSize: 18,
      letterSpacing: 0.8,
    },
    cardMeta: {
      color: theme.colors.muted,
      fontFamily: theme.fonts.pixel,
      fontSize: 13,
    },
    emptyTitle: {
      color: theme.colors.text,
      fontFamily: theme.fonts.pixel,
      fontSize: 18,
    },
    emptyCopy: {
      color: theme.colors.muted,
      fontFamily: theme.fonts.pixel,
      fontSize: 14,
      marginTop: theme.spacing.xs,
    },
  });
