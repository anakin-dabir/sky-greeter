import { StyleSheet } from "react-native";

export const buttonStyles = StyleSheet.create({
  viewBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingVertical: 9,
    borderRadius: 8,
    alignItems: "center",
    backgroundColor: "white",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  viewBtnText: { color: "#374758" },

  actionBtnPrimary: {
    borderWidth: 1,
    borderColor: "#001C34",
    backgroundColor: "#001C34",
    paddingVertical: 10,
    borderRadius: 8,
    flex: 1,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  actionBtnPrimaryText: { color: "white" },

  actionBtnSecondary: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#E2E8F0",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    flex: 1,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  actionBtnSecondaryText: { color: "#374758" },

  actionBtnDisabled: { opacity: 0.5 },
  actionBtnDisabledText: { color: "#94A3B8" },

  actionBtnSuccess: {
    borderWidth: 1,
    borderColor: "#14A44D",
    backgroundColor: "#14A44D",
    paddingVertical: 10,
    borderRadius: 8,
    flex: 1,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  actionBtnSuccessText: {
    color: "white",
    fontWeight: "600",
  },

  actionBtnReject: {
    borderWidth: 1,
    borderColor: "#D00707",
    backgroundColor: "#D00707",
    paddingVertical: 10,
    borderRadius: 8,
    flex: 1,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  actionBtnRejectText: {
    color: "white",
    fontWeight: "600",
  },
});
