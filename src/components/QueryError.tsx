import { View } from "react-native";
import { isAxiosError } from "axios";
import { AlertTriangle, RefreshCw, WifiOff } from "lucide-react-native";
import { Text } from "./Text";
import { Button } from "./Button";
import { apiMessage } from "@/api/client";

// A request that never reached the server (down API/DB, offline, timeout) has
// no response — that's the "network error" case worth calling out distinctly.
export function describeFetchError(error: unknown, context?: string) {
  const isNetwork = isAxiosError(error) && !error.response;
  const title = isNetwork ? "Network error" : "Something went wrong";
  const detail =
    context ??
    (isNetwork
      ? "We couldn't reach the server. Check your internet connection and try again."
      : apiMessage(error, "An error occurred while loading this data."));
  return { isNetwork, title, detail };
}

/** Full error state — shown when the initial fetch fails with no cached data. */
export function FetchErrorState({
  error,
  onRetry,
  retrying,
  context,
}: {
  error: unknown;
  onRetry?: () => void;
  retrying?: boolean;
  context?: string;
}) {
  const { isNetwork, title, detail } = describeFetchError(error, context);
  const Icon = isNetwork ? WifiOff : AlertTriangle;
  return (
    <View className="mx-5 my-6 items-center gap-3 rounded-2xl border border-red-500/30 bg-red-500/5 px-6 py-10">
      <View className="size-12 items-center justify-center rounded-full bg-red-500/10">
        <Icon size={22} color="#dc2626" />
      </View>
      <Text variant="label" className="text-red-700 dark:text-red-300">
        {title}
      </Text>
      <Text variant="subtitle" className="text-center text-sm">
        {detail}
      </Text>
      {onRetry ? (
        <Button label={retrying ? "Retrying…" : "Retry"} variant="secondary" loading={retrying} onPress={onRetry} className="mt-1" />
      ) : null}
    </View>
  );
}

/** Compact banner under stale data when a refetch/invalidation fails. */
export function StaleDataError({
  error,
  onRetry,
  retrying,
}: {
  error: unknown;
  onRetry?: () => void;
  retrying?: boolean;
}) {
  const { isNetwork } = describeFetchError(error);
  const Icon = isNetwork ? WifiOff : AlertTriangle;
  return (
    <View className="mx-5 my-3 flex-row items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/5 px-4 py-3">
      <Icon size={16} color="#dc2626" />
      <Text variant="subtitle" className="flex-1 text-xs text-red-700 dark:text-red-300">
        {isNetwork ? "Can't reach the server" : "Couldn't refresh"} — showing the last saved data.
      </Text>
      {onRetry ? (
        <RefreshCw size={16} color="#dc2626" onPress={retrying ? undefined : onRetry} />
      ) : null}
    </View>
  );
}
