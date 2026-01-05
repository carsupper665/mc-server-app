import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Platform, useColorScheme } from "react-native";
import * as SecureStore from "expo-secure-store";

export type ThemeName = "dark" | "light";

type ThemeColors = {
  bg: string;
  panel: string;
  panelAlt: string;
  text: string;
  muted: string;
  accent: string;
  accentAlt: string;
  border: string;
  borderStrong: string;
  glow: string;
  danger: string;
  warning: string;
  success: string;
  shadow: string;
  pixelDust: string;
  pixelDustAlt: string;
};

type Theme = {
  name: ThemeName;
  colors: ThemeColors;
  fonts: {
    pixel: string;
    mono: string;
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
  };
  sizes: {
    pixel: number;
    icon: number;
    iconLg: number;
  };
  border: {
    width: number;
    radius: number;
  };
  shadow: {
    hard: {
      shadowColor: string;
      shadowOpacity: number;
      shadowRadius: number;
      shadowOffset: { width: number; height: number };
      elevation: number;
    };
  };
};

const baseSpacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

const baseTheme = {
  fonts: {
    pixel: "VT323_400Regular",
    mono: "VT323_400Regular",
  },
  spacing: baseSpacing,
  sizes: {
    pixel: 4,
    icon: 18,
    iconLg: 24,
  },
  border: {
    width: 2,
    radius: 0,
  },
};

const darkColors: ThemeColors = {
  bg: "#121212",
  panel: "#1b1b1b",
  panelAlt: "#222222",
  text: "#f4efe6",
  muted: "#b3ada5",
  accent: "#9b5cff",
  accentAlt: "#39ff88",
  border: "#2e2a36",
  borderStrong: "#433c52",
  glow: "rgba(155, 92, 255, 0.4)",
  danger: "#ff5f6d",
  warning: "#ffb347",
  success: "#39ff88",
  shadow: "#050505",
  pixelDust: "rgba(155, 92, 255, 0.12)",
  pixelDustAlt: "rgba(57, 255, 136, 0.1)",
};

const lightColors: ThemeColors = {
  bg: "#FFF9F5",
  panel: "#fff1eb",
  panelAlt: "#fff7f1",
  text: "#3b2a20",
  muted: "#6b4f3f",
  accent: "#ff9ecb",
  accentAlt: "#b07b5a",
  border: "#caa387",
  borderStrong: "#a8785b",
  glow: "rgba(255, 158, 203, 0.35)",
  danger: "#d6584c",
  warning: "#c48a3a",
  success: "#4bba6b",
  shadow: "#cdb7a8",
  pixelDust: "rgba(255, 158, 203, 0.18)",
  pixelDustAlt: "rgba(176, 123, 90, 0.12)",
};

const STORAGE_KEY = "mc_theme";

function buildTheme(name: ThemeName): Theme {
  const colors = name === "dark" ? darkColors : lightColors;
  return {
    name,
    colors,
    ...baseTheme,
    shadow: {
      hard: {
        shadowColor: colors.shadow,
        shadowOpacity: name === "dark" ? 0.4 : 0.2,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 4 },
        elevation: 6,
      },
    },
  };
}

type ThemeContextValue = {
  theme: Theme;
  themeName: ThemeName;
  setTheme: (name: ThemeName) => void;
  toggleTheme: () => void;
  ready: boolean;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const defaultTheme: ThemeName = systemScheme === "dark" ? "dark" : "light";
  const [themeName, setThemeName] = useState<ThemeName>(defaultTheme);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    const loadTheme = async () => {
      if (Platform.OS === "web") {
        if (active) setReady(true);
        return;
      }
      const stored = await SecureStore.getItemAsync(STORAGE_KEY);
      if (active) {
        if (stored === "dark" || stored === "light") {
          setThemeName(stored);
        }
        setReady(true);
      }
    };
    void loadTheme();
    return () => {
      active = false;
    };
  }, []);

  const setTheme = useCallback((name: ThemeName) => {
    setThemeName(name);
    if (Platform.OS !== "web") {
      void SecureStore.setItemAsync(STORAGE_KEY, name);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(themeName === "dark" ? "light" : "dark");
  }, [setTheme, themeName]);

  const theme = useMemo(() => buildTheme(themeName), [themeName]);
  const value = useMemo(
    () => ({ theme, themeName, setTheme, toggleTheme, ready }),
    [theme, themeName, setTheme, toggleTheme, ready]
  );

  return createElement(ThemeContext.Provider, { value }, children);
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
}
