import { model, Schema } from "mongoose";

const PayoutMethodSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "Concierge", required: true },
    type: { type: String, required: true },
    label: { type: String, required: true },
    detail: { type: String, required: true },
    sub: { type: String },
    metadata: { type: Schema.Types.Mixed },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

PayoutMethodSchema.index({ user: 1, createdAt: -1 });
PayoutMethodSchema.index({ user: 1, isDefault: 1 });

export default model("PayoutMethod", PayoutMethodSchema);
