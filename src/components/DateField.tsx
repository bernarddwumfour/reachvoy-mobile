import { useState } from "react";
import { Modal, Pressable, View } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Calendar } from "lucide-react-native";
import { Text } from "./Text";
import { Button } from "./Button";

// Date field that opens a bottom-sheet spinner + Done button. Using a modal
// with an explicit Done avoids the iOS bug where the inline picker fires
// onChange on every tick and closing on the first change dismisses it before a
// date can be chosen. Works identically on iOS and Android.
export function DateField({
  value,
  onChange,
  maximumDate,
  minimumDate,
}: {
  value: string; // ISO yyyy-mm-dd
  onChange: (iso: string) => void;
  maximumDate?: Date;
  minimumDate?: Date;
}) {
  const [open, setOpen] = useState(false);
  const [temp, setTemp] = useState(() => new Date(value));

  const openPicker = () => {
    setTemp(new Date(value));
    setOpen(true);
  };
  const commit = () => {
    onChange(temp.toISOString().slice(0, 10));
    setOpen(false);
  };

  return (
    <>
      <Pressable
        onPress={openPicker}
        className="h-9 flex-1 flex-row items-center justify-between gap-2 rounded-full border border-line bg-surface px-4 dark:border-line-dark dark:bg-surface-dark"
      >
        <Text variant="caption" className="text-ink dark:text-ink-dark">
          {value}
        </Text>
        <Calendar size={14} color="#94a3b8" />
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable className="flex-1 justify-end bg-black/40" onPress={() => setOpen(false)}>
          <Pressable onPress={() => {}} className="rounded-t-3xl bg-surface p-4 dark:bg-surface-dark">
            <View className="items-center">
              <DateTimePicker
                value={temp}
                mode="date"
                display="spinner"
                maximumDate={maximumDate}
                minimumDate={minimumDate}
                onChange={(_, date) => date && setTemp(date)}
              />
            </View>
            <Button label="Done" onPress={commit} className="mt-2" />
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}
