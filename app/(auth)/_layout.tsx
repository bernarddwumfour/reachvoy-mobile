import { Redirect, Stack } from "expo-router";
import { useAuth } from "@/providers/AuthProvider";
export default function AuthLayout() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? (
    <Redirect href="/(app)" />
  ) : (
    <Stack screenOptions={{ headerShown: false }} />
  );
}
