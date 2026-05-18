import React, { useRef } from "react";
import { View, Text, StyleSheet, ImageBackground, Image, Animated, PanResponder, Dimensions } from "react-native";
import { useRouter } from "expo-router";
import { AppText, AppTextInput } from "@/components";
import { storage, STORAGE_KEYS } from "@/store/mmkv";

const { width } = Dimensions.get("window");

export default function OnboardingScreen() {
  const router = useRouter();
  storage.set(STORAGE_KEYS.HAS_SEEN_ONBOARDING, true)

  // Animation value for chevron drag
  const translateX = useRef(new Animated.Value(0)).current;

  // Interpolate opacity for text (fades out as user swipes)
  const textOpacity = translateX.interpolate({
    inputRange: [0, width * 0.5], // fade until halfway
    outputRange: [1, 0], // from fully visible to invisible
    extrapolate: "clamp",
  });

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > 5,
      onPanResponderMove: (_, gesture) => {
        // Clamp movement to right only
        const newX = Math.max(0, gesture.dx);
        translateX.setValue(newX);
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dx > width * 0.4) {
          Animated.timing(translateX, {
            toValue: width * 0.6,
            duration: 200,
            useNativeDriver: false,
          }).start(() => router.replace("/onboarding/carousel"));
        } else {
          // snap back if not far enough
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: false,
          }).start();
        }
      },
    })
  ).current;

  return (
    <ImageBackground source={require("../../assets/images/onboarding-bg.jpg")} style={styles.container}>
      {/* Gradient / Overlay */}
      <View style={styles.overlay} />

      {/* Content */}
      <View style={styles.content}>
        <AppText style={styles.title}>Welcome to Worldwide Greeter ✈️</AppText>
        <AppText style={styles.subtitle}>Easily book greeters, enjoy stress-free airport experiences, and travel with peace of mind.</AppText>

        {/* Swipe to continue container */}
        <View style={styles.swipeContainer}>
          {/* Centered text with fading */}
          <Animated.Text style={[styles.swipeText, { opacity: textOpacity }]}>Swipe to continue</Animated.Text>

          {/* Draggable chevron */}
          <Animated.View {...panResponder.panHandlers} style={[styles.chevronWrapper, { transform: [{ translateX }] }]}>
            <Image source={require("../../assets/images/onboarding-chevron.png")} style={styles.chevron} />
          </Animated.View>
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "flex-end",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 23, 32, 0.6)", // overlay
  },
  content: {
    padding: 24,
    marginBottom: 60,
  },
  title: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 8,
  },
  subtitle: {
    color: "#D1D5DB",
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 20,
  },
  swipeContainer: {
    height: 56,
    borderWidth: 1,
    borderColor: "#47B0F3",
    backgroundColor: "#00172099",
    borderRadius: 32,
    justifyContent: "center",
    overflow: "hidden",
  },
  swipeText: {
    position: "absolute",
    alignSelf: "center",
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  chevronWrapper: {
    width: 38,
    height: 38,
    borderRadius: 32,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 10,
  },
  chevron: {
    width: 22,
    height: 22,
    resizeMode: "contain",
  },
});
