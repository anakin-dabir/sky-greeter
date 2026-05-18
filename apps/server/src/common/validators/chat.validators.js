import { z } from "zod";
import { objectIdSchema, objectIdVerifyAndConvert } from "./common.validators.js";

export const getMessagesSchema = z
  .object({
    conversation: objectIdVerifyAndConvert,
    after: z.coerce.date().optional(),
    limit: z.string().optional(),
  })
  .strict();

export const getInboxSchema = z
  .object({
    after: z.coerce.date().optional(),
    limit: z.string().optional(),
  })
  .strict();

export const sendMessageSchema = z.object({
  conversationId: objectIdSchema,
  targetUserId: objectIdSchema,
  content: z.string().trim().min(1),
});
