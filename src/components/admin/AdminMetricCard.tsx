import type { LucideIcon } from "lucide-react-native";
import { Card } from "@/components/Card";
import { Text } from "@/components/Text";
export function AdminMetricCard({
  label,
  value,
  icon: Icon,
  color = "#059669",
  detail,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  color?: string;
  detail?: string;
}) {
  return (
    <Card className="min-h-32 flex-1 p-4">
      <Icon size={18} color={color} />
      <Text variant="micro" className="mt-4">
        {label}
      </Text>
      <Text variant="title" className="mt-1 text-2xl">
        {value}
      </Text>
      {detail ? (
        <Text variant="subtitle" className="mt-1 text-xs">
          {detail}
        </Text>
      ) : null}
    </Card>
  );
}
