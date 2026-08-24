import "../global.css";
import { useEffect, useRef, useState } from "react";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useColorScheme } from "nativewind";
import { useFonts } from "expo-font";
import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
} from "@expo-google-fonts/manrope";
import { SpaceGrotesk_700Bold } from "@expo-google-fonts/space-grotesk";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { QueryProvider } from "@/providers/QueryProvider";
import { AuthProvider, useAuth } from "@/providers/AuthProvider";
import { getThemePreference } from "@/lib/theme";
import { toastConfig } from "@/lib/toast";
SplashScreen.preventAutoHideAsync().catch(() => {});
function Navigator() {
  const { isLoading } = useAuth();
  const { colorScheme, setColorScheme } = useColorScheme();
  const once = useRef(false);
  const [themeReady, setThemeReady] = useState(false);
  const [fonts, fontError] = useFonts({
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    SpaceGrotesk_700Bold,
  });
  useEffect(() => {
    if (once.current) return;
    once.current = true;
    getThemePreference()
      .then(setColorScheme)
      .finally(() => setThemeReady(true));
  }, [setColorScheme]);
  const ready = !isLoading && themeReady && (fonts || Boolean(fontError));
  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);
  if (!ready) return null;
  return (
    <>
      <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}
function AppToast() {
  const insets = useSafeAreaInsets();
  return <Toast config={toastConfig} topOffset={insets.top + 12} />;
}
export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <QueryProvider>
        <AuthProvider>
          <Navigator />
        </AuthProvider>
      </QueryProvider>
      <AppToast />
    </SafeAreaProvider>
  );
}
