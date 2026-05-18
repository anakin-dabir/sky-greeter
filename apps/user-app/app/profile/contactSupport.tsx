import React, { useState, useRef } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, TextInput } from "react-native";
import { useRouter } from "expo-router";
import AirportDropdown from "@/components/AirportDropdown";
import { AppText, AppTextInput } from "@/components";

export default function ContactSupport() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [category, setCategory] = useState("");
  const [subject, setSubject] = useState("");
  const [specialRequest, setSpecialRequest] = useState("");

  const fieldRefs = useRef<Record<string, View | null>>({});
  const [dropdownPositions, setDropdownPositions] = useState<Record<string, { top: number; left: number; width: number }>>({});
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  const measureField = (key: string) => {
    const ref = fieldRefs.current[key];
    if (!ref) return;
    ref.measure((x, y, width, height, pageX, pageY) => {
      setDropdownPositions(p => ({
        ...p,
        [key]: { top: pageY + height + 4, left: pageX, width },
      }));
    });
  };

  const CATEGORY_OPTIONS = [
    { code: "Booking Issue", label: "Booking Issue" },
    { code: "Payment Problem", label: "Payment Problem" },
    { code: "Report Concierge", label: "Report Concierge" },
    { code: "Other", label: "Other" },
  ];

  return (
    <View style={styles.root}>
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 60 }} showsVerticalScrollIndicator={false}>
        {/* FORM */}
        <View style={styles.contentContainer}>
          <AppText style={styles.heading}>Contact Support</AppText>
          <AppText style={styles.subHeading}>We're here to help! Send us a message and we'll respond as soon as possible.</AppText>

          {/* Email */}
          <AppText style={styles.inputLabel}>Email Address</AppText>
          <View style={styles.Wrapper}>
            <AppTextInput style={styles.formInput} placeholder="Enter your email" placeholderTextColor="#94A3B8" value={email} onChangeText={setEmail} />
          </View>

          {/* Category Dropdown */}
          <AppText style={styles.inputLabel}>Category</AppText>
          <View
            ref={el => {
              fieldRefs.current["Category"] = el;
            }}
            onLayout={() => measureField("Category")}
            style={styles.Wrapper}
          >
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => {
                measureField("Category");
                setActiveDropdown("Category");
              }}
              style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 14, paddingHorizontal: 12 }}
            >
              <AppText style={{ color: category ? "#0F172A" : "#94A3B8" }}>{category || "Select a category"}</AppText>
              <Image source={require("@/assets/icons/chevron-down.png")} style={{ width: 25, height: 14 }} />
            </TouchableOpacity>
          </View>

          {/* Subject */}
          <AppText style={styles.inputLabel}>Subject</AppText>
          <View style={styles.Wrapper}>
            <AppTextInput style={styles.formInput} placeholder="Enter your subject" placeholderTextColor="#94A3B8" value={subject} onChangeText={setSubject} />
          </View>

          {/* Special Request */}
          <AppText style={styles.inputLabel}>Special Request</AppText>
          <View style={[styles.Wrapper, { height: 130 }]}>
            <AppTextInput
              style={[styles.formInput, { height: 120, textAlignVertical: "top" }]}
              placeholder="Please provide as much details as possible about your issue"
              placeholderTextColor="#94A3B8"
              value={specialRequest}
              onChangeText={setSpecialRequest}
              multiline
            />
          </View>

          <View style={styles.buttonWrapper}>
            <TouchableOpacity style={styles.sendButton}>
              <AppText style={styles.sendButtonText}>Send Message</AppText>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.expectedContainer}>
          <AppText style={styles.expectedHeading}>Expected Response Times</AppText>
          <View style={{ marginTop: 8, paddingLeft: 10 }}>
            <AppText style={styles.bulletItem}>• Urgent: within 2 hours</AppText>
            <AppText style={styles.bulletItem}>• High: within 6 hours</AppText>
            <AppText style={styles.bulletItem}>• Medium: within 24 hours</AppText>
            <AppText style={styles.bulletItem}>• Low: within 48 hours</AppText>
          </View>
        </View>

        {/* DROPDOWN */}
        {activeDropdown && dropdownPositions["Category"] && (
          <>
            <TouchableOpacity style={[StyleSheet.absoluteFill, { zIndex: 9 }]} activeOpacity={1} onPress={() => setActiveDropdown(null)} />
            <View
              style={{
                position: "absolute",
                top: dropdownPositions["Category"].top,
                left: dropdownPositions["Category"].left,
                width: dropdownPositions["Category"].width,
                zIndex: 10,
              }}
            >
              <AirportDropdown
                title="Select Category"
                items={CATEGORY_OPTIONS}
                onSelect={code => {
                  setCategory(code);
                  setActiveDropdown(null);
                }}
                onClose={() => setActiveDropdown(null)}
                maxHeight={180}
              />
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F8FAFC" },
  container: { flex: 1 },
  contentContainer: {
    borderWidth: 1,
    padding: 12,
    borderColor: "#E2E8F0",
    borderRadius: 15,
    flex: 1,
    width: "88%",
    alignSelf: "center",
    marginTop: 15,
    backgroundColor: "white",
  },
  heading: { fontSize: 22, fontWeight: "700", color: "#0F172A", marginBottom: 10, alignSelf: "center" },
  subHeading: { fontSize: 13, color: "#475569", textAlign: "center", marginTop: 4, marginBottom: 15 },
  inputLabel: { fontSize: 15, color: "#0F172A", marginTop: 12, marginBottom: 6 },
  Wrapper: { position: "relative", borderWidth: 1, borderColor: "#E2E8F0", borderRadius: 12, overflow: "hidden", justifyContent: "center" },
  formInput: { fontSize: 14, color: "#0F172A", paddingVertical: 14, paddingHorizontal: 12 },
  buttonWrapper: { justifyContent: "flex-start", alignItems: "flex-start", marginTop: 10 },
  sendButton: { backgroundColor: "#001C34", paddingVertical: 16, paddingHorizontal: 50, borderRadius: 12, marginTop: 10 },
  sendButtonText: { color: "white", fontWeight: "600", fontSize: 14 },
  expectedContainer: {
    borderWidth: 1,
    padding: 12,
    borderColor: "#E2E8F0",
    borderRadius: 15,
    flex: 1,
    width: "88%",
    alignSelf: "center",
    marginTop: 15,
    backgroundColor: "#F1F5F9",
  },
  expectedHeading: { fontSize: 20, fontWeight: "700", color: "#0F172A", marginBottom: 10 },
  bulletItem: { fontSize: 14, color: "#344256", marginBottom: 4 },
});
