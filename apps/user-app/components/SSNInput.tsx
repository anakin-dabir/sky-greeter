import React, { useState } from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import MaskInput from "react-native-mask-input";
import { AppText } from "./StyledText";
import { Ionicons } from "@expo/vector-icons";

export function SSNInput({ setSsn, error = "" }) {
  const [maskedSsn, setMaskedSsn] = useState("");
  const [showSsn, setShowSsn] = useState(true);

  const SSN_MASK = [/\d/, /\d/, /\d/, "-", /\d/, /\d/, "-", /\d/, /\d/, /\d/, /\d/];

  return (
    <View style={styles.container}>
      <AppText style={styles.label}>Social Security Number</AppText>

      <View style={[styles.inputContainer, error && { borderColor: "#DC2626" }]}>
        <MaskInput
          value={maskedSsn}
          onChangeText={(masked, unmasked) => {
            setMaskedSsn(masked);
            setSsn(unmasked);
          }}
          mask={SSN_MASK}
          keyboardType="numeric"
          placeholder="XXX-XX-XXXX"
          style={styles.input}
          secureTextEntry={!showSsn}
          placeholderTextColor="#94A3B8"
        />
        <TouchableOpacity onPress={() => setShowSsn(!showSsn)} style={styles.eyeIcon}>
          <Ionicons name={showSsn ? "eye-off" : "eye"} size={20} color="#64748B" />
        </TouchableOpacity>
      </View>

      {error ? (
        <AppText style={styles.errorText}>Please enter a valid SSN.</AppText>
      ) : (
        <AppText style={styles.warning}>Your data is encrypted using bank-grade AES-256 security.</AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 3 },
  label: { fontSize: 14, fontWeight: "500", color: "#0F172A" },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    backgroundColor: "#fff",
  },
  input: { flex: 1, padding: 12, fontSize: 14, color: "#000000" },
  warning: { fontSize: 12, color: "#64748B" },
  errorText: { fontSize: 12, color: "#DC2626" },
  eyeIcon: { paddingHorizontal: 12 },
});
