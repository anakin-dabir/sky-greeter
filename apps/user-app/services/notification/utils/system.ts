import notifee, { AndroidImportance, AndroidStyle, AndroidCategory } from "@notifee/react-native";

export async function displaySystemNotification(data: any) {
  const { title, body } = data;
  const channelId = "system-notifications";

  await notifee.createChannel({
    id: channelId,
    name: "System Alerts",
    importance: AndroidImportance.HIGH,
    sound: "default",
  });

  await notifee.displayNotification({
    id: Date.now().toString(),
    title: title,
    body: body,
    data: data,
    android: {
      sound: "default",
      channelId,
      smallIcon: "ic_launcher",
      style: {
        type: AndroidStyle.BIGTEXT,
        text: body,
      },
      pressAction: {
        id: "default",
        launchActivity: "default",
      },
    },
    ios: {
      sound: "default",
      foregroundPresentationOptions: {
        banner: true,
        sound: true,
        badge: true,
      },
    },
  });
}
