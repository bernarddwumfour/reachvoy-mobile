import { ActivityIndicator, Pressable, View } from "react-native";

import { useState } from "react";
import { Bell, CheckCircle2 } from "lucide-react-native";
import { useRouter } from "expo-router";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/Card";
import { Text } from "@/components/Text";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { useAdminAlertAction, useAdminAlerts } from "@/api/adminQueries";
export default function Alerts() {
  const router = useRouter();
  const [status, setStatus] = useState("open");
  const query = useAdminAlerts(status);
  const action = useAdminAlertAction();
  const alerts = query.data?.pages.flatMap((p) => p.alerts) ?? [];
  return (
    <Screen
      refreshing={query.isFetching}
      onRefresh={() => void query.refetch()}
    >
      <AdminHeader
        title="Operational alerts"
        subtitle="Publishing, integrations, and platform health."
      />
      <View className="mb-4 flex-row gap-2">
        {["open", "acknowledged", "resolved"].map((s) => (
          <Pressable
            key={s}
            onPress={() => setStatus(s)}
            className={`rounded-full border px-3 py-2 ${status === s ? "border-primary bg-primary" : "border-line bg-surface dark:border-line-dark dark:bg-surface-dark"}`}
          >
            <Text style={status === s ? { color: "#ffffff" } : undefined}>
              {s}
            </Text>
          </Pressable>
        ))}
      </View>
      <View className="gap-3">
        {alerts.map((a) => (
          <Pressable
            key={a.id}
            onPress={() =>
              router.push({
                pathname: "/(admin)/alert/[id]",
                params: {
                  id: a.id,
                  title: a.title,
                  summary: a.summary,
                  severity: a.severity,
                  status: a.status,
                },
              })
            }
          >
            <Card>
              <View className="flex-row items-start gap-3">
                <Bell
                  size={17}
                  color={
                    a.severity === "critical"
                      ? "#dc2626"
                      : a.severity === "warning"
                        ? "#d97706"
                        : "#ea580c"
                  }
                />
                <View className="flex-1">
                  <Text variant="label">{a.title}</Text>
                  <Text variant="subtitle" className="mt-1 text-sm">
                    {a.summary}
                  </Text>
                  <Text variant="subtitle" className="mt-2 text-xs uppercase">
                    {a.severity} · {a.occurrenceCount} occurrences
                  </Text>
                  <View className="mt-3 flex-row gap-2">
                    {a.status === "open" && (
                      <Pressable
                        onPress={() =>
                          action.mutate({ id: a.id, action: "acknowledge" })
                        }
                        className="rounded-lg border border-line px-3 py-2 dark:border-line-dark"
                      >
                        <Text variant="label" className="text-xs">
                          Acknowledge
                        </Text>
                      </Pressable>
                    )}
                    {a.status === "resolved" && (
                      <Pressable
                        onPress={() =>
                          action.mutate({ id: a.id, action: "reopen" })
                        }
                        className="rounded-lg bg-primary px-3 py-2"
                      >
                        <Text style={{ color: "#ffffff" }} className="text-xs">
                          Reopen
                        </Text>
                      </Pressable>
                    )}
                  </View>
                </View>
              </View>
            </Card>
          </Pressable>
        ))}
      </View>
      {!query.isLoading && !alerts.length ? (
        <View className="items-center py-12">
          <CheckCircle2 color="#059669" />
          <Text variant="label" className="mt-3">
            No matching alerts
          </Text>
        </View>
      ) : null}
      {query.hasNextPage ? (
        <Pressable
          onPress={() => void query.fetchNextPage()}
          className="mt-4 items-center rounded-xl border border-line p-3 dark:border-line-dark"
        >
          {query.isFetchingNextPage ? (
            <ActivityIndicator />
          ) : (
            <Text variant="label">Load more</Text>
          )}
        </Pressable>
      ) : null}
    </Screen>
  );
}
