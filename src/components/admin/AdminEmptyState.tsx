import { View } from "react-native";
import { CircleSlash2 } from "lucide-react-native";
import { Text } from "@/components/Text";
export function AdminEmptyState({
  title,
  message,
}: {
  title: string;
  message: string;
}) {
  return (
    <View className="items-center px-6 py-14">
      <CircleSlash2 size={28} color="#94a3b8" />
      <Text variant="label" className="mt-4">
        {title}
      </Text>
      <Text variant="subtitle" className="mt-2 text-center text-sm">
        {message}
      </Text>
    </View>
  );
}
