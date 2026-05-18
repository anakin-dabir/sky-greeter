import notifee, { AndroidImportance, AndroidCategory, AndroidVisibility } from "@notifee/react-native";
import { CALL_TIMEOUT } from "../constants";

export async function displayIncomingCall(data: any) {
  const channelId = "incoming-calls";

  await notifee.createChannel({
    id: channelId,
    name: "Incoming Calls",
    importance: AndroidImportance.HIGH,
    visibility: AndroidVisibility.PUBLIC,
    sound: "default",
    vibration: true,
  });

  await notifee.displayNotification({
    id: data.roomId,
    title: data?.callerName || "Incoming Call",
    body: "Tap to answer the call",

    android: {
      channelId,
      category: AndroidCategory.CALL,
      importance: AndroidImportance.HIGH,
      visibility: AndroidVisibility.PUBLIC,
      ongoing: true,
      autoCancel: false,

      timeoutAfter: CALL_TIMEOUT,

      fullScreenAction: {
        id: "default",
        launchActivity: "com.nevarasolutions.skygreeter.IncomingCallActivity",
      },

      pressAction: {
        id: "default",
        launchActivity: "com.nevarasolutions.skygreeter.IncomingCallActivity",
      },

      actions: [
        {
          title: "Decline",
          pressAction: { id: "decline_call" },
        },
        {
          title: "Answer",
          pressAction: {
            id: "answer_call",
            launchActivity: "com.nevarasolutions.skygreeter.IncomingCallActivity",
          },
        },
      ],
    },
  });
}
