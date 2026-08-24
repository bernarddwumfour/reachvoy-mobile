import { View } from "react-native";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  XCircle,
  type LucideIcon,
} from "lucide-react-native";
import { Text } from "@/components/Text";

type ToastProps = { text1?: string; text2?: string };

// Border + icon + title color are driven per state so an error reads red, a
// success reads brand-green, and a warning reads amber at a glance. Info stays
// neutral. The surface stays opaque (toasts float over content) — only the
// accent elements carry the state color.
const STATES: Record<
  "success" | "error" | "warning" | "info",
  { color: string; border: string; Icon: LucideIcon }
> = {
  success: { color: "#059669", border: "border-emerald-500/50", Icon: CheckCircle2 },
  error: { color: "#dc2626", border: "border-red-500/50", Icon: XCircle },
  warning: { color: "#d97706", border: "border-amber-500/50", Icon: AlertTriangle },
  info: { color: "#64748b", border: "border-line dark:border-line-dark", Icon: Info },
};

function ToastCard({
  state,
  text1,
  text2,
}: { state: keyof typeof STATES } & ToastProps) {
  const { color, border, Icon } = STATES[state];
  return (
    <View
      className={`mx-4 w-[90%] flex-row items-start gap-3 rounded-2xl border ${border} bg-surface p-4 shadow-lg dark:bg-surface-dark`}
    >
      <Icon size={18} color={color} style={{ marginTop: 1 }} />
      <View className="flex-1">
        <Text variant="label" style={{ color }}>
          {text1}
        </Text>
        {text2 ? (
          <Text variant="subtitle" className="mt-1 text-xs">
            {text2}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

export const toastConfig = {
  success: (props: ToastProps) => <ToastCard state="success" {...props} />,
  error: (props: ToastProps) => <ToastCard state="error" {...props} />,
  warning: (props: ToastProps) => <ToastCard state="warning" {...props} />,
  info: (props: ToastProps) => <ToastCard state="info" {...props} />,
};
