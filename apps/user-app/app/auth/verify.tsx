import React, { useRef, useState, useEffect } from "react";
import { View, TextInput, TouchableOpacity, StyleSheet, Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams } from "expo-router";
import { wp, hp, normalize } from "@/utils/responsive";
import { AppText, AppTextInput, ScreenWrapper, SuccessView } from "@/components";
import { useResendOtpMutation, useVerifyAccountMutation } from "@/api";
import { callApi } from "@/utils";

export default function VerifyAccount() {
  const insets = useSafeAreaInsets();

  const INITIAL_CODE = ["", "", "", "", "", ""];
  const [code, setCode] = useState(INITIAL_CODE);
  const [timer, setTimer] = useState(4);
  const [error, setError] = useState("");
  const [isVerified, setIsVerified] = useState(false);
  const [resendAttempts, setResendAttempts] = useState(0);
  const inputs = useRef<(TextInput | null)[]>([]);

  useEffect(() => {
    if (timer > 0) {
      const id = setInterval(() => setTimer(t => t - 1), 1000);
      return () => clearInterval(id);
    }
  }, [timer]);

  const handleChange = (text: string, index: number) => {
    if (/^\d*$/.test(text)) {
      const next = [...code];
      next[index] = text;
      setCode(next);
      setError("");

      if (text && index < 5) inputs.current[index + 1]?.focus();
      if (!text && index > 0) inputs.current[index - 1]?.focus();
    }
  };

  const { email } = useLocalSearchParams();
  const [verifyOTP, { isLoading: isVerifyLoading }] = useVerifyAccountMutation();
  const [resentOTP, { isLoading: isResendLoading }] = useResendOtpMutation();

  const handleVerify = async () => {
    const full = code.join("");
    if (full.length < 6) return setError("Please enter all 6 digits.");

    await callApi(verifyOTP, { email, otp: full }, { serverError: true, serverSuccess: true }, () => {
      setError("");
      setIsVerified(true);
    });
  };

  const handleResend = async () => {
    setTimer(60);

    await callApi(resentOTP, { email }, { serverError: true, serverSuccess: true }, data => {
      setTimer(data?.cooldown || 60);
      setResendAttempts(data?.resendAttempts);
      setError("");
      setCode(INITIAL_CODE);
    });
  };

  const allFilled = code.every(c => c !== "");

  return (
    <ScreenWrapper>
      {!isVerified ? (
        <>
          {/* OTP Verification Screen */}
          <View style={styles.container}>
            <AppText style={styles.heading}>Verify Your Account</AppText>
            <AppText style={styles.subheading}>We've sent you a verification code to your email. Enter it below.</AppText>

            <View style={styles.otpContainer}>
              {code.map((digit, index) => (
                <AppTextInput
                  key={index}
                  ref={ref => {
                    inputs.current[index] = ref;
                  }}
                  style={[styles.otpInput, error ? { borderColor: "#DC2626" } : null]}
                  maxLength={1}
                  keyboardType="number-pad"
                  value={digit}
                  onChangeText={t => handleChange(t, index)}
                  textAlign="center"
                />
              ))}
            </View>

            {error ? <AppText style={styles.errorText}>{error}</AppText> : null}

            <AppText style={styles.resendText}>
              Haven’t received the code yet?{" "}
              <AppText style={[styles.resendLink, timer === 0 && { color: "#0F172A" }]} onPress={timer === 0 ? handleResend : undefined}>
                {isResendLoading ? "Resending..." : `Resend ${timer > 0 ? `${timer}s` : ""}`}
              </AppText>
            </AppText>

            <TouchableOpacity
              style={[
                styles.verifyButton,
                {
                  backgroundColor: allFilled ? "#0F172A" : "#CBD5E1",
                },
              ]}
              activeOpacity={0.8}
              disabled={!allFilled || isVerifyLoading}
              onPress={handleVerify}
            >
              <AppText
                style={[
                  styles.verifyText,
                  {
                    color: "#FFFFFF",
                    opacity: allFilled ? 1 : 0.7,
                  },
                ]}
              >
                {isVerifyLoading ? "Verifying..." : "Verify my Account"}
              </AppText>
            </TouchableOpacity>
          </View>

          {/* Bottom Decorative Logo */}
          <Image
            source={require("@/assets/images/g-logo.png")}
            style={[
              styles.cornerLogo,
              {
                width: Math.min(wp(30), 180),
                height: Math.min(wp(33), 190),
                left: 0,
                bottom: insets.bottom,
                transform: [{ translateX: -wp(4) }, { translateY: hp(0.8) }],
              },
            ]}
            resizeMode="contain"
          />
        </>
      ) : (
        <SuccessView
          heading="Great news! Your email has been verified successfully."
          description="Let’s wrap things up by Configuring and Personalizing Your Experience with Worldwide Greeter."
          linkText="Continue"
          linkHref="/dashboard"
        />
      )}
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 40,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "flex-start",
    backgroundColor: "#F8FAFC",
  },
  heading: {
    fontSize: normalize(22),
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 8,
  },
  subheading: {
    fontSize: normalize(13),
    color: "#475569",
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 30,
    paddingHorizontal: wp(5),
  },
  otpContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 12,
  },
  otpInput: {
    width: wp(11),
    height: wp(13),
    marginHorizontal: wp(1.5),
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    backgroundColor: "#fff",
    fontSize: normalize(20),
    color: "#0F172A",
  },
  errorText: {
    color: "#DC2626",
    fontSize: normalize(13),
    marginTop: 4,
    marginBottom: 10,
  },
  resendText: {
    fontSize: normalize(13),
    color: "#475569",
    marginBottom: 24,
  },
  resendLink: {
    fontWeight: "600",
    color: "#94A3B8",
  },
  verifyButton: {
    width: "100%",
    backgroundColor: "#CBD5E1",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 40,
  },
  verifyText: {
    fontSize: normalize(15),
    fontWeight: "600",
  },
  cornerLogo: {
    position: "absolute",
    opacity: 0.6,
  },
});
