import { AdminModel, ConciergeModel, UserModel, findOneByEmail } from "../../models/index.js";
import { customTokenTimeStamp, signJwtToken, customTokenSignOption, silent, normalizeEmail } from "../../utils/index.js";
import { catchAsync, AppError, sendResponse } from "../../response/index.js";
import { createLog } from "../log/logs.services.js";
import { sendTemplateEmail } from "../../mailer/index.js";
import { toDotNotation } from "../../utils/index.js";
import { getAppBaseUrl } from "../../config/index.js";
import { createInternalUserSchema, updateInternalUserSchema } from "../../common/validators/auth.validators.js";
import { USER_ROLES } from "../../config/roles.config.js";
import { slugifyCity } from "../../../../../packages/ui/src/utils/slugifyCity.js";
import { ADMIN_ROLES } from "@worldwidegreeter/config";
import { attachConciergePresence } from "../profile/concierge-presence.service.js";
import { emitCacheInvalidation } from "../../socket/services/events.services.js";

const INTERNAL_MODELS = [AdminModel, ConciergeModel];

const escapeRegex = value => String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const buildStatusRegex = status => {
  const normalized = String(status || "").trim().toUpperCase().replace(/[\s-]+/g, "_");
  if (!normalized) return null;
  const pattern = normalized
    .split("_")
    .map(part => escapeRegex(part))
    .join("[\\s_-]*");
  return new RegExp(`^${pattern}$`, "i");
};

const getModelByRole = (role) => {
  if (role === USER_ROLES.CONCIERGE) return ConciergeModel;
  if (ADMIN_ROLES.includes(role)) return AdminModel;
  return null;
};

const findInternalUserById = async (id) => {
  let user = await AdminModel.findById(id);
  if (user) return user;
  user = await ConciergeModel.findById(id);
  return user;
};

export const getConcierges = catchAsync(async (req, res) => {
  const page = Math.max(parseInt(req.query.page || "1", 10), 1);
  const limit = Math.max(parseInt(req.query.limit || "10", 10), 1);
  const skip = (page - 1) * limit;
  const city = String(req.query["address._city"] || "").trim();
  const statusMode = String(req.query.statusMode || "live").toLowerCase();
  const status = String(req.query.status || "").trim().toUpperCase().replace(/[\s-]+/g, "_");
  const filter = city ? { "address._city": city } : {};

  if (status) {
    if (["BLOCKED", "SUSPENDED"].includes(status)) {
      const statusRegex = buildStatusRegex(status);
      filter.$or = [
        { "moderation.isSuspended": true },
        ...(statusRegex ? [{ "profile.status": statusRegex }] : []),
      ];
    } else {
      const statusRegex = buildStatusRegex(status);
      if (statusRegex) filter["profile.status"] = statusRegex;
    }
  }

  const [totalDocuments, concierges] = await Promise.all([
    ConciergeModel.countDocuments(filter),
    ConciergeModel.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select("firstName lastName email role phoneNo createdAt address.city address.country address.address profile.bio profile.status moderation stats")
      .lean(),
  ]);

  const data =
    statusMode === "stored"
      ? concierges.map(concierge => ({
          ...concierge,
          availabilityStatus: concierge?.moderation?.isSuspended
            ? "BLOCKED"
            : concierge?.profile?.status || concierge?.status || "AVAILABLE",
          presenceSource: "stored",
        }))
      : await attachConciergePresence(concierges);

  res.json({
    status: "success",
    data,
    meta: {
      currentPage: page,
      totalPages: Math.ceil(totalDocuments / limit) || 1,
      totalDocuments,
      hasNextPage: page < (Math.ceil(totalDocuments / limit) || 1),
      hasPrevPage: page > 1,
      skip,
    },
  });
});

export const createInternalUser = catchAsync(async (req, res) => {
  const body = createInternalUserSchema.parse(req.body);
  body.email = normalizeEmail(body.email);
  const { email, role } = body;
  const TargetModel = getModelByRole(role);
  if (!TargetModel) throw new AppError("Invalid role for internal user", 400);

  let existingUser = await findOneByEmail(TargetModel, email);
  const legacyUser = !existingUser ? await findOneByEmail(UserModel, email, { role }) : null;

  const timeStamp = customTokenTimeStamp(60 * 60 * 24);
  const token = signJwtToken({ email }, customTokenSignOption, timeStamp);
  const reset = { token, exp: timeStamp.exp, requestedAt: new Date() };

  let user;

  if (existingUser) {
    Object.assign(existingUser, body, { reset });
    user = await existingUser.save();
  } else if (legacyUser) {
    const replacement = { ...legacyUser.toObject(), ...body, reset };
    user = await TargetModel.findOneAndUpdate({ _id: legacyUser._id }, replacement, {
      upsert: true,
      new: true,
      overwrite: true,
      runValidators: true,
    });
    await UserModel.deleteOne({ _id: legacyUser._id });
  } else {
    user = await TargetModel.create({
      ...body,
      password: crypto.randomUUID(),
      verified: true,
      reset,
    });
  }

  const inviteLink = `${getAppBaseUrl(user.role)}/reset-password/${token}?type=invite`;

  silent(
    sendTemplateEmail({
      subject: "Welcome to Worldwide Greeter - Complete your setup",
      templateName: "invite-user",
      templateData: {
        name: user.firstName,
        role: user.role,
        link: inviteLink,
      },
      to: user.email,
    })
  );

  const action = existingUser ? "ADMIN_PROMOTED_USER" : "ADMIN_CREATED_USER";
  silent(createLog(req.user._id, action, req, { newUserId: user._id, role: user.role }));
  sendResponse(res, existingUser ? 200 : 201, existingUser ? "User promoted & invitation sent" : "User created & invitation sent", user);
});

export const updateInternalUser = catchAsync(async (req, res) => {
  const userId = req.params.id;
  let updates = updateInternalUserSchema.parse(req.body);

  if (updates?.address?.city) updates.address._city = slugifyCity(updates.address.city);

  const updateData = toDotNotation(updates);
  const existing = await findInternalUserById(userId);
  if (!existing) throw new AppError("User not found", 404);
  const TargetModel = getModelByRole(existing.role);
  const user = await TargetModel.findByIdAndUpdate(userId, { $set: updateData }, { new: true, runValidators: true }).lean();
  if (!user) throw new AppError("User not found", 404);

  silent(createLog(req.user._id, "ADMIN_UPDATED_USER", req, { targetUserId: user._id, changes: updates }));
  emitCacheInvalidation({
    resourceType: "Users",
    resourceId: String(user._id),
    userIdsToNotify: [String(user._id)],
    includeAdmins: true,
  });
  sendResponse(res, 200, "User details updated successfully");
});

export const resendInvite = catchAsync(async (req, res) => {
  const userId = req.params.id;
  const user = await findInternalUserById(userId);

  if (!user) throw new AppError("User not found", 404);

  const timeStamp = customTokenTimeStamp(60 * 60 * 24);
  const token = signJwtToken({ email: user.email }, customTokenSignOption, timeStamp);

  user.reset = {
    token,
    exp: timeStamp.exp,
    requestedAt: new Date(),
  };
  await user.save();

  const inviteLink = `${getAppBaseUrl(user.role)}/reset-password/${token}?type=invite`;

  silent(
    sendTemplateEmail({
      to: user.email,
      subject: "Invitation Reminder - Worldwide Greeter",
      templateName: "invite-user",
      templateData: { name: user.firstName, role: user.role, link: inviteLink },
    })
  );

  sendResponse(res, 200, "Invitation resent");
});

export const deleteInternalUser = catchAsync(async (req, res) => {
  const userId = req.params.id;

  const existing = await findInternalUserById(userId);
  if (!existing) {
    throw new AppError("User not found", 404);
  }
  const TargetModel = getModelByRole(existing.role);
  const user = await TargetModel.findByIdAndDelete(userId);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  silent(createLog(req.user._id, "ADMIN_DELETED_USER", req, { deletedUserId: userId }));

  sendResponse(res, 200, "User deleted successfully");
});
