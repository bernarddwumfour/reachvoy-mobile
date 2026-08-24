import { useState } from "react";

import { Link, router } from "expo-router";
import { View } from "react-native";
import Toast from "react-native-toast-message";
import { Screen } from "@/components/Screen";
import { AuthHeader } from "@/components/AuthHeader";
import { AuthFooter } from "@/components/AuthFooter";
import { AuthTitle } from "@/components/AuthTitle";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import { Text } from "@/components/Text";
import { PasswordStrength } from "@/components/PasswordStrength";
import { apiClient, apiMessage } from "@/api/client";
import { ENDPOINTS } from "@/api/endpoints";
import type { ApiResponse, AuthSession } from "@/types";
import { useAuth } from "@/providers/AuthProvider";

type Errors = Partial<
  Record<"displayName" | "email" | "password" | "confirmPassword", string>
>;

// Same rules as the web signup zod schema, checked in the same order so the
// surfaced message matches.
function validate(values: {
  displayName: string;
  email: string;
  password: string;
  confirmPassword: string;
}): Errors {
  const errors: Errors = {};
  if (values.displayName.trim().length < 2)
    errors.displayName = "Name must be at least 2 characters.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))
    errors.email = "Enter a valid email address.";
  if (values.password.length < 8)
    errors.password = "Password must be at least 8 characters.";
  else if (!/[A-Z]/.test(values.password))
    errors.password = "Must contain an uppercase letter.";
  else if (!/[a-z]/.test(values.password))
    errors.password = "Must contain a lowercase letter.";
  else if (!/\d/.test(values.password))
    errors.password = "Must contain a digit.";
  else if (!/[!@#$%^&*(),.?":{}|<>]/.test(values.password))
    errors.password = "Must contain a special character.";
  if (values.confirmPassword !== values.password)
    errors.confirmPassword = "Passwords do not match.";
  return errors;
}

export default function Register() {
  const auth = useAuth();
  const [displayName, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const found = validate({ displayName, email, password, confirmPassword });
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setLoading(true);
    try {
      const response = await apiClient.post<ApiResponse<AuthSession>>(
        ENDPOINTS.auth.register,
        { displayName, email, password },
      );
      if (!response.data.data) throw new Error("Invalid registration response");
      await auth.login(response.data.data);
      router.replace("/(app)");
    } catch (error) {
      Toast.show({
        type: "error",
        text1: apiMessage(error, "Unable to create account"),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <AuthHeader />
      <View className="gap-5 pb-8">
        <AuthTitle
          title="Create your account"
          subtitle="Connect your platforms and manage them from one place."
        />
        <Input
          label="Name"
          placeholder="Jane Doe"
          value={displayName}
          onChangeText={setName}
          error={errors.displayName}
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
          error={errors.email}
        />
        <View className="gap-2">
          <Input
            label="Password"
            placeholder="Min. 8 characters"
            isPassword
            value={password}
            onChangeText={setPassword}
            error={errors.password}
          />
          <PasswordStrength password={password} />
        </View>
        <Input
          label="Confirm password"
          placeholder="Re-enter your password"
          isPassword
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          error={errors.confirmPassword}
        />
        <Button
          label="Create account"
          loading={loading}
          disabled={loading}
          onPress={submit}
        />
        <View className="flex-row justify-center gap-1">
          <Text variant="subtitle">Already have an account?</Text>
          <Link href="/(auth)/login" asChild>
            <Text variant="label" className="text-primary  pt-1">
              Sign in
            </Text>
          </Link>
        </View>
      </View>
      <AuthFooter />
    </Screen>
  );
}
