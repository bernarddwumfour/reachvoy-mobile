import { Pressable, View } from "react-native";
import { Laptop, Moon, Sun } from "lucide-react-native";
import { useColorScheme } from "nativewind";
import { useEffect, useState } from "react";
import { Text } from "./Text";
import {
  getThemePreference,
  setThemePreference,
  type ThemePreference,
} from "@/lib/theme";

const choices = [
  { value: "light" as const, label: "Light", icon: Sun },
  { value: "dark" as const, label: "Dark", icon: Moon },
  { value: "system" as const, label: "System", icon: Laptop },
];
export function ThemeSwitcher() {
  const { setColorScheme } = useColorScheme();
  const [selected, setSelected] = useState<ThemePreference>("system");
  useEffect(() => {
    void getThemePreference().then(setSelected);
  }, []);
  const choose = (value: ThemePreference) => {
    setSelected(value);
    setColorScheme(value);
    void setThemePreference(value);
  };
  return (
    <View>
      <Text variant="label">Appearance</Text>
      <Text variant="subtitle" className="mt-1 text-xs">
        Choose how ReachVoy looks on this device.
      </Text>
      <View className="mt-4 flex-row gap-2">
        {choices.map((item) => {
          const active = selected === item.value;
          return (
            <Pressable
              key={item.value}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => choose(item.value)}
              className={`flex-1 items-center gap-2 rounded-xl border px-2 py-3 ${active ? "border-primary bg-primary" : "border-line bg-surface dark:border-line-dark dark:bg-surface-dark"}`}
            >
              <item.icon size={17} color={active ? "#ffffff" : "#059669"} />
              <Text
                variant="micro"
                style={active ? { color: "#ffffff" } : undefined}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
