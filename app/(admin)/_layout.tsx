import { Redirect, Tabs } from "expo-router";
import { Bell, LayoutDashboard, Menu, Users } from "lucide-react-native";
import { useColorScheme } from "nativewind";
import { useAuth } from "@/providers/AuthProvider";
import { COLORS } from "@/constants/theme";
import { useAdminIdentity } from "@/api/adminQueries";
export default function AdminLayout() {
  const { isLoading, isAuthenticated } = useAuth();
  const identity = useAdminIdentity();
  const { colorScheme } = useColorScheme();
  if (isLoading || identity.isLoading) return null;
  if (!isAuthenticated) return <Redirect href="/(auth)/login" />;
  if (
    !identity.data?.isSystemAdmin &&
    !identity.data?.permissions.includes("admin.console.access")
  )
    return <Redirect href="/(app)" />;
  const options = {
    headerShown: false,
    tabBarActiveTintColor: COLORS.primary,
    tabBarInactiveTintColor: "#94a3b8",
    tabBarStyle: {
      backgroundColor:
        colorScheme === "dark" ? COLORS.surfaceDark : COLORS.surface,
      borderTopColor:
        colorScheme === "dark" ? COLORS.borderDark : COLORS.border,
      paddingTop: 8,
      height: 80,
    },
    tabBarLabelStyle: { fontFamily: "Manrope_600SemiBold", fontSize: 10 },
  };
  return (
    <Tabs screenOptions={options}>
      <Tabs.Screen
        name="index"
        options={{
          title: "Overview",
          href:
            identity.data.isSystemAdmin ||
            identity.data.permissions.includes("admin.overview.read")
              ? undefined
              : null,
          tabBarIcon: ({ color, size }) => (
            <LayoutDashboard color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="users/index"
        options={{
          title: "Users",
          href:
            identity.data.isSystemAdmin ||
            identity.data.permissions.includes("admin.users.read")
              ? undefined
              : null,
          tabBarIcon: ({ color, size }) => <Users color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="alerts/index"
        options={{
          title: "Alerts",
          href:
            identity.data.isSystemAdmin ||
            identity.data.permissions.includes("admin.alerts.read")
              ? undefined
              : null,
          tabBarIcon: ({ color, size }) => <Bell color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="more/index"
        options={{
          title: "More",
          tabBarIcon: ({ color, size }) => <Menu color={color} size={size} />,
        }}
      />
      <Tabs.Screen name="user/[id]/index" options={{ href: null }} />
      <Tabs.Screen name="analytics/index" options={{ href: null }} />
      <Tabs.Screen name="staff/index" options={{ href: null }} />
      <Tabs.Screen name="roles/index" options={{ href: null }} />
      <Tabs.Screen name="logs/index" options={{ href: null }} />
      <Tabs.Screen name="log/[id]/index" options={{ href: null }} />
      <Tabs.Screen name="alert/[id]/index" options={{ href: null }} />
      <Tabs.Screen name="settings/index" options={{ href: null }} />
    </Tabs>
  );
}
