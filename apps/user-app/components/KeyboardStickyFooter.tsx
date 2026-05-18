import React, { ReactNode } from "react";
import { StyleSheet, ViewStyle, View, Platform } from "react-native";
import Animated, { LinearTransition, useAnimatedStyle } from "react-native-reanimated";
import { useReanimatedKeyboardAnimation } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface Props {
  children: ReactNode;
  style?: ViewStyle;
}

export function KeyboardStickyFooter({ children, style }: Props) {
  const { height } = useReanimatedKeyboardAnimation();
  const insets = useSafeAreaInsets();

  const animatedStyle = useAnimatedStyle(() => {
    const keyboardHeight = Math.abs(height.value);
    return {
      height: Math.max(insets.bottom, keyboardHeight),
    };
  });

  return (
    <View style={styles.container}>
      <View style={[Platform.OS === "ios" && { paddingBottom: insets.bottom }, style]}>
        {children}
        <Animated.View layout={LinearTransition.springify().mass(0.1)} style={animatedStyle} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#F8FAFC",
  },
});
