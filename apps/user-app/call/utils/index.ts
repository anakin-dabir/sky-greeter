import notifee from "@notifee/react-native";
import { Platform } from "react-native";
import { check, request, PERMISSIONS, RESULTS, openSettings } from "react-native-permissions";
import { CallStorage } from "../store";
import { startCall } from "@/services/webrtc/utils";
import { launchCall } from "../native";
import { toast } from "@/components/Toast";
import { Alert } from "react-native";

export async function handleRejectCall(): Promise<void> {
  try {
    const activeCall = CallStorage.get();
    if (activeCall && activeCall?.roomId && activeCall.status === "INCOMING") {
      clearNotification(activeCall.roomId);
    }
  } catch (error) {
    console.error("Error rejecting call:", error);
  }
}

export function clearNotification(roomId: string) {
  if (roomId) {
    notifee.cancelNotification(roomId);
  }

  notifee.getDisplayedNotifications().then(list => {
    list.forEach(item => {
      if (item?.notification?.data?.type === "CALL_OFFER") {
        notifee.cancelNotification(item?.id);
      }
    });
  });
}

export async function handleStartCall(otherUser: any) {
  const hasPermission = await checkMicPermission();

  if (!hasPermission) {
    toast.error("Mic Permission denied. Cannot start call");
    return;
  }
  startCall(otherUser);
  launchCall();
}

const checkMicPermission = async (): Promise<boolean> => {
  const micPermission = Platform.select({
    ios: PERMISSIONS.IOS.MICROPHONE,
    android: PERMISSIONS.ANDROID.RECORD_AUDIO,
  })!;

  let status = await check(micPermission);

  if (status === RESULTS.GRANTED) return true;

  if (status === RESULTS.DENIED) {
    const result = await request(micPermission);
    if (result === RESULTS.GRANTED) return true;

    status = result;
  }

  if (status === RESULTS.BLOCKED) {
    Alert.alert("Permission Blocked", "Microphone access is blocked. We need it so the other person can hear you during the call.", [
      { text: "Cancel", style: "cancel" },
      { text: "Open Settings", onPress: () => openSettings() },
    ]);
    return false;
  }

  if (status === RESULTS.UNAVAILABLE) {
    Alert.alert("Error", "Microphone hardware is not available on this device.");
    return false;
  }

  return false;
};
