import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import CountryFlag from "react-native-country-flag";
import { AppText } from "./StyledText";

type Country = {
  code: string;
  dialCode: string;
};

type PhoneInputProps = {
  value?: string;
  onChange?: (val: string) => void;
};

const countries: Country[] = [
  { code: "US", dialCode: "+1" },
  { code: "GB", dialCode: "+44" },
  { code: "CA", dialCode: "+1" },
  { code: "AE", dialCode: "+971" },
  { code: "PK", dialCode: "+92" },
  { code: "IN", dialCode: "+91" },
  { code: "SA", dialCode: "+966" },
  { code: "EG", dialCode: "+20" },
  { code: "NG", dialCode: "+234" },
  { code: "FR", dialCode: "+33" },
];

export default function PhoneInput({ value = "", onChange }: PhoneInputProps) {
  const [selectedCountry, setSelectedCountry] = useState<Country>(countries[0]);
  const [phone, setPhone] = useState<string>(value);
  const [dropdownVisible, setDropdownVisible] = useState<boolean>(false);

  const handleSelectCountry = (country: Country) => {
    setSelectedCountry(country);
    setDropdownVisible(false);
    if (onChange) onChange(`${country.dialCode}${phone}`);
  };

  const handlePhoneChange = (text: string) => {
    const cleaned = text.replace(/\D/g, "");
    setPhone(cleaned);
    if (onChange) onChange(`${selectedCountry.dialCode}${cleaned}`);
  };

  return (
    <View style={{ gap: 3 }}>
      <AppText style={styles.label}>Phone Number</AppText>

      <View style={styles.inputWrapper}>
        {/* Country Picker */}
        <TouchableOpacity style={styles.countryPicker} onPress={() => setDropdownVisible(!dropdownVisible)} activeOpacity={0.8}>
          <CountryFlag isoCode={selectedCountry.code} size={14} style={{ marginRight: 6 }} />
          <Text style={styles.countryText}>{selectedCountry.code}</Text>
          <Text style={styles.dialCode}>{selectedCountry.dialCode}</Text>
          <Ionicons name={dropdownVisible ? "chevron-up" : "chevron-down"} size={14} color="#64748B" />
        </TouchableOpacity>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Phone Input */}
        <TextInput
          style={styles.phoneInput}
          value={phone}
          onChangeText={handlePhoneChange}
          placeholder="Enter your phone number"
          placeholderTextColor="#94A3B8"
          keyboardType="phone-pad"
        />
      </View>

      {/* Dropdown */}
      {dropdownVisible && (
        <View style={styles.dropdown}>
          <FlatList
            data={countries}
            scrollEnabled={false}
            keyExtractor={item => item.code}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.dropdownItem} onPress={() => handleSelectCountry(item)}>
                <CountryFlag isoCode={item.code} size={14} />
                <AppText style={styles.dropdownItemText}>
                  {item.code} {item.dialCode}
                </AppText>
              </TouchableOpacity>
            )}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 14,
    fontWeight: "500",
    color: "#0F172A",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    backgroundColor: "#fff",
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  countryPicker: {
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 8,
    gap: 4,
  },
  countryText: {
    fontSize: 13,
    color: "#64748B",
    marginRight: 3,
  },
  dialCode: {
    fontSize: 13,
    color: "#64748B",
    marginRight: 4,
  },
  divider: {
    height: 20,
    width: 1,
    backgroundColor: "#E2E8F0",
    marginRight: 6,
  },
  phoneInput: {
    flex: 1,
    fontSize: 14,
    color: "#0F172A",
    paddingVertical: 10,
  },
  dropdown: {
    position: "absolute",
    top: 68,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 3,
    zIndex: 100,
  },
  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  dropdownItemText: {
    fontSize: 14,
    color: "#0F172A",
  },
});
