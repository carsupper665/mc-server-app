import { useEffect } from "react";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import { VT323_400Regular } from "@expo-google-fonts/vt323";
import { AuthProvider, useAuth } from "../lib/auth";
import { ThemeProvider, useTheme } from "../lib/theme";

function RootNavigator() {
  const { status } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") {
      return;
    }

    const inAuthGroup = segments[0] === "(auth)";

    if (status === "needsVerify") {
      if (!inAuthGroup || segments[1] !== "verify") {
        router.replace("/(auth)/verify");
      }
      return;
    }

    if (status === "signedOut" && !inAuthGroup) {
      router.replace("/(auth)/login");
      return;
    }

    if (status === "signedIn" && inAuthGroup) {
      router.replace("/(tabs)/servers");
    }
  }, [status, segments, router]);

  return <Stack screenOptions={{ headerShown: false }} />;
}

function AppShell() {
  const { theme } = useTheme();

  return (
    <>
      <StatusBar style={theme.name === "dark" ? "light" : "dark"} />
      <RootNavigator />
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    VT323_400Regular,
  });

  if (!fontsLoaded) {
    return null;
  }

  return (
    <ThemeProvider>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </ThemeProvider>
  );
}
