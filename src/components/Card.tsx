import { View, type ViewProps } from "react-native";
export function Card({ className = "", ...props }: ViewProps) {
  return (
    <View
      className={`rounded-2xl border border-line bg-surface p-5 shadow-sm shadow-primary/5 dark:border-line-dark dark:bg-surface-dark ${className}`}
      {...props}
    />
  );
}
