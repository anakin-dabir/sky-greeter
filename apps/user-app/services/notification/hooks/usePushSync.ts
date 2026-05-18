import { useEffect } from "react";
import { Platform } from "react-native";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { useSyncPushTokenMutation } from "@/api";
import { getDeviceId, getFcmToken, getVoipToken } from "@/utils/push";
import { updateUserReducer } from "@ui/store/slice";

export const usePushSync = () => {
  const [syncToken, { isLoading }] = useSyncPushTokenMutation();
  const user = useAppSelector(state => state.auth.user);
  const dispatch = useAppDispatch();

  const registerDevice = async () => {
    if (!user || Object.keys(user).length === 0 || !user._id) {
      return;
    }

    try {
      const currentDeviceId = await getDeviceId();
      if (!currentDeviceId) return;

      const savedSubscription = user?.notificationSubscriptions?.mobile?.find(sub => sub.deviceId === currentDeviceId);

      const [fcmToken, voipToken] = await Promise.all([getFcmToken(), Platform.OS === "ios" ? getVoipToken() : null]);

      if (!fcmToken) {
        console.warn("⚠️ Failed to get FCM token. Notification sync skipped.");
        return;
      }

      const fcmMatch = savedSubscription?.token === fcmToken;
      const voipMatch = Platform.OS === "ios" ? savedSubscription?.voipToken === voipToken : true;

      if (savedSubscription && fcmMatch && voipMatch) {
        console.log("✅ Push tokens are up-to-date. Sync skipped.");
        return;
      }

      console.log("🔄 Tokens changed or new device detected. Syncing...");

      await syncToken({
        deviceId: currentDeviceId,
        token: fcmToken,
        voipToken: voipToken,
        platform: Platform.OS,
      }).unwrap();
      dispatch(
        updateUserReducer({
          notificationSubscriptions: {
            mobile: [{ voipToken, platform: Platform.OS, token: fcmToken, deviceId: currentDeviceId }],
          },
        })
      );
    } catch (err) {
      console.error("❌ Push Sync Failed:", err);
    }
  };

  useEffect(() => {
    registerDevice();
  }, [user]);

  return { registerDevice, isLoading };
};
