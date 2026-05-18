import { getUnreadCountSchema, objectIdSchema } from "../../common/validators/index.js";
import { NotificationModel } from "../../models/index.js";
import { AppError, catchAsync, sendResponse } from "../../response/index.js";
import { updateNotificationLastReadAt } from "../profile/profile.services.js";

export const getUnreadCount = catchAsync(async (req, res) => {
  const { lastReadAt } = getUnreadCountSchema.parse(req.query);
  const userId = req.user._id;

  const lastReadDate = lastReadAt ? new Date(lastReadAt) : new Date(0);

  const unreadCount = await NotificationModel.countDocuments({
    user: userId,
    createdAt: { $gt: lastReadDate },
    read: { $ne: true },
  });

  sendResponse(res, 200, _, { unreadCount });
});

export const markOneRead = catchAsync(async (req, res) => {
  const _id = objectIdSchema.parse(req.params.id);
  const notification = await NotificationModel.findOneAndUpdate({ _id }, { read: true }, { new: true }).lean();
  if (!notification) throw new AppError("Notification Not found", 404);

  sendResponse(res, 200, "Notification marked as read");
});

export const markAllRead = catchAsync(async (req, res) => {
  const user = await updateNotificationLastReadAt(req.user._id);
  if (!user) throw new AppError("Failed to mark all notifications as read", 500);

  sendResponse(res, 200, "Marked all notifications as read", user);
});
