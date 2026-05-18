import { model, Schema } from "mongoose";

const LogsSchema = new Schema({
  event: { type: String },
  user: { type: Schema.Types.ObjectId, ref: "User" },
  data: { type: Schema.Types.Mixed },

  meta: { type: Schema.Types.Mixed },
  createdAt: { type: Date, default: Date.now },
});

// LogsSchema.index({ user: 1 })

export default model("Logs", LogsSchema);
