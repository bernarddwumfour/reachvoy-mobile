import { QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { isAxiosError } from "axios";
import Toast from "react-native-toast-message";
import { apiMessage } from "@/api/client";

// A failed fetch is otherwise silent: `data` stays undefined and screens fall
// back to their empty state, so an API/DB outage looks like "no data" rather
// than an error. Surface every failed query as a toast so the user knows the
// data didn't load. Auth 401s are handled by the refresh/session flow.
function notifyQueryError(error: unknown) {
  if (isAxiosError(error)) {
    if (error.response?.status === 401) return;
    if (!error.response) {
      Toast.show({
        type: "error",
        text1: "Can't reach the server",
        text2: "Check your internet connection and try again.",
      });
      return;
    }
  }
  Toast.show({ type: "error", text1: "Couldn't load data", text2: apiMessage(error, "Please try again.") });
}

export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        queryCache: new QueryCache({ onError: notifyQueryError }),
        defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
      }),
  );
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
