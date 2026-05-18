import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, SafeAreaView, Alert } from "react-native";
import { Ionicons, FontAwesome } from "@expo/vector-icons";
import { Link } from "expo-router";
import PhoneInput from "@/components/PhoneInput";
import { useRouter } from "expo-router";
import { ExternalAuthButtons } from "@/components/auth/externalLoginButtons";
import { AppText, AppTextInput, SSNInput, ScreenWrapper } from "@/components";
import { KeyboardAwareScrollView, KeyboardStickyView, KeyboardToolbar } from "react-native-keyboard-controller";
import { ShowChildren } from "@ui/components/ShowChildren";
import { useRegisterMutation } from "@/api";
import { callApi } from "@/utils";
import { useExternalLink } from "@/hooks";
import { PRIVACY_POLICY_URL } from "@/constants";

// ✅ Define the type for form errors
type FormErrors = {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  ssn?: string;
  password?: string;
  confirmPassword?: string;
  acceptTerms?: string;
  city?: string;
  country?: string;
  address?: string;
};

export default function Register() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [ssn, setSsn] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [address, setAddress] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [role, setRole] = useState<"customer">("customer");
  const router = useRouter();

  const passwordRules = [
    { label: "Must be a minimum of 8 characters", valid: password.length >= 8 },
    { label: "Must include at least 1 capital letter", valid: /[A-Z]/.test(password) },
    { label: "Must have at least 1 special character", valid: /[!@#$%^&*(),.?\":{}|<>]/.test(password) },
    { label: "Must contain at least 1 number", valid: /\d/.test(password) },
  ];

  const passwordValid = passwordRules.every(rule => rule.valid);
  const passwordsMatch = confirmPassword === password && password.length > 0;

  const [register, { isLoading }] = useRegisterMutation();

  const handleRegister = async () => {
    let newErrors: FormErrors = {};

    if (!firstName.trim()) newErrors.firstName = "First name is required.";
    if (!lastName.trim()) newErrors.lastName = "Last name is required.";
    if (!email.trim()) newErrors.email = "Email is required.";
    if (!phone.trim()) newErrors.phone = "Phone number is required.";
    if (!password.trim()) newErrors.password = "Password is required.";
    if (!confirmPassword.trim()) newErrors.confirmPassword = "Please confirm your password.";
    if (!acceptTerms) newErrors.acceptTerms = "You must accept the Terms & Conditions.";

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) newErrors.email = "Please enter a valid email address.";
    if (phone && phone.replace(/\D/g, "").length < 10) newErrors.phone = "Please enter a valid phone number.";
    if (password && !passwordValid) newErrors.password = "Your password does not meet all security requirements.";
    if (password && confirmPassword && !passwordsMatch) newErrors.confirmPassword = "Passwords do not match.";

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;
    await callApi(
      register,
      { firstName, lastName, email, phoneNo: phone, password, role: role.toUpperCase() },
      { serverError: true, serverSuccess: true },
      () => {
        router.push({
          pathname: "/auth/verify",
          params: { email },
        });
      }
    );
  };

  const { openLink } = useExternalLink();
  return (
    <ScreenWrapper>
      <View style={styles.rootContainer}>
        <View>
          <AppText style={styles.heading}>Create Your Account</AppText>
          <AppText style={styles.subheading}>Enter Your details to create your account</AppText>
        </View>
        <KeyboardAwareScrollView bottomOffset={25} contentContainerStyle={styles.container}>
          {/* First Name */}
          <View style={styles.innerContainer}>
            <AppText style={styles.label}>First Name</AppText>
            <AppTextInput
              style={[styles.input, errors.firstName && { borderColor: "#DC2626" }]}
              placeholder="Enter first name"
              placeholderTextColor="#94A3B8"
              value={firstName}
              onChangeText={setFirstName}
            />
            {errors.firstName && <AppText style={styles.errorText}>{errors.firstName}</AppText>}
          </View>

          {/* Last Name */}
          <View style={styles.innerContainer}>
            <AppText style={styles.label}>Last Name</AppText>
            <AppTextInput
              style={[styles.input, errors.lastName && { borderColor: "#DC2626" }]}
              placeholder="Enter last name"
              placeholderTextColor="#94A3B8"
              value={lastName}
              onChangeText={setLastName}
            />
            {errors.lastName && <AppText style={styles.errorText}>{errors.lastName}</AppText>}
          </View>

          {/* Email */}
          <View style={styles.innerContainer}>
            <AppText style={styles.label}>Email</AppText>
            <AppTextInput
              style={[styles.input, errors.email && { borderColor: "#DC2626" }]}
              placeholder="Enter your email address"
              placeholderTextColor="#94A3B8"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            {errors.email && <AppText style={styles.errorText}>{errors.email}</AppText>}
          </View>

          {/* Phone Number */}
          <View style={styles.innerContainer}>
            <PhoneInput value={phone} onChange={setPhone} />
            {errors.phone && <AppText style={styles.errorText}>{errors.phone}</AppText>}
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

          {/* Terms & Conditions */}
          <View style={styles.innerContainer}>
            <TouchableOpacity style={styles.checkboxWrapper} onPress={() => setAcceptTerms(!acceptTerms)}>
              <View style={[styles.checkbox, acceptTerms && styles.checkboxChecked]}>
                {acceptTerms && <Ionicons name="checkmark" size={14} color="#fff" />}
              </View>
              <AppText style={styles.checkboxLabel}>
                By clicking here, I accept the Worldwide Greeter <AppText style={styles.link}>Terms & Conditions</AppText> and{" "}
                <AppText onPress={() => openLink(PRIVACY_POLICY_URL)} style={styles.link}>
                  Privacy Policy
                </AppText>
                .
              </AppText>
            </TouchableOpacity>
            {errors.acceptTerms && <AppText style={styles.errorText}>{errors.acceptTerms}</AppText>}
          </View>

          {/* Create Account Button */}
          <TouchableOpacity style={styles.createBtn} onPress={handleRegister} disabled={isLoading}>
            <AppText style={styles.createText}>{isLoading ? "Creating Account ..." : "Create Account"}</AppText>
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.dividerWrapper}>
            <View style={styles.divider} />
            <AppText style={styles.orText}>Or</AppText>
            <View style={styles.divider} />
          </View>

          {/* Social Buttons */}
          <ShowChildren ef={role === "customer"}>
            <ExternalAuthButtons disabled={isLoading} callback={() => router.replace("/dashboard")} register />
          </ShowChildren>

          {/* Footer */}
          <AppText style={styles.footerText}>
            Already have an account?{" "}
            <Link href="/auth/login" asChild>
              <AppText style={styles.loginLink}>Login</AppText>
            </Link>
          </AppText>
        </KeyboardAwareScrollView>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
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
  dropdown: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    backgroundColor: "#fff",
    padding: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dropdownText: {
    fontSize: 14,
    color: "#64748B",
  },
  dropdownMenu: {
    position: "absolute",
    top: 52,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    zIndex: 10,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 3,
  },
  dropdownItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  dropdownItemText: {
    fontSize: 14,
    color: "#334155",
  },
  input: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    backgroundColor: "#fff",
    padding: 12,
    fontSize: 14,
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
  checkboxWrapper: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
    backgroundColor: "#fff",
  },
  checkboxChecked: {
    backgroundColor: "#0F172A",
    borderColor: "#0F172A",
  },
  checkboxLabel: {
    flex: 1,
    color: "#334155",
    fontSize: 13,
    lineHeight: 18,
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
  dividerWrapper: {
    flexDirection: "row",
    alignItems: "center",
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: "#E2E8F0",
  },
  orText: {
    marginHorizontal: 8,
    color: "#64748B",
    fontSize: 13,
  },
  socialBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    paddingVertical: 14,
    backgroundColor: "#F1F5F9",
  },
  socialText: {
    marginLeft: 8,
    fontSize: 15,
    color: "#0F172A",
  },
  footerText: {
    textAlign: "center",
    fontSize: 14,
    color: "#475569",
  },
  loginLink: {
    fontWeight: "600",
    color: "#0F172A",
  },
  errorText: {
    color: "#DC2626",
    fontSize: 12,
  },
  roleContainer: {
    flexDirection: "row",
    justifyContent: "center",
    borderRadius: 8,
    backgroundColor: "#E2E8F0",
  },
  rolePill: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 8,
  },
  rolePillActive: {
    backgroundColor: "#0F172A",
  },
  rolePillText: {
    fontWeight: "500",
    color: "#0F172A",
  },
  rolePillTextActive: {
    color: "#fff",
    fontWeight: "600",
  },
});
