import { model, Schema, Types } from "mongoose";

const conversationSchema = new Schema(
  {
    participants: [{ type: Types.ObjectId }],
    uid: { type: String },

    lastMessage: {
      content: String,
      sender: { type: Types.ObjectId },
      createdAt: Date,
      type: { type: String, enum: ["TEXT", "ATTACHMENT"] },
    },

    unreadCounts: {
      type: Map,
      of: Number,
      default: {},
    },
  },
  { timestamps: true }
);

// conversationSchema.index({ uid: 1 });
// conversationSchema.index({ participants: 1, updatedAt: -1 });

export default model("Chat", conversationSchema);
