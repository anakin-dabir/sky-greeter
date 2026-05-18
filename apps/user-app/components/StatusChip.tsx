import { View, Image, StyleSheet } from "react-native";
import { AppText } from "./StyledText";
import SuccessIcon from "@/assets/icons/confirmed.png";
import PendingIcon from "@/assets/icons/pending.png";
import CancelledIcon from "@/assets/icons/cancelled.png";
import ActiveIcon from "@/assets/icons/active.png";

const CONFIG = {
  // Booking Statuses
  PENDING: { icon: PendingIcon, color: "#d08700", backgroundColor: "#FFF6E9" },
  AWAITING_APPROVAL: { icon: PendingIcon, color: "#d08700", backgroundColor: "#FFF6E9" },

  ACTIVE: { icon: ActiveIcon, color: "#0160c6", backgroundColor: "#f0f7ff" },
  CANCELLED: { icon: CancelledIcon, color: "#E43939", backgroundColor: "#FFF7F7" },
  COMPLETED: { icon: SuccessIcon, color: "#4CAF50", backgroundColor: "#E9FFEA" },
  // Internal Booking Statuses
  AWAITING_ASSIGNMENT: { icon: PendingIcon, color: "warning" },
  ASSIGNMENT_PROGRESS: { icon: PendingIcon, color: "warning" },
  CANCELLATION_REQUESTED: { icon: CancelledIcon, color: "danger" },
  ADMIN_REJECTED: { icon: CancelledIcon, color: "danger" },
  // Dispatch Statuses
  SUCCESS: { icon: SuccessIcon, color: "#4CAF50", backgroundColor: "#E9FFEA" },
  DANGER: { icon: CancelledIcon, color: "#E43939", backgroundColor: "#FFF7F7" },
  INFO: { icon: PendingIcon, color: "#d08700", backgroundColor: "#FFF6E9" },

  default: { icon: CancelledIcon, color: "#E43939", backgroundColor: "#FFF7F7" },
};

const PRETTY_MAIN_STATUS = {
  PENDING: "Pending",
  AWAITING_APPROVAL: "Pending",
  ACTIVE: "Active",
  CANCELLED: "Cancelled",
  COMPLETED: "Completed",

  AWAITING_ASSIGNMENT: "Awaiting Assignment",
  ASSIGNMENT_PROGRESS: "Awaiting Concierge",
  CANCELLATION_REQUESTED: "Cancellation Requested",
  ADMIN_REJECTED: "Admin Rejected",
};

export function StatusChip({ status }) {
  const style = CONFIG[status] || CONFIG.default;
  const text = PRETTY_MAIN_STATUS[status];

  return (
    <View style={[styles.statusTag, { backgroundColor: style.backgroundColor }]}>
      <AppText
        style={{
          fontSize: 13,
          color: style.color,
          marginRight: 6,
        }}
      >
        {text}
      </AppText>

      {style.icon && (
        <Image
          source={style.icon}
          style={{
            width: 14,
            height: 14,
            tintColor: style.color,
          }}
          resizeMode="contain"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  statusTag: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 100,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderRadius: 10,
    borderColor: "#E2E8F0",
  },
});
