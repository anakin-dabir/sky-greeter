// partnerApplication.model.js
import { Schema, model, Types } from "mongoose";

const PartnerApplicationSchema = new Schema(
  {
    applicationNumber: { type: String, unique: true },

    parentApplicationId: {
      type: Types.ObjectId,
      ref: "PartnerApplication",
      index: true,
    },

    revision: {
      type: Number,
      default: 1,
    },

    status: {
      type: String,
      enum: ["pending", "approved", "modification", "denied"],
      default: "pending",
      index: true,
    },

    company: {
      name: String,
      email: { type: String, trim: true, lowercase: true },
      phone: String,
      ein: String,
      address: String,
      country: String,
      website: String,
      description: String,
      logoUrl: String,
    },

    owner: {
      fullName: String,
      email: { type: String, trim: true, lowercase: true },
      phone: String,
    },

    service: {
      serviceType: String,
      areasCovered: String,
      fleetDescription: String,
      numberOfDrivers: Number,
    },

    additional: {
      preferredCommunication: String,
      yearsInOperation: Number,
      notes: String,
    },

    decision: {
      status: String, // approved | denied
      decidedBy: { type: Types.ObjectId, ref: "Admin" },
      decidedAt: Date,
      denialReason: String,
    },

    modification: {
      active: Boolean,
      lastMessage: String,
      requestedBy: { type: Types.ObjectId, ref: "Admin" },
      requestedAt: Date,
    },

    editToken: {
      hash: String,
      expiresAt: Date,
      used: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

export const PartnerApplication = model(
  "PartnerApplication",
  PartnerApplicationSchema
);
