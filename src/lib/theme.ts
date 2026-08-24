import * as SecureStore from "expo-secure-store";
export type ThemePreference = "light" | "dark" | "system";
export async function getThemePreference(): Promise<ThemePreference> {
  return (
    ((await SecureStore.getItemAsync(
      "socialssync.theme",
    )) as ThemePreference | null) ?? "system"
  );
}
export const setThemePreference = (value: ThemePreference) =>
  SecureStore.setItemAsync("socialssync.theme", value);
