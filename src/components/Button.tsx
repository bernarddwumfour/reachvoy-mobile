import {
  ActivityIndicator,
  Pressable,
  type PressableProps,
} from "react-native";
import { useColorScheme } from "nativewind";
import { Text } from "./Text";
const containers = {
  primary: "bg-primary",
  secondary:
    "border border-line bg-surface dark:border-line-dark dark:bg-surface-dark",
  ghost: "bg-transparent",
  destructive: "bg-red-600",
};
export function Button({
  label,
  variant = "primary",
  loading,
  disabled,
  className = "",
  style,
  ...props
}: Omit<PressableProps, "children"> & {
  label: string;
  variant?: keyof typeof containers;
  loading?: boolean;
}) {
  const { colorScheme } = useColorScheme();
  const dark = colorScheme === "dark";
  const inactive = disabled || loading;
  const backgroundColor =
    variant === "primary"
      ? "#059669"
      : variant === "destructive"
        ? "#dc2626"
        : variant === "secondary"
          ? dark
            ? "#141a17"
            : "#ffffff"
          : "transparent";
  const color =
    variant === "primary" || variant === "destructive"
      ? "#ffffff"
      : variant === "ghost"
        ? "#059669"
        : dark
          ? "#f4f7f5"
          : "#17201c";
  return (
    <Pressable
      disabled={inactive}
      className={`h-12 items-center justify-center rounded-full px-6 ${containers[variant]} ${inactive ? "opacity-50" : ""} ${className}`}
      style={(state) => [
        { backgroundColor, opacity: state.pressed && !inactive ? 0.82 : 1 },
        typeof style === "function" ? style(state) : style,
      ]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={color} />
      ) : (
        <Text variant="label" style={{ color }}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}
