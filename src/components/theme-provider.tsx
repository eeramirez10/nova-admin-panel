import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Theme = "light" | "dark" | "system";
export type ThemePreset = "neutral" | "stone" | "zinc" | "mauve" | "olive" | "mist" | "taupe";

type ThemeProviderProps = {
  children: ReactNode;
  defaultTheme?: Theme;
  defaultPreset?: ThemePreset;
  storageKey?: string;
  presetStorageKey?: string;
};

type ThemeProviderState = {
  theme: Theme;
  resolvedTheme: "light" | "dark";
  preset: ThemePreset;
  setTheme: (theme: Theme) => void;
  setPreset: (preset: ThemePreset) => void;
};

const ThemeProviderContext = createContext<ThemeProviderState | undefined>(undefined);

const MEDIA_QUERY = "(prefers-color-scheme: dark)";

function getSystemTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  return window.matchMedia(MEDIA_QUERY).matches ? "dark" : "light";
}

export function ThemeProvider({
  children,
  defaultTheme = "system",
  defaultPreset = "neutral",
  storageKey = "operations-admin-theme",
  presetStorageKey = "operations-admin-theme-preset"
}: ThemeProviderProps) {
  const [theme, setThemeState] = useState<Theme>(() => {
    if (typeof window === "undefined") return defaultTheme;
    const storedTheme = window.localStorage.getItem(storageKey) as Theme | null;
    return storedTheme ?? defaultTheme;
  });

  const [preset, setPresetState] = useState<ThemePreset>(() => {
    if (typeof window === "undefined") return defaultPreset;
    const storedPreset = window.localStorage.getItem(presetStorageKey) as ThemePreset | null;
    return storedPreset ?? defaultPreset;
  });

  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">(() =>
    theme === "system" ? getSystemTheme() : theme
  );

  useEffect(() => {
    const root = window.document.documentElement;
    const mediaQuery = window.matchMedia(MEDIA_QUERY);

    const applyTheme = (nextTheme: Theme) => {
      const systemTheme = getSystemTheme();
      const activeTheme = nextTheme === "system" ? systemTheme : nextTheme;

      root.classList.remove("light", "dark");
      root.classList.add(activeTheme);
      root.style.colorScheme = activeTheme;
      setResolvedTheme(activeTheme);
    };

    applyTheme(theme);

    const handleChange = () => {
      if (theme === "system") {
        applyTheme("system");
      }
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [theme]);

  useEffect(() => {
    const root = window.document.documentElement;
    root.dataset.theme = preset;
  }, [preset]);

  const setTheme = (nextTheme: Theme) => {
    window.localStorage.setItem(storageKey, nextTheme);
    setThemeState(nextTheme);
  };

  const setPreset = (nextPreset: ThemePreset) => {
    window.localStorage.setItem(presetStorageKey, nextPreset);
    setPresetState(nextPreset);
  };

  const value = useMemo(
    () => ({
      theme,
      resolvedTheme,
      preset,
      setTheme,
      setPreset
    }),
    [theme, resolvedTheme, preset]
  );

  return <ThemeProviderContext.Provider value={value}>{children}</ThemeProviderContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeProviderContext);

  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }

  return context;
}
