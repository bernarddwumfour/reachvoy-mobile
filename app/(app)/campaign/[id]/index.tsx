import { Pressable, View } from "react-native";

import { router, useLocalSearchParams } from "expo-router";
import { ArrowLeft, Sparkles } from "lucide-react-native";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/Card";
import { Text } from "@/components/Text";
import { Button } from "@/components/Button";
import { useCampaigns, useGeneratePlan, useUpdateIdea } from "@/api/queries";
export default function CampaignDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const campaigns = useCampaigns();
  const generate = useGeneratePlan();
  const update = useUpdateIdea();
  const campaign = campaigns.data?.find((item) => item.id === id);
  const plan = campaign?.plans?.[0];
  if (!campaign)
    return (
      <Screen>
        <Text variant="subtitle">Loading campaign…</Text>
      </Screen>
    );
  return (
    <Screen
      refreshing={campaigns.isFetching}
      onRefresh={() => void campaigns.refetch()}
    >
      <View className="-mx-5 -mt-6 mb-5 flex-row items-center gap-3 border-b border-line bg-surface px-4 py-3 dark:border-line-dark dark:bg-surface-dark">
        <Pressable
          onPress={() => router.back()}
          className="h-10 w-10 items-center justify-center rounded-full"
        >
          <ArrowLeft size={20} color="#64748b" />
        </Pressable>
        <View className="flex-1">
          <Text variant="label" className="text-base" numberOfLines={1}>
            {campaign.name}
          </Text>
          <Text variant="subtitle" className="mt-0.5 text-xs" numberOfLines={1}>
            {campaign.objective}
          </Text>
        </View>
        <Button
          label={plan ? "Regenerate" : "Generate"}
          loading={generate.isPending}
          onPress={() => generate.mutate(campaign.id)}
          className="h-10 px-4"
        />
      </View>
      <Card>
        <Text variant="micro">CAMPAIGN WINDOW</Text>
        <Text variant="label" className="mt-2">
          {new Date(campaign.startDate).toLocaleDateString()} –{" "}
          {new Date(campaign.endDate).toLocaleDateString()}
        </Text>
        <Text variant="subtitle" className="mt-2 text-sm">
          {campaign.postsPerWeek} posts per week · {campaign.formats.join(", ")}
        </Text>
      </Card>
      {!plan ? (
        <Card className="mt-4 items-center py-8">
          <Sparkles size={26} color="#059669" />
          <Text variant="label" className="mt-3">
            Turn this brief into a plan
          </Text>
          <Text variant="subtitle" className="mt-2 text-center text-sm">
            AI will create a strategy and scheduled ideas using your Brand
            Brain.
          </Text>
          <Button
            label="Generate plan"
            loading={generate.isPending}
            onPress={() => generate.mutate(campaign.id)}
            className="mt-5"
          />
        </Card>
      ) : (
        <>
          <Card className="mt-4">
            <Text variant="label">Strategy</Text>
            <Text variant="body" className="mt-2 text-sm leading-6">
              {plan.strategy}
            </Text>
          </Card>
          <Text variant="title" className="mb-3 mt-6 text-xl">
            Content ideas
          </Text>
          <View className="gap-3">
            {plan.ideas.map((idea) => (
              <Card key={idea.id}>
                <View className="flex-row justify-between gap-3">
                  <Text variant="label" className="flex-1">
                    {idea.title}
                  </Text>
                  <Text variant="micro" className="text-primary">
                    {idea.platform}
                  </Text>
                </View>
                <Text variant="body" className="mt-2 text-sm">
                  {idea.concept}
                </Text>
                <Text variant="micro" className="mt-3">
                  {new Date(idea.scheduledAt).toLocaleString()} · {idea.format}
                </Text>
                <View className="mt-4 flex-row gap-2">
                  <Button
                    label="Approve"
                    disabled={idea.status === "approved"}
                    loading={update.isPending}
                    onPress={() =>
                      update.mutate({ id: idea.id, status: "approved" })
                    }
                    className="h-10 flex-1"
                  />
                  <Button
                    label="Reject"
                    variant="secondary"
                    disabled={idea.status === "rejected"}
                    onPress={() =>
                      update.mutate({ id: idea.id, status: "rejected" })
                    }
                    className="h-10 flex-1"
                  />
                </View>
              </Card>
            ))}
          </View>
        </>
      )}
    </Screen>
  );
}
