import { useState } from "react";

import { Link, router } from "expo-router";
import { View } from "react-native";
import { Screen } from "@/components/Screen";
import { AuthHeader } from "@/components/AuthHeader";
import { AuthFooter } from "@/components/AuthFooter";
import { AuthTitle } from "@/components/AuthTitle";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import { Text } from "@/components/Text";
import { apiClient, apiMessage } from "@/api/client";
import { ENDPOINTS } from "@/api/endpoints";
import type { ApiResponse, AuthSession } from "@/types";
import { useAuth } from "@/providers/AuthProvider";
import Toast from "react-native-toast-message";
export default function Login() {
  const auth = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async () => {
    setLoading(true);
    try {
      const response = await apiClient.post<ApiResponse<AuthSession>>(
        ENDPOINTS.auth.login,
        { email, password },
      );
      if (!response.data.data) throw new Error("Invalid login response");
      await auth.login(response.data.data);
      router.replace("/(app)");
    } catch (error) {
      Toast.show({
        type: "error",
        text1: apiMessage(error, "Unable to sign in"),
      });
    } finally {
      setLoading(false);
    }
  };
  return (
    <Screen>
      <AuthHeader />
      <View className="flex-1 justify-center gap-5 pb-20">
        <AuthTitle
          title="Welcome back"
          subtitle="Sign in to manage your connected platforms."
        />
        <Input
          label="Email"
          placeholder="you@example.com"
          keyboardType="email-address"
          autoComplete="email"
          autoCapitalize="none"
          autoCorrect={false}
          value={email}
          onChangeText={setEmail}
        />
        <View className="gap-2">
          <Input
            label="Password"
            placeholder="••••••••"
            isPassword
            value={password}
            onChangeText={setPassword}
          />
          <Link href="/(auth)/forgot-password" asChild>
            <Text variant="subtitle" className="self-end text-xs">
              Forgot password?
            </Text>
          </Link>
        </View>
        <Button
          label="Sign in"
          loading={loading}
          disabled={!email || !password}
          onPress={submit}
        />
        <View className="flex-row justify-center gap-1">
          <Text variant="subtitle">Don&apos;t have an account?</Text>
          <Link href="/(auth)/register" asChild>
            <Text variant="label" className="text-primary  pt-1">
              Create one
            </Text>
          </Link>
        </View>
      </View>
      <AuthFooter />
    </Screen>
  );
}
