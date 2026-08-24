import { useState } from "react";

import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { router } from "expo-router";
import { Search, X } from "lucide-react-native";
import { Screen } from "@/components/Screen";
import { Header } from "@/components/Header";
import { Input } from "@/components/Input";
import { Text } from "@/components/Text";
import { FetchErrorState, StaleDataError } from "@/components/QueryError";
import { useInbox } from "@/api/queries";
import type { InboxItem, Platform } from "@/types";

const dot: Record<Platform, string> = {
  facebook: "bg-blue-600",
  instagram: "bg-pink-600",
  linkedin: "bg-sky-700",
  threads: "bg-zinc-900 dark:bg-zinc-100",
};
const platformText: Record<Platform, string> = {
  facebook: "text-blue-700 dark:text-blue-300",
  instagram: "text-pink-700 dark:text-pink-300",
  linkedin: "text-sky-700 dark:text-sky-300",
  threads: "text-zinc-700 dark:text-zinc-300",
};
const filters = [
  { label: "All", value: "" },
  { label: "Unread", value: "unread" },
  { label: "Read", value: "read" },
  { label: "Replied", value: "replied" },
] as const;
export default function Inbox() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const query = useInbox({
    search: search.trim() || undefined,
    status: status || undefined,
  });
  const items = query.data?.pages.flatMap((page) => page.items) ?? [];
  return (
    <Screen scroll={false}>
      <View className="max-h-52">
        <Header
          title="Inbox"
          subtitle="Direct-message conversations from every connected platform."
        />
        <Input
          value={search}
          onChangeText={setSearch}
          placeholder="Search messages…"
          returnKeyType="search"
          leftIcon={<Search size={16} color="#94a3b8" />}
          rightIcon={search ? <X size={16} color="#94a3b8" /> : undefined}
          onRightIconPress={search ? () => setSearch("") : undefined}
          rightIconAccessibilityLabel="Clear message search"
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="-mx-5 my-3 h-14"
          contentContainerClassName="gap-2 px-5"
        >
          {filters.map((item) => (
            <Pressable
              key={item.value}
              onPress={() => setStatus(item.value)}
              className={`h-9 justify-center rounded-full border px-4 ${status === item.value ? "border-primary bg-primary" : "border-line bg-surface dark:border-line-dark dark:bg-surface-dark"}`}
            >
              <Text
                variant="micro"
                style={status === item.value ? { color: "#fff" } : undefined}
              >
                {item.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        className="-mx-5 mt-0 border-t border-line dark:border-line-dark"
        contentContainerClassName="pb-8"
        renderItem={({ item }) => <ConversationRow item={item} />}
        onEndReached={() => {
          if (query.hasNextPage && !query.isFetchingNextPage)
            void query.fetchNextPage();
        }}
        onEndReachedThreshold={0.35}
        refreshing={query.isRefetching && !query.isFetchingNextPage}
        onRefresh={() => void query.refetch()}
        ListHeaderComponent={
          query.isRefetchError ? (
            <StaleDataError
              error={query.error}
              onRetry={() => void query.refetch()}
              retrying={query.isFetching}
            />
          ) : null
        }
        ListEmptyComponent={
          query.isLoadingError ? (
            <FetchErrorState
              error={query.error}
              onRetry={() => void query.refetch()}
              retrying={query.isFetching}
              context="We couldn't load your messages."
            />
          ) : !query.isLoading ? (
            <Text variant="subtitle" className="p-8 text-center text-sm">
              No messages found.
            </Text>
          ) : null
        }
        ListFooterComponent={
          query.isFetchingNextPage ? (
            <ActivityIndicator className="py-4" color="#059669" />
          ) : null
        }
      />
    </Screen>
  );
}
function ConversationRow({ item }: { item: InboxItem }) {
  const initials = item.author
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");
  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: "/(app)/conversation/[id]",
          params: { id: item.id },
        })
      }
      className="flex-row items-start gap-3 border-b border-line bg-surface p-4 active:bg-primary/5 dark:border-line-dark dark:bg-surface-dark"
    >
      {item.profileImageUrl ? (
        <Image
          source={{ uri: item.profileImageUrl }}
          className="mt-0.5 h-9 w-9 rounded-full"
        />
      ) : (
        <View
          className={`mt-0.5 h-9 w-9 items-center justify-center rounded-full ${dot[item.platform]}`}
        >
          <Text
            variant="micro"
            style={{ color: item.platform === "threads" ? undefined : "#fff" }}
          >
            {initials || item.platform[0]}
          </Text>
        </View>
      )}
      <View className="min-w-0 flex-1">
        <View className="flex-row items-center gap-2">
          <Text variant="label" className="flex-1" numberOfLines={1}>
            {item.author}
          </Text>
          <View className="rounded-full border border-line px-2 py-0.5 dark:border-line-dark">
            <Text variant="micro" className={platformText[item.platform]}>
              {item.platform}
            </Text>
          </View>
        </View>
        <Text variant="subtitle" className="mt-0.5 text-xs" numberOfLines={1}>
          {item.content}
        </Text>
        <Text variant="micro" className="mt-1">
          {new Date(item.receivedAt).toLocaleDateString()}
          {item.status === "unread" ? " · New" : ""}
        </Text>
      </View>
    </Pressable>
  );
}
