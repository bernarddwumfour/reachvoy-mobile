import { Pressable, View } from "react-native";

import { router } from "expo-router";
import {
  Bot,
  ChevronRight,
  Link2,
  LogOut,
  ShieldCheck,
  UserRound,
} from "lucide-react-native";
import { Screen } from "@/components/Screen";
import { Header } from "@/components/Header";
import { Card } from "@/components/Card";
import { Text } from "@/components/Text";
import { useAuth } from "@/providers/AuthProvider";
import { useAdminIdentity } from "@/api/adminQueries";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
const links = [
  {
    label: "Connected accounts",
    copy: "Manage linked social profiles",
    path: "/(app)/accounts" as const,
    icon: Link2,
  },
  {
    label: "Automations",
    copy: "Keyword triggers and responses",
    path: "/(app)/automations" as const,
    icon: Bot,
  },
  {
    label: "Profile & Brand Brain",
    copy: "Identity and AI brand context",
    path: "/(app)/profile" as const,
    icon: UserRound,
  },
];
export default function More() {
  const auth = useAuth();
  const admin = useAdminIdentity();
  const canAdmin = Boolean(
    admin.data?.isSystemAdmin ||
    admin.data?.permissions.includes("admin.console.access"),
  );
  return (
    <Screen>
      <Header
        title="More"
        subtitle="Accounts, automations, profile, and workspace settings."
      />
      <Card className="mb-5">
        <Text variant="label">{auth.user?.displayName}</Text>
        <Text variant="subtitle" className="mt-1 text-sm">
          {auth.user?.email}
        </Text>
      </Card>
      {canAdmin ? (
        <Pressable onPress={() => router.push("/(admin)")} className="mb-5">
          <Card className="flex-row items-center gap-4 border-emerald-900 bg-emerald-950 p-4">
            <View className="h-11 w-11 items-center justify-center rounded-xl bg-emerald-800">
              <ShieldCheck size={19} color="#a7f3d0" />
            </View>
            <View className="flex-1">
              <Text variant="label" className="text-white">
                Admin console
              </Text>
              <Text
                variant="subtitle"
                className="mt-1 text-xs text-emerald-200"
              >
                {admin.data?.roles.map((role) => role.name).join(" · ") ||
                  "System administrator"}
              </Text>
            </View>
            <ChevronRight size={16} color="#a7f3d0" />
          </Card>
        </Pressable>
      ) : null}
      <View className="gap-2">
        {links.map((item) => (
          <Pressable key={item.label} onPress={() => router.push(item.path)}>
            <Card className="flex-row items-center gap-4 p-4">
              <View className="h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                <item.icon size={18} color="#059669" />
              </View>
              <View className="flex-1">
                <Text variant="label">{item.label}</Text>
                <Text variant="subtitle" className="mt-1 text-xs">
                  {item.copy}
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
        onPress={() => void auth.logout()}
        className="mt-6 h-12 flex-row items-center justify-center gap-2 rounded-full bg-red-50 dark:bg-red-950"
      >
        <LogOut size={17} color="#dc2626" />
        <Text variant="label" className="text-red-600">
          Sign out
        </Text>
      </Pressable>
    </Screen>
  );
}
