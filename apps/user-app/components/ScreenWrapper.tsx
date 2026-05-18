import React from "react";
import { ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface Props {
  children: React.ReactNode;
  style?: ViewStyle;
  backgroundColor?: string;
}

export function ScreenWrapper({ children, style, backgroundColor = "#00090D" }: Props) {
  return (
    <SafeAreaView
      style={[
        {
          flex: 1,
          backgroundColor: backgroundColor,
        },
        style,
      ]}
    >
      {children}
    </SafeAreaView>
  );
}
