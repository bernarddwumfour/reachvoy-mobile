import { useState } from "react";
import { Link, useLocalSearchParams } from "expo-router";
import { View } from "react-native";
import Toast from "react-native-toast-message";
import { MailCheck } from "lucide-react-native";
import { Screen } from "@/components/Screen";
import { AuthHeader } from "@/components/AuthHeader";
import { AuthFooter } from "@/components/AuthFooter";
import { AuthTitle } from "@/components/AuthTitle";
import { Button } from "@/components/Button";
import { Text } from "@/components/Text";
import { apiClient, apiMessage } from "@/api/client";
import { ENDPOINTS } from "@/api/endpoints";
import type { ApiResponse } from "@/types";

export default function VerificationLinkSent() {
  const params = useLocalSearchParams<{ email?: string }>();
  const email = typeof params.email === "string" ? params.email : "";
  const [resending, setResending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleResend = async () => {
    if (!email) return;
    setResending(true);
    try {
      const response = await apiClient.post<ApiResponse>(
        ENDPOINTS.auth.resendVerification,
        { email },
      );
      setMessage(
        response.data.message ??
          "If your email exists and is not verified, you will receive a verification email shortly",
      );
    } catch (err) {
      Toast.show({ type: "error", text1: apiMessage(err, "Unable to resend email") });
    } finally {
      setResending(false);
    }
  };

  return (
    <Screen>
      <AuthHeader />
      <View className="flex-1 justify-center gap-4 pb-20">
        <AuthTitle icon={<MailCheck size={26} color="#059669" />} title="Check your inbox" />
        <Text variant="subtitle" className="text-center text-sm leading-6">
          We sent a verification link to{" "}
          <Text variant="label" className="text-sm">
            {email || "your email"}
          </Text>
          . Click it to activate your account.
        </Text>
        {message ? (
          <Text variant="subtitle" className="text-center text-sm">
            {message}
          </Text>
        ) : null}
        <View className="mt-2 items-center gap-3">
          <Button
            label="Resend verification email"
            variant="secondary"
            loading={resending}
            disabled={resending || !email}
            onPress={handleResend}
          />
          <Link href="/(auth)/login" asChild>
            <Text variant="label" className="text-sm text-primary underline">
              Back to login
            </Text>
          </Link>
        </View>
      </View>
      <AuthFooter />
    </Screen>
  );
}
