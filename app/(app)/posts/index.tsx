import { useState } from "react";

import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { router } from "expo-router";
import { CalendarClock, Search, Sparkles, X } from "lucide-react-native";
import { Screen } from "@/components/Screen";
import { Header } from "@/components/Header";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { Text } from "@/components/Text";
import { FetchErrorState, StaleDataError } from "@/components/QueryError";
import { usePosts } from "@/api/queries";
import type { Post } from "@/types";

const statuses = [
  { label: "All", value: "" },
  { label: "Draft", value: "draft" },
  { label: "Scheduled", value: "scheduled" },
  { label: "Published", value: "published" },
  { label: "Failed", value: "failed" },
] as const;
export default function Posts() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const query = usePosts({
    search: search.trim() || undefined,
    status: status || undefined,
  });
  const posts = query.data?.pages.flatMap((page) => page.posts) ?? [];
  return (
    <Screen scroll={false}>
      <Header
        title="Posts"
        subtitle="Create, review, and schedule content across your accounts."
      />
      <Input
        value={search}
        onChangeText={setSearch}
        placeholder="Search posts…"
        returnKeyType="search"
        leftIcon={<Search size={16} color="#94a3b8" />}
        rightIcon={search ? <X size={16} color="#94a3b8" /> : undefined}
        onRightIconPress={search ? () => setSearch("") : undefined}
        rightIconAccessibilityLabel="Clear post search"
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="-mx-5 mt-3 max-h-10"
        contentContainerClassName="gap-2 px-5"
      >
        {statuses.map((item) => (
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
      <View className="mt-4">
        <Button
          label="New post"
          onPress={() => router.push("/(app)/create-post")}
        />
      </View>
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        className="-mx-5 mt-4 border-t border-line dark:border-line-dark"
        contentContainerClassName="pb-8"
        renderItem={({ item }) => <PostRow post={item} />}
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
              context="We couldn't load your posts."
            />
          ) : !query.isLoading ? (
            <View className="items-center p-10">
              <Sparkles size={24} color="#059669" />
              <Text variant="subtitle" className="mt-3 text-sm">
                No posts found.
              </Text>
            </View>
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
function PostRow({ post }: { post: Post }) {
  const when = post.publishedAt ?? post.scheduledAt ?? post.createdAt;
  return (
    <Pressable
      onPress={() =>
        router.push({ pathname: "/(app)/post/[id]", params: { id: post.id } })
      }
      className="border-b border-line bg-surface p-4 active:bg-primary/5 dark:border-line-dark dark:bg-surface-dark"
    >
      <View className="flex-row items-center justify-between gap-2">
        <View className="rounded-full border border-line px-2 py-1 dark:border-line-dark">
          <Text variant="micro" className="text-primary">
            {post.status}
          </Text>
        </View>
        <View className="flex-row items-center gap-1">
          <CalendarClock size={13} color="#94a3b8" />
          <Text variant="micro">
            {new Date(when).toLocaleString([], {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </Text>
        </View>
      </View>
      <Text variant="body" className="mt-2 text-sm leading-5" numberOfLines={2}>
        {post.content || "Media post"}
      </Text>
    </Pressable>
  );
}
