import { Schema, model } from "mongoose";
import mongoose from "mongoose";
import {
  BOOKING_STATUSES,
  BOOKING_STATUSES_MAP,
  INTERNAL_BOOKING_STATUSES,
  INTERNAL_BOOKING_STATUSES_MAP,
  PAYMENT_STATUSES,
  PAYMENT_STATUSES_ENUM,
  RESERVATION_TYPE_ENUM,
  SERVICE_TYPES_ENUM,
} from "../../../../packages/config/index.js";
import { generateNanoId } from "../utils/nanoid.js";

const BookingSchema = new Schema(
  {
    bookingId: { type: String, default: () => generateNanoId("WG") },
    participants: [{ type: Schema.Types.ObjectId }], // [customer, concierge]
    user: { type: Schema.Types.ObjectId, ref: "User" },
    concierge: { type: Schema.Types.ObjectId, ref: "Concierge" },
    backupConcierge: { type: Schema.Types.ObjectId, ref: "Concierge" },
    backupConciergeReason: { type: String },

    flight: {
      airport: { name: String, code: String, city: String, latitude: Number, longitude: Number },
      type: { type: String, enum: ["Domestic", "International"] },
      flightNo: { type: String },
      airline: { type: String },
      dateTime: { type: Date },
      driverDropoff: { type: Boolean, default: false },
      driver: { companyName: { type: String }, confirmationNo: { type: String }, name: { type: String }, phoneNo: { type: String } },
      gate: { type: String },
      terminal: { type: String },
      status: { type: String },
    },
    passenger: {
      pnr: { type: String }, // Airline Confirmation No.
      firstName: { type: String },
      lastName: { type: String },
      gender: { type: String, enum: ["Male", "Female", "Other"] },
      age: { type: Number },
      language: { type: String },
      email: { type: String, trim: true, lowercase: true },
      phoneNo: { type: String },
      note: { type: String },
      title: { type: String, enum: ["Mr.", "Mrs.", "Ms.", "Dr."] },
      specialServices: [{ type: String }],
      carSeatDetails: { count: { type: Number }, childrenAge: { type: String }, childrenWeight: { type: String } },
      travelingWithChildren: { type: String, enum: ["Yes", "No"] },
      lookingForCarSeat: { type: String, enum: ["Yes", "No"] },
    },
    extras: {
      adults: { type: Number, default: 0 },
      children: { type: Number, default: 0 },
      infants: { type: Number, default: 0 },
      bags: { type: Number, default: 0 },
      pets: { type: Number, default: 0 },
      carSeats: { type: Number, default: 0 },
    },

    coordination: {
      dropOff: {
        locationType: String,
        terminal: String,
        zone: String,
        date: Date,
        time: String,
      },
      emergencyContact: { name: String, phone: String },
      additionalInstructions: String,
      chauffeur: {
        company: String,
        name: String,
        confirmationNo: String,
        plateNo: String,
        phone: String,
      },
      driverName: String,
    },

    cancellation: {
      requested: { type: Boolean, default: false },
      requestedAt: { type: Date },
      reason: { type: String },
      cancelledAt: { type: Date },
      cancelledBy: { type: Schema.Types.ObjectId },
      refundAmount: { amount: { type: Number }, currency: { type: String, default: "USD" } },
    },

    assignment: {
      assigned: { type: Boolean, default: false },
      assignedAt: { type: Date },
      acceptedAt: { type: Date },
      startedAt: { type: Date },
      clientConfirmedAt: { type: Date },
      completedAt: { type: Date },
      serviceDurationSeconds: { type: Number },
    },

    order: {
      id: { type: String, index: true, unique: true },
      sourceType: { type: String },
      externalDetails: { source: { type: String }, type: { type: String } },
    },

    payment: {
      id: { type: String },
      status: { type: String, enum: PAYMENT_STATUSES_ENUM, default: PAYMENT_STATUSES.PENDING },
      note: { type: String },
      receiptId: { type: String },
      receiptUrl: { type: String },
      amountPaid: { amount: Number, currency: String },
      createdAt: { type: Date },
    },

    financials: {
      conciergeEarnings: { type: Number },
      platformFee: { type: Number },
      commissionRate: { type: Number },
    },

    reviews: {
      conciergeReview: { type: Number, min: 1, max: 5 },
      userReview: { type: Number, min: 1, max: 5 },
      conciergeRecommendation: { type: String, trim: true },
      userRecommendation: { type: String, trim: true },
    },

    packageTier: { type: String, enum: ["SILVER", "GOLD", "PLATINUM", "DIAMOND"] },
    selectedAddOns: {
      type: [
        {
          key: { type: String },
          label: { type: String },
          pricingType: { type: String, enum: ["PER_TRAVELER", "PER_BOOKING"] },
          unitPrice: { type: Number },
          quantity: { type: Number },
          travelers: { type: Number },
          total: { type: Number },
        },
      ],
      default: [],
    },
    pricingSnapshot: { type: Schema.Types.Mixed },
    payoutSnapshot: { type: Schema.Types.Mixed },

    price: { basePrice: Number, currency: String },
    reservationType: { type: String, enum: RESERVATION_TYPE_ENUM },
    serviceType: { type: String, enum: SERVICE_TYPES_ENUM },
    status: { type: String, enum: BOOKING_STATUSES_MAP, default: BOOKING_STATUSES.ORDER },
    subStatus: { type: String, enum: INTERNAL_BOOKING_STATUSES_MAP, default: INTERNAL_BOOKING_STATUSES.DRAFT },
    priority: { type: String, enum: ["High Priority", "Medium Priority", "Low Priority"] },
    isFlagged: { type: Boolean, default: false },
    flagReason: { type: String },
    reports: [
      {
        reportedBy: { type: Schema.Types.ObjectId },
        reporterRole: { type: String },
        category: { type: String },
        description: { type: String },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    pickupLocation: { type: String },
    dropOffLocation: { type: String },
    dispatchStatus: {
      type: String,
      enum: ["PENDING", "UNASSIGNED", "ASSIGNED", "ACCEPTED", "ON_THE_WAY", "EN_ROUTE", "ON_LOCATION", "ON_SITE", "IN_PROGRESS", "WITH_CLIENT", "COMPLETED", "DONE", "NO_SHOW"],
      default: "UNASSIGNED",
    },
    dispatchNotes: { type: String },

    tracking: {
      conciergeLocation: {
        latitude: { type: Number },
        longitude: { type: Number },
        updatedAt: { type: Date },
      },
      customerLocation: {
        latitude: { type: Number },
        longitude: { type: Number },
        updatedAt: { type: Date },
      },
      locationSharingEnabled: { type: Boolean, default: true },
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

// BookingSchema.index({ "flight.dateTime": -1, status: 1, participants: 1 })
// BookingSchema.index({ "status": 1, "cancellation.requested": 1, "cancellation.requestedAt": -1 })

/** equality index should always come before range index */

// BookingSchema.index({ participants: 1, status: 1, "flight.dateTime": -1 }) --> user/concierge
// BookingSchema.index({ status: 1, "flight.dateTime": -1 }) --> admin
// BookingSchema.index({ "cancellation.requestedAt": -1 }, { partialFilterExpression: { "cancellation.requested": true });
// BookingSchema.index({ "concierge": 1, "assignment.assignedAt": -1 }, { partialFilterExpression: { "assignment.assigned": true });

async function recomputeConciergeStats(conciergeId) {
  try {
    const ConciergeModel = mongoose.model("Concierge");
    const BookingModel = mongoose.model("Booking");
    const [result] = await BookingModel.aggregate([
      { $match: { concierge: conciergeId } },
      {
        $group: {
          _id: null,
          totalJobs: { $sum: 1 },
          completedJobs: { $sum: { $cond: [{ $eq: ["$status", BOOKING_STATUSES.COMPLETED] }, 1, 0] } },
          activeJobs: { $sum: { $cond: [{ $in: ["$status", [BOOKING_STATUSES.PENDING, BOOKING_STATUSES.ACTIVE]] }, 1, 0] } },
          acceptedJobs: { $sum: { $cond: [{ $ifNull: ["$assignment.acceptedAt", false] }, 1, 0] } },
          onTimeEligibleJobs: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ["$status", BOOKING_STATUSES.COMPLETED] },
                    { $ne: ["$assignment.startedAt", null] },
                    { $ne: ["$flight.dateTime", null] },
                  ],
                },
                1,
                0,
              ],
            },
          },
          onTimeCompletedJobs: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ["$status", BOOKING_STATUSES.COMPLETED] },
                    { $ne: ["$assignment.startedAt", null] },
                    { $ne: ["$flight.dateTime", null] },
                    { $lte: ["$assignment.startedAt", "$flight.dateTime"] },
                  ],
                },
                1,
                0,
              ],
            },
          },
          totalEarnings: { $sum: { $ifNull: ["$financials.conciergeEarnings", 0] } },
          ratingSum: { $sum: { $ifNull: ["$reviews.userReview", 0] } },
          ratingCount: { $sum: { $cond: [{ $gt: ["$reviews.userReview", 0] }, 1, 0] } },
        },
      },
    ]);

    if (!result) return;

    const completionRate = result.totalJobs > 0 ? Math.round((result.completedJobs / result.totalJobs) * 100) / 100 : 0;
    const onTimeRate = result.onTimeEligibleJobs > 0 ? Math.round((result.onTimeCompletedJobs / result.onTimeEligibleJobs) * 100) / 100 : 0;
    const satisfactionRate = result.ratingCount > 0 ? Math.round((result.ratingSum / result.ratingCount) * 10) / 10 : 0;

    await ConciergeModel.findByIdAndUpdate(conciergeId, {
      $set: {
        "stats.totalJobs": result.totalJobs,
        "stats.totalEarnings": Math.round(result.totalEarnings * 100) / 100,
        "stats.completionRate": completionRate,
        "stats.onTimeRate": onTimeRate,
        "stats.satisfactionRate": satisfactionRate,
        "stats.acceptedJobs": result.acceptedJobs,
        "stats.activeJobs": result.activeJobs,
      },
    });
  } catch (_) {}
}

BookingSchema.post("save", function () {
  if (this.concierge) recomputeConciergeStats(this.concierge);
});

BookingSchema.post("findOneAndUpdate", function (doc) {
  if (doc?.concierge) recomputeConciergeStats(doc.concierge);
});

export default model("Booking", BookingSchema);
