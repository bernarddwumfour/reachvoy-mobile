import { useState } from "react";
import { Modal, Pressable, ScrollView } from "react-native";
import { Check, ChevronDown } from "lucide-react-native";
import { Text } from "./Text";

export type SelectOption = { label: string; value: string };

// Mobile equivalent of the web <Select> dropdown: a rounded trigger that opens
// a bottom-sheet list of options. Reliable (Modal-based) unlike the previous
// inline chips.
export function Select({
  value,
  options,
  onChange,
  placeholder = "Select",
}: {
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value);
  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        className="h-9 flex-row items-center justify-between gap-2 rounded-full border border-line bg-surface px-4 dark:border-line-dark dark:bg-surface-dark"
      >
        <Text variant="caption" numberOfLines={1} className="flex-1 text-ink dark:text-ink-dark">
          {current?.label ?? placeholder}
        </Text>
        <ChevronDown size={14} color="#94a3b8" />
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable className="flex-1 justify-end bg-black/40" onPress={() => setOpen(false)}>
          <Pressable
            onPress={() => {}}
            className="max-h-[60%] rounded-t-3xl bg-surface p-2 dark:bg-surface-dark"
          >
            <ScrollView>
              {options.map((o) => (
                <Pressable
                  key={o.value}
                  onPress={() => {
                    onChange(o.value);
                    setOpen(false);
                  }}
                  className="flex-row items-center justify-between rounded-xl px-4 py-3 active:bg-canvas dark:active:bg-canvas-dark"
                >
                  <Text
                    variant="body"
                    className={`flex-1 text-sm ${o.value === value ? "text-primary" : ""}`}
                    numberOfLines={1}
                  >
                    {o.label}
                  </Text>
                  {o.value === value ? <Check size={16} color="#059669" /> : null}
                </Pressable>
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}
