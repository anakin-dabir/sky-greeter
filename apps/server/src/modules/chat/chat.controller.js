import * as chatService from "./chat.services.js";
import { AdminModel, ConversationModel } from "../../models/index.js";
import { findAccountsByIds } from "../../models/account.utils.js";
import { objectIdSchema } from "../../common/validators/common.validators.js";
import { AppError, catchAsync, sendResponse } from "../../response/index.js";
import { sendMessageSchema } from "../../common/validators/chat.validators.js";
import { emitToRoom } from "../../socket/utils/emitter.js";
import { SOCKET_EVENTS, SOCKET_ROOM } from "@worldwidegreeter/config";
import { emitNewMessage, emitMarkRead } from "../../socket/services/chat.services.js";
import { silent } from "../../utils/silent.js";
// import { sendPushNotification } from "../../utils/pushNotification.js"; // Your push utility

export const getConversationById = catchAsync(async (req, res) => {
  const _id = objectIdSchema.parse(req.params.id);

  const conversation = await ConversationModel.findOne({
    _id,
  }).lean();
  if (!conversation) return sendResponse(res, 200, null, null);

  const participants = await findAccountsByIds(conversation.participants || [], "firstName lastName img_url role");
  conversation.participants = participants;
  sendResponse(res, 200, null, conversation);
});

export const initSupportChat = catchAsync(async (req, res) => {
  const myId = req.user._id;
  const agent = await AdminModel.findOne({ role: "SUPPORT_ADMIN" }).select("_id").lean();
  if (!agent) throw new AppError("No support agent available", 503);
  const conversation = await chatService.findOrCreateConversation(myId, agent._id);
  sendResponse(res, 200, null, conversation);
});

export const initChat = catchAsync(async (req, res) => {
  const myId = req.user._id;
  const targetUserId = objectIdSchema.parse(req.body.targetUserId);

  if (myId === targetUserId) throw new AppError("Can't chat with self", 400);

  const conversation = await chatService.findOrCreateConversation(myId, targetUserId);
  sendResponse(res, 200, null, conversation);
});

export const sendMessage = catchAsync(async (req, res) => {
  const { conversationId, content, targetUserId } = sendMessageSchema.parse(req.body);
  const senderId = req.user._id;

  const message = await chatService.createMessage({
    conversationId,
    senderId,
    content,
    targetUserId,
  });

  silent(chatService.notifyUser({ targetUserId, senderId, message }));

  sendResponse(res, 200, null, message);
});

export const markRead = catchAsync(async (req, res) => {
  const conversationId = objectIdSchema.parse(req.body.conversationId);
  const userId = req.user._id;

  await chatService.markConversationAsRead(conversationId, userId);

  emitMarkRead(userId, conversationId);

  sendResponse(res, 200);
});
