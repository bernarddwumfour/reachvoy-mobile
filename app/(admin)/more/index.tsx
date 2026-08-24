import { Pressable, View } from "react-native";

import { router } from "expo-router";
import {
  ArrowLeftRight,
  ChevronRight,
  KeyRound,
  ScrollText,
  Settings,
  ShieldCheck,
} from "lucide-react-native";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/Card";
import { Text } from "@/components/Text";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { useAdminIdentity } from "@/api/adminQueries";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
export default function AdminMoreScreen() {
  const identity = useAdminIdentity();
  const can = (permission: string) =>
    Boolean(
      identity.data?.isSystemAdmin ||
      identity.data?.permissions.includes(permission),
    );
  const links = [
    {
      label: "Staff",
      detail: "Review administrator accounts",
      route: "/(admin)/staff" as const,
      icon: ShieldCheck,
      show: can("admin.staff.read"),
    },
    {
      label: "Roles & permissions",
      detail: "Create roles and control access",
      route: "/(admin)/roles" as const,
      icon: KeyRound,
      show: can("admin.roles.read"),
    },
    {
      label: "System logs",
      detail: "Inspect API events and errors",
      route: "/(admin)/logs" as const,
      icon: ScrollText,
      show: can("admin.logs.read"),
    },
    {
      label: "Settings",
      detail: "Control the global Zernio mode",
      route: "/(admin)/settings" as const,
      icon: Settings,
      show: can("admin.settings.read"),
    },
  ].filter((item) => item.show);
  return (
    <Screen>
      <AdminHeader
        title="Admin tools"
        subtitle="Access is limited by your effective permissions."
      />
      <Card className="mb-5 border-emerald-900 bg-emerald-950">
        <Text variant="label" className="text-white">
          {identity.data?.user.displayName}
        </Text>
        <Text variant="subtitle" className="mt-1 text-sm text-emerald-200">
          {identity.data?.isSystemAdmin
            ? "System administrator"
            : identity.data?.roles.map((role) => role.name).join(" · ") ||
              "Administrator"}
        </Text>
      </Card>
      <View className="gap-2">
        {links.map((item) => (
          <Pressable key={item.label} onPress={() => router.push(item.route)}>
            <Card className="flex-row items-center gap-4 p-4">
              <View className="h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                <item.icon size={18} color="#059669" />
              </View>
              <View className="flex-1">
                <Text variant="label">{item.label}</Text>
                <Text variant="subtitle" className="mt-1 text-xs">
                  {item.detail}
                </Text>
              </View>
              <ChevronRight size={16} color="#94a3b8" />
            </Card>
          </Pressable>
        ))}
      </View>
      <Card className="mt-5">
        <ThemeSwitcher />
      </Card>
      <Pressable
        onPress={() => router.replace("/(app)")}
        className="mt-6 h-12 flex-row items-center justify-center gap-2 rounded-full border border-line bg-surface dark:border-line-dark dark:bg-surface-dark"
      >
        <ArrowLeftRight size={17} color="#059669" />
        <Text variant="label" className="text-primary  pt-1">
          Back to workspace
        </Text>
      </Pressable>
    </Screen>
  );
}
