import { Pressable, View } from "react-native";

import { router } from "expo-router";
import { Sparkles } from "lucide-react-native";
import { Screen } from "@/components/Screen";
import { Header } from "@/components/Header";
import { Button } from "@/components/Button";
import { Text } from "@/components/Text";
import { FetchErrorState, StaleDataError } from "@/components/QueryError";
import { useCampaigns } from "@/api/queries";
export default function Plan() {
  const campaigns = useCampaigns();
  return (
    <Screen
      refreshing={campaigns.isFetching}
      onRefresh={() => void campaigns.refetch()}
    >
      <Header
        title="Plan"
        subtitle="Turn a campaign brief into reviewable post ideas."
      />
      <Button
        label="New campaign"
        onPress={() => router.push("/(app)/create-campaign")}
      />
      <Text variant="micro" className="mb-2 mt-6 px-2">
        Campaigns
      </Text>
      {campaigns.isLoadingError ? (
        <FetchErrorState
          error={campaigns.error}
          onRetry={() => void campaigns.refetch()}
          retrying={campaigns.isFetching}
          context="We couldn't load your campaigns."
        />
      ) : campaigns.data?.length ? (
        <View className="gap-2">
          {campaigns.isRefetchError && (
            <StaleDataError
              error={campaigns.error}
              onRetry={() => void campaigns.refetch()}
              retrying={campaigns.isFetching}
            />
          )}
          {campaigns.data.map((campaign) => (
            <Pressable
              key={campaign.id}
              onPress={() =>
                router.push({
                  pathname: "/(app)/campaign/[id]",
                  params: { id: campaign.id },
                })
              }
              className="rounded-xl border border-line bg-surface p-3 active:border-primary active:bg-primary/5 dark:border-line-dark dark:bg-surface-dark"
            >
              <View className="flex-row items-center gap-2">
                <Text variant="label" className="flex-1" numberOfLines={1}>
                  {campaign.name}
                </Text>
                <View className="rounded-full border border-line px-2 py-1 dark:border-line-dark">
                  <Text variant="micro" className="text-primary">
                    {campaign.status}
                  </Text>
                </View>
              </View>
              <Text
                variant="subtitle"
                className="mt-2 text-xs"
                numberOfLines={2}
              >
                {campaign.objective}
              </Text>
              <Text variant="micro" className="mt-3">
                {new Date(campaign.startDate).toLocaleDateString()} –{" "}
                {new Date(campaign.endDate).toLocaleDateString()}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : (
        <View className="items-center px-4 py-12">
          <Sparkles size={36} color="#059669" />
          <Text variant="title" className="mt-4 text-xl">
            Plan your next campaign
          </Text>
          <Text variant="subtitle" className="mt-2 text-center text-sm">
            Define the objective, dates, audience, accounts, and formats. AI
            will turn them into editable ideas.
          </Text>
          <Pressable
            onPress={() => router.push("/(app)/create-campaign")}
            className="mt-6 rounded-full bg-primary px-5 py-3"
          >
            <Text variant="label" style={{ color: "#fff" }}>
              New campaign
            </Text>
          </Pressable>
        </View>
      )}
    </Screen>
  );
}
