import { useMemo, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import {
  ArrowLeft,
  Copy,
  Eye,
  EyeOff,
  Heart,
  Reply,
  Trash2,
} from "lucide-react-native";
import * as Clipboard from "expo-clipboard";
import Toast from "react-native-toast-message";
import {
  ActionDropdown,
  type ActionDropdownItem,
} from "@/components/ActionDropdown";
import { Screen } from "@/components/Screen";
import { MessageComposer } from "@/components/MessageComposer";
import { Text } from "@/components/Text";
import {
  useAddPostComment,
  usePostCommentAction,
  usePostComments,
} from "@/api/queries";
import type { PostComment } from "@/types";
import { apiMessage } from "@/api/client";

export default function Comments() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const comments = usePostComments(id);
  const add = useAddPostComment();
  const moderate = usePostCommentAction();
  const [message, setMessage] = useState("");
  const [replyingTo, setReplyingTo] = useState<PostComment | null>(null);

  const threaded = useMemo(() => {
    const all = comments.data ?? [];
    const children = new Map<string, PostComment[]>();
    for (const comment of all) {
      if (!comment.parentId) continue;
      children.set(comment.parentId, [
        ...(children.get(comment.parentId) ?? []),
        comment,
      ]);
    }
    const knownIds = new Set(all.map((comment) => comment.id));
    const visited = new Set<string>();
    const ordered: { comment: PostComment; depth: number }[] = [];
    const visit = (comment: PostComment, depth: number) => {
      if (visited.has(comment.id)) return;
      visited.add(comment.id);
      ordered.push({ comment, depth });
      for (const child of children.get(comment.id) ?? [])
        visit(child, depth + 1);
    };
    for (const comment of all) {
      if (!comment.parentId || !knownIds.has(comment.parentId))
        visit(comment, 0);
    }
    for (const comment of all) visit(comment, 0);
    return ordered;
  }, [comments.data]);

  const send = () => {
    const content = message.trim();
    if (!content) return;
    add.mutate(
      { id, content, commentId: replyingTo?.id },
      {
        onSuccess: () => {
          setMessage("");
          setReplyingTo(null);
        },
        onError: (error) =>
          Toast.show({
            type: "error",
            text1: apiMessage(error, "Could not send reply"),
          }),
      },
    );
  };

  const actions = (comment: PostComment): ActionDropdownItem[] => {
    const options: ActionDropdownItem[] = [
      {
        label: "Reply",
        icon: <Reply size={16} color="#64748b" />,
        disabled: comment.canReply === false || comment.isDeleted,
        onPress: () => setReplyingTo(comment),
      },
      {
        label: "Copy text",
        icon: <Copy size={16} color="#64748b" />,
        disabled: comment.isDeleted,
        onPress: () => {
          void Clipboard.setStringAsync(comment.content).then(() =>
            Toast.show({ type: "success", text1: "Comment copied" }),
          );
        },
      },
    ];
    const moderation: ActionDropdownItem[] = [];
    if (comment.canLike)
      moderation.push({
        label: comment.liked ? "Unlike" : "Like",
        icon: (
          <Heart
            size={16}
            color={comment.liked ? "#059669" : "#64748b"}
            fill={comment.liked ? "#059669" : "transparent"}
          />
        ),
        disabled: moderate.isPending,
        onPress: () =>
          moderate.mutate({
            id,
            commentId: comment.id,
            action: comment.liked ? "unlike" : "like",
          }),
      });
    if (comment.canHide)
      moderation.push({
        label: comment.hidden ? "Unhide" : "Hide",
        icon: comment.hidden ? (
          <Eye size={16} color="#64748b" />
        ) : (
          <EyeOff size={16} color="#64748b" />
        ),
        disabled: moderate.isPending,
        onPress: () =>
          moderate.mutate({
            id,
            commentId: comment.id,
            action: comment.hidden ? "unhide" : "hide",
          }),
      });
    if (comment.canDelete && !comment.isDeleted)
      moderation.push({
        label: "Delete comment",
        icon: <Trash2 size={16} color="#dc2626" />,
        destructive: true,
        disabled: moderate.isPending,
        onPress: () =>
          Alert.alert("Delete this comment from the platform?", undefined, [
            { text: "Cancel", style: "cancel" },
            {
              text: "Delete",
              style: "destructive",
              onPress: () =>
                moderate.mutate({
                  id,
                  commentId: comment.id,
                  action: "delete",
                }),
            },
          ]),
      });
    return [
      ...options,
      ...moderation.map((action, index) => ({
        ...action,
        separatorBefore: index === 0,
      })),
    ];
  };

  return (
    <Screen scroll={false}>
      <View className="-mx-5 -mt-6 flex-row items-center gap-3 border-b border-line bg-surface px-4 py-3 dark:border-line-dark dark:bg-surface-dark">
        <Pressable
          onPress={() => router.back()}
          className="h-10 w-10 items-center justify-center rounded-full"
        >
          <ArrowLeft size={20} color="#64748b" />
        </Pressable>
        <View>
          <Text variant="label">Comments</Text>
          <Text variant="micro" className="mt-0.5">
            {comments.data?.length ?? 0} on this post
          </Text>
        </View>
      </View>

      <ScrollView
        className="-mx-5 flex-1"
        contentContainerClassName="gap-4 px-4 py-5"
        keyboardShouldPersistTaps="handled"
      >
        {comments.isLoading ? (
          <ActivityIndicator color="#059669" />
        ) : threaded.length ? (
          threaded.map(({ comment, depth }) => (
            <CommentBubble
              key={comment.id}
              comment={comment}
              depth={depth}
              actions={actions(comment)}
            />
          ))
        ) : (
          <Text variant="subtitle" className="py-12 text-center text-xs">
            No comments yet.
          </Text>
        )}
      </ScrollView>

      <MessageComposer
        value={message}
        onChangeText={setMessage}
        onSend={send}
        placeholder={replyingTo ? "Write a reply…" : "Write a comment…"}
        sending={add.isPending}
        replyingTo={
          replyingTo
            ? { name: replyingTo.author, content: replyingTo.content }
            : undefined
        }
        onCancelReply={() => setReplyingTo(null)}
      />
    </Screen>
  );
}

function CommentBubble({
  comment,
  depth,
  actions,
}: {
  comment: PostComment;
  depth: number;
  actions: ActionDropdownItem[];
}) {
  const initials = comment.author
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");
  return (
    <View
      className={`flex-row gap-2.5 ${depth ? "border-l-2 border-line pl-3 dark:border-line-dark" : ""}`}
      style={{ marginLeft: Math.min(depth, 3) * 20 }}
    >
      <View
        className={`h-8 w-8 shrink-0 items-center justify-center rounded-full ${comment.isOwn ? "bg-primary" : "bg-zinc-200 dark:bg-zinc-700"}`}
      >
        <Text
          variant="micro"
          style={comment.isOwn ? { color: "#fff" } : undefined}
        >
          {initials}
        </Text>
      </View>
      <View className="max-w-[82%] flex-1">
        <View className="flex-row items-start">
          <View
            className={`flex-1 rounded-2xl rounded-tl-sm px-3.5 py-2.5 ${comment.isOwn ? "bg-primary" : "bg-zinc-100 dark:bg-zinc-800"}`}
            style={comment.hidden ? { opacity: 0.6 } : undefined}
          >
            <Text
              variant="body"
              style={comment.isOwn ? { color: "#fff" } : undefined}
              className="text-sm leading-5"
            >
              {comment.isDeleted ? "Comment deleted" : comment.content}
            </Text>
          </View>
          <ActionDropdown
            accessibilityLabel="Comment actions"
            align="right"
            actions={actions}
            className="h-8 w-8 items-center justify-center"
          />
        </View>
        <Text variant="micro" className="mt-1 px-1">
          {comment.author} ·{" "}
          {new Date(comment.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
          {comment.hidden ? " · hidden" : ""}
        </Text>
      </View>
    </View>
  );
}
