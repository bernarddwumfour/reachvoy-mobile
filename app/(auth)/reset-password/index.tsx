import { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { View } from "react-native";
import Toast from "react-native-toast-message";
import { CheckCircle2, KeyRound } from "lucide-react-native";
import { Screen } from "@/components/Screen";
import { AuthHeader } from "@/components/AuthHeader";
import { AuthFooter } from "@/components/AuthFooter";
import { AuthTitle } from "@/components/AuthTitle";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import { PasswordStrength } from "@/components/PasswordStrength";
import { apiClient, apiMessage } from "@/api/client";
import { ENDPOINTS } from "@/api/endpoints";
import type { ApiResponse } from "@/types";

type Errors = Partial<Record<"password" | "confirmPassword", string>>;

// Same password rules as web reset-password / signup, checked in order.
function validate(password: string, confirmPassword: string): Errors {
  const errors: Errors = {};
  if (password.length < 8) errors.password = "Password must be at least 8 characters.";
  else if (!/[A-Z]/.test(password)) errors.password = "Must contain an uppercase letter.";
  else if (!/[a-z]/.test(password)) errors.password = "Must contain a lowercase letter.";
  else if (!/\d/.test(password)) errors.password = "Must contain a digit.";
  else if (!/[!@#$%^&*(),.?":{}|<>]/.test(password))
    errors.password = "Must contain a special character.";
  if (confirmPassword !== password) errors.confirmPassword = "Passwords do not match.";
  return errors;
}

export default function ResetPassword() {
  const params = useLocalSearchParams<{ token?: string }>();
  const token = typeof params.token === "string" ? params.token : "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const [complete, setComplete] = useState(false);

  if (!token) {
    return (
      <Screen>
        <AuthHeader />
        <View className="flex-1 justify-center gap-5 pb-20">
          <AuthTitle
            title="Invalid or missing link"
            subtitle="This reset link is invalid or has expired. Request a new one."
          />
          <Button
            label="Request a new link"
            onPress={() => router.replace("/(auth)/forgot-password")}
          />
        </View>
        <AuthFooter />
      </Screen>
    );
  }

  if (complete) {
    return (
      <Screen>
        <AuthHeader />
        <View className="flex-1 justify-center gap-5 pb-20">
          <AuthTitle
            tone="success"
            icon={<CheckCircle2 size={30} color="#10b981" />}
            title="Password updated"
            subtitle="You can now sign in using your new password."
          />
          <Button label="Sign in" onPress={() => router.replace("/(auth)/login")} />
        </View>
        <AuthFooter />
      </Screen>
    );
  }

  const submit = async () => {
    const found = validate(password, confirmPassword);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setLoading(true);
    try {
      await apiClient.post<ApiResponse>(ENDPOINTS.auth.resetPassword, { token, password });
      setComplete(true);
    } catch (err) {
      Toast.show({ type: "error", text1: apiMessage(err, "Password reset failed") });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <AuthHeader />
      <View className="gap-5 pb-8">
        <AuthTitle
          icon={<KeyRound size={21} color="#059669" />}
          title="Set a new password"
          subtitle="Choose a strong password you haven't used before."
        />
        <View className="gap-2">
          <Input
            label="New password"
            isPassword
            value={password}
            onChangeText={setPassword}
            error={errors.password}
          />
          <PasswordStrength password={password} />
        </View>
        <Input
          label="Confirm password"
          isPassword
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          error={errors.confirmPassword}
        />
        <Button label="Update password" loading={loading} disabled={loading} onPress={submit} />
      </View>
      <AuthFooter />
    </Screen>
  );
}
