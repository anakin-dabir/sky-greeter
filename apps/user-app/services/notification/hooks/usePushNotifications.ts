import { useEffect, useState } from "react";
import { getMessaging, requestPermission, onMessage, AuthorizationStatus } from "@react-native-firebase/messaging";
import notifee, { EventType } from "@notifee/react-native";
import { useRouter } from "expo-router";
import { displaySystemNotification } from "../utils/system";
import { displayChatNotification } from "../utils/chat";
import { getSyncState } from "@/utils/mmkv";

export const usePushNotifications = () => {
  const router = useRouter();
  const [isInitialized, setIsInitialized] = useState(false);
  const messaging = getMessaging();

  useEffect(() => {
    const init = async () => {
      const authStatus = await requestPermission(messaging);
      const enabled = authStatus === AuthorizationStatus.AUTHORIZED || authStatus === AuthorizationStatus.PROVISIONAL;

      if (enabled) {
      }
      await notifee.setNotificationCategories([
        {
          id: "message-category",
          actions: [
            {
              id: "mark-as-read",
              title: "Mark as Read",
              foreground: false,
            },
          ],
        },
      ]);
      setIsInitialized(true);
    };

    init();
  }, []);

  useEffect(() => {
    const unsubscribe = onMessage(messaging, async remoteMessage => {
      // console.log("🔔 Foreground Message:", remoteMessage);

      if (!getSyncState("auth", "accessToken")) return;
      const data = remoteMessage.data as any;

      switch (data?.type) {
        case "SYSTEM_NOTIFICATION":
          await displaySystemNotification(data);
          break;
        case "CHAT_MESSAGE":
          await displayChatNotification(data);
          break;
        // case "CALL_OFFER":
        //   await displayIncomingCall(data);
        //   break;
      }
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    return notifee.onForegroundEvent(({ type, detail }) => {
      const { notification, pressAction } = detail;

      // if (type === EventType.ACTION_PRESS && pressAction?.id === "answer_call") {
      //   if (notification?.id) notifee.cancelNotification(notification.id);

      //   router.push({ pathname: "/call" });
      // }

      // // DECLINE PRESSED (Foreground)
      // if (type === EventType.ACTION_PRESS && pressAction?.id === "decline_call") {
      //   if (notification?.id) notifee.cancelNotification(notification.id);
      //   // Emit socket rejection...
      // }

      if (type === EventType.ACTION_PRESS && pressAction?.id === "mark-as-read") {
        // Call API...
        if (notification?.id) {
          console.log("MARKED AS REad");
          notifee.cancelNotification(notification.id);
        }
      } else if (type === EventType.PRESS && pressAction?.id === "default") {
        const data = notification?.data as any;
        if (data?.conversationId) {
          router.push({
            pathname: "/chat/details",
            params: { conversationId: data.conversationId },
          });
        }
      }
    });
  }, []);

  // 6. Handle Cold Start (Modular)
  useEffect(() => {
    if (!isInitialized) return;

    const checkInitialNotification = async () => {
      const initialNotification = await notifee.getInitialNotification();

      if (initialNotification) {
        console.log("🚀 App launched via Notifee Notification", initialNotification);

        const data = initialNotification.notification.data as any;

        if (data?.type === "CALL_OFFER") {
          console.log("📞 App launched via Call Offer");
        }

        if (data?.conversationId) {
          setTimeout(() => {
            router.push({
              pathname: "/chat/details",
              params: { conversationId: data.conversationId },
            });
          }, 500);
        }
      }
    };

    checkInitialNotification();
  }, [isInitialized]);

  return { isInitialized };
};
