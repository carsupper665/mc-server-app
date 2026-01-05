import { Tabs } from "expo-router";
import { useMemo } from "react";
import { StyleSheet } from "react-native";
import { PixelIconCog, PixelIconPlus, PixelIconServer } from "../../components/PixelIcons";
import { useTheme } from "../../lib/theme";

export default function TabsLayout() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: theme.colors.accentAlt,
        tabBarInactiveTintColor: theme.colors.muted,
        tabBarLabelStyle: styles.label,
      }}
    >
      <Tabs.Screen
        name="servers"
        options={{
          title: "Servers",
          tabBarIcon: ({ color }) => <PixelIconServer size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="create"
        options={{
          title: "Create",
          tabBarIcon: ({ color }) => <PixelIconPlus size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ color }) => <PixelIconCog size={20} color={color} />,
        }}
      />
    </Tabs>
  );
}

const createStyles = (theme: ReturnType<typeof useTheme>["theme"]) =>
  StyleSheet.create({
    tabBar: {
      backgroundColor: theme.colors.panel,
      borderTopWidth: theme.border.width,
      borderTopColor: theme.colors.borderStrong,
      height: 72,
    },
    label: {
      fontFamily: theme.fonts.pixel,
      letterSpacing: 1,
      fontSize: 12,
      textTransform: "uppercase",
    },
  });
