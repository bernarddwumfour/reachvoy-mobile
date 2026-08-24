import { useState } from "react";
import { Link, router } from "expo-router";
import { Pressable, View } from "react-native";
import Toast from "react-native-toast-message";
import { ArrowLeft, CheckCircle2, Mail } from "lucide-react-native";
import { Screen } from "@/components/Screen";
import { AuthHeader } from "@/components/AuthHeader";
import { AuthFooter } from "@/components/AuthFooter";
import { AuthTitle } from "@/components/AuthTitle";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import { Text } from "@/components/Text";
import { apiClient, apiMessage } from "@/api/client";
import { ENDPOINTS } from "@/api/endpoints";
import type { ApiResponse } from "@/types";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email address.");
      return;
    }
    setError(undefined);
    setLoading(true);
    try {
      await apiClient.post<ApiResponse>(ENDPOINTS.auth.forgotPassword, { email });
      setSent(true);
    } catch (err) {
      Toast.show({
        type: "error",
        text1: apiMessage(err, "Unable to send reset link"),
      });
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <Screen>
        <AuthHeader />
        <View className="flex-1 justify-center gap-5 pb-20">
          <AuthTitle
            tone="success"
            icon={<CheckCircle2 size={26} color="#10b981" />}
            title="Check your email"
            subtitle="If an account exists for that address, we sent a one-hour password reset link to it."
          />
          <Button
            label="Return to login"
            variant="secondary"
            onPress={() => router.replace("/(auth)/login")}
          />
        </View>
        <AuthFooter />
      </Screen>
    );
  }

  return (
    <Screen>
      <AuthHeader />
      <View className="flex-1 justify-center gap-5 pb-20">
        <AuthTitle
          icon={<Mail size={21} color="#059669" />}
          title="Forgot your password?"
          subtitle="Enter your email and we'll send you a reset link."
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
          error={error}
        />
        <Button label="Send reset link" loading={loading} disabled={loading} onPress={submit} />
        <Link href="/(auth)/login" asChild>
          <Pressable className="flex-row items-center justify-center gap-2">
            <ArrowLeft size={14} color="#64748b" />
            <Text variant="subtitle" className="text-sm">
              Back to login
            </Text>
          </Pressable>
        </Link>
      </View>
      <AuthFooter />
    </Screen>
  );
}
