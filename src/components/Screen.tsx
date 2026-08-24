import { type ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  View,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
export function Screen({
  children,
  scroll = true,
  showBackButton,
  refreshing = false,
  onRefresh,
}: {
  children: ReactNode;
  scroll?: boolean;
  showBackButton?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
}) {
  const back = showBackButton ? (
    <Pressable
      onPress={() => router.back()}
      className="mb-5 h-11 w-11 items-center justify-center rounded-full border border-line bg-surface dark:border-line-dark dark:bg-surface-dark"
    >
      <ArrowLeft size={19} color="#64748b" />
    </Pressable>
  ) : null;
  const content = scroll ? (
    <ScrollView
      contentContainerClassName="flex-grow px-5 pt-0"
      keyboardShouldPersistTaps="handled"
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#059669"
          />
        ) : undefined
      }
    >
      {back}
      {children}
    </ScrollView>
  ) : (
    <View className="flex-1 px-5 pt-6">
      {back}
      {children}
    </View>
  );
  return (
    <SafeAreaView
      className="flex-1 bg-canvas dark:bg-canvas-dark"
      edges={["top", "left", "right"]}
    >
      <KeyboardAvoidingView
        className="flex-1 "
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {content}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
