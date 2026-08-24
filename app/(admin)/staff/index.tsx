import { Pressable, View } from "react-native";

import { router } from "expo-router";
import { ChevronRight, ShieldCheck } from "lucide-react-native";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/Card";
import { Text } from "@/components/Text";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminStatusBadge } from "@/components/admin/AdminStatusBadge";
import { AdminEmptyState } from "@/components/admin/AdminEmptyState";
import { useAdminUsers } from "@/api/adminQueries";
export default function AdminStaffScreen() {
  const query = useAdminUsers({
    isStaff: "true",
    sortBy: "displayName",
    sortOrder: "asc",
  });
  const staff = query.data?.pages.flatMap((page) => page.users) ?? [];
  return (
    <Screen
      showBackButton
      refreshing={query.isFetching}
      onRefresh={() => void query.refetch()}
    >
      <AdminHeader
        title="Staff & roles"
        subtitle="Administrator accounts are read-only here until role governance is implemented."
      />
      {staff.length ? (
        <View className="gap-3">
          {staff.map((user) => (
            <Pressable
              key={user.id}
              onPress={() =>
                router.push({
                  pathname: "/(admin)/user/[id]",
                  params: { id: user.id },
                })
              }
            >
              <Card className="flex-row items-center gap-3 p-4">
                <View className="h-11 w-11 items-center justify-center rounded-full bg-emerald-950">
                  <ShieldCheck size={18} color="#6ee7b7" />
                </View>
                <View className="flex-1">
                  <Text variant="label">{user.displayName}</Text>
                  <Text variant="subtitle" className="mt-1 text-xs">
                    {user.email}
                  </Text>
                  <Text variant="micro" className="mt-2">
                    Joined {new Date(user.createdAt).toLocaleDateString()}
                  </Text>
                </View>
                <View className="items-end gap-2">
                  <AdminStatusBadge
                    label={user.isAdmin ? "System admin" : "Staff"}
                    tone={user.isAdmin ? "warning" : "positive"}
                  />
                  <ChevronRight size={15} color="#94a3b8" />
                </View>
              </Card>
            </Pressable>
          ))}
        </View>
      ) : !query.isLoading ? (
        <AdminEmptyState
          title="No staff accounts"
          message="Staff administrators will appear here."
        />
      ) : null}
    </Screen>
  );
}
