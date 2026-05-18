import { PERIODS, TYPES } from "../../../../packages/config/index.js";

export const lookupUserAnalytics = [
  {
    $lookup: {
      from: "analytics",
      let: { uid: "$_id" },
      pipeline: [
        {
          $match: {
            $expr: {
              $and: [{ $eq: ["$key", { $toString: "$$uid" }] }, { $eq: ["$type", TYPES.USER] }, { $eq: ["$period", PERIODS.TOTAL] }],
            },
          },
        },
        { $replaceRoot: { newRoot: "$stats" } },
        { $limit: 1 },
      ],
      as: "analytics",
    },
  },
  {
    $unwind: {
      path: "$analytics",
      preserveNullAndEmptyArrays: true,
    },
  },
  {
    $addFields: {
      "analytics.rating": {
        $cond: {
          if: { $gt: ["$analytics.ratingCount", 0] },
          then: {
            $round: [{ $divide: ["$analytics.ratingSum", "$analytics.ratingCount"] }, 1],
          },
          else: 0,
        },
      },
    },
  },
];

export const lookupLiveCustomerStats = [
  {
    $lookup: {
      from: "bookings",
      let: { uid: "$_id" },
      pipeline: [
        {
          $match: {
            $expr: { $eq: ["$user", "$$uid"] },
            status: { $nin: ["ORDER", "ADMIN_REVIEW"] },
          },
        },
        {
          $group: {
            _id: null,
            count: { $sum: 1 },
            spent: {
              $sum: {
                $ifNull: ["$payment.amountPaid.amount", { $ifNull: ["$price.basePrice", 0] }],
              },
            },
            ratingSum: { $sum: { $ifNull: ["$reviews.conciergeReview", 0] } },
            ratingCount: { $sum: { $cond: [{ $gt: ["$reviews.conciergeReview", 0] }, 1, 0] } },
          },
        },
      ],
      as: "bookingStats",
    },
  },
  {
    $addFields: {
      analytics: {
        count: { $ifNull: [{ $arrayElemAt: ["$bookingStats.count", 0] }, 0] },
        spent: { $ifNull: [{ $arrayElemAt: ["$bookingStats.spent", 0] }, 0] },
        ratingSum: { $ifNull: [{ $arrayElemAt: ["$bookingStats.ratingSum", 0] }, 0] },
        ratingCount: { $ifNull: [{ $arrayElemAt: ["$bookingStats.ratingCount", 0] }, 0] },
      },
    },
  },
  {
    $addFields: {
      "analytics.rating": {
        $cond: {
          if: { $gt: ["$analytics.ratingCount", 0] },
          then: {
            $round: [{ $divide: ["$analytics.ratingSum", "$analytics.ratingCount"] }, 1],
          },
          else: 0,
        },
      },
    },
  },
  {
    $project: {
      bookingStats: 0,
    },
  },
];

export const lookupLatestCustomerBookingStatus = [
  {
    $lookup: {
      from: "bookings",
      let: { uid: "$_id" },
      pipeline: [
        {
          $match: {
            $expr: { $eq: ["$user", "$$uid"] },
            status: { $nin: ["ORDER", "ADMIN_REVIEW"] },
          },
        },
        { $sort: { "flight.dateTime": -1, createdAt: -1 } },
        { $limit: 1 },
        { $project: { reservationType: 1 } },
      ],
      as: "latestBooking",
    },
  },
  {
    $addFields: {
      status: {
        $switch: {
          branches: [
            { case: { $eq: [{ $arrayElemAt: ["$latestBooking.reservationType", 0] }, "Arrival"] }, then: "Arriving" },
            { case: { $eq: [{ $arrayElemAt: ["$latestBooking.reservationType", 0] }, "Connecting"] }, then: "Connecting" },
            { case: { $eq: [{ $arrayElemAt: ["$latestBooking.reservationType", 0] }, "Departing"] }, then: "Departing" },
          ],
          default: "Arriving",
        },
      },
    },
  },
];
