import { useState } from "react";

import { Pressable, Switch, View } from "react-native";
import { Screen } from "@/components/Screen";
import { Header } from "@/components/Header";
import { Card } from "@/components/Card";
import { Text } from "@/components/Text";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import {
  useAccounts,
  useAutomations,
  useCreateAutomation,
  useToggleAutomation,
} from "@/api/queries";
export default function Automations() {
  const rules = useAutomations();
  const accounts = useAccounts();
  const create = useCreateAutomation();
  const toggle = useToggleAutomation();
  const [account, setAccount] = useState("");
  const [keyword, setKeyword] = useState("");
  const [template, setTemplate] = useState("");
  const submit = () =>
    create.mutate(
      { socialAccountId: account, keyword, dmTemplate: template },
      {
        onSuccess: () => {
          setKeyword("");
          setTemplate("");
        },
      },
    );
  return (
    <Screen
      showBackButton
      refreshing={rules.isFetching}
      onRefresh={() => void rules.refetch()}
    >
      <Header
        title="Automations"
        subtitle="Send a direct message when a comment contains a chosen keyword."
      />
      <Card>
        <Text variant="label">New keyword response</Text>
        <View className="mt-4 gap-3">
          <View className="flex-row flex-wrap gap-2">
            {accounts.data?.map((a) => (
              <Pressable
                key={a.id}
                onPress={() => setAccount(a.id)}
                className={`rounded-full border px-3 py-2 ${account === a.id ? "border-primary bg-primary" : "border-line dark:border-line-dark"}`}
              >
                <Text
                  variant="micro"
                  className={account === a.id ? "text-white" : ""}
                >
                  {a.displayName}
                </Text>
              </Pressable>
            ))}
          </View>
          <Input
            label="Keyword"
            value={keyword}
            onChangeText={setKeyword}
            placeholder="GUIDE"
            autoCapitalize="characters"
          />
          <Input
            label="DM response"
            value={template}
            onChangeText={setTemplate}
            placeholder="Thanks! Here is the guide…"
            multiline
            className="min-h-24 py-3"
          />
          <Button
            label="Create automation"
            loading={create.isPending}
            disabled={!account || !keyword.trim() || !template.trim()}
            onPress={submit}
          />
        </View>
      </Card>
      <Text variant="title" className="mb-3 mt-6 text-xl">
        Your automations
      </Text>
      <View className="gap-3">
        {rules.data?.map((rule) => (
          <Card key={rule.id} className="flex-row items-center gap-3">
            <View className="flex-1">
              <Text variant="label">“{rule.keyword}”</Text>
              <Text
                variant="subtitle"
                className="mt-1 text-sm"
                numberOfLines={2}
              >
                {rule.dmTemplate}
              </Text>
            </View>
            <Switch
              value={rule.enabled}
              onValueChange={(enabled) =>
                toggle.mutate({ id: rule.id, enabled })
              }
              trackColor={{ true: "#10b981" }}
            />
          </Card>
        ))}
      </View>
    </Screen>
  );
}
