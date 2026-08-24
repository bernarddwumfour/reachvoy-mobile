import { View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { Text } from "./Text";

// 1:1 with the web BrandLogo: a rounded #063f36 mark holding the white "R"
// swoosh + gold arrow, next to the "ReachVoy" wordmark. No subtitle (the auth
// screens render the wordmark alone).
export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <View className="flex-row items-center gap-2.5">
      <View
        className="h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-[#063f36]"
        style={{
          shadowColor: "#059669",
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.24,
          shadowRadius: 12,
          elevation: 6,
        }}
      >
        <Svg viewBox="0 0 36 36" width={36} height={36}>
          <Path
            d="M8 10h8c4 0 6 1.8 6 4.8 0 2.8-2.1 4.7-5.8 4.7H11"
            fill="none"
            stroke="#ffffff"
            strokeWidth={3.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="m13 19 5.2 9L29 9m-3.2 1.4 3.8-3 0 4.8"
            fill="none"
            stroke="#f5ae35"
            strokeWidth={3.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </View>
      {!compact ? (
        <Text className="font-heading text-lg font-bold leading-5">ReachVoy</Text>
      ) : null}
    </View>
  );
}
