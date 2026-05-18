import { model, Schema } from "mongoose";

const sessionSchema = new Schema({
  user: { type: Schema.Types.ObjectId },
  ip: { type: String },
  userAgent: { type: String },
  exp: { type: Number },
  // expiresAt: { type: Date },
  lastOnlineAt: { type: Date },
  createdAt: { type: Date, default: Date.now },
});

// sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// sessionSchema.pre("save", function (next) {
//   if (!this.expiresAt && this.exp) {
//     this.expiresAt = new Date(this.exp * 1000);
//   }
//   next();
// });
// sessionSchema.index({ user: 1, exp: 1 });

export default model("Session", sessionSchema);
