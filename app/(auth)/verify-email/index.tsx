import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { CheckCircle2, MailWarning } from "lucide-react-native";
import { Screen } from "@/components/Screen";
import { AuthHeader } from "@/components/AuthHeader";
import { AuthFooter } from "@/components/AuthFooter";
import { AuthTitle } from "@/components/AuthTitle";
import { Button } from "@/components/Button";
import { apiClient, apiMessage } from "@/api/client";
import { ENDPOINTS } from "@/api/endpoints";
import type { ApiResponse } from "@/types";

type Status = "verifying" | "success" | "error";

export default function VerifyEmail() {
  const params = useLocalSearchParams<{ token?: string }>();
  const token = typeof params.token === "string" ? params.token : "";
  const [status, setStatus] = useState<Status>(token ? "verifying" : "error");
  const [message, setMessage] = useState(
    token
      ? "Confirming your email address…"
      : "This verification link is missing its token.",
  );
  const hasRun = useRef(false);

  useEffect(() => {
    if (!token || hasRun.current) return;
    hasRun.current = true;
    apiClient
      .get<ApiResponse<{ email: string; emailVerified: boolean }>>(
        `${ENDPOINTS.auth.verifyEmail}/${token}`,
      )
      .then((response) => {
        setStatus("success");
        setMessage(response.data.message ?? "Email verified successfully");
      })
      .catch((error) => {
        setStatus("error");
        setMessage(apiMessage(error, "We could not verify this email address."));
      });
  }, [token]);

  const icon =
    status === "verifying" ? (
      <ActivityIndicator size="small" color="#059669" />
    ) : status === "success" ? (
      <CheckCircle2 size={27} color="#10b981" />
    ) : (
      <MailWarning size={27} color="#f59e0b" />
    );

  return (
    <Screen>
      <AuthHeader />
      <View className="flex-1 justify-center gap-5 pb-20">
        <AuthTitle
          tone={status === "success" ? "success" : status === "error" ? "warning" : "primary"}
          icon={icon}
          title={
            status === "verifying"
              ? "Verifying your email"
              : status === "success"
                ? "Email verified"
                : "Verification failed"
          }
          subtitle={message}
        />
        {status !== "verifying" && (
          <Button label="Continue to login" onPress={() => router.replace("/(auth)/login")} />
        )}
      </View>
      <AuthFooter />
    </Screen>
  );
}
