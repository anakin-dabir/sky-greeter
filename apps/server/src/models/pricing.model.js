import { Schema, model } from "mongoose";

const PRICING_TYPES = {
  RESERVATION: "PER / RESERVATION",
  HOURS: "PER / HOURS",
  FLAT_RATE: "FLAT_RATE",
  ROUND_TRIP: "ROUND_TRIP",
};

/**
 * @typedef {Object} PricingKeysEnum
 * @property {string} RESERVATION
 * @property {string} HOURS
 * @property {string} FLAT_RATE
 * @property {string} ROUND_TRIP
 */

/** @type {PricingKeysEnum} */
export const PRICING_TYPES_KEYS_ENUM = Object.keys(PRICING_TYPES).reduce(
  (acc, key) => {
    acc[key] = key;
    return acc;
  },
  {},
);

const PricingSchema = new Schema({
  _id: { type: Schema.Types.ObjectId },
  tag: { type: String, required: true },
  serviceType: { type: String },
  description: { type: String, required: true },
  features: { type: [String], required: true },
  totalTimeBooked: { type: Number, required: true },
  pricingType: {
    type: String,
    enum: PRICING_TYPES_KEYS_ENUM,
    required: true,
  },
  totalRevenue: { type: Number, required: true },
  status: { type: String, enum: ["ACTIVE", "INACTIVE"], default: "ACTIVE" },
  account: { type: Number, required: true },
  createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  currency: { type: String, required: true },
  isPriority: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

export default model("Pricing", PricingSchema);
