import { useRef, useState, type ReactNode } from "react";
import { Modal, Pressable, useWindowDimensions, View } from "react-native";
import { MoreHorizontal } from "lucide-react-native";
import { Text } from "./Text";

export type ActionDropdownItem = {
  label: string;
  icon?: ReactNode;
  onPress: () => void;
  disabled?: boolean;
  destructive?: boolean;
  separatorBefore?: boolean;
};

export function ActionDropdown({
  actions,
  align = "left",
  className = "",
  accessibilityLabel = "More actions",
}: {
  actions: ActionDropdownItem[];
  align?: "left" | "right";
  className?: string;
  accessibilityLabel?: string;
}) {
  const triggerRef = useRef<View>(null);
  const { width, height } = useWindowDimensions();
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const menuWidth = 196;
  const estimatedMenuHeight = actions.length * 44 + 16;
  const left = Math.max(
    12,
    Math.min(
      align === "right" ? anchor.x + anchor.width - menuWidth : anchor.x,
      width - menuWidth - 12,
    ),
  );
  const below = anchor.y + anchor.height + 6;
  const top =
    below + estimatedMenuHeight <= height - 12
      ? below
      : Math.max(12, anchor.y - estimatedMenuHeight - 6);

  const show = () => {
    triggerRef.current?.measureInWindow(
      (x, y, measuredWidth, measuredHeight) => {
        setAnchor({ x, y, width: measuredWidth, height: measuredHeight });
        setOpen(true);
      },
    );
  };

  return (
    <>
      <Pressable
        ref={triggerRef}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ expanded: open }}
        onPress={show}
        className={`items-center justify-center ${className}`}
      >
        <MoreHorizontal size={15} color="#94a3b8" />
      </Pressable>
      <Modal
        visible={open}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setOpen(false)}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close actions"
          className="absolute inset-0 bg-black/10"
          onPress={() => setOpen(false)}
        />
        <View
          accessibilityViewIsModal
          className="absolute overflow-hidden rounded-2xl border border-line bg-surface p-1.5 shadow-2xl dark:border-line-dark dark:bg-surface-dark"
          style={{ left, top, width: menuWidth }}
        >
          {actions.map((action, index) => (
            <View key={`${action.label}-${index}`}>
              {action.separatorBefore ? (
                <View className="my-1 h-px bg-line dark:bg-line-dark" />
              ) : null}
              <Pressable
                accessibilityRole="menuitem"
                accessibilityLabel={action.label}
                accessibilityState={{ disabled: action.disabled }}
                disabled={action.disabled}
                onPress={() => {
                  setOpen(false);
                  action.onPress();
                }}
                className="flex-row items-center gap-3 rounded-xl px-3 py-3 active:bg-canvas disabled:opacity-40 dark:active:bg-canvas-dark"
              >
                <View className="h-5 w-5 items-center justify-center">
                  {action.icon}
                </View>
                <Text
                  variant="label"
                  className={`flex-1 ${action.destructive ? "text-red-600 dark:text-red-400" : ""}`}
                >
                  {action.label}
                </Text>
              </Pressable>
            </View>
          ))}
        </View>
      </Modal>
    </>
  );
}
