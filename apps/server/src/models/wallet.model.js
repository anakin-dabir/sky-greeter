import { model, Schema } from "mongoose";

const WalletSchema = new Schema({
  _id: { type: Schema.Types.ObjectId, ref: "User" },
  balance: { type: Number, default: 0 },
  totalEarnings: { type: Number, default: 0 },
  totalWithdrawal: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

export default model("Wallet", WalletSchema);
