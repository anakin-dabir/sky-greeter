import { Types } from "mongoose";
import { BookingModel, ConciergeModel, CustomerKycModel, LogsModel, AdminModel, UserModel, getAccountModelByRole, TransactionModel } from "../../models/index.js";
import { AppError, catchAsync, sendResponse } from "../../response/index.js";
import { LOG_EVENTS } from "../../config/logs.config.js";
import { lookupUserAnalytics } from "../../pipelines/user.pipelines.js";
import { attachConciergePresence } from "./concierge-presence.service.js";
import { emitCacheInvalidation } from "../../socket/services/events.services.js";
import { USER_ROLES } from "../../config/roles.config.js";

export const updateProfile = catchAsync(async (req, res, next) => {
  const { _id, role } = req.user;
  const update = { ...req.body };

  const file = req.files?.img_url?.[0];

  if (file) {
    const baseUrl = `${req.protocol}://${req.get("host")}`;
    update.img_url = `${baseUrl}/public/images/${file.filename}`;
  }

  const Model = getAccountModelByRole(role);
  if (!Model) throw new AppError("Invalid user role", 403);

  const user = await Model.findByIdAndUpdate(_id, { $set: update }, { new: true, runValidators: true });

  if (!user) throw new AppError("Profile Not Found", 404);
  emitCacheInvalidation({
    resourceType: "Users",
    resourceId: String(user._id),
    userIdsToNotify: [String(user._id)],
    includeAdmins: role === USER_ROLES.CONCIERGE,
  });
  sendResponse(res, 200, "Profile Updated Successfully", user);
});

export const getCustomerBookingHistory = catchAsync(async (req, res) => {
  const { id } = req.params;
  const page = Math.max(parseInt(req.query.page || "1", 10), 1);
  const limit = Math.max(parseInt(req.query.limit || "20", 10), 1);
  const skip = (page - 1) * limit;

  const [bookings, totalDocuments] = await Promise.all([
    BookingModel.find({ user: id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select("bookingId serviceType flight price status subStatus concierge createdAt updatedAt")
      .populate({ path: "concierge", select: "firstName lastName" })
      .lean(),
    BookingModel.countDocuments({ user: id }),
  ]);

  const totalPages = Math.ceil(totalDocuments / limit) || 1;
  sendResponse(res, 200, "Customer booking history fetched successfully", {
    data: bookings,
    meta: {
      currentPage: page,
      totalPages,
      totalDocuments,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
      skip,
    },
  });
});

export const getCustomerLastBooking = catchAsync(async (req, res) => {
  const { id } = req.params;
  const booking = await BookingModel.findOne({ user: id })
    .sort({ createdAt: -1 })
    .select("bookingId serviceType flight price status subStatus concierge createdAt updatedAt")
    .populate({ path: "concierge", select: "firstName lastName" })
    .lean();

  sendResponse(res, 200, "Customer last booking fetched successfully", booking || null);
});

export const getCustomerKyc = catchAsync(async (req, res) => {
  const { id } = req.params;
  const kyc = await CustomerKycModel.findOne({ user: id }).lean();
  sendResponse(res, 200, "Customer KYC fetched successfully", kyc || null);
});

export const flagCustomerAccount = catchAsync(async (req, res) => {
  const { id } = req.params;
  const reason = req.body?.reason || "";

  const user = await UserModel.findByIdAndUpdate(
    id,
    {
      $set: {
        "moderation.isFlagged": true,
        "moderation.flagReason": reason,
        "moderation.flaggedAt": new Date(),
      },
    },
    { new: true }
  );

  if (!user) throw new AppError("User not found", 404);
  sendResponse(res, 200, "Customer account flagged successfully");
});

export const suspendCustomerAccount = catchAsync(async (req, res) => {
  const { id } = req.params;
  const reason = req.body?.reason || "";

  const user = await UserModel.findByIdAndUpdate(
    id,
    {
      $set: {
        "moderation.isSuspended": true,
        "moderation.suspendReason": reason,
        "moderation.suspendedAt": new Date(),
      },
    },
    { new: true }
  );

  if (!user) throw new AppError("User not found", 404);
  sendResponse(res, 200, "Customer account suspended successfully");
});

export const removeCustomerAccount = catchAsync(async (req, res) => {
  const { id } = req.params;
  const user = await UserModel.findByIdAndDelete(id);

  if (!user) throw new AppError("User not found", 404);
  sendResponse(res, 200, "Customer account removed successfully");
});

export const getVerificationOverview = catchAsync(async (req, res) => {
  const { _id, role } = req.user;
  const Model = getAccountModelByRole(role);
  if (!Model) throw new AppError("Invalid user role", 403);

  const user = await Model.findById(_id).select("verified verification legal moderation createdAt updatedAt").lean();
  if (!user) throw new AppError("Profile Not Found", 404);

  sendResponse(res, 200, "Verification overview fetched successfully", {
    verified: Boolean(user?.verified),
    verification: {
      requestedAt: user?.verification?.requestedAt || null,
      verifiedAt: user?.verification?.verifiedAt || null,
      hasLegalSsn: Boolean(user?.legal?.ssn),
    },
    moderation: user?.moderation || {},
    createdAt: user?.createdAt || null,
    updatedAt: user?.updatedAt || null,
  });
});

export const getConciergeProfile = catchAsync(async (req, res) => {
  const { id } = req.params;
  if (!Types.ObjectId.isValid(id)) throw new AppError("Invalid concierge id", 400);

  const [concierge] = await ConciergeModel.aggregate([
    { $match: { _id: new Types.ObjectId(id) } },
    ...lookupUserAnalytics,
    {
      $project: {
        firstName: 1, lastName: 1, email: 1, phoneNo: 1, img_url: 1,
        address: 1, profile: 1, stats: 1, analytics: 1,
        legal: 1, verified: 1, createdAt: 1, updatedAt: 1,
      },
    },
  ]);

  if (!concierge) throw new AppError("Concierge not found", 404);
  const [decoratedConcierge] = await attachConciergePresence([concierge]);

  const creatorLog = await LogsModel.findOne({
    event: { $in: [LOG_EVENTS.ADMIN_CREATED_USER, LOG_EVENTS.ADMIN_PROMOTED_USER] },
    "data.newUserId": new Types.ObjectId(id),
  })
    .sort({ createdAt: -1 })
    .select("user createdAt")
    .lean();

  let createdBy = null;
  if (creatorLog?.user) {
    createdBy =
      (await AdminModel.findById(creatorLog.user).select("firstName lastName email img_url").lean()) ||
      (await UserModel.findById(creatorLog.user).select("firstName lastName email img_url").lean()) ||
      null;
  }

  sendResponse(res, 200, "Concierge profile fetched", {
    ...decoratedConcierge,
    lastActive: decoratedConcierge?.lastSeenAt || decoratedConcierge?.updatedAt || null,
    storedAvailabilityStatus: decoratedConcierge?.moderation?.isSuspended
      ? "BLOCKED"
      : decoratedConcierge?.profile?.status || decoratedConcierge?.status || "AVAILABLE",
    createdBy,
  });
});

export const getConciergeJobs = catchAsync(async (req, res) => {
  const { id } = req.params;
  if (!Types.ObjectId.isValid(id)) throw new AppError("Invalid concierge id", 400);
  const page = Math.max(parseInt(req.query.page || "1", 10), 1);
  const limit = Math.max(parseInt(req.query.limit || "20", 10), 1);
  const skip = (page - 1) * limit;
  const status = req.query.status;

  const filter = { concierge: new Types.ObjectId(id) };
  if (status) filter.status = status;

  const [bookings, totalDocuments] = await Promise.all([
    BookingModel.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select("bookingId serviceType flight price financials.conciergeEarnings payoutSnapshot pricingSnapshot status subStatus dispatchStatus assignment reviews packageTier createdAt updatedAt priority selectedAddOns user")
      .populate({ path: "user", select: "firstName lastName img_url email" })
      .lean(),
    BookingModel.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(totalDocuments / limit) || 1;
  sendResponse(res, 200, "Concierge jobs fetched", {
    data: bookings,
    meta: { currentPage: page, totalPages, totalDocuments, hasNextPage: page < totalPages, hasPrevPage: page > 1, skip },
  });
});

export const getConciergeReviews = catchAsync(async (req, res) => {
  const { id } = req.params;
  if (!Types.ObjectId.isValid(id)) throw new AppError("Invalid concierge id", 400);
  const page = Math.max(parseInt(req.query.page || "1", 10), 1);
  const limit = Math.max(parseInt(req.query.limit || "20", 10), 1);
  const skip = (page - 1) * limit;

  const filter = {
    concierge: new Types.ObjectId(id),
    "reviews.userReview": { $exists: true },
  };

  const [reviews, totalDocuments] = await Promise.all([
    BookingModel.find(filter)
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .select("bookingId reviews serviceType flight.airport.name flight.airport.code createdAt updatedAt")
      .populate({ path: "user", select: "firstName lastName img_url" })
      .lean(),
    BookingModel.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(totalDocuments / limit) || 1;
  sendResponse(res, 200, "Concierge reviews fetched", {
    data: reviews,
    meta: { currentPage: page, totalPages, totalDocuments, hasNextPage: page < totalPages, hasPrevPage: page > 1, skip },
  });
});

export const getConciergePayments = catchAsync(async (req, res) => {
  const { id } = req.params;
  const page = Math.max(parseInt(req.query.page || "1", 10), 1);
  const limit = Math.max(parseInt(req.query.limit || "20", 10), 1);
  const skip = (page - 1) * limit;

  const filter = { user: new Types.ObjectId(id) };

  const [transactions, totalDocuments] = await Promise.all([
    TransactionModel.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate({ path: "booking", select: "bookingId serviceType" })
      .lean(),
    TransactionModel.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(totalDocuments / limit) || 1;
  sendResponse(res, 200, "Concierge payments fetched", {
    data: transactions,
    meta: { currentPage: page, totalPages, totalDocuments, hasNextPage: page < totalPages, hasPrevPage: page > 1, skip },
  });
});
