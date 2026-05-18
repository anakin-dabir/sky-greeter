import { StyleSheet, View } from "react-native";
import { AppText, AppTextInput } from "./StyledText";
import type { TextInputProps, TextStyle, ViewStyle } from "react-native";
import { Controller } from "@ui/rhf";
import { TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";

interface Props extends TextInputProps {
  containerStyle?: ViewStyle;
  inputStyle?: TextInputProps["style"];
  labelStyle?: TextStyle;
  control: any;
  name: string;
  rules?: any;
  label: string;
  placeholder: string;
  password?: boolean;
}

export function ControlledTextInput({ containerStyle, inputStyle, labelStyle, control, name, rules, label, placeholder, password, ...props }: Props) {
  const [showPassword, showPasswordSet] = useState(false);
  return (
    <Controller
      name={name}
      control={control}
      rules={rules}
      render={({ field: { value, onChange }, fieldState: { error } }) => {
        return (
          <View style={[styles.formField, containerStyle]}>
            <AppText style={[styles.formLabel, labelStyle]}>{label}</AppText>
            <View style={styles.rootWrapper}>
              <View style={[styles.inputWrapper, !!error && { borderColor: "red" }]}>
                <AppTextInput
                  value={value}
                  onChangeText={onChange}
                  style={[styles.input, inputStyle, password && { paddingRight: 33 }]}
                  placeholder={placeholder}
                  placeholderTextColor="#94A3B8"
                  secureTextEntry={showPassword}
                  {...props}
                />

                {password && (
                  <TouchableOpacity style={styles.eyeIconContainer} onPress={() => showPasswordSet(prev => !prev)}>
                    <Ionicons name={showPassword ? "eye-off" : "eye"} size={20} color="#6B7280" />
                  </TouchableOpacity>
                )}
              </View>
              {error?.message && <AppText style={styles.errorText}>{error?.message}</AppText>}
            </View>
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  formField: { gap: 4 },
  formLabel: { color: "#0F172A", fontSize: 14 },
  rootWrapper: {
    gap: 2,
  },
  inputWrapper: {
    gap: 2,
    position: "relative",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    overflow: "hidden",
    justifyContent: "center",
  },
  input: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    fontSize: 14,
    color: "#0F172A",
  },
  errorText: {
    color: "red",
    fontSize: 11,
  },
  eyeIconContainer: {
    position: "absolute",
    right: 10,
    top: "50%",
    transform: [{ translateY: "-50%" }],
  },
});
