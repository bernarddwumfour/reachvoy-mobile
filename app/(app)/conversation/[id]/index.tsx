import { useMemo, useState } from "react";

import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { ArrowLeft, CheckCheck, Copy, Reply } from "lucide-react-native";
import * as Clipboard from "expo-clipboard";
import Toast from "react-native-toast-message";
import { ActionDropdown } from "@/components/ActionDropdown";
import { Screen } from "@/components/Screen";
import { MessageComposer } from "@/components/MessageComposer";
import { Text } from "@/components/Text";
import { useInboxItem, useReply, useThread } from "@/api/queries";
import type { InboxThreadEntry, Platform } from "@/types";
import { apiMessage } from "@/api/client";

const dots: Record<Platform, string> = {
  facebook: "bg-blue-600",
  instagram: "bg-pink-600",
  linkedin: "bg-sky-700",
  threads: "bg-zinc-900 dark:bg-zinc-100",
};
export default function Conversation() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const detail = useInboxItem(id);
  const thread = useThread(id);
  const reply = useReply();
  const [message, setMessage] = useState("");
  const [replyingTo, setReplyingTo] = useState<InboxThreadEntry | null>(null);
  const pages = thread.data?.pages;
  const entries = useMemo(
    () => (pages ? [...pages].reverse().flatMap((page) => page.items) : []),
    [pages],
  );
  const selected = detail.data;
  const send = () => {
    const value = message.trim();
    if (!value || !id) return;
    reply.mutate(
      { id, message: value, replyToMessageId: replyingTo?.id },
      {
        onSuccess: () => {
          setMessage("");
          setReplyingTo(null);
        },
        onError: (e) =>
          Toast.show({
            type: "error",
            text1: apiMessage(e, "Could not send reply"),
          }),
      },
    );
  };
  const initials =
    selected?.author
      .split(" ")
      .map((part) => part[0])
      .slice(0, 2)
      .join("") || "";
  return (
    <Screen scroll={false}>
      <View className="-mx-5  flex-row items-center gap-3 border-b border-line bg-surface px-4 py-3 dark:border-line-dark dark:bg-surface-dark">
        <Pressable
          onPress={() => router.back()}
          className="h-10 w-10 items-center justify-center rounded-full"
        >
          <ArrowLeft size={20} color="#64748b" />
        </Pressable>
        {selected?.profileImageUrl ? (
          <Image
            source={{ uri: selected.profileImageUrl }}
            className="h-10 w-10 rounded-full"
          />
        ) : (
          <View
            className={`h-10 w-10 items-center justify-center rounded-full ${selected ? dots[selected.platform] : "bg-primary"}`}
          >
            <Text variant="micro" style={{ color: "#fff" }}>
              {initials || selected?.platform[0] || "M"}
            </Text>
          </View>
        )}
        <View className="flex-1">
          <Text variant="label">{selected?.author || "Conversation"}</Text>
          <View className="mt-0.5 flex-row items-center gap-1.5">
            <View className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <Text variant="micro">
              {selected?.platform || "social"} · Direct message
            </Text>
          </View>
        </View>
      </View>
      <ScrollView
        className="-mx-5 flex-1"
        contentContainerClassName="px-4 py-5"
        keyboardShouldPersistTaps="handled"
      >
        {thread.hasNextPage ? (
          <Pressable
            disabled={thread.isFetchingNextPage}
            onPress={() => void thread.fetchNextPage()}
            className="mb-5 self-center rounded-full px-4 py-2"
          >
            <Text variant="micro" className="text-primary">
              {thread.isFetchingNextPage ? "Loading…" : "Load older"}
            </Text>
          </Pressable>
        ) : null}
        {selected ? (
          <View className="mb-6 flex-row items-center gap-3">
            <View className="h-px flex-1 bg-line dark:bg-line-dark" />
            <Text variant="micro">
              {new Date(selected.receivedAt).toLocaleDateString(undefined, {
                month: "long",
                day: "numeric",
              })}
            </Text>
            <View className="h-px flex-1 bg-line dark:bg-line-dark" />
          </View>
        ) : null}
        {thread.isLoading ? (
          <ActivityIndicator color="#059669" />
        ) : (
          <View>
            {entries.map((entry) => (
              <MessageBubble
                key={entry.id}
                entry={entry}
                author={selected?.author || "Contact"}
                platform={selected?.platform || "threads"}
                onReply={() => setReplyingTo(entry)}
              />
            ))}
          </View>
        )}
      </ScrollView>
      <MessageComposer
        value={message}
        onChangeText={setMessage}
        onSend={send}
        placeholder={`Reply to ${selected?.author || "conversation"}…`}
        sending={reply.isPending}
        replyingTo={
          replyingTo
            ? {
                name:
                  replyingTo.senderName || selected?.author || "this message",
                content: replyingTo.content,
              }
            : undefined
        }
        onCancelReply={() => setReplyingTo(null)}
      />
    </Screen>
  );
}
function MessageBubble({
  entry,
  author,
  platform,
  onReply,
}: {
  entry: InboxThreadEntry;
  author: string;
  platform: Platform;
  onReply: () => void;
}) {
  const outgoing = entry.direction === "outgoing";
  const initials = author
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");
  return (
    <View
      className={`mb-3 flex-row items-end gap-2 ${outgoing ? "justify-end" : "justify-start"}`}
    >
      {!outgoing ? (
        <View
          className={`h-9 w-9 items-center justify-center rounded-full ${dots[platform]}`}
        >
          <Text variant="micro" style={{ color: "#fff" }}>
            {initials}
          </Text>
        </View>
      ) : null}
      <View className="max-w-[82%]">
        <View
          className={`flex-row items-start ${outgoing ? " items justify-end" : "flex-row-reverse"}`}
        >
          <ActionDropdown
            accessibilityLabel="Message actions"
            align={outgoing ? "right" : "left"}
            className={`mt-1 h-7 w-7 items-center justify-center ${outgoing ? "order-first" : "order-last"}`}
            actions={[
              {
                label: "Reply",
                icon: <Reply size={16} color="#64748b" />,
                onPress: onReply,
              },
              {
                label: "Copy text",
                icon: <Copy size={16} color="#64748b" />,
                disabled: entry.isDeleted,
                onPress: () => {
                  void Clipboard.setStringAsync(entry.content).then(() =>
                    Toast.show({ type: "success", text1: "Message copied" }),
                  );
                },
              },
            ]}
          />
          <View
            className={`px-3 py-1.5  ${outgoing ? "rounded-[16px] rounded-br-md bg-primary" : "rounded-[16px] rounded-bl-md border border-line bg-surface dark:border-line-dark dark:bg-surface-dark"}`}
          >
            {entry.referencedMessage ? (
              <View
                className={`mb-2 rounded-lg border-l-2 px-2.5 py-2 ${outgoing ? "border-emerald-100 bg-white/10" : "border-primary bg-canvas dark:bg-canvas-dark"}`}
              >
                <Text
                  variant="micro"
                  style={outgoing ? { color: "#d1fae5" } : undefined}
                >
                  {entry.referencedMessage.senderName}
                </Text>
                <Text
                  variant="subtitle"
                  style={outgoing ? { color: "#ecfdf5" } : undefined}
                  className="mt-0.5 text-xs"
                  numberOfLines={2}
                >
                  {entry.referencedMessage.isDeleted
                    ? "Message deleted"
                    : entry.referencedMessage.content}
                </Text>
              </View>
            ) : null}
            <Text
              variant="body"
              style={outgoing ? { color: "#fff" } : undefined}
              className="text-sm"
            >
              {entry.isDeleted ? "Message deleted" : entry.content}
            </Text>
          </View>
        </View>
        <View
          className={`mt-1 flex-row items-center gap-1.5 px-1 ${outgoing ? "justify-end" : ""}`}
        >
          <Text variant="micro">
            {new Date(entry.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
            {entry.isEdited ? " · edited" : ""}
          </Text>
          {outgoing ? (
            <CheckCheck
              size={13}
              color={entry.readAt ? "#059669" : "#94a3b8"}
            />
          ) : null}
        </View>
      </View>
    </View>
  );
}
