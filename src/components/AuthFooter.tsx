import { View } from "react-native";
import { Text } from "./Text";

// Mirrors the web (auth) layout footer. Plain text (no navigation targets on
// mobile): the Terms/Privacy phrases are underlined for visual parity but are
// not tappable.
export function AuthFooter() {
  return (
    <View className="mt-8 items-center px-6 pb-6">
      <Text variant="subtitle" className="text-center text-[11px] leading-5">
        By continuing, you agree to our{" "}
        <Text variant="subtitle" className="text-[11px] underline">
          Terms of Service
        </Text>{" "}
        and{" "}
        <Text variant="subtitle" className="text-[11px] underline">
          Privacy Policy
        </Text>
        .
      </Text>
    </View>
  );
}
