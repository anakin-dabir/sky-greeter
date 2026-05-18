import { Schema, model } from "mongoose";

const conciergeApplicationSchema = new Schema(
  {
    firstName: { type: String, required: true },
    lastName: { type: String, default: "" },
    email: { type: String, required: true, trim: true, lowercase: true },
    phoneNo: { type: String, required: true },

    ssn: { type: String }, 
    city: { type: String },
    country: { type: String },
    address: { type: String },

    licenseFront: { type: String },
    licenseBack: { type: String },
    profileImage: { type: String },

    notes: { type: String },

    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED"],
      default: "PENDING",
    },

    reviewedAt: { type: Date },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export default model("ConciergeApplication", conciergeApplicationSchema);
