import { getImageUrl } from "@/utils";
import notifee, { AndroidImportance, AndroidStyle, AndroidCategory } from "@notifee/react-native";

export type ChatNotificationData = {
  type: "CHAT_MESSAGE";
  conversationId: string;
  senderName: string;
  messageBody?: string;
  content?: string;
  senderAvatar?: string;
};

export async function displayChatNotification(data: any) {
  const { conversationId, senderName, senderAvatar } = data;
  const messageBody = data.content || "New Message";

  const channelId = "chat-messages-v3";

  await notifee.createChannel({
    id: channelId,
    name: "Chat Messages",
    importance: AndroidImportance.HIGH,
    sound: "default",
    vibration: true,
  });

  const newMessage = {
    text: messageBody,
    timestamp: Date.now(),
    person: {
      name: senderName,
      icon: getImageUrl(senderAvatar),
    },
  };

  const displayedNotifications = await notifee.getDisplayedNotifications();
  const existingNotification = displayedNotifications.find(n => n.id === conversationId);

  let finalMessages = [newMessage];

  if (existingNotification && existingNotification.notification.android?.style?.type === AndroidStyle.MESSAGING) {
    const oldMessages = existingNotification.notification.android.style.messages || [];
    finalMessages = [...oldMessages, newMessage].slice(-5) as any;
  }

  await notifee.displayNotification({
    id: conversationId,
    title: senderName,
    body: `${finalMessages.length} new messages`,
    data: data,

    ios: {
      categoryId: "message-category",
      sound: "default",
      threadId: conversationId,
      foregroundPresentationOptions: {
        banner: true,
        sound: true,
        badge: true,
      },
    },

    android: {
      channelId,
      smallIcon: "ic_launcher",
      timestamp: Date.now(),
      showTimestamp: true,
      category: AndroidCategory.MESSAGE,

      importance: AndroidImportance.HIGH,
      sound: "default",
      onlyAlertOnce: false,

      style: {
        type: AndroidStyle.MESSAGING,
        person: newMessage.person,
        messages: finalMessages,
      },

      actions: [
        {
          title: "Mark as Read",
          pressAction: {
            id: "mark-as-read",
            launchActivity: "default",
          },
        },
      ],

      pressAction: {
        id: "default",
        launchActivity: "default",
      },
    },
  });
}
