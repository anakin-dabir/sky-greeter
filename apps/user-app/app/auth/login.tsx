import { useState } from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";
import { Link, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { ExternalAuthButtons } from "@/components/auth/externalLoginButtons";
import { callApi } from "@/utils";
import { useLoginMutation } from "@/api";
import { AppText, AppTextInput, ScreenWrapper } from "@/components";
import { ShowChildren } from "@ui/components/ShowChildren";
import { useExternalLink } from "@/hooks";
import { PRIVACY_POLICY_URL } from "@/constants";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [login, { isLoading }] = useLoginMutation();
  const [role, setRole] = useState<"user" | "concierge">("user");
  const router = useRouter();

  const validateEmail = (value: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value);
  };

  const handleLogin = async () => {
    let errors: any = {};
    if (!validateEmail(email)) {
      errors.email = "Please enter a valid email address";
    }
    if (password.length === 0) {
      errors.password = "Please enter your password";
    }

    if (Object.keys(errors).length > 0) {
      setEmailError(errors.email);
      setPasswordError(errors.password);
      return;
    }

    await callApi(login, { email, password, role }, { serverError: true, serverSuccess: true }, null, () => {
      setEmailError("");
      setPasswordError("");
    });
  };

  const { openLink } = useExternalLink();

  return (
    <ScreenWrapper>
      <View style={styles.container}>
        <View style={styles.roleContainer}>
          <TouchableOpacity onPress={() => setRole("user")} style={[styles.rolePill, role === "user" && styles.rolePillActive]}>
            <AppText style={[styles.rolePillText, role === "user" && styles.rolePillTextActive]}>User</AppText>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setRole("concierge")} style={[styles.rolePill, role === "concierge" && styles.rolePillActive]}>
            <AppText style={[styles.rolePillText, role === "concierge" && styles.rolePillTextActive]}>Concierge</AppText>
          </TouchableOpacity>
        </View>

        {/* Title + Subtitle */}
        <View>
          <AppText style={styles.title}>Login</AppText>
          <AppText style={styles.subtitle}>Welcome back! Please enter your login credentials to log into your account.</AppText>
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

        {/* Password Input */}
        <View style={styles.innerContainer}>
          <AppText style={styles.label}>Password</AppText>
          <View style={[styles.passwordWrapper, passwordError && { borderColor: "#EF4444" }]}>
            <AppTextInput
              placeholder="Enter your password"
              placeholderTextColor="#94A3B8"
              value={password}
              secureTextEntry={!showPassword}
              onChangeText={setPassword}
              style={styles.passwordInput}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
              <Ionicons name={showPassword ? "eye-off" : "eye"} size={20} color="#64748B" />
            </TouchableOpacity>
          </View>
          {passwordError ? <AppText style={styles.errorText}>{passwordError}</AppText> : null}
        </View>

        {/* Forgot Password */}
        <View style={{ gap: 10 }}>
          <TouchableOpacity onPress={() => router.push("/auth/forget")} style={styles.forgotWrapper}>
            <AppText style={styles.forgotText}>Forgot Password?</AppText>
          </TouchableOpacity>

          {/* Login Button */}
          <TouchableOpacity disabled={isLoading} onPress={handleLogin} style={styles.loginBtn}>
            <AppText style={styles.loginText}>{isLoading ? "Logging in..." : `Login as ${role}`}</AppText>
          </TouchableOpacity>
        </View>

        {/* Divider */}
        <View style={styles.dividerWrapper}>
          <View style={styles.divider} />
          <AppText style={styles.orText}>Or</AppText>
          <View style={styles.divider} />
        </View>

        {/* Social Logins */}
        <ShowChildren ef={role === "user"}>
          <ExternalAuthButtons disabled={isLoading} callback={() => router.replace("/dashboard")} />
        </ShowChildren>

        {/* Create Account */}
        <View style={{ alignItems: "center", gap: 20 }}>
          <AppText style={styles.footerText}>
            Don’t have an account yet?{" "}
            <Link href="/auth/register">
              <AppText style={styles.createOne}>Create One</AppText>
            </Link>
          </AppText>

          <AppText style={styles.checkboxLabel}>
            By continuing, you agree to our <AppText style={styles.link}>Terms & Conditions</AppText> and{" "}
            <AppText style={styles.link} onPress={() => openLink(PRIVACY_POLICY_URL)}>
              Privacy Policy
            </AppText>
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
    fontSize: 14,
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
  checkboxLabel: {
    color: "#33415590",
    fontSize: 13,
    lineHeight: 18,
    textAlign: "center",
  },
  link: {
    color: "#334155",
    fontWeight: "600",
  },
});
