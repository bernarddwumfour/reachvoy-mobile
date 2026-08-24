import { View } from "react-native";

import { Screen } from "@/components/Screen";
import { Card } from "@/components/Card";
import { Text } from "@/components/Text";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminEmptyState } from "@/components/admin/AdminEmptyState";
import { useAdminAnalytics } from "@/api/adminQueries";
export default function AdminAnalyticsScreen() {
  const query = useAdminAnalytics();
  return (
    <Screen
      refreshing={query.isFetching}
      onRefresh={() => void query.refetch()}
    >
      <AdminHeader
        title="Platform analytics"
        subtitle="Posts, connected accounts, and inbox activity across every user."
      />
      {query.isError ? (
        <Text variant="error" className="mb-4">
          Could not load platform analytics.
        </Text>
      ) : null}
      <View className="gap-4">
        {query.data ? (
          <>
            <Breakdown
              title="Posts by status"
              data={query.data.postsByStatus}
            />
            <Breakdown
              title="Accounts by platform"
              data={query.data.accountsByPlatform}
            />
            <Breakdown title="Inbox by type" data={query.data.inboxByType} />
          </>
        ) : null}
      </View>
    </Screen>
  );
}
function Breakdown({
  title,
  data,
}: {
  title: string;
  data: { label: string; value: number }[];
}) {
  const max = Math.max(1, ...data.map((item) => item.value));
  return (
    <Card>
      <Text variant="label">{title}</Text>
      {data.length ? (
        <View className="mt-5 gap-4">
          {data.map((item) => (
            <View key={item.label}>
              <View className="mb-2 flex-row justify-between">
                <Text variant="subtitle" className="text-sm capitalize">
                  {item.label}
                </Text>
                <Text variant="label">{item.value}</Text>
              </View>
              <View className="h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                <View
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${Math.max(4, (item.value / max) * 100)}%` }}
                />
              </View>
            </View>
          ))}
        </View>
      ) : (
        <AdminEmptyState
          title="No data yet"
          message="Activity will appear here after users begin using this feature."
        />
      )}
    </Card>
  );
}
