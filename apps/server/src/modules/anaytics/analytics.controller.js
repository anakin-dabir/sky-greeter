import dayjs from "dayjs";
import { Types } from "mongoose";
import { AnalyticsModel, BookingModel } from "../../models/index.js";
import { catchAsync, sendResponse } from "../../response/index.js";
import { BOOKING_STATUSES, PAYMENT_STATUSES, PERIODS, TYPES } from "@worldwidegreeter/config";
import { ADMIN_ROLES, USER_ROLES } from "@worldwidegreeter/config";
import { createAnalyticsBuilder, fillMonthlyData } from "./analytics.utils.js";
import { getAdminCards, getUserCards } from "./analytics.helpers.js";

export const getDashboardAnalytics = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const role = req.user.role;
  const isAdmin = ADMIN_ROLES.includes(role);
  const isUser = role === USER_ROLES.CUSTOMER;
  const isConcierge = role === USER_ROLES.CONCIERGE;

  const currentPeriod = dayjs().format("YYYY-MM");
  const lastPeriod = dayjs().subtract(1, "month").format("YYYY-MM");

  if (isAdmin) {
    const docs = await BookingModel.aggregate([
      {
        $match: {
          "payment.status": { $in: [PAYMENT_STATUSES.COMPLETED, PAYMENT_STATUSES.APPROVED] },
        },
      },
      {
        $addFields: {
          period: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
          revenueAmount: { $ifNull: ["$financials.platformFee", 0] },
          gmvAmount: { $ifNull: ["$payment.amountPaid.amount", { $ifNull: ["$price.basePrice", 0] }] },
        },
      },
      {
        $group: {
          _id: "$period",
          count: { $sum: 1 },
          revenue: { $sum: "$revenueAmount" },
          gmv: { $sum: "$gmvAmount" },
        },
      },
    ]);

    const statsMap = docs.reduce(
      (acc, doc) => {
        const period = doc._id;
        const stats = {
          count: Number(doc.count || 0),
          revenue: Number(doc.revenue || 0),
          gmv: Number(doc.gmv || 0),
        };

        acc[period] = stats;
        acc[PERIODS.TOTAL].count += stats.count;
        acc[PERIODS.TOTAL].revenue += stats.revenue;
        acc[PERIODS.TOTAL].gmv += stats.gmv;
        return acc;
      },
      {
        [PERIODS.TOTAL]: { count: 0, revenue: 0, gmv: 0 },
      }
    );

    const builder = createAnalyticsBuilder(statsMap, currentPeriod, lastPeriod);
    const cards = getAdminCards(builder);
    return sendResponse(res, 200, "", cards);
  }

  const queryKey = isAdmin ? TYPES.ADMIN : userId;
  const queryType = isAdmin ? TYPES.ADMIN : TYPES.USER;

  const periodQuery = [PERIODS.TOTAL];
  if (!isUser) periodQuery.push(currentPeriod, lastPeriod);

  const queries = [
    AnalyticsModel.find({ key: queryKey, type: queryType, period: { $in: periodQuery } }).lean(),
  ];

  if (isConcierge) {
    queries.push(
      BookingModel.aggregate([
        { $match: { concierge: new Types.ObjectId(String(userId)), status: BOOKING_STATUSES.COMPLETED } },
        {
          $group: {
            _id: null,
            ratingSum: { $sum: { $ifNull: ["$reviews.userReview", 0] } },
            ratingCount: { $sum: { $cond: [{ $gt: ["$reviews.userReview", 0] }, 1, 0] } },
          },
        },
      ])
    );
  }

  const [docs, ratingAgg] = await Promise.all(queries);

  const statsMap = docs.reduce((acc, doc) => {
    acc[doc.period] = doc.stats || {};
    return acc;
  }, {});

  if (isConcierge && ratingAgg?.[0]) {
    const { ratingSum, ratingCount } = ratingAgg[0];
    if (!statsMap[PERIODS.TOTAL]) statsMap[PERIODS.TOTAL] = {};
    statsMap[PERIODS.TOTAL].ratingSum = ratingSum;
    statsMap[PERIODS.TOTAL].ratingCount = ratingCount;
  }

  const builder = createAnalyticsBuilder(statsMap, currentPeriod, lastPeriod);
  const cards = isAdmin ? getAdminCards(builder) : getUserCards(builder, isUser);
  if (isUser && cards?.timeSaved) {
    const totalMinutes = Number(cards.timeSaved.value || 0);
    cards.timeSaved.value = formatMinutes(totalMinutes);
  }

  sendResponse(res, 200, "", cards);
});

export const getYearlyAnalytics = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const role = req.user.role;
  const isAdmin = ADMIN_ROLES.includes(role);

  const year = req.query.year ? parseInt(req.query.year) : dayjs().year();

  const isConcierge = role === "CONCIERGE";
  let fieldsNeeded = ["count"];

  let computedMetric = null;

  if (isAdmin) {
    fieldsNeeded.push("revenue", "gmv");

    computedMetric = {
      outputField: "avgValue",
      numField: "revenue",
      denField: "count",
    };
  } else {
    const moneyField = isConcierge ? "earnings" : "spent";
    fieldsNeeded.push(moneyField);

    computedMetric = {
      outputField: "avgValue",
      numField: moneyField,
      denField: "count",
    };
  }

  const queryKey = isAdmin ? TYPES.ADMIN : userId;
  const queryType = isAdmin ? TYPES.ADMIN : TYPES.USER;

  const docs = await AnalyticsModel.find({
    key: queryKey,
    type: queryType,
    period: { $gte: `${year}-01`, $lte: `${year}-12` },
  }).lean();

  const chartData = fillMonthlyData(year, docs, fieldsNeeded, computedMetric);

  sendResponse(res, 200, "", chartData);
});

export const getLeaderboards = catchAsync(async (req, res) => {
  const AIRPORT_LIMIT = 5;

  if (ADMIN_ROLES.includes(req.user.role)) {
    const match = {
      "payment.status": { $in: [PAYMENT_STATUSES.COMPLETED, PAYMENT_STATUSES.APPROVED] },
    };

    const [topAirports, topServices] = await Promise.all([
      BookingModel.aggregate([
        { $match: { ...match, "flight.airport.code": { $exists: true, $ne: null } } },
        {
          $addFields: {
            gmvAmount: { $ifNull: ["$payment.amountPaid.amount", { $ifNull: ["$price.basePrice", 0] }] },
          },
        },
        {
          $group: {
            _id: "$flight.airport.code",
            name: { $first: "$flight.airport.name" },
            count: { $sum: 1 },
            value: { $sum: "$gmvAmount" },
          },
        },
        { $sort: { count: -1, value: -1 } },
        { $limit: AIRPORT_LIMIT },
      ]),
      BookingModel.aggregate([
        { $match: { ...match, serviceType: { $exists: true, $ne: null } } },
        {
          $group: {
            _id: "$serviceType",
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1, _id: 1 } },
      ]),
    ]);

    const airportData = topAirports.map(doc => ({
      code: doc._id,
      name: doc.name || doc._id,
      bookings: Number(doc.count || 0),
      value: Number(doc.value || 0),
    }));

    const totalServiceCount = topServices.reduce((sum, doc) => sum + Number(doc.count || 0), 0);
    const serviceData = topServices.map(doc => {
      const count = Number(doc.count || 0);
      const percent = totalServiceCount > 0 ? (count / totalServiceCount) * 100 : 0;
      return {
        id: doc._id,
        name: doc._id,
        bookings: count,
        percentage: Number(percent.toFixed(1)),
      };
    });

    return sendResponse(res, 200, "Leaderboards fetched successfully", {
      airports: airportData,
      services: serviceData,
    });
  }

  const [topAirports, topServices] = await Promise.all([
    AnalyticsModel.find({
      type: TYPES.AIRPORT,
      period: PERIODS.TOTAL,
    })
      .sort({ "stats.count": -1 })
      .limit(AIRPORT_LIMIT)
      .select("key meta stats")
      .lean(),

    AnalyticsModel.find({
      type: TYPES.SERVICE,
      period: PERIODS.TOTAL,
    })
      .sort({ "stats.count": -1 })
      .select("key meta stats")
      .lean(),
  ]);

  const airportData = topAirports.map(doc => ({
    code: doc.key,
    name: doc.meta?.name || doc.key,
    bookings: doc.stats?.count || 0,
    value: doc.stats?.revenue || doc.stats?.gmv || 0,
  }));

  const totalServiceCount = topServices.reduce((sum, doc) => sum + (doc.stats?.count || 0), 0);

  const serviceData = topServices.map(doc => {
    const count = doc.stats?.count || 0;
    const percent = totalServiceCount > 0 ? (count / totalServiceCount) * 100 : 0;

    return {
      id: doc.key,
      name: doc.meta?.name || doc.key,
      bookings: count,
      percentage: Number(percent.toFixed(1)),
    };
  });

  sendResponse(res, 200, "Leaderboards fetched successfully", {
    airports: airportData,
    services: serviceData,
  });
});

function formatMinutes(totalMinutes = 0) {
  const minutes = Math.max(0, Math.round(Number(totalMinutes) || 0));
  const hours = Math.floor(minutes / 60);
  const rem = minutes % 60;
  if (hours && rem) return `${hours}h ${rem}m`;
  if (hours) return `${hours}h`;
  return `${rem}m`;
}
