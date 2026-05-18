import { getInboxSchema, getMessagesSchema } from "../../common/validators/index.js";
import { getAll } from "../../factory/index.js";
import { parseRequest } from "../../middleware/parseRequest.js";
import { verifyJWTToken } from "../../middleware/verifyToken.js";
import { MessageModel } from "../../models/index.js";
import { getConversationParticipants } from "../../pipelines/chat.pipelines.js";
import * as chatController from "./chat.controller.js";

/** @type {import('../../types/routes.js').CustomRouteFunction} */
export const chatRouter = (router, Model) => {
  router.use(verifyJWTToken);

  router.post("/init", chatController.initChat);
  router.post("/support", chatController.initSupportChat);
  router.get("/conversation/:id", chatController.getConversationById);

  router.get(
    "/messages",
    parseRequest("query", getMessagesSchema),
    getAll(MessageModel, {
      pagination: "cursor",
    })
  );

  router.get(
    "/inbox",
    parseRequest("query", getInboxSchema, { injectCurrUserIdAs: "participants" }),
    getAll(Model, {
      pagination: "cursor",
      filter: { lastMessage: { $ne: null } },
      sort: { updatedAt: -1 },
      $customPipeline: getConversationParticipants,
      select: "-__v",
    })
  );

  router.post("/message", chatController.sendMessage);

  router.post("/message/read", chatController.markRead);

  // 5. Get My Inbox (Conversations List)

  return router;
};
