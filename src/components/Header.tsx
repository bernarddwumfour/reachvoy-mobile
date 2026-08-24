import { View } from "react-native";
import { Text } from "./Text";
export function Header({
  title,
  subtitle,
  eyebrow,
}: {
  title: string;
  subtitle?: string;
  eyebrow?: string;
}) {
  return (
    <View className="mb-6">
      {eyebrow ? (
        <Text variant="micro" className="mb-2 text-primary">
          {eyebrow}
        </Text>
      ) : null}
      <Text variant="title" className="text-2xl leading-8">
        {title}
      </Text>
      {subtitle ? (
        <Text variant="subtitle" className="mt-1 text-sm leading-6">
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}
