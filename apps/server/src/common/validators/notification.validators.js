import { z } from "zod";

export const notificationQuerySchema = z
  .object({
    after: z.coerce.date().optional(),
    limit: z.string().optional(),
    lastReadAt: z.coerce.date().optional(),
    status: z.enum(["read", "unread"]),
  })
  .strict();

export const getUnreadCountSchema = z.object({
  lastReadAt: z.coerce.date().optional(),
});
