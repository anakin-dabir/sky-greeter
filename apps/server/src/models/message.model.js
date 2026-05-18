import { model, Schema, Types } from "mongoose";

const messageSchema = new Schema(
  {
    conversation: { type: Types.ObjectId, ref: "Chat" },
    sender: { type: Types.ObjectId },
    content: { type: String },
    attachments: [{ url: String, type: { type: String, enum: ["image", "video", "file"] } }],
  },
  { timestamps: true }
);

// messageSchema.index({ conversationId: 1, createdAt: -1 });

export default model("Message", messageSchema);
