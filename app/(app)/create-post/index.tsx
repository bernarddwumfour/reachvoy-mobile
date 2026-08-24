import { useState } from "react";

import { Pressable, View } from "react-native";
import { router } from "expo-router";
import { Screen } from "@/components/Screen";
import { Header } from "@/components/Header";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import { Text } from "@/components/Text";
import { useAccounts, useCreatePost } from "@/api/queries";
export default function CreatePost() {
  const accounts = useAccounts();
  const create = useCreatePost();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const toggle = (id: string) =>
    setSelected((old) =>
      old.includes(id) ? old.filter((x) => x !== id) : [...old, id],
    );
  const submit = () =>
    create.mutate(
      {
        title: title.trim() || undefined,
        content,
        mediaUrls: [],
        mediaItems: [],
        socialAccountIds: selected,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        visibility: "public",
        platformOverrides: [],
      },
      { onSuccess: () => router.replace("/(app)/posts") },
    );
  return (
    <Screen showBackButton>
      <Header
        title="Create post"
        subtitle="Compose once and publish across your connected channels."
      />
      <View className="gap-4">
        <Input
          label="Title (optional)"
          value={title}
          onChangeText={setTitle}
          placeholder="Internal post title"
        />
        <Input
          label="Post content"
          value={content}
          onChangeText={setContent}
          placeholder="Share something worth stopping for…"
          multiline
          textAlignVertical="top"
          className="min-h-44 py-4"
        />
        <Text variant="label">Publish to</Text>
        <View className="flex-row flex-wrap gap-2">
          {accounts.data?.map((a) => (
            <Pressable
              key={a.id}
              onPress={() => toggle(a.id)}
              className={`rounded-full border px-4 py-2 ${selected.includes(a.id) ? "border-primary bg-primary" : "border-line bg-surface dark:border-line-dark dark:bg-surface-dark"}`}
            >
              <Text
                variant="label"
                className={selected.includes(a.id) ? "text-white" : ""}
              >
                {a.displayName} · {a.platform}
              </Text>
            </Pressable>
          ))}
        </View>
        {create.isError ? (
          <Text variant="error">The post could not be created.</Text>
        ) : null}
        <Button
          label="Create post"
          loading={create.isPending}
          disabled={!content.trim() || !selected.length}
          onPress={submit}
        />
      </View>
    </Screen>
  );
}
