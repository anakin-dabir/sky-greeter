import { getMessaging, setBackgroundMessageHandler } from "@react-native-firebase/messaging";
import notifee, { EventType } from "@notifee/react-native";
import { displayChatNotification } from "./utils/chat";
import { displaySystemNotification } from "./utils/system";
import { CallStorage, displayIncomingCall } from "@/call";
import { getSyncState } from "@/utils/mmkv";

setBackgroundMessageHandler(getMessaging(), async remoteMessage => {
  if (!getSyncState("auth", "accessToken")) return;
  
  console.log("🌙 Background Data Message:", remoteMessage.messageId);
  const data = remoteMessage.data as any;

  switch (data?.type) {
    case "CHAT_MESSAGE":
      await displayChatNotification(data);
      break;

    case "SYSTEM_NOTIFICATION":
      await displaySystemNotification(data);
      break;

    case "CALL_OFFER":
      CallStorage.setIncoming(data);
      await displayIncomingCall(data);
      break;
  }
});

notifee.onBackgroundEvent(async ({ type, detail }) => {
  const { notification, pressAction } = detail;

  if (type === EventType.ACTION_PRESS && pressAction?.id === "mark-as-read") {
    console.log("User pressed Mark as Read");

    // Call your API here to mark read on backend

    // Remove the notification from status bar
    if (notification?.id) {
      await notifee.cancelNotification(notification.id);
    }
  }

  if (type === EventType.ACTION_PRESS && pressAction?.id === "decline_call") {
    console.log("Call Declined in Background");

    // 1. Emit Socket/API event to reject call
    // await socketService.emit('call:reject', { callId: notification.data.callId });

    // 2. Cancel the notification
    if (notification?.id) {
      await notifee.cancelNotification(notification.id);
      CallStorage.updateStatus("MISSED");
    }
  }

  if (type === EventType.ACTION_PRESS && pressAction?.id === "answer_call") {
    console.log("Call Answered in Background");
    const activeCall = CallStorage.get();
    if (activeCall && activeCall.roomId && activeCall.status === "INCOMING") {
      CallStorage.updateStatus("CONNECTING");
    }
  }
});

console.log("✅ Background handlers registered");
