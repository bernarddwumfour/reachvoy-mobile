import { View } from "react-native";
import {
  Bot,
  Inbox,
  Link2,
  PenSquare,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react-native";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/Card";
import { Text } from "@/components/Text";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminMetricCard } from "@/components/admin/AdminMetricCard";
import { useAdminOverview } from "@/api/adminQueries";
export default function AdminOverviewScreen() {
  const query = useAdminOverview();
  const data = query.data;
  return (
    <Screen
      refreshing={query.isFetching}
      onRefresh={() => void query.refetch()}
    >
      <AdminHeader
        title="Platform overview"
        subtitle="Users, connected accounts, and activity across ReachVoy."
      />
      {query.isError ? (
        <Card className="mb-4 border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950">
          <Text variant="error" className="dark:text-red-300">
            Could not load admin metrics. Pull down to retry.
          </Text>
        </Card>
      ) : null}
      {data ? (
        <>
          <View className="gap-3">
            <View className="flex-row gap-3">
              <AdminMetricCard
                label="TOTAL USERS"
                value={data.users}
                detail={`+${data.newUsers} in 30 days`}
                icon={Users}
                color="#2563eb"
              />
              <AdminMetricCard
                label="VERIFIED"
                value={data.verifiedUsers}
                icon={UserCheck}
              />
            </View>
            <View className="flex-row gap-3">
              <AdminMetricCard
                label="ACCOUNTS"
                value={data.socialAccounts}
                icon={Link2}
              />
              <AdminMetricCard
                label="POSTS"
                value={data.scheduledPosts}
                icon={PenSquare}
                color="#7c3aed"
              />
            </View>
            <View className="flex-row gap-3">
              <AdminMetricCard
                label="UNREAD"
                value={data.unreadInboxItems}
                detail={`${data.inboxItems} total`}
                icon={Inbox}
                color="#d97706"
              />
              <AdminMetricCard
                label="AUTOMATIONS"
                value={data.automationRules}
                icon={Bot}
                color="#db2777"
              />
            </View>
          </View>
          <Card className="mt-5">
            <View className="flex-row items-center gap-3">
              <ShieldCheck size={18} color="#059669" />
              <Text variant="label">Account health</Text>
            </View>
            <View className="mt-4 gap-3">
              <Metric label="Staff accounts" value={data.staff} />
              <Metric
                label="Verification rate"
                value={
                  data.users
                    ? `${Math.round((data.verifiedUsers / data.users) * 100)}%`
                    : "0%"
                }
              />
              <Metric
                label="Accounts per user"
                value={
                  data.users
                    ? (data.socialAccounts / data.users).toFixed(1)
                    : "0"
                }
              />
            </View>
          </Card>
          <Card className="mt-5">
            <Text variant="label">Accounts by platform</Text>
            <View className="mt-4 gap-3">
              {Object.entries(data.accountsByPlatform).length ? (
                Object.entries(data.accountsByPlatform).map(
                  ([platform, count]) => (
                    <Metric key={platform} label={platform} value={count} />
                  ),
                )
              ) : (
                <Text variant="subtitle" className="text-sm">
                  No connected accounts yet.
                </Text>
              )}
            </View>
          </Card>
        </>
      ) : null}
    </Screen>
  );
}
function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <View className="flex-row items-center justify-between border-b border-line pb-3 last:border-0 dark:border-line-dark">
      <Text variant="subtitle" className="text-sm capitalize">
        {label}
      </Text>
      <Text variant="label">{value}</Text>
    </View>
  );
}
