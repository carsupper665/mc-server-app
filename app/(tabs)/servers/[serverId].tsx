import { useCallback, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useFocusEffect, useLocalSearchParams } from "expo-router";
import { Button } from "../../../components/Button";
import { Card } from "../../../components/Card";
import { ChunkBar } from "../../../components/ChunkBar";
import { Field } from "../../../components/Field";
import { Pill } from "../../../components/Pill";
import {
  PixelIconBackup,
  PixelIconPower,
  PixelIconTerminal,
  PixelIconUpload,
} from "../../../components/PixelIcons";
import { Screen } from "../../../components/Screen";
import { SectionHeader } from "../../../components/SectionHeader";
import { formatBytes, formatPercent } from "../../../lib/format";
import { useTheme } from "../../../lib/theme";
import * as api from "../../../lib/api";
import type { Snapshot } from "../../../lib/types";

export default function ServerDetailScreen() {
  const params = useLocalSearchParams<{ serverId?: string; name?: string }>();
  const serverId = typeof params.serverId === "string" ? params.serverId : "";
  const displayName = typeof params.name === "string" ? params.name : serverId;

  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [status, setStatus] = useState<string>("unknown");
  const [usage, setUsage] = useState<Snapshot | undefined>();
  const [logText, setLogText] = useState<string>("");
  const [command, setCommand] = useState<string>("");
  const [backups, setBackups] = useState<string[]>([]);
  const [properties, setProperties] = useState<string>("");
  const [error, setError] = useState<string | undefined>();
  const [actionBusy, setActionBusy] = useState(false);

  const statusTone = useMemo(() => {
    if (status === "running") return "running";
    if (status === "stopped") return "stopped";
    return "neutral";
  }, [status]);

  const loadStatusUsage = async () => {
    const [statusRes, usageRes] = await Promise.all([
      api.getServerStatus(serverId),
      api.getServerUsage(serverId),
    ]);

    if (statusRes.ok && statusRes.data) {
      setStatus(statusRes.data.status);
    }
    if (usageRes.ok && usageRes.data) {
      setUsage(usageRes.data.usage);
    }
  };

  const loadLog = async () => {
    const res = await api.getServerLog(serverId);
    if (res.ok && res.data?.logs !== undefined) {
      setLogText(res.data.logs);
    }
  };

  const loadBackups = async () => {
    const res = await api.listBackups(serverId);
    if (res.ok && res.data) {
      setBackups(res.data.backups || []);
    }
  };

  const loadProperties = async () => {
    const res = await api.getServerProperties(serverId);
    if (res.ok && res.data?.property !== undefined) {
      setProperties(res.data.property);
    }
  };

  useFocusEffect(
    useCallback(() => {
      if (!serverId) return;
      setError(undefined);
      void loadStatusUsage();
      void loadLog();
      void loadBackups();

      const logTimer = setInterval(loadLog, 2000);
      const statusTimer = setInterval(loadStatusUsage, 5000);
      return () => {
        clearInterval(logTimer);
        clearInterval(statusTimer);
      };
    }, [serverId])
  );

  const runAction = async (action: () => Promise<unknown>) => {
    setActionBusy(true);
    setError(undefined);
    try {
      await action();
    } catch (err) {
      setError((err as Error).message || "Action failed.");
    } finally {
      setActionBusy(false);
    }
  };

  const startServer = () =>
    runAction(async () => {
      const res = await api.startServer(serverId);
      if (!res.ok) {
        throw new Error(res.error || "Failed to start server.");
      }
      await loadStatusUsage();
    });

  const stopServer = () =>
    runAction(async () => {
      const res = await api.stopServer(serverId);
      if (!res.ok) {
        throw new Error(res.error || "Failed to stop server.");
      }
      await loadStatusUsage();
    });

  const sendCommand = () =>
    runAction(async () => {
      if (!command.trim()) return;
      const res = await api.sendCommand(serverId, command.trim());
      if (!res.ok) {
        throw new Error(res.error || "Command failed.");
      }
      setCommand("");
    });

  const backupNow = () =>
    runAction(async () => {
      const res = await api.backupServer(serverId);
      if (!res.ok) {
        throw new Error(res.error || "Backup failed.");
      }
      await loadBackups();
    });

  const rollback = (fileName: string) =>
    runAction(async () => {
      const res = await api.recoverBackup(serverId, fileName);
      if (!res.ok) {
        throw new Error(res.error || "Rollback failed.");
      }
    });

  const uploadProperties = () =>
    runAction(async () => {
      if (!properties.trim()) return;
      const res = await api.uploadServerProperties(serverId, properties);
      if (!res.ok) {
        throw new Error(res.error || "Upload failed.");
      }
    });

  return (
    <Screen>
      <View style={styles.header}>
        <SectionHeader title={displayName || "Server"} subtitle={serverId} />
        <Pill
          label={status}
          tone={statusTone as "running" | "stopped" | "neutral"}
          flicker={status === "running"}
        />
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Card>
        <View style={styles.cardBody}>
          <View style={styles.cardHeader}>
            <PixelIconPower size={20} />
            <Text style={styles.cardTitle}>Status</Text>
          </View>
          <View style={styles.metric}>
            <View style={styles.metricHeader}>
              <Text style={styles.metricLabel}>CPU</Text>
              <Text style={styles.metricValue}>{formatPercent(usage?.cpu_percent)}</Text>
            </View>
            <ChunkBar value={usage?.cpu_percent || 0} max={100} />
          </View>
          <View style={styles.metric}>
            <View style={styles.metricHeader}>
              <Text style={styles.metricLabel}>Memory</Text>
              <Text style={styles.metricValue}>{formatBytes(usage?.vms_bytes)}</Text>
            </View>
            <ChunkBar
              value={usage?.vms_bytes || 0}
              max={4 * 1024 * 1024 * 1024}
              color={theme.colors.accent}
            />
          </View>
          <View style={styles.metricHeader}>
            <Text style={styles.metricLabel}>Threads</Text>
            <Text style={styles.metricValue}>{usage?.threads ?? "--"}</Text>
          </View>
          <View style={styles.actionRow}>
            <View style={styles.actionCell}>
              <Button title="Start" onPress={startServer} disabled={actionBusy} variant="accent" />
            </View>
            <View style={styles.actionCell}>
              <Button title="Stop" onPress={stopServer} variant="ghost" disabled={actionBusy} />
            </View>
          </View>
        </View>
      </Card>

      <Card>
        <View style={styles.cardBody}>
          <View style={styles.cardHeader}>
            <PixelIconTerminal size={20} />
            <Text style={styles.cardTitle}>Live Log (2s)</Text>
          </View>
          <View style={styles.logBox}>
            <ScrollView>
              <Text style={styles.logText}>{logText || "No log output yet."}</Text>
            </ScrollView>
          </View>
        </View>
      </Card>

      <Card>
        <View style={styles.cardBody}>
          <Text style={styles.cardTitle}>Command</Text>
          <View style={styles.commandRow}>
            <TextInput
              value={command}
              onChangeText={setCommand}
              placeholder="say hello"
              placeholderTextColor={theme.colors.muted}
              style={styles.commandInput}
            />
            <Pressable style={styles.commandButton} onPress={sendCommand}>
              <Text style={styles.commandText}>Send</Text>
            </Pressable>
          </View>
        </View>
      </Card>

      <Card>
        <View style={styles.cardBody}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.cardHeader}>
              <PixelIconBackup size={20} />
              <Text style={styles.cardTitle}>Backups</Text>
            </View>
            <Pressable style={styles.refreshSmall} onPress={loadBackups}>
              <Text style={styles.refreshText}>Refresh</Text>
            </Pressable>
          </View>
          <Button title="Create Backup" onPress={backupNow} disabled={actionBusy} />
          <View style={styles.backupList}>
            {backups.length === 0 ? (
              <Text style={styles.emptyCopy}>No backups yet.</Text>
            ) : (
              backups.map((backup) => (
                <View key={backup} style={styles.backupRow}>
                  <Text style={styles.backupName}>{backup}</Text>
                  <Pressable style={styles.rollbackButton} onPress={() => rollback(backup)}>
                    <Text style={styles.rollbackText}>Rollback</Text>
                  </Pressable>
                </View>
              ))
            )}
          </View>
        </View>
      </Card>

      <Card>
        <View style={styles.cardBody}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.cardHeader}>
              <PixelIconUpload size={20} />
              <Text style={styles.cardTitle}>server.properties</Text>
            </View>
            <Pressable style={styles.refreshSmall} onPress={loadProperties}>
              <Text style={styles.refreshText}>Load</Text>
            </Pressable>
          </View>
          <Field
            label="Properties"
            value={properties}
            onChangeText={setProperties}
            placeholder="key=value"
            multiline
            numberOfLines={8}
            autoCapitalize="none"
          />
          <Button title="Upload Properties" onPress={uploadProperties} disabled={actionBusy} />
        </View>
      </Card>

      <Card>
        <View style={styles.cardBody}>
          <Text style={styles.dangerTitle}>Danger Zone</Text>
          <Text style={styles.emptyCopy}>
            Delete server is not wired in the backend yet. This button is disabled for now.
          </Text>
          <Button title="Delete Server" onPress={() => {}} variant="danger" disabled />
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
    error: {
      color: theme.colors.danger,
      fontFamily: theme.fonts.pixel,
      marginBottom: theme.spacing.md,
    },
    cardBody: {
      gap: theme.spacing.md,
    },
    cardHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.sm,
    },
    cardHeaderRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    cardTitle: {
      color: theme.colors.text,
      fontFamily: theme.fonts.pixel,
      fontSize: 18,
      letterSpacing: 0.6,
      textTransform: "uppercase",
    },
    metric: {
      gap: theme.spacing.xs,
    },
    metricHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
    },
    metricLabel: {
      color: theme.colors.muted,
      fontFamily: theme.fonts.pixel,
      fontSize: 14,
      letterSpacing: 0.6,
      textTransform: "uppercase",
    },
    metricValue: {
      color: theme.colors.text,
      fontFamily: theme.fonts.pixel,
      fontSize: 14,
    },
    actionRow: {
      flexDirection: "row",
      gap: theme.spacing.md,
    },
    actionCell: {
      flex: 1,
    },
    logBox: {
      borderWidth: theme.border.width,
      borderColor: theme.colors.borderStrong,
      backgroundColor: theme.colors.panelAlt,
      padding: theme.spacing.md,
      minHeight: 180,
    },
    logText: {
      color: theme.colors.text,
      fontFamily: theme.fonts.mono,
      fontSize: 16,
      lineHeight: 20,
    },
    commandRow: {
      flexDirection: "row",
      gap: theme.spacing.sm,
      alignItems: "center",
      borderWidth: theme.border.width,
      borderColor: theme.colors.borderStrong,
      backgroundColor: theme.colors.panelAlt,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    commandInput: {
      flex: 1,
      color: theme.colors.text,
      fontFamily: theme.fonts.mono,
      fontSize: 16,
    },
    commandButton: {
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 4,
      borderWidth: theme.border.width,
      borderColor: theme.colors.borderStrong,
    },
    commandText: {
      color: theme.colors.text,
      fontFamily: theme.fonts.pixel,
      fontSize: 14,
      textTransform: "uppercase",
    },
    refreshSmall: {
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 4,
      borderWidth: theme.border.width,
      borderColor: theme.colors.borderStrong,
      backgroundColor: theme.colors.panelAlt,
    },
    refreshText: {
      color: theme.colors.text,
      fontFamily: theme.fonts.pixel,
      fontSize: 12,
      textTransform: "uppercase",
    },
    backupList: {
      gap: theme.spacing.sm,
    },
    backupRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingVertical: 6,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    backupName: {
      color: theme.colors.text,
      fontFamily: theme.fonts.pixel,
      fontSize: 14,
    },
    rollbackButton: {
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 2,
      borderWidth: theme.border.width,
      borderColor: theme.colors.danger,
      backgroundColor: "rgba(255, 95, 109, 0.2)",
    },
    rollbackText: {
      color: theme.colors.text,
      fontFamily: theme.fonts.pixel,
      fontSize: 12,
      textTransform: "uppercase",
    },
    emptyCopy: {
      color: theme.colors.muted,
      fontFamily: theme.fonts.pixel,
      fontSize: 14,
    },
    dangerTitle: {
      color: theme.colors.danger,
      fontFamily: theme.fonts.pixel,
      fontSize: 18,
      textTransform: "uppercase",
    },
  });
