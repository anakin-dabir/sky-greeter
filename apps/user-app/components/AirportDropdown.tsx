import React from "react";
import { View, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { AppText } from "./StyledText";

export type Props<T> = {
  title?: string;
  items: T[];
  labelKey?: keyof T;
  valueKey?: keyof T;
  onSelect: (value: any) => void;
  onClose?: () => void;
  maxHeight?: number;
};

export default function AirportDropdown<T extends Record<string, any>>({
  title,
  items,
  onSelect,
  onClose,
  maxHeight,
  labelKey = "label" as keyof T,
  valueKey = "code" as keyof T,
}: Props<T>) {
  return (
    <View style={styles.wrapper}>
      <AppText style={styles.title}>{title}</AppText>
      <View style={styles.dashedBoxContainer}>
        <View style={styles.dashedBox} />
      </View>

      <View style={{ maxHeight }}>
        <ScrollView
          nestedScrollEnabled
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingVertical: 4, gap: 4 }}
          showsVerticalScrollIndicator
          style={{ flexGrow: 0 }}
        >
          {items.map((item, index) => {
            const displayLabel = item[labelKey] as string;
            const itemValue = item[valueKey];
            return (
              <TouchableOpacity
                key={index}
                activeOpacity={0.9}
                style={styles.item}
                onPress={() => {
                  onSelect(itemValue);
                  onClose?.();
                }}
              >
                <AppText style={styles.itemText}>{displayLabel}</AppText>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    overflow: "hidden",
    flex: 1,
    gap: 6,
  },
  title: { color: "#9AA4B2", fontSize: 14, paddingHorizontal: 4 },
  item: {
    backgroundColor: "#F3F4F6",
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  itemText: { color: "#0F172A", fontSize: 14, fontWeight: "500" },
  dashedBoxContainer: {
    paddingHorizontal: 4,
  },
  dashedBox: {
    width: "100%",
    borderBottomWidth: 1,
    borderColor: "#CBD5E1",
    borderStyle: "dashed",
  },
});
