import { ReactNode } from "react";
import { StyleSheet, View, ViewStyle } from "react-native";

interface Props {
  style?: ViewStyle;
  children: ReactNode;
}

export function Container({ children, style }: Props) {
  return <View style={[styles.container, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderColor: "#E2E8F0",
    borderWidth: 1,
    borderRadius: 14,
    padding: 10,
    backgroundColor: "white",
    gap: 10,
  },
});
