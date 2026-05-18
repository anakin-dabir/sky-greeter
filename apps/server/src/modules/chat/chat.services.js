import { ConversationModel, MessageModel } from "../../models/index.js";
import { findAccountsByIds } from "../../models/account.utils.js";
import { AppError } from "../../response/index.js";
import { emitNewMessage } from "../../socket/services/chat.services.js";
import { dispatchChatNotification } from "../notification/notification.utils.js";
import { getUsersNotificationPerfs } from "../profile/profile.services.js";
import { generateChatUid } from "./chat.utils.js";

export const findOrCreateConversation = async (myId, targetId) => {
  const uid = generateChatUid(myId, targetId);

  const conversation = await ConversationModel.findOneAndUpdate(
    { uid },
    {
      $setOnInsert: {
        participants: [myId, targetId],
        uid,
        unreadCounts: { [myId]: 0, [targetId]: 0 },
        // status: "OPEN",
        // type: "DIRECT",
      },
    },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    }
  ).lean();

  const participants = await findAccountsByIds(conversation.participants || [], "firstName lastName img_url role");
  conversation.participants = participants;
  return conversation;
};

export const createMessage = async ({ conversationId, senderId, content, targetUserId, attachments = [] }) => {
  const conversation = await ConversationModel.findOneAndUpdate(
    { _id: conversationId, participants: targetUserId },
    {
      $set: {
        lastMessage: {
          content,
          sender: senderId,
          createdAt: new Date(),
          type: attachments.length ? "ATTACHMENT" : "TEXT",
        },
      },
      $inc: { [`unreadCounts.${targetUserId}`]: 1 },
    }
  ).lean();

  if (!conversation) throw new AppError("Tried to send message to invalid conversation", 404);

  const isFirstMessage = !conversation.lastMessage || !conversation.lastMessage.createdAt;

  let newMessage = await MessageModel.create({
    conversation: conversationId,
    sender: senderId,
    content,
    attachments,
  });

  if (isFirstMessage) {
    const conversationDoc = await ConversationModel.findById(conversationId).lean();
    if (conversationDoc) {
      const participants = await findAccountsByIds(conversationDoc.participants || [], "firstName lastName img_url role");
      newMessage = {
        ...(newMessage.toObject?.() || newMessage),
        conversation: { ...conversationDoc, participants },
      };
    }
  }

  return newMessage;
};

export const markConversationAsRead = async (conversationId, userId) => {
  return await ConversationModel.findByIdAndUpdate(conversationId, {
    $set: { [`unreadCounts.${userId}`]: 0 },
  });
};

export const notifyUser = async ({ targetUserId, senderId, message }) => {
  emitNewMessage(targetUserId, senderId, message);

  const [sender, targetUser] = await getUsersNotificationPerfs(
    [senderId, targetUserId],
    "firstName lastName img_url notificationPreferences notificationSubscriptions"
  );

  if (sender && targetUser) {
    await dispatchChatNotification(sender, targetUser, message);
  }
};
