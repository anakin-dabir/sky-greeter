import { StyleSheet, Dimensions } from "react-native";
const { width } = Dimensions.get("window");

export const locationTagStyles = StyleSheet.create({
  locationTag: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignSelf: "flex-start",
    gap: 6,
    borderRadius: 25,
    maxWidth: width * 0.7,
  },
  locationSuccessTag: {
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  locationErrorTag: {
    backgroundColor: "rgba(255, 149, 0, 0.3)",
    borderWidth: 1,
    borderColor: "rgba(255, 149, 0, 0.7)",
  },
  locationIcon: { width: 16, height: 16, tintColor: "white" },
  locationText: { color: "white", fontSize: 13, fontWeight: "600" },
});
