import AsyncStorage from "@react-native-async-storage/async-storage";

export type ThemeMode = "dark" | "light";

const THEME_KEY = "cinescope-theme";

export async function loadTheme(): Promise<ThemeMode> {
  const value = await AsyncStorage.getItem(THEME_KEY);
  return value === "light" ? "light" : "dark";
}

export async function saveTheme(mode: ThemeMode): Promise<void> {
  await AsyncStorage.setItem(THEME_KEY, mode);
}
