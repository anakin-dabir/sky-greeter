import React, { forwardRef } from "react";
import { Animated } from "react-native";
import { Text, TextProps, TextInput, TextInputProps, StyleSheet, TextStyle } from "react-native";

function getFontStyles(propsStyle: any): TextStyle {
  const flatStyle = StyleSheet.flatten(propsStyle || {});

  let fontFamily = "DMSans-Regular";
  const weight = flatStyle.fontWeight;

  if (weight === "bold" || weight === "700" || weight === "800" || weight === "900") {
    fontFamily = "DMSans-Bold";
  } else if (weight === "500" || weight === "600" || weight === "medium") {
    fontFamily = "DMSans-Medium";
  }

  const { fontWeight, ...rest } = flatStyle;

  return { ...rest, fontFamily };
}

export const AppText = forwardRef<Text, TextProps>((props, ref) => {
  const finalStyle = getFontStyles(props.style);
  return <Text {...props} ref={ref} style={finalStyle} />;
});

export const AnimatedAppText = Animated.createAnimatedComponent(AppText);

export const AppTextInput = forwardRef<TextInput, TextInputProps>((props, ref) => {
  const finalStyle = getFontStyles(props.style);
  return <TextInput ref={ref} {...props} style={finalStyle} />;
});
