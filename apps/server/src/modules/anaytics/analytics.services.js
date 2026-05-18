// @ts-check

import { TYPES } from "@worldwidegreeter/config";
import { AnalyticsModel } from "../../models/index.js";
import { createLog } from "../log/logs.services.js";
import { generateBucketOps } from "./analytics.utils.js";

export async function trackBookingCompletion({
  customer,
  concierge,
  gmv, // User Spent
  revenue, // Platform Fee
  earnings, // Concierge Earnings
  timeSavedMinutes = 0,
  airport,
  serviceType,
  bookingId,
  rating = 0,
  req,
}) {
  // 1. Audit Log (Raw Data)
  await createLog(customer, "BOOKING_COMPLETED", req, {
    bookingId,
    concierge,
      gmv,
      revenue,
      earnings,
      timeSavedMinutes,
      airport,
      serviceType,
      rating,
  });

  const ops = [];

  // 1. ADMIN (The Platform)
  ops.push(
    ...generateBucketOps({
      key: TYPES.ADMIN,
      type: TYPES.ADMIN,
      incData: {
        "stats.gmv": gmv,
        "stats.revenue": revenue,
        "stats.count": 1,
      },
    })
  );

  // 2. CUSTOMER (The Spender)
  const userInc = {
    "stats.spent": gmv,
    "stats.count": 1,
    "stats.timeSavedMinutes": timeSavedMinutes,
  };

  if (rating > 0) {
    userInc["stats.ratingSum"] = rating;
    userInc["stats.ratingCount"] = 1;
  }
  ops.push(
    ...generateBucketOps({
      key: customer,
      type: TYPES.USER,
      incData: userInc,
    })
  );

  // 3. CONCIERGE (The Earner)
  ops.push(
    ...generateBucketOps({
      key: concierge,
      type: TYPES.USER,
      incData: {
        "stats.earnings": earnings,
        "stats.count": 1,
      },
    })
  );

  // 4. AIRPORT (The Location)
  if (airport?.code) {
    ops.push(
      ...generateBucketOps({
        key: airport.code,
        type: TYPES.AIRPORT,
        incData: {
          "stats.gmv": gmv,
          "stats.count": 1,
        },
        setOnInsertData: {
          meta: { name: airport.name, city: airport.city },
        },
      })
    );
  }

  // 5. SERVICE (The Popularity)
  if (serviceType) {
    ops.push(
      ...generateBucketOps({
        key: serviceType,
        type: TYPES.SERVICE,
        incData: { "stats.count": 1 },
        setOnInsertData: {
          meta: { name: serviceType },
        },
      })
    );
  }

  if (ops.length > 0) {
    await AnalyticsModel.bulkWrite(ops, { ordered: false });
  }
}

export async function trackBookingRating({ userId, targetId, rating, bookingId, req }) {
  await createLog(userId, "BOOKING_RATED", req, { bookingId, rating, targetId });

  const ops = [];

  ops.push(
    ...generateBucketOps({
      key: targetId,
      type: TYPES.USER,
      incData: {
        "stats.ratingSum": rating,
        "stats.ratingCount": 1,
      },
    })
  );

  if (ops.length > 0) {
    await AnalyticsModel.bulkWrite(ops, { ordered: false });
  }
}
