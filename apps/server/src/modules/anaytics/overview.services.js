import dayjs from "dayjs";
import { BookingModel, ConciergeModel } from "../../models/index.js";
import { calculateTrend } from "./analytics.utils.js";

const getMonthRange = (offset = 0) => {
  const start = dayjs().subtract(offset, "month").startOf("month").toDate();
  const end = offset === 0 ? new Date() : dayjs().subtract(offset, "month").endOf("month").toDate();
  return { start, end };
};

const getStats = async () => {
  const current = getMonthRange(0);
  const last = getMonthRange(1);
  const bookingFilter = { status: { $ne: "ORDER" } };

  const [result] = await BookingModel.aggregate([
    {
      $facet: {
        allTimeBookings: [
          { $match: bookingFilter },
          {
            $group: {
              _id: null,
              total: { $sum: 1 },
              customers: { $addToSet: "$user" },
            },
          },
        ],
        currentBookings: [
          { $match: { ...bookingFilter, createdAt: { $gte: current.start, $lte: current.end } } },
          {
            $group: {
              _id: null,
              total: { $sum: 1 },
              customers: { $addToSet: "$user" },
              revenue: {
                $sum: {
                  $cond: [{ $eq: ["$status", "COMPLETED"] }, { $ifNull: ["$financials.platformFee", 0] }, 0],
                },
              },
            },
          },
        ],
        lastBookings: [
          { $match: { ...bookingFilter, createdAt: { $gte: last.start, $lte: last.end } } },
          {
            $group: {
              _id: null,
              total: { $sum: 1 },
              customers: { $addToSet: "$user" },
              revenue: {
                $sum: {
                  $cond: [{ $eq: ["$status", "COMPLETED"] }, { $ifNull: ["$financials.platformFee", 0] }, 0],
                },
              },
            },
          },
        ],
        currentResponseTime: [
          {
            $match: {
              createdAt: { $gte: current.start, $lte: current.end },
              "assignment.assigned": true,
              "assignment.assignedAt": { $exists: true },
            },
          },
          {
            $group: {
              _id: null,
              avg: { $avg: { $subtract: ["$assignment.assignedAt", "$createdAt"] } },
            },
          },
        ],
        lastResponseTime: [
          {
            $match: {
              createdAt: { $gte: last.start, $lte: last.end },
              "assignment.assigned": true,
              "assignment.assignedAt": { $exists: true },
            },
          },
          {
            $group: {
              _id: null,
              avg: { $avg: { $subtract: ["$assignment.assignedAt", "$createdAt"] } },
            },
          },
        ],
      },
    },
  ]);

  const allTime = result.allTimeBookings[0] || { total: 0, customers: [] };
  const cur = result.currentBookings[0] || { total: 0, customers: [], revenue: 0 };
  const prev = result.lastBookings[0] || { total: 0, customers: [], revenue: 0 };
  const curRT = result.currentResponseTime[0]?.avg || 0;
  const prevRT = result.lastResponseTime[0]?.avg || 0;

  const msToMin = ms => Number((ms / 60000).toFixed(1));

  return {
    totalBookings: { value: allTime.total, trend: calculateTrend(cur.total, prev.total) },
    activeCustomers: { value: allTime.customers.length, trend: calculateTrend(cur.customers.length, prev.customers.length) },
    monthlyRevenue: { value: Number(cur.revenue.toFixed(2)), trend: calculateTrend(cur.revenue, prev.revenue) },
    avgResponseTime: { value: msToMin(curRT), trend: calculateTrend(curRT, prevRT) },
  };
};

const getRecentBookings = async () => {
  const bookings = await BookingModel.find({ status: { $ne: "ORDER" } })
    .populate("user", "firstName lastName")
    .sort({ createdAt: -1 })
    .limit(5)
    .select("bookingId user flight.airport.code serviceType status createdAt")
    .lean();

  return bookings.map(b => ({
    _id: b.bookingId || b._id,
    customer: b.user || {},
    flight: { airportCode: b.flight?.airport?.code || "" },
    serviceType: b.serviceType,
    status: b.status,
    createdAt: b.createdAt,
  }));
};

const getConciergeTeam = async () => {
  const concierges = await ConciergeModel.find({})
    .select("firstName lastName profile.status moderation")
    .lean();

  if (!concierges.length) return [];

  const conciergeIds = concierges.map(c => c._id);

  const assignments = await BookingModel.aggregate([
    {
      $match: {
        concierge: { $in: conciergeIds },
        status: { $in: ["PENDING", "ACTIVE"] },
      },
    },
    {
      $group: {
        _id: "$concierge",
        activeassignments: { $sum: 1 },
        location: { $last: "$flight.airport.code" },
      },
    },
  ]);

  const assignMap = new Map(assignments.map(a => [a._id.toString(), a]));

  return concierges.map(c => {
    const a = assignMap.get(c._id.toString()) || {};
    const count = a.activeassignments || 0;
    let availabilityStatus = c?.moderation?.isSuspended ? "BLOCKED" : c?.profile?.status || "";
    if (!availabilityStatus) {
      if (count >= 3) availabilityStatus = "BUSY";
      else if (count > 0) availabilityStatus = "AVAILABLE";
      else availabilityStatus = "OFF_DUTY";
    }

    return {
      _id: c._id,
      firstName: c.firstName,
      lastName: c.lastName,
      availabilityStatus,
      location: a.location || "",
      activeassignments: count,
    };
  });
};

export const getOverviewData = async () => {
  const [stats, recentBookings, conciergeTeam] = await Promise.all([
    getStats(),
    getRecentBookings(),
    getConciergeTeam(),
  ]);

  return { stats, recentBookings, conciergeTeam };
};
