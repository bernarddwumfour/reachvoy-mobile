import { forwardRef, useState, type ReactNode } from "react";
import { Pressable, TextInput, View, type TextInputProps } from "react-native";
import { Eye, EyeOff } from "lucide-react-native";
import { Text } from "./Text";

export type InputProps = TextInputProps & {
  label?: string;
  error?: string;
  isPassword?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  onLeftIconPress?: () => void;
  onRightIconPress?: () => void;
  leftIconAccessibilityLabel?: string;
  rightIconAccessibilityLabel?: string;
};

export const Input = forwardRef<TextInput, InputProps>(function Input(
  {
    label,
    error,
    isPassword,
    leftIcon,
    rightIcon,
    onLeftIconPress,
    onRightIconPress,
    leftIconAccessibilityLabel,
    rightIconAccessibilityLabel,
    className = "",
    onFocus,
    onBlur,
    style,
    ...props
  },
  ref,
) {
  const [hidden, setHidden] = useState(Boolean(isPassword));
  const [focused, setFocused] = useState(false);
  // Mirrors the web auth inputs: focus → primary border + ring, error → red
  // border. Focus wins over error, matching the web class order.
  const borderClass = focused
    ? "border-primary"
    : error
      ? "border-red-500"
      : "border-line dark:border-line-dark";
  const visibleRightIcon = isPassword ? (
    hidden ? (
      <Eye size={18} color="#94a3b8" />
    ) : (
      <EyeOff size={18} color="#94a3b8" />
    )
  ) : (
    rightIcon
  );
  const handleRightPress = isPassword
    ? () => setHidden((value) => !value)
    : onRightIconPress;

  return (
    <View className="gap-2">
      {label ? <Text variant="label">{label}</Text> : null}
      <View className="justify-center">
        {leftIcon ? (
          onLeftIconPress ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={leftIconAccessibilityLabel}
              onPress={onLeftIconPress}
              className="absolute left-3 z-10 h-10 w-8 items-center justify-center"
            >
              {leftIcon}
            </Pressable>
          ) : (
            <View
              pointerEvents="none"
              className="absolute left-4 z-10 items-center justify-center"
            >
              {leftIcon}
            </View>
          )
        ) : null}
        <TextInput
          ref={ref}
          placeholderTextColor="#94a3b8"
          secureTextEntry={isPassword && hidden}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[
            focused ? { boxShadow: "0 0 0 3px rgba(5,150,105,0.20)" } : null,
            style,
          ]}
          className={`min-h-12 rounded-xl border ${borderClass} bg-canvas px-4 font-body text-base text-ink dark:bg-canvas-dark dark:text-ink-dark ${leftIcon ? "pl-11" : ""} ${visibleRightIcon ? "pr-12" : ""} ${className}`}
          {...props}
        />
        {visibleRightIcon ? (
          handleRightPress ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                isPassword
                  ? hidden
                    ? "Show password"
                    : "Hide password"
                  : rightIconAccessibilityLabel
              }
              onPress={handleRightPress}
              className="absolute right-2 z-10 h-10 w-10 items-center justify-center"
            >
              {visibleRightIcon}
            </Pressable>
          ) : (
            <View
              pointerEvents="none"
              className="absolute right-4 z-10 items-center justify-center"
            >
              {visibleRightIcon}
            </View>
          )
        ) : null}
      </View>
      {error ? <Text variant="error">{error}</Text> : null}
    </View>
  );
});
