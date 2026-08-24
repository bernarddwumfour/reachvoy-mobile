import { useMemo, useState } from "react";

import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { router } from "expo-router";
import { ChevronRight, Search, UserRound, X } from "lucide-react-native";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/Card";
import { Input } from "@/components/Input";
import { Text } from "@/components/Text";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminStatusBadge } from "@/components/admin/AdminStatusBadge";
import { AdminEmptyState } from "@/components/admin/AdminEmptyState";
import { useAdminUsers, type AdminUserFilters } from "@/api/adminQueries";
import type { AdminUser } from "@/types";
const choices: { label: string; filters: AdminUserFilters }[] = [
  { label: "All users", filters: {} },
  { label: "Verified", filters: { emailVerified: "true" } },
  { label: "Unverified", filters: { emailVerified: "false" } },
  { label: "Staff", filters: { isStaff: "true" } },
  { label: "Suspended", filters: { status: "suspended" } },
  { label: "Disabled", filters: { status: "disabled" } },
];
export default function AdminUsersScreen() {
  const [search, setSearch] = useState("");
  const [selection, setSelection] = useState(0);
  const selected = choices[selection];
  const filters = useMemo<AdminUserFilters>(
    () => ({
      search: search.trim() || undefined,
      ...selected.filters,
      sortBy: "createdAt",
      sortOrder: "desc",
    }),
    [search, selected],
  );
  const query = useAdminUsers(filters);
  const users = query.data?.pages.flatMap((page) => page.users) ?? [];
  return (
    <Screen scroll={false}>
      <AdminHeader
        title="Users"
        subtitle="Review accounts, verification, and platform usage."
      />
      <Input
        value={search}
        onChangeText={setSearch}
        placeholder="Search by name or email…"
        returnKeyType="search"
        leftIcon={<Search size={16} color="#94a3b8" />}
        rightIcon={search ? <X size={16} color="#94a3b8" /> : undefined}
        onRightIconPress={search ? () => setSearch("") : undefined}
        rightIconAccessibilityLabel="Clear user search"
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="-mx-5 mt-3 max-h-11"
        contentContainerClassName="gap-2 px-5"
      >
        {choices.map((choice, index) => (
          <Pressable
            key={choice.label}
            onPress={() => setSelection(index)}
            className={`h-9 justify-center rounded-full border px-4 ${selection === index ? "border-primary bg-primary" : "border-line bg-surface dark:border-line-dark dark:bg-surface-dark"}`}
          >
            <Text
              variant="label"
              className={selection === index ? "text-white" : ""}
            >
              {choice.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
      <FlatList
        data={users}
        keyExtractor={(item) => item.id}
        className="-mx-5 mt-4"
        contentContainerClassName="gap-3 px-5 pb-8"
        renderItem={({ item }) => <UserCard user={item} />}
        onEndReached={() => {
          if (query.hasNextPage && !query.isFetchingNextPage)
            void query.fetchNextPage();
        }}
        onEndReachedThreshold={0.4}
        refreshing={query.isRefetching && !query.isFetchingNextPage}
        onRefresh={() => void query.refetch()}
        ListEmptyComponent={
          !query.isLoading ? (
            <AdminEmptyState
              title="No users found"
              message="Try changing your search or filters."
            />
          ) : null
        }
        ListFooterComponent={
          query.isFetchingNextPage ? (
            <ActivityIndicator className="py-5" color="#059669" />
          ) : null
        }
        keyboardShouldPersistTaps="handled"
      />
    </Screen>
  );
}
function UserCard({ user }: { user: AdminUser }) {
  return (
    <Pressable
      onPress={() =>
        router.push({ pathname: "/(admin)/user/[id]", params: { id: user.id } })
      }
    >
      <Card className="flex-row items-center gap-3 p-4">
        <View className="h-11 w-11 items-center justify-center rounded-full bg-primary/10">
          <UserRound size={18} color="#059669" />
        </View>
        <View className="flex-1">
          <Text variant="label" numberOfLines={1}>
            {user.displayName}
          </Text>
          <Text variant="subtitle" className="mt-1 text-xs" numberOfLines={1}>
            {user.email}
          </Text>
          <View className="mt-3 flex-row flex-wrap gap-2">
            <AdminStatusBadge
              label={user.emailVerified ? "Verified" : "Unverified"}
              tone={user.emailVerified ? "positive" : "warning"}
            />
            <AdminStatusBadge
              label={user.status}
              tone={user.status === "active" ? "positive" : "warning"}
            />
            {user.isStaff ? (
              <AdminStatusBadge
                label={user.isAdmin ? "System admin" : "Staff"}
                tone="info"
              />
            ) : null}
          </View>
          <Text variant="micro" className="mt-3">
            {user._count.socialAccounts ?? 0} accounts ·{" "}
            {user._count.scheduledPosts} posts
          </Text>
        </View>
        <ChevronRight size={16} color="#94a3b8" />
      </Card>
    </Pressable>
  );
}
