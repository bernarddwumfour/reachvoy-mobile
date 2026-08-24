import { Moon, Sun } from "lucide-react-native";
import { Pressable, View } from "react-native";
import { useColorScheme } from "nativewind";
import { BrandLogo } from "./BrandLogo";
import { setThemePreference } from "@/lib/theme";

export function AuthHeader() {
  const { colorScheme, setColorScheme } = useColorScheme();
  const dark = colorScheme === "dark";

  const toggleTheme = () => {
    const next = dark ? "light" : "dark";
    setColorScheme(next);
    void setThemePreference(next);
  };

  return (
    <View className="mb-8 flex-row items-center justify-between">
      <BrandLogo />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Switch to ${dark ? "light" : "dark"} theme`}
        accessibilityHint="Changes the application appearance"
        onPress={toggleTheme}
        className="h-11 w-11 items-center justify-center rounded-full border border-line bg-surface active:opacity-75 dark:border-line-dark dark:bg-surface-dark"
      >
        {dark ? (
          <Sun size={19} color="#f5c542" />
        ) : (
          <Moon size={19} color="#17201c" />
        )}
      </Pressable>
    </View>
  );
}
