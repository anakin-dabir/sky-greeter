import { model, Schema } from "mongoose";
import { PAYOUT_METHODS_ENUM } from "../../../../packages/config/index.js";

const TransactionSchema = new Schema({
  booking: { type: Schema.Types.ObjectId, ref: "Booking" },
  payout: { type: Schema.Types.ObjectId, ref: "Payout" },
  user: { type: Schema.Types.ObjectId, ref: "User" },
  amount: { type: Number },
  paymentMethod: { type: String, enum: PAYOUT_METHODS_ENUM },
  type: { type: String, enum: ["CREDIT", "DEBIT"] },
  source: { type: String, enum: ["BOOKING", "PAYOUT"] },
  status: { type: String, enum: ["SUCCESS", "PENDING", "FAILED"] },
  description: { type: String },
  createdAt: { type: Date, default: Date.now },
});

export default model("Transaction", TransactionSchema);
