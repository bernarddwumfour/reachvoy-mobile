import { Alert, Image, Pressable, View } from "react-native";

import { router, useLocalSearchParams } from "expo-router";
import {
  ArrowLeft,
  CalendarClock,
  Heart,
  MessageCircle,
  MoreHorizontal,
  RotateCcw,
  Send,
  XCircle,
} from "lucide-react-native";
import Toast from "react-native-toast-message";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/Card";
import { Text } from "@/components/Text";
import {
  useAccounts,
  useCancelPost,
  usePost,
  usePostComments,
  useRetryPost,
} from "@/api/queries";
import { apiMessage } from "@/api/client";

export default function PostDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = usePost(id);
  const comments = usePostComments(id);
  const accounts = useAccounts();
  const cancel = useCancelPost();
  const retry = useRetryPost();
  const post = query.data;
  const accountLabel = (accountId: string) =>
    accounts.data?.find((item) => item.id === accountId)?.displayName ||
    "ReachVoy account";
  if (!post)
    return (
      <Screen>
        <Pressable
          onPress={() => router.back()}
          className="mb-4 h-10 w-10 items-center justify-center rounded-full"
        >
          <ArrowLeft size={20} color="#64748b" />
        </Pressable>
        <Text variant={query.isError ? "error" : "subtitle"}>
          {query.isError ? "Could not load this post." : "Loading post…"}
        </Text>
      </Screen>
    );
  const when = post.publishedAt ?? post.scheduledAt ?? post.createdAt;
  const runCancel = () =>
    Alert.alert(
      "Cancel post?",
      "The scheduled post will no longer be published.",
      [
        { text: "Keep post", style: "cancel" },
        {
          text: "Cancel post",
          style: "destructive",
          onPress: () =>
            cancel.mutate(id, {
              onSuccess: () => router.back(),
              onError: (e) =>
                Toast.show({
                  type: "error",
                  text1: apiMessage(e, "Could not cancel post"),
                }),
            }),
        },
      ],
    );
  return (
    <Screen
      refreshing={query.isFetching}
      onRefresh={() => void Promise.all([query.refetch(), comments.refetch()])}
    >
      <View className="-mx-5 -mt-6 border-b border-line bg-surface px-4 py-3 dark:border-line-dark dark:bg-surface-dark">
        <View className="flex-row items-center justify-between gap-3">
          <View className="flex-row items-center gap-2">
            <Pressable
              onPress={() => router.back()}
              className="h-10 w-10 items-center justify-center rounded-full"
            >
              <ArrowLeft size={20} color="#64748b" />
            </Pressable>
            <View className="rounded-full border border-line px-2.5 py-1 dark:border-line-dark">
              <Text variant="micro" className="text-primary">
                {post.status}
              </Text>
            </View>
          </View>
          {post.status === "scheduled" ? (
            <Pressable
              onPress={runCancel}
              className="flex-row items-center gap-1.5 rounded-full px-3 py-2"
            >
              <XCircle size={15} color="#e11d48" />
              <Text variant="micro" className="text-red-600 dark:text-red-300">
                Cancel post
              </Text>
            </Pressable>
          ) : null}
          {["failed", "partial"].includes(post.status) ? (
            <Pressable
              disabled={retry.isPending}
              onPress={() => retry.mutate(id)}
              className="flex-row items-center gap-1.5 rounded-full border border-line px-3 py-2 dark:border-line-dark"
            >
              <RotateCcw size={14} color="#059669" />
              <Text variant="micro" className="text-primary">
                Retry failed
              </Text>
            </Pressable>
          ) : null}
        </View>
        <View className="mt-1 flex-row items-center gap-2 pl-12">
          <CalendarClock size={13} color="#94a3b8" />
          <Text variant="micro">{new Date(when).toLocaleString()}</Text>
        </View>
      </View>
      <Text variant="micro" className="mb-3 mt-5 text-center">
        Post preview
      </Text>
      <Card className="overflow-hidden p-0">
        <View className="flex-row items-center gap-3 p-4">
          <View className="h-11 w-11 items-center justify-center rounded-full bg-primary">
            <Text variant="label" style={{ color: "#fff" }}>
              {(
                accountLabel(post.socialAccountIds[0] || "")[0] || "S"
              ).toUpperCase()}
            </Text>
          </View>
          <View className="flex-1">
            <Text variant="label" numberOfLines={1}>
              {accountLabel(post.socialAccountIds[0] || "")}
            </Text>
            <Text variant="micro" className="mt-0.5">
              {post.status === "published" ? "Published" : "Preview"} ·{" "}
              {new Date(when).toLocaleDateString()}
            </Text>
          </View>
          <MoreHorizontal size={18} color="#94a3b8" />
        </View>
        <Text variant="body" className="px-4 pb-4 text-sm leading-6">
          {post.content}
        </Text>
        {post.mediaUrls?.length ? (
          <View className="gap-1 border-y border-line bg-canvas dark:border-line-dark dark:bg-canvas-dark">
            {post.mediaUrls.slice(0, 4).map((url) => (
              <Image
                key={url}
                source={{ uri: url }}
                className="aspect-video w-full"
                resizeMode="cover"
              />
            ))}
          </View>
        ) : (
          <View className="mx-4 aspect-[2/1] items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950">
            <Text variant="title" className="text-2xl text-primary">
              ReachVoy
            </Text>
            <Text variant="micro" className="mt-2">
              Your content, everywhere
            </Text>
          </View>
        )}
        <View className="mt-4 flex-row items-center gap-5 border-t border-line px-4 py-3 dark:border-line-dark">
          <View className="flex-row items-center gap-1.5">
            <Heart size={16} color="#64748b" />
            <Text variant="subtitle" className="text-xs">
              Like
            </Text>
          </View>
          <Pressable
            onPress={() =>
              router.push({
                pathname: "/(app)/post/[id]/comments",
                params: { id },
              })
            }
            className="flex-row items-center gap-1.5"
          >
            <MessageCircle size={16} color="#059669" />
            <Text variant="subtitle" className="text-xs text-primary">
              Comment
            </Text>
          </Pressable>
          <View className="flex-row items-center gap-1.5">
            <Send size={16} color="#64748b" />
            <Text variant="subtitle" className="text-xs">
              Share
            </Text>
          </View>
        </View>
      </Card>
      <Card className="mt-5">
        <Text variant="micro">Publishing to</Text>
        <View className="mt-3 flex-row flex-wrap gap-2">
          {post.socialAccountIds.map((accountId) => (
            <View
              key={accountId}
              className="rounded-full border border-line px-3 py-1.5 dark:border-line-dark"
            >
              <Text variant="micro">{accountLabel(accountId)}</Text>
            </View>
          ))}
        </View>
      </Card>
      {post.lastError ? (
        <View className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 dark:border-red-900 dark:bg-red-950">
          <Text variant="error" className="dark:text-red-300">
            {post.lastError}
          </Text>
        </View>
      ) : null}
      <Pressable
        onPress={() =>
          router.push({ pathname: "/(app)/post/[id]/comments", params: { id } })
        }
        className="mt-5 flex-row items-center justify-between rounded-2xl border border-line bg-surface p-4 dark:border-line-dark dark:bg-surface-dark"
      >
        <View>
          <Text variant="label">Comments</Text>
          <Text variant="subtitle" className="mt-1 text-xs">
            {comments.data?.length ?? 0} on this post
          </Text>
        </View>
        <MessageCircle size={20} color="#059669" />
      </Pressable>
    </Screen>
  );
}
