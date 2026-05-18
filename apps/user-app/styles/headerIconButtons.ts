import { StyleSheet } from "react-native";

export const headerIconButtonsStyles = StyleSheet.create({
  icon: { width: 22, height: 22, tintColor: "white" },

  unreadBadge: {
    position: "absolute",
    backgroundColor: "red",
    borderRadius: 55,
    justifyContent: "center",
    alignItems: "center",
    width: 18,
    height: 18,
    right: -5,
    top: -10,
  },
  unreadText: {
    color: "white",
    fontSize: 11,
    fontWeight: "600",
  },
});

