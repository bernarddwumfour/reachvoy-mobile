import { useState } from "react";
import { Linking, Pressable, View } from "react-native";
import { router } from "expo-router";
import {
  BarChart3,
  Eye,
  Inbox,
  Link2,
  MousePointerClick,
  PenSquare,
  Sparkles,
  TrendingUp,
} from "lucide-react-native";
import { Screen } from "@/components/Screen";
import { Header } from "@/components/Header";
import { Card } from "@/components/Card";
import { Text } from "@/components/Text";
import { Button } from "@/components/Button";
import { Select } from "@/components/Select";
import { DateField } from "@/components/DateField";
import { FetchErrorState, StaleDataError } from "@/components/QueryError";
import { AnalyticsBarChart } from "@/components/AnalyticsBarChart";
import {
  useAccounts,
  useAnalytics,
  useAutomations,
  useInbox,
  usePosts,
} from "@/api/queries";
import { useAuth } from "@/providers/AuthProvider";

type TileColor = "emerald" | "blue" | "violet" | "amber";
const TILE: Record<TileColor, { box: string; icon: string }> = {
  emerald: { box: "bg-emerald-100 dark:bg-emerald-900/30", icon: "#059669" },
  blue: { box: "bg-blue-100 dark:bg-blue-900/30", icon: "#2563eb" },
  violet: { box: "bg-violet-100 dark:bg-violet-900/30", icon: "#7c3aed" },
  amber: { box: "bg-amber-100 dark:bg-amber-900/30", icon: "#d97706" },
};

// Web AnalyticsStatTile: label + value on the left, icon in a tinted box right.
function StatTile({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: string;
  icon: typeof Eye;
  color: TileColor;
}) {
  const c = TILE[color];
  return (
    <Card className="flex-1 p-4">
      <View className="flex-row items-start justify-between gap-2">
        <View className="flex-1">
          <Text variant="caption" className="text-[10px]">
            {label}
          </Text>
          <Text className="mt-1 font-body-bold text-lg text-ink dark:text-ink-dark">
            {value}
          </Text>
        </View>
        <View className={`h-9 w-9 items-center justify-center rounded-lg ${c.box}`}>
          <Icon size={18} color={c.icon} />
        </View>
      </View>
    </Card>
  );
}

const num = (v: unknown) => Number(v ?? 0).toLocaleString();
const COMPARISON_KEYS = ["impressions", "reach", "likes", "comments", "clicks"];

export default function Overview() {
  const { user } = useAuth();
  const accounts = useAccounts();
  const posts = usePosts();
  const inbox = useInbox();
  const automations = useAutomations();

  const today = new Date().toISOString().slice(0, 10);
  const monthAgo = new Date(Date.now() - 29 * 86_400_000).toISOString().slice(0, 10);
  const [socialAccountId, setSocialAccountId] = useState("all");
  const [fromDate, setFromDate] = useState(monthAgo);
  const [toDate, setToDate] = useState(today);
  const [attribution, setAttribution] = useState<"publish" | "received">("publish");
  const [page, setPage] = useState(1);

  const analytics = useAnalytics({
    socialAccountId: socialAccountId === "all" ? undefined : socialAccountId,
    fromDate,
    toDate,
    attribution,
    page,
  });

  const refresh = () => {
    void Promise.all([
      accounts.refetch(),
      analytics.refetch(),
      posts.refetch(),
      inbox.refetch(),
      automations.refetch(),
    ]);
  };

  const scheduled =
    posts.data?.pages
      .flatMap((p) => p.posts)
      .filter((post) => post.status === "scheduled").length ?? 0;
  const workspaceQueries = [accounts, inbox, posts, automations];
  const workspaceLoadError = workspaceQueries.some((q) => q.isLoadingError);
  const workspaceRefetchError = workspaceQueries.some((q) => q.isRefetchError);
  const workspaceError = workspaceQueries.find((q) => q.isError)?.error;
  const workspaceRefetching = workspaceQueries.some((q) => q.isFetching);

  const summary = analytics.data?.summary ?? {};
  const comparison = analytics.data?.comparison ?? {};
  const chartRows =
    analytics.data?.dailyData.map((r) => ({ date: r.date, metrics: r.metrics })) ?? [];
  const breakdown = analytics.data?.platformBreakdown ?? [];
  const topPosts = analytics.data?.topPosts ?? [];
  const pagination = analytics.data?.pagination;

  const accountOptions = [
    { label: "All accounts", value: "all" },
    ...(accounts.data ?? []).map((a) => ({
      label: `${a.displayName} (${a.platform})`,
      value: a.id,
    })),
  ];

  return (
    <Screen refreshing={analytics.isFetching} onRefresh={refresh}>
      <Header
        eyebrow="Workspace overview"
        title={`Welcome back, ${user?.displayName.split(" ")[0] ?? "creator"}`}
        subtitle="Activity and performance across your connected platforms."
      />

      {workspaceLoadError ? (
        <FetchErrorState
          error={workspaceError}
          onRetry={refresh}
          retrying={workspaceRefetching}
          context="We couldn't load your workspace overview."
        />
      ) : (
        <View className="gap-3">
          {workspaceRefetchError && (
            <StaleDataError error={workspaceError} onRetry={refresh} retrying={workspaceRefetching} />
          )}
          <View className="flex-row gap-3">
            <StatTile label="Connected accounts" value={num(accounts.data?.length)} icon={Link2} color="emerald" />
            <StatTile label="Unread inbox items" value={num(inbox.data?.pages[0]?.total)} icon={Inbox} color="blue" />
          </View>
          <View className="flex-row gap-3">
            <StatTile label="Scheduled posts" value={num(scheduled)} icon={PenSquare} color="violet" />
            <StatTile
              label="Active automations"
              value={num(automations.data?.filter((i) => i.enabled).length)}
              icon={Sparkles}
              color="amber"
            />
          </View>
        </View>
      )}

      {!accounts.isLoading && accounts.data?.length === 0 && (
        <View className="mt-6 items-center rounded-2xl border border-dashed border-line bg-surface p-6 dark:border-line-dark dark:bg-surface-dark">
          <Text variant="title" className="text-lg">
            Connect your first platform
          </Text>
          <Text variant="subtitle" className="mt-2 text-center text-sm leading-6">
            Connect Facebook, Instagram, LinkedIn, or Threads to populate your inbox, posts, and
            performance overview.
          </Text>
          <Button
            label="Connect a platform"
            onPress={() => router.push("/(app)/accounts")}
            className="mt-5"
          />
        </View>
      )}

      <View className="mt-8 border-t border-line pt-7 dark:border-line-dark">
        <View className="flex-row items-center gap-2">
          <BarChart3 size={16} color="#059669" />
          <Text variant="micro" className="font-body-bold text-primary">
            Performance
          </Text>
        </View>
        <Text variant="title" className="mt-2 text-xl">
          Content performance
        </Text>
        <Text variant="subtitle" className="mt-1 text-sm">
          Platform-reported metrics with previous-period comparisons.
        </Text>

        {/* Controls: date range, attribution, account */}
        <View className="mt-4 flex-row gap-2">
          <DateField value={fromDate} maximumDate={new Date(toDate)} onChange={(d) => { setFromDate(d); setPage(1); }} />
          <DateField value={toDate} minimumDate={new Date(fromDate)} maximumDate={new Date()} onChange={(d) => { setToDate(d); setPage(1); }} />
        </View>
        <View className="mt-2 flex-row gap-2">
          <View className="flex-1">
            <Select
              value={attribution}
              onChange={(v) => setAttribution(v as "publish" | "received")}
              options={[
                { label: "Publish date", value: "publish" },
                { label: "Engagement date", value: "received" },
              ]}
            />
          </View>
          <View className="flex-1">
            <Select
              value={socialAccountId}
              onChange={setSocialAccountId}
              options={accountOptions}
              placeholder="All accounts"
            />
          </View>
        </View>

        {analytics.isRefetchError && (
          <StaleDataError
            error={analytics.error}
            onRetry={() => void analytics.refetch()}
            retrying={analytics.isFetching}
          />
        )}
        {analytics.isLoadingError ? (
          <FetchErrorState
            error={analytics.error}
            onRetry={() => void analytics.refetch()}
            retrying={analytics.isFetching}
            context="We couldn't load your analytics."
          />
        ) : (
          <>
            <View className="mt-5 gap-3">
              <View className="flex-row gap-3">
                <StatTile label="Impressions" value={num(summary.impressions)} icon={Eye} color="blue" />
                <StatTile label="Reach" value={num(summary.reach)} icon={TrendingUp} color="emerald" />
              </View>
              <View className="flex-row gap-3">
                <StatTile label="Engagement" value={num(summary.engagement)} icon={Sparkles} color="violet" />
                <StatTile label="Clicks" value={num(summary.clicks)} icon={MousePointerClick} color="amber" />
              </View>
            </View>

            {analytics.data && (
              <View className="mt-4 flex-row flex-wrap gap-x-4 gap-y-1">
                {COMPARISON_KEYS.map((metric) => {
                  const change = comparison[metric];
                  return (
                    <Text key={metric} variant="caption" className="text-[10px]">
                      <Text className="font-body-bold text-[10px] capitalize text-ink dark:text-ink-dark">
                        {metric}
                      </Text>{" "}
                      {change === null || change === undefined
                        ? "new activity"
                        : `${change >= 0 ? "+" : ""}${change.toFixed(1)}%`}{" "}
                      vs previous period
                    </Text>
                  );
                })}
              </View>
            )}

            {chartRows.length > 0 && (
              <View className="mt-5">
                <AnalyticsBarChart rows={chartRows} />
              </View>
            )}

            {breakdown.length > 0 && (
              <View className="mt-6">
                <Text variant="label" className="mb-3 text-sm">
                  Platform breakdown
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {breakdown.map((row) => (
                    <Card key={String(row.platform)} className="min-w-[47%] flex-1 p-3">
                      <Text className="font-body-bold text-xs capitalize text-ink dark:text-ink-dark">
                        {String(row.platform)}
                      </Text>
                      <Text className="mt-1 font-body-bold text-lg text-ink dark:text-ink-dark">
                        {num(row.impressions)}
                      </Text>
                      <Text variant="caption" className="text-[10px]">
                        impressions · {Number(row.postCount ?? 0)} posts
                      </Text>
                    </Card>
                  ))}
                </View>
              </View>
            )}

            {topPosts.length > 0 && (
              <View className="mt-6">
                <View className="mb-3 flex-row items-center justify-between">
                  <Text variant="label" className="text-sm">
                    Top-performing posts
                  </Text>
                  {pagination && pagination.pages > 1 && (
                    <View className="flex-row items-center gap-2">
                      <Pressable
                        disabled={page <= 1}
                        onPress={() => setPage((p) => p - 1)}
                        className={`rounded-full border border-line px-3 py-1 dark:border-line-dark ${page <= 1 ? "opacity-40" : ""}`}
                      >
                        <Text variant="body" className="text-xs">
                          Prev
                        </Text>
                      </Pressable>
                      <Text variant="caption" className="text-[10px]">
                        {pagination.page}/{pagination.pages}
                      </Text>
                      <Pressable
                        disabled={page >= pagination.pages}
                        onPress={() => setPage((p) => p + 1)}
                        className={`rounded-full border border-line px-3 py-1 dark:border-line-dark ${page >= pagination.pages ? "opacity-40" : ""}`}
                      >
                        <Text variant="body" className="text-xs">
                          Next
                        </Text>
                      </Pressable>
                    </View>
                  )}
                </View>
                <View className="gap-3">
                  {topPosts.slice(0, 10).map((post) => (
                    <Pressable
                      key={post.postId}
                      onPress={() => post.platformPostUrl && Linking.openURL(post.platformPostUrl)}
                    >
                      <Card className="p-3">
                        <Text className="font-body-medium text-xs text-ink dark:text-ink-dark" numberOfLines={2}>
                          {post.content || "Media post"}
                        </Text>
                        <Text variant="caption" className="mt-2 text-[10px]">
                          {post.platform} · {num(post.analytics.impressions)} impressions ·{" "}
                          {num(post.analytics.likes)} likes
                        </Text>
                      </Card>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}
          </>
        )}
      </View>
    </Screen>
  );
}
