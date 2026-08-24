import { Redirect, Tabs } from "expo-router";
import {
  Home,
  CalendarRange,
  PenSquare,
  Inbox,
  Menu,
} from "lucide-react-native";
import { useColorScheme } from "nativewind";
import { useAuth } from "@/providers/AuthProvider";
import { COLORS } from "@/constants/theme";
export default function Layout() {
  const { isAuthenticated, isLoading } = useAuth();
  const { colorScheme } = useColorScheme();
  if (isLoading) return null;
  if (!isAuthenticated) return <Redirect href="/(auth)/login" />;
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
          tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="plan/index"
        options={{
          title: "Plan",
          tabBarIcon: ({ color, size }) => (
            <CalendarRange color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="posts/index"
        options={{
          title: "Posts",
          tabBarIcon: ({ color, size }) => (
            <PenSquare color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="inbox/index"
        options={{
          title: "Inbox",
          tabBarIcon: ({ color, size }) => <Inbox color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="more/index"
        options={{
          title: "More",
          tabBarIcon: ({ color, size }) => <Menu color={color} size={size} />,
        }}
      />
      <Tabs.Screen name="campaign/[id]/index" options={{ href: null }} />
      <Tabs.Screen name="conversation/[id]/index" options={{ href: null }} />
      <Tabs.Screen name="post/[id]/index" options={{ href: null }} />
      <Tabs.Screen name="post/[id]/comments/index" options={{ href: null }} />
      <Tabs.Screen name="accounts/index" options={{ href: null }} />
      <Tabs.Screen name="automations/index" options={{ href: null }} />
      <Tabs.Screen name="profile/index" options={{ href: null }} />
      <Tabs.Screen name="create-campaign/index" options={{ href: null }} />
      <Tabs.Screen name="create-post/index" options={{ href: null }} />
    </Tabs>
  );
}
