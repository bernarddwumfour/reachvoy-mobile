import { View } from "react-native";

import { Link2 } from "lucide-react-native";
import { Screen } from "@/components/Screen";
import { Header } from "@/components/Header";
import { Card } from "@/components/Card";
import { Text } from "@/components/Text";
import { FetchErrorState, StaleDataError } from "@/components/QueryError";
import { useAccounts } from "@/api/queries";
export default function Accounts() {
  const query = useAccounts();
  return (
    <Screen
      showBackButton
      refreshing={query.isFetching}
      onRefresh={() => void query.refetch()}
    >
      <Header
        title="Connected accounts"
        subtitle="The social identities available for publishing, planning, and inbox sync."
      />
      {query.isLoadingError && (
        <FetchErrorState
          error={query.error}
          onRetry={() => void query.refetch()}
          retrying={query.isFetching}
          context="We couldn't load your connected accounts."
        />
      )}
      {query.isRefetchError && (
        <StaleDataError
          error={query.error}
          onRetry={() => void query.refetch()}
          retrying={query.isFetching}
        />
      )}
      {!query.isLoading &&
        !query.isLoadingError &&
        query.data?.length === 0 && (
          <Text variant="subtitle" className="p-8 text-center text-sm">
            No accounts connected yet.
          </Text>
        )}
      <View className="gap-3">
        {query.data?.map((a) => (
          <Card key={a.id} className="flex-row items-center gap-3">
            <View className="h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
              <Link2 size={18} color="#059669" />
            </View>
            <View className="flex-1">
              <Text variant="label">{a.displayName}</Text>
              <Text variant="subtitle" className="mt-1 text-sm capitalize">
                {a.platform}
              </Text>
            </View>
            <Text variant="micro" className="text-primary">
              {a.status}
            </Text>
          </Card>
        ))}
      </View>
      <Card className="mt-5">
        <Text variant="subtitle" className="text-sm">
          New account connections use a browser-based OAuth handoff. Manage new
          connections on the web dashboard; connected profiles appear here
          automatically.
        </Text>
      </Card>
    </Screen>
  );
}
