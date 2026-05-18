import { hp, normalize, wp } from "@/utils/responsive";
import LottieView from "lottie-react-native";
import { Image, StyleSheet, TouchableOpacity, View } from "react-native";
import { AppText } from "./StyledText";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRef } from "react";
import { Animated } from "react-native";

interface Props {
  linkHref?: any;
  linkText?: string;
  heading: string;
  description: string;
}

export function SuccessView({ linkText, linkHref, heading, description }: Props) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const fadeAnim = useRef(new Animated.Value(1)).current;

  return (
    <Animated.View style={[styles.successContainer, { opacity: fadeAnim }]}>
      <View style={styles.centerContent}>
        <LottieView
          source={require("@/assets/animations/success-check.json")}
          autoPlay
          loop={false}
          style={{
            width: wp(50),
            height: wp(50),
            marginBottom: 20,
          }}
        />

        <AppText style={styles.successHeading}>{heading}</AppText>
        <AppText style={styles.successSubheading}>{description}</AppText>
      </View>

      {linkText && (
        <TouchableOpacity style={styles.continueButton} activeOpacity={0.8} onPress={() => router.push(linkHref)}>
          <AppText style={styles.continueText}>{linkText}</AppText>
        </TouchableOpacity>
      )}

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
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cornerLogo: {
    position: "absolute",
    opacity: 0.6,
  },
  successContainer: {
    flex: 1,
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: wp(10),
    paddingBottom: hp(4),
    backgroundColor: "#F8FAFC",
  },
  centerContent: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    paddingHorizontal: wp(8),
  },
  successHeading: {
    fontSize: normalize(18),
    fontWeight: "700",
    color: "#0F172A",
    textAlign: "center",
    marginBottom: 10,
  },
  successSubheading: {
    fontSize: normalize(13),
    color: "#475569",
    textAlign: "center",
    marginBottom: 20,
    lineHeight: 18,
  },
  continueButton: {
    backgroundColor: "#0F172A",
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 8,
    marginBottom: hp(3),
  },
  continueText: {
    fontSize: normalize(15),
    color: "#FFFFFF",
    fontWeight: "600",
  },
});
