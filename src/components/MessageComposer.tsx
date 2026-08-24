import { useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  Modal,
  Pressable,
  TextInput,
  View,
} from "react-native";
import { Send, SmilePlus, X } from "lucide-react-native";
import { useColorScheme } from "nativewind";
import { SafeAreaView } from "react-native-safe-area-context";
import { EmojiPicker } from "rn-expo-emoji-picker/flatlist";
import { Text } from "./Text";

export type ComposerReply = {
  name: string;
  content: string;
};

export function MessageComposer({
  value,
  onChangeText,
  onSend,
  placeholder,
  sending = false,
  disabled = false,
  replyingTo,
  onCancelReply,
}: {
  value: string;
  onChangeText: (value: string) => void;
  onSend: () => void;
  placeholder: string;
  sending?: boolean;
  disabled?: boolean;
  replyingTo?: ComposerReply;
  onCancelReply?: () => void;
}) {
  const { colorScheme } = useColorScheme();
  const [emojiOpen, setEmojiOpen] = useState(false);
  const inactive = disabled || sending || !value.trim();

  const openEmojiPicker = () => {
    Keyboard.dismiss();
    setEmojiOpen(true);
  };

  return (
    <>
      <View className="-mx-5 -mb-6 border-t border-line bg-surface p-3 dark:border-line-dark dark:bg-surface-dark">
        {replyingTo ? (
          <View className="mb-2 flex-row items-center gap-3 rounded-t-xl bg-canvas px-3 py-2.5 dark:bg-canvas-dark">
            <View className="flex-1 border-l-2 border-primary pl-3">
              <Text variant="micro" className="text-primary">
                Replying to {replyingTo.name}
              </Text>
              <Text
                variant="subtitle"
                className="mt-0.5 text-xs"
                numberOfLines={1}
              >
                {replyingTo.content}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cancel reply"
              onPress={onCancelReply}
              className="h-9 w-9 items-center justify-center rounded-full"
            >
              <X size={17} color="#059669" />
            </Pressable>
          </View>
        ) : null}
        <View className="mb-4 overflow-hidden rounded-xl border border-line bg-canvas dark:border-line-dark dark:bg-canvas-dark">
          <View className="flex-row items-stretch">
            <TextInput
              value={value}
              onChangeText={onChangeText}
              placeholder={placeholder}
              placeholderTextColor="#94a3b8"
              multiline
              className="min-h-24 flex-1 px-4 py-3 font-body text-base text-ink dark:text-ink-dark"
            />
            <View className="w-12 border-l border-line dark:border-line-dark">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Open emoji picker"
                onPress={openEmojiPicker}
                className="h-12 items-center justify-center border-b border-line dark:border-line-dark"
              >
                <SmilePlus size={17} color="#64748b" />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Send"
                accessibilityState={{ disabled: inactive }}
                disabled={inactive}
                onPress={onSend}
                className="h-12 items-center justify-center bg-primary disabled:opacity-40"
              >
                {sending ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Send size={17} color="#fff" />
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </View>

      <Modal
        visible={emojiOpen}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={() => setEmojiOpen(false)}
      >
        <View className="flex-1 justify-end bg-black/45">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close emoji picker"
            className="flex-1"
            onPress={() => setEmojiOpen(false)}
          />
          <SafeAreaView
            edges={["bottom"]}
            className="h-[440px] overflow-hidden rounded-t-3xl bg-surface dark:bg-surface-dark"
          >
            <View className="flex-row items-center justify-between border-b border-line px-4 py-3 dark:border-line-dark">
              <View>
                <Text variant="label">Choose an emoji</Text>
                <Text variant="micro" className="mt-0.5">
                  Search or browse by category
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Done choosing emojis"
                onPress={() => setEmojiOpen(false)}
                className="h-10 items-center justify-center rounded-full bg-primary px-4"
              >
                <Text variant="label" style={{ color: "#fff" }}>
                  Done
                </Text>
              </Pressable>
            </View>
            <View className="min-h-0 flex-1">
              <EmojiPicker
                colorScheme={colorScheme === "dark" ? "dark" : "light"}
                categoryBarPosition="bottom"
                onEmojiSelected={(selection) =>
                  onChangeText(`${value}${selection.emoji}`)
                }
              />
            </View>
          </SafeAreaView>
        </View>
      </Modal>
    </>
  );
}
