import { View } from "react-native";
import { Text } from "@/components/Text";
const colors = {
  positive: "bg-emerald-100 dark:bg-emerald-950",
  warning: "bg-amber-100 dark:bg-amber-950",
  danger: "bg-red-100 dark:bg-red-950",
  neutral: "bg-zinc-100 dark:bg-zinc-800",
  info: "bg-blue-100 dark:bg-blue-950",
};
const labels = {
  positive: "text-emerald-700 dark:text-emerald-300",
  warning: "text-amber-700 dark:text-amber-300",
  danger: "text-red-700 dark:text-red-300",
  neutral: "text-zinc-600 dark:text-zinc-300",
  info: "text-blue-700 dark:text-blue-300",
};
export function AdminStatusBadge({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: keyof typeof colors;
}) {
  return (
    <View className={`self-start rounded-full px-2.5 py-1 ${colors[tone]}`}>
      <Text variant="micro" className={labels[tone]}>
        {label}
      </Text>
    </View>
  );
}
