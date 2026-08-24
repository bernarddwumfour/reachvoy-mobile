import { Pressable, TextInput, View } from "react-native";

import { useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/Card";
import { Text } from "@/components/Text";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { useAdminAlertAction } from "@/api/adminQueries";
export default function AlertDetail() {
  const router = useRouter();
  const p = useLocalSearchParams<{
    id: string;
    title: string;
    summary: string;
    severity: string;
    status: string;
  }>();
  const [note, setNote] = useState("");
  const action = useAdminAlertAction();
  const submit = () =>
    action.mutate(
      { id: p.id, action: "resolve", resolutionNote: note },
      { onSuccess: () => router.back() },
    );
  return (
    <Screen>
      <AdminHeader
        title={p.title || "Alert detail"}
        subtitle={`${p.severity || "alert"} · ${p.status || "open"}`}
      />
      <Card>
        <Text variant="subtitle" className="text-sm">
          {p.summary}
        </Text>
        {p.status !== "resolved" ? (
          <>
            <Text variant="label" className="mt-5">
              Resolution note
            </Text>
            <TextInput
              multiline
              value={note}
              onChangeText={setNote}
              placeholder="Describe what was done to resolve this incident"
              className="mt-2 min-h-28 rounded-xl border border-line p-3 text-ink dark:border-line-dark dark:text-ink-dark"
            />
            <View className="mt-4 flex-row gap-2">
              <Pressable
                onPress={() => router.back()}
                className="rounded-xl border border-line px-4 py-3"
              >
                <Text variant="label">Cancel</Text>
              </Pressable>
              <Pressable
                disabled={action.isPending}
                onPress={submit}
                className="rounded-xl bg-primary px-4 py-3"
              >
                <Text className="font-bold text-white">Resolve alert</Text>
              </Pressable>
            </View>
          </>
        ) : null}
      </Card>
    </Screen>
  );
}
