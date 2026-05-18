import { model, Schema } from "mongoose";

const NotificationModel = new Schema({
  user: { type: Schema.Types.ObjectId },
  event: { type: String },
  title: { type: String },
  message: { type: String },
  type: { type: String },
  data: { type: Schema.Types.Mixed },
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

// NotificationModel.index({ user: 1, read: 1, createdAt: -1 })

export default model("Notifications", NotificationModel);
