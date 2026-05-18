import React, { useState } from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { useRouter } from "expo-router";
import { AppText, AppTextInput, ScreenWrapper, SuccessView } from "@/components";
import { useResetPasswordMutation } from "@/api";
import { callApi } from "@/utils";

// ✅ Define the type for form errors
type FormErrors = {
  password?: string;
  confirmPassword?: string;
};

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const router = useRouter();
  const [success, successSet] = useState(false);

  const passwordRules = [
    { label: "Must be a minimum of 8 characters", valid: password.length >= 8 },
    { label: "Must include at least 1 capital letter", valid: /[A-Z]/.test(password) },
    { label: "Must have at least 1 special character", valid: /[!@#$%^&*(),.?\":{}|<>]/.test(password) },
    { label: "Must contain at least 1 number", valid: /\d/.test(password) },
  ];

  const { token } = useLocalSearchParams();

  const passwordValid = passwordRules.every(rule => rule.valid);
  const passwordsMatch = confirmPassword === password && password.length > 0;

  const [reset, { isLoading }] = useResetPasswordMutation();

  const handlereset = async () => {
    let newErrors: FormErrors = {};

    if (!password.trim()) newErrors.password = "Password is required.";
    if (!confirmPassword.trim()) newErrors.confirmPassword = "Please confirm your password.";
    if (password && !passwordValid) newErrors.password = "Your password does not meet all security requirements.";
    if (password && confirmPassword && !passwordsMatch) newErrors.confirmPassword = "Passwords do not match.";

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;
    await callApi(reset, { password, token }, { serverError: true, serverSuccess: true }, () => {
      successSet(true);
    });
  };

  return (
    <ScreenWrapper>
      {!success ? (
        <View style={styles.rootContainer}>
          <>
            <View>
              <AppText style={styles.heading}>Reset Password</AppText>
              <AppText style={styles.subheading}>Please enter your new password</AppText>
            </View>

            {/* Password */}
            <View style={styles.innerContainer}>
              <AppText style={styles.label}>Password</AppText>
              <View style={[styles.passwordWrapper, errors.password && { borderColor: "#DC2626" }]}>
                <AppTextInput
                  style={styles.passwordInput}
                  placeholder="Password"
                  placeholderTextColor="#94A3B8"
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                  <Ionicons name={showPassword ? "eye-off" : "eye"} size={20} color="#64748B" />
                </TouchableOpacity>
              </View>

              {/* Password Checklist */}
              {password.length > 0 && (
                <View style={styles.passwordChecklistContainer}>
                  {!passwordValid && <AppText style={styles.passwordWarning}>The password does not satisfy all the necessary criteria listed below.</AppText>}
                  {passwordRules.map((rule, idx) => (
                    <View key={idx} style={styles.passwordRuleRow}>
                      <Ionicons name={rule.valid ? "checkmark-circle" : "ellipse-outline"} size={16} color={rule.valid ? "#16A34A" : "#94A3B8"} />
                      <AppText style={[styles.passwordRuleText, rule.valid && { color: "#16A34A" }]}>{rule.label}</AppText>
                    </View>
                  ))}
                </View>
              )}
              {errors.password && <AppText style={styles.errorText}>{errors.password}</AppText>}
            </View>

            {/* Confirm Password */}
            <View style={styles.innerContainer}>
              <AppText style={styles.label}>Confirm Password</AppText>
              <View style={[styles.passwordWrapper, errors.confirmPassword && { borderColor: "#DC2626" }]}>
                <AppTextInput
                  style={styles.passwordInput}
                  placeholder="Confirm password"
                  placeholderTextColor="#94A3B8"
                  secureTextEntry={!showConfirmPassword}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                />
                <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)} style={styles.eyeIcon}>
                  <Ionicons name={showConfirmPassword ? "eye-off" : "eye"} size={20} color="#64748B" />
                </TouchableOpacity>
              </View>
              {errors.confirmPassword && <AppText style={styles.errorText}>{errors.confirmPassword}</AppText>}
            </View>

            {/* Create Account Button */}
            <TouchableOpacity style={styles.createBtn} onPress={handlereset} disabled={isLoading}>
              <AppText style={styles.createText}>{isLoading ? "Resetting ..." : "Reset Password"}</AppText>
            </TouchableOpacity>
          </>
        </View>
      ) : (
        <SuccessView
          heading="Reset Password Success"
          description="Your password has been reset successfully"
          linkHref="/auth/login"
          linkText="Login to Continue"
        />
      )}
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 20,
    paddingVertical: 20,
    gap: 20,
  },
  container: {
    gap: 20,
  },
  innerContainer: {
    gap: 3,
  },
  heading: {
    fontSize: 22,
    fontWeight: "700",
    color: "#0F172A",
  },
  subheading: {
    fontSize: 13,
    color: "#475569",
    lineHeight: 18,
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
    color: "#0F172A",
  },
  helperText: {
    fontSize: 12,
    color: "#64748B",
  },
  passwordWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    backgroundColor: "#fff",
  },
  passwordInput: {
    flex: 1,
    padding: 12,
    fontSize: 14,
    color: "#000000",
  },
  passwordChecklistContainer: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    padding: 12,
    gap: 4,
  },
  passwordWarning: {
    color: "#DC2626",
    fontSize: 13,
  },
  passwordRuleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  passwordRuleText: {
    marginLeft: 8,
    color: "#475569",
    fontSize: 13,
  },
  eyeIcon: {
    paddingHorizontal: 12,
  },
  link: {
    color: "#0F172A",
    fontWeight: "600",
  },
  createBtn: {
    backgroundColor: "#0F172A",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  createText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
  errorText: {
    color: "#DC2626",
    fontSize: 12,
  },

});
