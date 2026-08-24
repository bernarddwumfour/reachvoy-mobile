import { useState } from "react";

import { Pressable, View } from "react-native";
import { router } from "expo-router";
import { Screen } from "@/components/Screen";
import { Header } from "@/components/Header";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import { Text } from "@/components/Text";
import { useAccounts, useCreateCampaign } from "@/api/queries";
const formats = ["Single image", "Carousel", "Short video", "Text post"];
export default function CreateCampaign() {
  const accounts = useAccounts();
  const create = useCreateCampaign();
  const [name, setName] = useState("");
  const [objective, setObjective] = useState("");
  const [subject, setSubject] = useState("");
  const [audience, setAudience] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [selectedFormats, setFormats] = useState([formats[0]]);
  const toggle = (id: string) =>
    setSelected((old) =>
      old.includes(id) ? old.filter((x) => x !== id) : [...old, id],
    );
  const submit = () => {
    const start = new Date();
    const end = new Date();
    end.setDate(end.getDate() + 30);
    create.mutate(
      {
        name,
        objective,
        subject,
        targetAudience: audience,
        startDate: start.toISOString(),
        endDate: end.toISOString(),
        socialAccountIds: selected,
        postsPerWeek: 3,
        formats: selectedFormats,
      },
      {
        onSuccess: (campaign) =>
          router.replace({
            pathname: "/(app)/campaign/[id]",
            params: { id: campaign.id },
          }),
      },
    );
  };
  return (
    <Screen showBackButton>
      <Header
        title="New campaign"
        subtitle="Give the planner enough context to build a useful 30-day plan."
      />
      <View className="gap-4">
        <Input
          label="Campaign name"
          value={name}
          onChangeText={setName}
          placeholder="September launch"
        />
        <Input
          label="Objective"
          value={objective}
          onChangeText={setObjective}
          placeholder="Grow qualified awareness"
          multiline
          className="min-h-24 py-3"
        />
        <Input
          label="Campaign subject"
          value={subject}
          onChangeText={setSubject}
          placeholder="What are you promoting?"
        />
        <Input
          label="Target audience"
          value={audience}
          onChangeText={setAudience}
          placeholder="Independent creators and promoters"
        />
        <Text variant="label">Accounts</Text>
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
        <Text variant="label">Formats</Text>
        <View className="flex-row flex-wrap gap-2">
          {formats.map((f) => (
            <Pressable
              key={f}
              onPress={() =>
                setFormats((old) =>
                  old.includes(f) ? old.filter((x) => x !== f) : [...old, f],
                )
              }
              className={`rounded-full border px-4 py-2 ${selectedFormats.includes(f) ? "border-primary bg-primary/10" : "border-line dark:border-line-dark"}`}
            >
              <Text
                variant="label"
                className={selectedFormats.includes(f) ? "text-primary" : ""}
              >
                {f}
              </Text>
            </Pressable>
          ))}
        </View>
        {create.isError ? (
          <Text variant="error">
            Could not create the campaign. Check the fields and try again.
          </Text>
        ) : null}
        <Button
          label="Create campaign"
          loading={create.isPending}
          disabled={
            !name.trim() ||
            !objective.trim() ||
            !subject.trim() ||
            !audience.trim() ||
            !selected.length ||
            !selectedFormats.length
          }
          onPress={submit}
        />
      </View>
    </Screen>
  );
}
