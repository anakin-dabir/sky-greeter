import { useState } from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";
import { Link, useRouter } from "expo-router";
import { callApi } from "@/utils";
import { useForgotPasswordMutation } from "@/api";
import { AppText, AppTextInput, ScreenWrapper } from "@/components";

export default function Forget() {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [fotgot, { isLoading }] = useForgotPasswordMutation();
  const router = useRouter();

  const validateEmail = (value: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value);
  };

  const handleLogin = async () => {
    if (!validateEmail(email)) {
      setEmailError("Please enter a valid email address");
      return;
    }

    await callApi(fotgot, { email }, { serverError: true, serverSuccess: true }, () => {
      router.replace({ pathname: "/auth/verify-otp", params: { email } });
    });
    setEmailError("");
  };

  return (
    <ScreenWrapper>
      <View style={styles.container}>
        {/* Title + Subtitle */}
        <View>
          <AppText style={styles.title}>Forgot Password</AppText>
          <AppText style={styles.subtitle}>Please Enter email associated with your account to get a verification code</AppText>
        </View>

        {/* Email Input */}
        <View style={styles.innerContainer}>
          <AppText style={styles.label}>Email</AppText>
          <AppTextInput
            placeholder="Enter your email address"
            placeholderTextColor="#94A3B8"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            style={[styles.input, emailError ? { borderColor: "#EF4444" } : null]}
          />
          {emailError ? <AppText style={styles.errorText}>{emailError}</AppText> : null}
        </View>

        <View style={{ gap: 10 }}>
          <TouchableOpacity disabled={isLoading} onPress={handleLogin} style={styles.loginBtn}>
            <AppText style={styles.loginText}>{isLoading ? "Generating Code..." : `Get a verification Code`}</AppText>
          </TouchableOpacity>
        </View>

        {/* Create Account */}
        <View>
          <AppText style={styles.footerText}>
            Go back to login?{" "}
            <Link href="/auth/login">
              <AppText style={styles.createOne}>Login</AppText>
            </Link>
          </AppText>
        </View>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 20,
    justifyContent: "center",
    gap: 20,
  },
  innerContainer: {
    gap: 3,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#0F172A",
  },
  subtitle: {
    fontSize: 14,
    color: "#475569",
    lineHeight: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
    color: "#0F172A",
  },
  input: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    backgroundColor: "#fff",
    padding: 12,
    fontSize: 14,
  },
  errorText: {
    fontSize: 12,
    color: "#EF4444",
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
  eyeIcon: {
    paddingHorizontal: 12,
  },
  forgotWrapper: {
    alignSelf: "flex-end",
  },
  forgotText: {
    color: "#0F172A",
    fontWeight: "500",
    fontSize: 14,
  },
  loginBtn: {
    backgroundColor: "#0F172A",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  loginText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  footerText: {
    textAlign: "center",
    fontSize: 14,
    color: "#475569",
  },
  createOne: {
    fontWeight: "600",
    color: "#0F172A",
  },
});
