import { View } from "react-native";

import { Redirect, useLocalSearchParams } from "expo-router";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/Card";
import { Text } from "@/components/Text";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminStatusBadge } from "@/components/admin/AdminStatusBadge";
import { useAdminIdentity, useAdminLog } from "@/api/adminQueries";
export default function AdminLogDetailScreen() {
  const identity = useAdminIdentity();
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useAdminLog(id);
  if (
    !identity.data?.isSystemAdmin &&
    !identity.data?.permissions.includes("admin.logs.read")
  )
    return <Redirect href="/(admin)/more" />;
  const log = query.data;
  return (
    <Screen
      showBackButton
      refreshing={query.isFetching}
      onRefresh={() => void query.refetch()}
    >
      {log ? (
        <>
          <AdminHeader
            title={log.action}
            subtitle={new Date(log.createdAt).toLocaleString()}
          />
          <Card>
            <View className="flex-row flex-wrap gap-2">
              <AdminStatusBadge
                label={log.severity}
                tone={
                  log.severity === "error" || log.severity === "critical"
                    ? "danger"
                    : log.severity === "warning"
                      ? "warning"
                      : "info"
                }
              />
              <AdminStatusBadge
                label={`HTTP ${log.statusCode}`}
                tone={
                  log.statusCode >= 500
                    ? "danger"
                    : log.statusCode >= 400
                      ? "warning"
                      : "positive"
                }
              />
            </View>
            <Text variant="body" className="mt-4">
              {log.description}
            </Text>
          </Card>
          <Detail label="Module" value={log.appName} />
          <Detail label="User" value={log.userEmail ?? "—"} />
          <Detail
            label="Method and path"
            value={[log.method, log.path].filter(Boolean).join(" ") || "—"}
          />
          <Detail label="IP address" value={log.ipAddress ?? "—"} />
          <Card className="mt-3">
            <Text variant="micro">STRUCTURED METADATA</Text>
            <Text
              variant="body"
              selectable
              className="mt-3 font-mono text-xs leading-5"
            >
              {JSON.stringify(log.extraData ?? {}, null, 2)}
            </Text>
          </Card>
        </>
      ) : query.isError ? (
        <Text variant="error">Could not load this log event.</Text>
      ) : (
        <Text variant="subtitle">Loading event…</Text>
      )}
    </Screen>
  );
}
function Detail({ label, value }: { label: string; value: string }) {
  return (
    <Card className="mt-3">
      <Text variant="micro">{label}</Text>
      <Text variant="body" selectable className="mt-2 text-sm">
        {value}
      </Text>
    </Card>
  );
}
