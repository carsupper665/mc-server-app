import { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Field } from "../../components/Field";
import { PixelIconPlus } from "../../components/PixelIcons";
import { Screen } from "../../components/Screen";
import { SectionHeader } from "../../components/SectionHeader";
import { Select } from "../../components/Select";
import { useTheme } from "../../lib/theme";
import * as api from "../../lib/api";

export default function CreateServerScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [serverType, setServerType] = useState<"Fabric" | "Vanilla">("Fabric");
  const [fabricVersions, setFabricVersions] = useState<string[]>([]);
  const [vanillaVersions, setVanillaVersions] = useState<string[]>([]);
  const [serverVer, setServerVer] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [fabricLoader, setFabricLoader] = useState("");
  const [fabricInstaller, setFabricInstaller] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [success, setSuccess] = useState<string | undefined>();

  useEffect(() => {
    const loadVersions = async () => {
      const fabric = await api.getFabricVersions();
      if (fabric.ok && fabric.data) {
        setFabricVersions(fabric.data.versions);
      }
      const vanilla = await api.getVanillaVersions();
      if (vanilla.ok && vanilla.data) {
        setVanillaVersions(Object.keys(vanilla.data.versions).sort().reverse());
      }
    };
    void loadVersions();
  }, []);

  useEffect(() => {
    const options = serverType === "Fabric" ? fabricVersions : vanillaVersions;
    if (options.length && !options.includes(serverVer)) {
      setServerVer(options[0]);
    }
  }, [serverType, fabricVersions, vanillaVersions, serverVer]);

  const versionOptions = useMemo(() => {
    const list = serverType === "Fabric" ? fabricVersions : vanillaVersions;
    return list.map((ver) => ({ label: ver, value: ver }));
  }, [serverType, fabricVersions, vanillaVersions]);

  const submit = async () => {
    if (!displayName.trim() || !serverVer) {
      return;
    }
    setBusy(true);
    setError(undefined);
    setSuccess(undefined);

    const result = await api.createServer({
      server_type: serverType,
      server_ver: serverVer,
      fabric_loader: fabricLoader.trim(),
      fabric_installer: fabricInstaller.trim(),
      display_name: displayName.trim(),
    });

    if (result.ok && result.data?.server_id) {
      setSuccess(`Server created: ${result.data.server_id}`);
      setDisplayName("");
      router.replace("/(tabs)/servers");
    } else {
      setError(result.error || "Failed to create server.");
    }

    setBusy(false);
  };

  return (
    <Screen>
      <View style={styles.header}>
        <SectionHeader title="Create Server" subtitle="方塊裝配工坊" />
      </View>

      <Card>
        <View style={styles.cardBody}>
          <Text style={styles.label}>Server Type</Text>
          <View style={styles.segmented}>
            {(["Fabric", "Vanilla"] as const).map((type) => (
              <Pressable
                key={type}
                onPress={() => setServerType(type)}
                style={[styles.segment, serverType === type && styles.segmentActive]}
              >
                <Text
                  style={[styles.segmentText, serverType === type && styles.segmentTextActive]}
                >
                  {type}
                </Text>
              </Pressable>
            ))}
          </View>

          <Select
            label="Server Version"
            value={serverVer}
            placeholder="Choose a version"
            options={versionOptions}
            onChange={setServerVer}
          />

          <Field
            label="Display Name"
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="My Realm"
          />

          {serverType === "Fabric" ? (
            <View style={styles.fabricBlock}>
              <Field
                label="Fabric Loader (optional)"
                value={fabricLoader}
                onChangeText={setFabricLoader}
                placeholder="Leave blank for latest"
              />
              <Field
                label="Fabric Installer (optional)"
                value={fabricInstaller}
                onChangeText={setFabricInstaller}
                placeholder="Leave blank for latest"
              />
            </View>
          ) : null}

          {error ? <Text style={styles.error}>{error}</Text> : null}
          {success ? <Text style={styles.success}>{success}</Text> : null}
          <Button
            title={busy ? "Creating" : "Forge Server"}
            onPress={submit}
            loading={busy}
            disabled={!displayName.trim() || !serverVer}
            icon={<PixelIconPlus size={16} />}
            variant="accent"
          />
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
    },
    cardBody: {
      gap: theme.spacing.md,
    },
    label: {
      color: theme.colors.muted,
      fontFamily: theme.fonts.pixel,
      fontSize: 12,
      letterSpacing: 1,
      textTransform: "uppercase",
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
    segmentTextActive: {
      color: theme.colors.bg,
    },
    fabricBlock: {
      gap: theme.spacing.md,
    },
    error: {
      color: theme.colors.danger,
      fontFamily: theme.fonts.pixel,
      fontSize: 14,
    },
    success: {
      color: theme.colors.success,
      fontFamily: theme.fonts.pixel,
      fontSize: 14,
    },
  });
