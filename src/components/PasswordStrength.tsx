import { View } from "react-native";
import { Text } from "./Text";

// Mirrors the web PasswordStrength widget: score = number of satisfied rules
// (length, upper, lower, digit, special), rendered as 5 segments + a label.
const LABELS = ["Weak", "Weak", "Fair", "Good", "Strong", "Excellent"];
const COLORS = ["#d4d4d8", "#f43f5e", "#f97316", "#facc15", "#0A66C2", "#10b981"];

export function getPasswordStrength(password: string) {
  if (!password) return 0;
  return [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[a-z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;
}

export function PasswordStrength({ password }: { password: string }) {
  const strength = getPasswordStrength(password);
  if (!password) return null;

  return (
    <View className="gap-2">
      <View className="flex-row items-center justify-between">
        <Text variant="micro" className="text-[11px]">
          Password strength
        </Text>
        <Text variant="micro" className="text-[11px] font-semibold" style={{ color: COLORS[strength] }}>
          {LABELS[strength]}
        </Text>
      </View>
      <View className="h-1.5 flex-row gap-1">
        {[1, 2, 3, 4, 5].map((segment) => (
          <View
            key={segment}
            className="h-full flex-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
          >
            <View
              className="h-full rounded-full"
              style={{
                backgroundColor: COLORS[strength],
                width: strength >= segment ? "100%" : "0%",
              }}
            />
          </View>
        ))}
      </View>
    </View>
  );
}
