import { View, TouchableOpacity, Image, StyleSheet, ScrollView } from "react-native";
import { AppText } from "@/components/StyledText";
import { useDropdown } from "@/hooks/useDropdown";
import { DropdownModal } from "@/components/DropdownModal";

interface Props {
  label: string;
  value: number;
  onChange: (val: number) => void;
  style?: any;
}

const OPTIONS = Array.from({ length: 11 }, (_, i) => i);

export function SimpleSelect({ label, value, onChange, style }: Props) {
  const dropdown = useDropdown(200);

  return (
    <View style={[styles.selectField, style]}>
      <AppText style={styles.formLabel}>{label}</AppText>

      <TouchableOpacity ref={dropdown.triggerRef} activeOpacity={0.9} onPress={dropdown.toggle} style={styles.dropdownButton}>
        <AppText style={styles.dropdownText}>{value}</AppText>
        <Image source={require("@/assets/icons/chevron-down.png")} style={styles.dropdownIcon} />
      </TouchableOpacity>

      <DropdownModal
        state={dropdown}
        style={{
          elevation: 5,
          borderRadius: 16,
        }}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "#FFFFFF",
            borderWidth: 1,
            borderColor: "#E2E8F0",
            shadowColor: "#000",
            shadowOpacity: 0.08,
            shadowRadius: 16,
            shadowOffset: { width: 0, height: 3 },
            paddingVertical: 10,
            paddingHorizontal: 12,
            gap: 5,
            height: 200,
          }}
        >
          <AppText style={styles.dropdownTitle}>{label.toLowerCase()}</AppText>
          <View style={styles.dottedDivider} />

          <ScrollView nestedScrollEnabled showsVerticalScrollIndicator style={{ maxHeight: 180 }}>
            {OPTIONS.map(num => (
              <TouchableOpacity
                key={num}
                style={styles.dropdownItem}
                onPress={() => {
                  onChange(num);
                  dropdown.close();
                }}
              >
                <AppText style={styles.dropdownItemText}>{num}</AppText>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </DropdownModal>
    </View>
  );
}

const styles = StyleSheet.create({
  selectField: { flex: 1, gap: 6, overflow: "hidden" },
  formLabel: { color: "#0F172A", fontWeight: "600", fontSize: 14 },
  dropdownButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "white",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  dropdownText: { color: "#475569", fontSize: 14, flexShrink: 1 },
  dropdownIcon: { width: 25, height: 15, tintColor: "#475569" },

  dropdownTitle: { fontSize: 13, color: "#64748B", paddingHorizontal: 4, textTransform: "capitalize" },
  dottedDivider: { borderBottomWidth: 1, borderStyle: "dotted", borderColor: "#CBD5E1" },

  dropdownItem: { padding: 8 },
  dropdownItemText: { color: "#0F172A", fontSize: 14 },
});
