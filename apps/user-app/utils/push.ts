import { Platform } from "react-native";
import * as Application from "expo-application";
import { AuthorizationStatus, getMessaging, getToken, requestPermission } from "@react-native-firebase/messaging";
import VoipPushNotification from "react-native-voip-push-notification";
import { toast } from "@/components/Toast";

export const getDeviceId = async (): Promise<string | null> => {
  if (Platform.OS === "android") {
    return Application.getAndroidId();
  } else {
    return await Application.getIosIdForVendorAsync();
  }
};

const messaging = getMessaging();

export const getFcmToken = async (): Promise<string | null> => {
  try {
    const authStatus = await requestPermission(messaging);
    const enabled = authStatus === AuthorizationStatus.AUTHORIZED || authStatus === AuthorizationStatus.PROVISIONAL;

    if (!enabled) {
      // toast.error("Notification permission denied");
      return null;
    }
    return await getToken(messaging);
  } catch (error) {
    console.error("FCM Token Error:", error);
    return null;
  }
};

export const getVoipToken = (): Promise<string | null> => {
  return new Promise(resolve => {
    if (Platform.OS !== "ios") {
      resolve(null);
      return;
    }
    VoipPushNotification.registerVoipToken();
    VoipPushNotification.addEventListener("register", token => {
      resolve(token);
      VoipPushNotification.removeEventListener("register");
    });
    setTimeout(() => resolve(null), 3000);
  });
};
