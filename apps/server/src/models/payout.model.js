import { model, Schema } from "mongoose";
import { PAYOUT_METHODS_ENUM, PAYOUT_STATUSES, PAYOUT_STATUSES_ENUM } from "../../../../packages/config/index.js";
import { generateNanoId } from "../utils/nanoid.js";

const PayoutMethodSnapshotSchema = new Schema(
  {
    type: { type: String },
    label: { type: String },
    detail: { type: String },
    sub: { type: String },
    metadata: { type: Schema.Types.Mixed },
  },
  { _id: false }
);

const PayoutSchema = new Schema({
  payoutCode: { type: String, index: true, unique: true, default: () => generateNanoId("PAY") },
  status: { type: String, enum: PAYOUT_STATUSES_ENUM, default: PAYOUT_STATUSES.PENDING },
  user: { type: Schema.Types.ObjectId, ref: "Concierge" },
  serviceDetails: { type: String },
  amount: { type: Number },
  currency: { type: String, default: "USD" },
  payoutMethod: { type: String, enum: PAYOUT_METHODS_ENUM },
  payoutMethodId: { type: Schema.Types.ObjectId, ref: "PayoutMethod" },
  payoutMethodSnapshot: { type: PayoutMethodSnapshotSchema },
  notes: { type: String },
  approvedBy: { type: Schema.Types.ObjectId, ref: "Admin" },
  approvedAt: { type: Date },
  processedBy: { type: Schema.Types.ObjectId, ref: "Admin" },
  processedAt: { type: Date },
  createdAt: { type: Date, default: Date.now },
});

// PayoutSchema.index({ "user": 1, status: 1, createdAt: -1 })
// PayoutSchema.index({ "user": 1, createdAt: -1 })

export default model("Payout", PayoutSchema);
