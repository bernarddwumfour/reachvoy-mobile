import { useMemo, useState } from "react";

import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { router, Redirect } from "expo-router";
import {
  AlertTriangle,
  ChevronRight,
  Search,
  ScrollText,
  ShieldAlert,
  X,
} from "lucide-react-native";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/Card";
import { Input } from "@/components/Input";
import { Text } from "@/components/Text";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminMetricCard } from "@/components/admin/AdminMetricCard";
import { AdminStatusBadge } from "@/components/admin/AdminStatusBadge";
import { AdminEmptyState } from "@/components/admin/AdminEmptyState";
import {
  useAdminLogs,
  useAdminLogStats,
  useAdminIdentity,
  type AdminLogFilters,
} from "@/api/adminQueries";
import type { SystemLog } from "@/types";
const severities: { label: string; value?: SystemLog["severity"] }[] = [
  { label: "All" },
  { label: "Info", value: "info" },
  { label: "Warning", value: "warning" },
  { label: "Error", value: "error" },
  { label: "Critical", value: "critical" },
];
export default function AdminLogsScreen() {
  const identity = useAdminIdentity();
  const [search, setSearch] = useState("");
  const [severity, setSeverity] = useState<SystemLog["severity"]>();
  const filters = useMemo<AdminLogFilters>(
    () => ({
      search: search.trim() || undefined,
      severity,
      sortBy: "createdAt",
      sortOrder: "desc",
    }),
    [search, severity],
  );
  const query = useAdminLogs(filters);
  const stats = useAdminLogStats();
  const logs = query.data?.pages.flatMap((page) => page.logs) ?? [];
  if (
    !identity.data?.isSystemAdmin &&
    !identity.data?.permissions.includes("admin.logs.read")
  )
    return <Redirect href="/(admin)/more" />;
  return (
    <Screen scroll={false} showBackButton>
      <AdminHeader
        title="System logs"
        subtitle="API events and errors from the last seven days."
      />
      {stats.data ? (
        <View className="mb-4 gap-3">
          <View className="flex-row gap-3">
            <AdminMetricCard
              label="EVENTS"
              value={stats.data.total}
              icon={ScrollText}
              color="#2563eb"
            />
            <AdminMetricCard
              label="ERROR RATE"
              value={`${stats.data.errorRate}%`}
              icon={AlertTriangle}
              color="#d97706"
            />
          </View>
          <View className="flex-row gap-3">
            <AdminMetricCard
              label="4XX"
              value={stats.data.clientErrors}
              icon={ShieldAlert}
              color="#d97706"
            />
            <AdminMetricCard
              label="5XX"
              value={stats.data.serverErrors}
              icon={ShieldAlert}
              color="#dc2626"
            />
          </View>
        </View>
      ) : null}
      <Input
        value={search}
        onChangeText={setSearch}
        placeholder="Search action, description, or email…"
        returnKeyType="search"
        leftIcon={<Search size={16} color="#94a3b8" />}
        rightIcon={search ? <X size={16} color="#94a3b8" /> : undefined}
        onRightIconPress={search ? () => setSearch("") : undefined}
        rightIconAccessibilityLabel="Clear log search"
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="-mx-5 mt-3 max-h-11"
        contentContainerClassName="gap-2 px-5"
      >
        {severities.map((item) => (
          <Pressable
            key={item.label}
            onPress={() => setSeverity(item.value)}
            className={`h-9 justify-center rounded-full border px-4 ${severity === item.value ? "border-primary bg-primary" : "border-line bg-surface dark:border-line-dark dark:bg-surface-dark"}`}
          >
            <Text
              variant="label"
              className={severity === item.value ? "text-white" : ""}
            >
              {item.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
      <FlatList
        data={logs}
        keyExtractor={(item) => item.id}
        className="-mx-5 mt-4"
        contentContainerClassName="gap-3 px-5 pb-8"
        renderItem={({ item }) => <LogCard log={item} />}
        onEndReached={() => {
          if (query.hasNextPage && !query.isFetchingNextPage)
            void query.fetchNextPage();
        }}
        onEndReachedThreshold={0.4}
        refreshing={query.isRefetching && !query.isFetchingNextPage}
        onRefresh={() => void Promise.all([query.refetch(), stats.refetch()])}
        ListEmptyComponent={
          !query.isLoading ? (
            <AdminEmptyState
              title="No logs found"
              message="Try changing the current filters."
            />
          ) : null
        }
        ListFooterComponent={
          query.isFetchingNextPage ? (
            <ActivityIndicator className="py-5" color="#059669" />
          ) : null
        }
      />
    </Screen>
  );
}
function LogCard({ log }: { log: SystemLog }) {
  const tone =
    log.severity === "critical" || log.severity === "error"
      ? "danger"
      : log.severity === "warning"
        ? "warning"
        : log.severity === "info"
          ? "info"
          : "neutral";
  return (
    <Pressable
      onPress={() =>
        router.push({ pathname: "/(admin)/log/[id]", params: { id: log.id } })
      }
    >
      <Card className="flex-row items-start gap-3 p-4">
        <View className="flex-1">
          <View className="flex-row items-center gap-2">
            <AdminStatusBadge label={log.severity} tone={tone} />
            <Text variant="micro">{log.appName}</Text>
          </View>
          <Text variant="label" className="mt-3">
            {log.action}
          </Text>
          <Text variant="subtitle" className="mt-1 text-xs" numberOfLines={2}>
            {log.description}
          </Text>
          <Text variant="micro" className="mt-3">
            {new Date(log.createdAt).toLocaleString()} · HTTP {log.statusCode}
          </Text>
        </View>
        <ChevronRight size={16} color="#94a3b8" />
      </Card>
    </Pressable>
  );
}
