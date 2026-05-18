import { Ionicons, MaterialCommunityIcons, MaterialIcons } from "@expo/vector-icons";

export const NOTIFICATION_EVENT_LOOKUP = {
  // Shared
  systemAlerts: {
    IconFamily: Ionicons,
    iconName: "warning",
    color: "#B45309", // text-amber-700
    bgColor: "#FEF3C7", // bg-amber-100
  },
  generalAnnouncements: {
    IconFamily: Ionicons,
    iconName: "megaphone",
    color: "#1D4ED8", // text-blue-700
    bgColor: "#DBEAFE", // bg-blue-100
  },
  chatMessages: {
    IconFamily: Ionicons,
    iconName: "chatbubble-ellipses",
    color: "#4338CA",
    bgColor: "#E0E7FF",
  },
  // Customer
  bookingUpdates: {
    IconFamily: MaterialCommunityIcons,
    iconName: "calendar-clock",
    color: "#0369A1",
    bgColor: "#E0F2FE",
  },
  newConciergeAssigned: {
    IconFamily: MaterialIcons,
    iconName: "person-add-alt-1",
    color: "#0F766E",
    bgColor: "#CCFBF1",
  },
  // Concierge
  newAssignment: {
    IconFamily: Ionicons,
    iconName: "briefcase",
    color: "#6D28D9",
    bgColor: "#EDE9FE",
  },
  cancellationRequest: {
    IconFamily: Ionicons,
    iconName: "close-circle",
    color: "#B91C1C",
    bgColor: "#FEE2E2",
  },
  // Default fallback
  default: {
    IconFamily: Ionicons,
    iconName: "checkmark-circle",
    color: "#374151",
    bgColor: "#E5E7EB",
  },
};
