import { type ReactNode } from "react";
import { View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { Text } from "./Text";

// Centered auth heading matching the web (auth) screens: an optional tinted
// icon badge above a centered title + subtitle. Used by every auth screen so
// mobile mirrors web's centered layout instead of the left-aligned app Header.
const TONE_BG = {
  primary: "bg-primary/10",
  success: "bg-emerald-500/10",
  warning: "bg-amber-500/10",
} as const;

export function AuthTitle({
  icon,
  tone = "primary",
  title,
  subtitle,
}: {
  icon?: ReactNode;
  tone?: keyof typeof TONE_BG;
  title: string;
  subtitle?: string;
}) {
  return (
    <View className="mb-3 items-center">
      {icon ? (
        <View
          className={`mb-5 h-14 w-14 items-center justify-center rounded-2xl ${TONE_BG[tone]}`}
        >
          {icon}
        </View>
      ) : null}
      <Text variant="title" className="text-center text-2xl leading-8">
        {title}
      </Text>
      {/* The gold hand-drawn underline from web's .brand-title-underline. */}
      <View className="mt-1.5">
        <Svg width={120} height={10} viewBox="0 0 220 18">
          <Path
            d="M4 13C61 3 154 2 216 10"
            fill="none"
            stroke="#f5ae35"
            strokeWidth={5}
            strokeLinecap="round"
          />
        </Svg>
      </View>
      {subtitle ? (
        <Text variant="subtitle" className="mt-2 text-center text-sm leading-6">
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}
