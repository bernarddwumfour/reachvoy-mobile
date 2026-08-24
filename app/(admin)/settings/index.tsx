import { useState } from "react";

import { Modal, View } from "react-native";
import { Redirect } from "expo-router";
import Toast from "react-native-toast-message";
import { AlertTriangle, FlaskConical, Radio } from "lucide-react-native";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/Card";
import { Text } from "@/components/Text";
import { Button } from "@/components/Button";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminStatusBadge } from "@/components/admin/AdminStatusBadge";
import {
  useAdminIdentity,
  useAdminSettings,
  useUpdateAdminSettings,
} from "@/api/adminQueries";
import { apiMessage } from "@/api/client";
export default function AdminSettingsScreen() {
  const identity = useAdminIdentity();
  const query = useAdminSettings();
  const update = useUpdateAdminSettings();
  const canManage = Boolean(
    identity.data?.isSystemAdmin ||
    identity.data?.permissions.includes("admin.settings.mode"),
  );
  const [confirmLive, setConfirmLive] = useState(false);
  if (
    !identity.data?.isSystemAdmin &&
    !identity.data?.permissions.includes("admin.settings.read")
  )
    return <Redirect href="/(admin)/more" />;
  const select = (mode: "sandbox" | "live") => {
    if (mode === query.data?.zernioMode) return;
    if (mode === "live") setConfirmLive(true);
    else
      update.mutate(mode, {
        onSuccess: () =>
          Toast.show({ type: "success", text1: "Sandbox mode enabled" }),
        onError: (e) =>
          Toast.show({
            type: "error",
            text1: apiMessage(e, "Could not update mode"),
          }),
      });
  };
  const switchLive = () => {
    setConfirmLive(false);
    update.mutate("live", {
      onSuccess: () =>
        Toast.show({ type: "success", text1: "Live mode enabled" }),
      onError: (e) =>
        Toast.show({
          type: "error",
          text1: apiMessage(e, "Could not update mode"),
        }),
    });
  };
  return (
    <Screen
      showBackButton
      refreshing={query.isFetching}
      onRefresh={() => void query.refetch()}
    >
      <AdminHeader
        title="Settings"
        subtitle="Control whether every workspace uses simulated or real Zernio calls."
      />
      <View className="gap-4">
        <Mode
          title="Sandbox"
          description="Uses realistic simulated accounts, posts, inbox messages, analytics, and automations. Nothing is sent to real platforms."
          active={query.data?.zernioMode === "sandbox"}
          icon="sandbox"
          loading={update.isPending}
          disabled={!canManage}
          onPress={() => select("sandbox")}
        />
        <Mode
          title="Live"
          description="Uses real connected accounts. Posts publish, replies send, and automations affect real audiences."
          active={query.data?.zernioMode === "live"}
          icon="live"
          loading={update.isPending}
          disabled={!canManage}
          onPress={() => select("live")}
        />
      </View>
      <Card className="mt-5 flex-row items-start gap-3 border-amber-300 bg-amber-50 dark:border-amber-900 dark:bg-amber-950">
        <AlertTriangle className="mt-0.5" size={18} color="#d97706" />
        <Text
          variant="subtitle"
          className="flex-1 text-xs text-amber-800 dark:text-amber-200"
        >
          This is a global setting. It changes the data source and real-world
          behavior for every connected user.
        </Text>
      </Card>
      <Modal
        visible={confirmLive}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmLive(false)}
      >
        <View className="flex-1 justify-end bg-black/50 p-4">
          <View className="rounded-3xl bg-surface p-6 dark:bg-surface-dark">
            <Text variant="title" className="text-2xl">
              Switch to live mode?
            </Text>
            <Text variant="subtitle" className="mt-3 text-sm">
              Real posts, replies, and automations will reach real accounts.
              Confirm that the Zernio API key and webhook configuration are
              ready.
            </Text>
            <View className="mt-6 gap-3">
              <Button
                label="Switch to live"
                variant="destructive"
                onPress={switchLive}
              />
              <Button
                label="Cancel"
                variant="secondary"
                onPress={() => setConfirmLive(false)}
              />
            </View>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}
function Mode({
  title,
  description,
  active,
  icon,
  loading,
  disabled,
  onPress,
}: {
  title: string;
  description: string;
  active: boolean;
  icon: "sandbox" | "live";
  loading: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  const Icon = icon === "sandbox" ? FlaskConical : Radio;
  return (
    <Card className={active ? "border-primary" : ""}>
      <View className="flex-row items-start justify-between">
        <View className="h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
          <Icon size={19} color="#059669" />
        </View>
        {active ? <AdminStatusBadge label="Active" tone="positive" /> : null}
      </View>
      <Text variant="title" className="mt-5 text-xl">
        {title}
      </Text>
      <Text variant="subtitle" className="mt-2 text-sm">
        {description}
      </Text>
      <Button
        label={active ? "Currently active" : `Switch to ${title.toLowerCase()}`}
        variant={active ? "secondary" : "primary"}
        disabled={active || disabled}
        loading={loading && !active}
        onPress={onPress}
        className="mt-5"
      />
    </Card>
  );
}
