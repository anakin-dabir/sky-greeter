import { ActivityIndicator, ActivityIndicatorProps, StyleSheet } from "react-native";

export function Loader({ style, size = "large" }: { style?: ActivityIndicatorProps["style"]; size?: ActivityIndicatorProps["size"] }) {
  return <ActivityIndicator color="#001C34" size={size} style={[styles.container, style]} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
