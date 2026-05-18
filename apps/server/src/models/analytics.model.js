import { Schema, model } from "mongoose";
import { TYPES_ENUM } from "../../../../packages/config/index.js";

const AnalyticsSchema = new Schema(
  {
    _id: false,
    key: { type: String, required: true },
    type: {
      type: String,
      enum: TYPES_ENUM,
      required: true,
    },
    period: { type: String, required: true },
    meta: { type: Schema.Types.Mixed },
    stats: {
      earnings: { type: Number },
      revenue: { type: Number },
      gmv: { type: Number },
      count: { type: Number },

      spent: { type: Number },
      timeSavedMinutes: { type: Number },

      ratingSum: { type: Number },
      ratingCount: { type: Number },
    },
  },
  { timestamps: true, _id: false, id: false }
);

// AnalyticsSchema.index({ key: 1, type: 1, period: 1 }, { unique: true });
// AnalyticsSchema.index({ "stats.count": -1 }, { partialFilterExpression: { type: "AIRPORT", period: "TOTAL" }, name: "airport_leaderboard_idx" });
// AnalyticsSchema.index({ "stats.count": -1 }, { partialFilterExpression: { type: "SERVICE", period: "TOTAL" }, name: "service_leaderboard_idx" });

export default model("Analytics", AnalyticsSchema);
