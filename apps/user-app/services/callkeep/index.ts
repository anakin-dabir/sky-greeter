// services/callkeep.ts
import RNCallKeep from "react-native-callkeep";
import { router } from "expo-router";
import { PermissionsAndroid, Platform } from "react-native";

export const setupCallKeep = async () => {
  if (Platform.OS === "android") return;

  try {
    await RNCallKeep.setup({
      ios: {
        appName: "Sky Greeter",
        maximumCallGroups: "1",
        maximumCallsPerCallGroup: "1",
        includesCallsInRecents: false,
      },
      android: {} as any,
    });

    RNCallKeep.setAvailable(true);

    const listeners = [];
    // --- EVENT LISTENERS ---

    // 1. User taps "Answer" on Native UI
    const answerEvent = RNCallKeep.addEventListener("answerCall", ({ callUUID }) => {
      console.log("✅ User answered via CallKeep UI");

      // A. Bring app to front (Android only, iOS does it automatically)
      if (Platform.OS === "android") {
        RNCallKeep.backToForeground();
      }

      // B. Navigate to Call Screen
      // We use a small timeout to ensure Router is mounted
      setTimeout(() => {
        router.push({ pathname: "/call", params: { roomId: callUUID } });
      }, 1500);
    });

    listeners.push(answerEvent);

    // 2. User taps "End Call" on Native UI
    const rejectEvent = RNCallKeep.addEventListener("endCall", ({ callUUID }) => {
      console.log("❌ User ended call via CallKeep UI");
      // Emit socket event to server to stop the call for the other person
      // socket.emit('CALL_REJECT', ...);
      RNCallKeep.endCall(callUUID);
    });

    listeners.push(rejectEvent);

    return listeners;
  } catch (error) {
    console.error("CallKeep setup failed:", error);
    return false;
  }
};
