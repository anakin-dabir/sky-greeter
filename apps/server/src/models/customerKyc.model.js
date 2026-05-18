import { Schema, model } from "mongoose";

const CustomerKycSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    documentType: { type: String, default: "Government ID" },
    documentNumber: { type: String },
    passportNumber: { type: String },
    notes: { type: String },
    status: { type: String, enum: ["PENDING", "VERIFIED", "REJECTED"], default: "PENDING" },
    verifiedAt: { type: Date },
    rejectedAt: { type: Date },
    meta: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

export default model("CustomerKYC", CustomerKycSchema);
