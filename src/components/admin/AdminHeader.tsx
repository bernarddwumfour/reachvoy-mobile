import { View } from "react-native";
import { ShieldCheck } from "lucide-react-native";
import { Text } from "@/components/Text";
export function AdminHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <View className="mb-6">
      <View className="mb-3 flex-row items-center gap-2">
        <View className="h-8 w-8 items-center justify-center rounded-lg bg-emerald-950">
          <ShieldCheck size={16} color="#6ee7b7" />
        </View>
        <Text variant="micro" className="text-primary">
          ADMIN CONSOLE
        </Text>
      </View>
      <Text variant="title">{title}</Text>
      {subtitle ? (
        <Text variant="subtitle" className="mt-2">
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}
