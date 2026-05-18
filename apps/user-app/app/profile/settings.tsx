import React, { useState, useRef } from "react";
import { View, StyleSheet, TouchableOpacity, Image, ScrollView, Switch } from "react-native";
import { useRouter } from "expo-router";
import AirportDropdown from "@/components/AirportDropdown";
import { AppText, DropdownModal, ScrollViewContainer } from "@/components";
import { useAppSelector, useBackHandler, useDropdown } from "@/hooks";
import { TIMEZONES } from "@config/config/time.config";
import { useFormValidation } from "@ui/rhf";

export default function Settings() {
  useBackHandler({ route: "/dashboard/profile", type: "back" });
  const router = useRouter();

  const [twoFactor, setTwoFactor] = useState(false);
  const [timeZone, setTimeZone] = useState<string | null>("Eastern Time Zone (EST)");
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  const user = useAppSelector(state => state.auth.user);
  const { userPreferences = {}, notificationPreferences } = user || {};
  const { deliveryMethods, events } = notificationPreferences || {};
  const {} = useFormValidation({
    defaultValues: {},
    onSubmit: async values => {},
  });
  const timezoneDropdown = useDropdown(270);

  return (
    <ScrollViewContainer
      outsideScrollViewContent={
        <DropdownModal state={timezoneDropdown}>
          <AirportDropdown
            title={`Select Timezone`}
            items={TIMEZONES}
            valueKey="value"
            onSelect={code => {
              setTimeZone(code);
              timezoneDropdown.close();
            }}
            onClose={timezoneDropdown.close}
            maxHeight={220}
          />
        </DropdownModal>
      }
    >
      {/* APPEARANCE */}
      <View style={styles.card}>
        <AppText style={styles.sectionTitle}>Appearance</AppText>

        {[{ label: "TimeZone", value: timeZone }].map(({ label, value }) => (
          <View key={label} style={styles.field}>
            <AppText style={styles.label}>{label === "TimeZone" ? "Time Zone" : label}</AppText>
            <TouchableOpacity ref={timezoneDropdown.triggerRef} activeOpacity={0.9} onPress={timezoneDropdown.toggle} style={styles.dropdownButton}>
              <AppText style={[styles.dropdownText, { color: value ? "#0F172A" : "#94A3B8" }]}>{value}</AppText>
              <Image source={require("@/assets/icons/chevron-down.png")} style={styles.dropdownIcon} />
            </TouchableOpacity>
          </View>
        ))}
      </View>

      {/* SECURITY */}
      <View style={styles.card}>
        <AppText style={styles.sectionTitle}>Security</AppText>

        <View style={styles.row}>
          <View>
            <AppText style={styles.label}>Two-Factor Authentication</AppText>
            <AppText style={styles.subText}>Add an extra layer of security</AppText>
          </View>
          <Switch value={twoFactor} onValueChange={setTwoFactor} trackColor={{ false: "#94A3B8", true: "#17C964" }} thumbColor="#fff" />
        </View>

        <TouchableOpacity style={styles.primaryButton} onPress={() => router.push("/profile/changePassword")}>
          <AppText style={styles.primaryButtonText}>Change Password</AppText>
        </TouchableOpacity>
      </View>

      {/* PRIVACY */}
      {/* <View style={styles.card}>
          <AppText style={styles.sectionTitle}>Privacy & Data</AppText>

          <View style={styles.row}>
            <View>
              <AppText style={styles.label}>Data Sharing</AppText>
              <AppText style={styles.subText}>Share anonymized data for service improvement</AppText>
            </View>
            <Switch value={dataSharing} onValueChange={setDataSharing} trackColor={{ false: "#94A3B8", true: "#17C964" }} thumbColor="#fff" />
          </View>

          <View style={[styles.row, { marginTop: 12 }]}>
            <View>
              <AppText style={styles.label}>Marketing Communications</AppText>
              <AppText style={styles.subText}>Receive promotional emails and offers</AppText>
            </View>
            <Switch value={marketing} onValueChange={setMarketing} trackColor={{ false: "#94A3B8", true: "#17C964" }} thumbColor="#fff" />
          </View>
          <TouchableOpacity style={styles.secondaryButton}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Image source={require("@/assets/icons/download.png")} style={{ width: 18, height: 18, marginRight: 6, tintColor: "#0F172A" }} />
              <AppText style={styles.secondaryButtonText}>Download Data</AppText>
            </View>
          </TouchableOpacity>
        </View> */}

      {/* DELETE */}
      <View style={styles.delcard}>
        <AppText style={styles.sectionTitle}>Delete Account</AppText>
        <TouchableOpacity style={styles.deleteButton}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Image source={require("@/assets/icons/trash.png")} resizeMode="contain" style={{ width: 18, height: 18, marginRight: 6, tintColor: "#D00707" }} />
            <AppText style={styles.deleteButtonText}>Delete Account</AppText>
          </View>
        </TouchableOpacity>
        <AppText style={styles.warningText}>Once your account is deleted, you can't recover it. Please make sure you're certain about this decision.</AppText>
      </View>
    </ScrollViewContainer>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F8FAFC" },
  container: { flex: 1 },
  card: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 16,
    padding: 16,
    marginTop: 18,
    backgroundColor: "white",
  },
  delcard: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 16,
    padding: 16,
    marginTop: 18,
    backgroundColor: "#FFF1F3",
  },
  sectionTitle: { fontWeight: "600", color: "#0F172A", fontSize: 16, marginBottom: 12 },
  field: { marginBottom: 14 },
  label: { color: "#323539", marginBottom: 6, fontSize: 14, fontWeight: "600" },
  dropdownButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "white",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  dropdownText: { color: "#475569", fontSize: 14, flexShrink: 1 },
  dropdownIcon: { width: 25, height: 15, tintColor: "#475569" },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  subText: { color: "#344256", fontSize: 12, marginTop: 2 },
  primaryButton: { backgroundColor: "#001C34", borderRadius: 10, paddingVertical: 12, marginTop: 4, alignItems: "center" },
  primaryButtonText: { color: "white" },
  secondaryButton: {
    marginTop: 14,
    borderWidth: 1,
    borderColor: "#E5E5E7",
    paddingVertical: 10,
    borderRadius: 14,
    alignSelf: "flex-end",
    paddingHorizontal: 8,
  },
  secondaryButtonText: { color: "#323539", fontWeight: "600" },
  deleteButton: { marginTop: 6, backgroundColor: "white", paddingVertical: 12, borderWidth: 1, borderRadius: 14, alignItems: "center", borderColor: "#D00707" },
  deleteButtonText: { color: "#D00707", fontWeight: "500" },
  warningText: { color: "#344256", fontSize: 15, marginTop: 8, lineHeight: 18 },
});
