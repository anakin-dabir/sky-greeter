import { SessionModel, findAccountByEmailAndRoles, getAccountModelByRole } from "../../models/index.js";
import {
  accessTokenSignOption,
  accessTokenTimeStamp,
  hasTokenExpired,
  refreshTokenSignOption,
  refreshTokenTimeStamp,
  signAccessAndRefreshTokens,
  signJwtToken,
  verifyJwtToken,
} from "../../utils/index.js";
import { AppError } from "../../response/index.js";
import { ADMIN_ROLES, getNotificationEventsForRole, USER_ROLES, AUTH_PROVIDERS } from "@worldwidegreeter/config";
import { verifyGoogleToken } from "./auth.utils.js";

export const loginWithGoogleService = async (googleAccessToken, userAgent, allowedRoles = [USER_ROLES.CUSTOMER]) => {
  const googleUser = await verifyGoogleToken(googleAccessToken);
  const canCreateCustomer = !Array.isArray(allowedRoles) || allowedRoles.includes(USER_ROLES.CUSTOMER);
  let user = await findAccountByEmailAndRoles(googleUser.email, allowedRoles);

  if (user) {
    if (!user.verified) {
      user.verified = true;
      await user.save();
    }
  } else {
    if (!canCreateCustomer) throw new AppError("Unauthorized Access", 404);
    const CustomerModel = getAccountModelByRole(USER_ROLES.CUSTOMER);
    user = await CustomerModel.create({
      ...googleUser,
      role: USER_ROLES.CUSTOMER,
      authProvider: AUTH_PROVIDERS.GOOGLE,
      verified: true,
      "notificationPreferences.events": getNotificationEventsForRole(USER_ROLES.CUSTOMER),
    });
  }

  const session = await SessionModel.create({
    userAgent,
    exp: refreshTokenTimeStamp().exp,
    user: user._id,
    lastOnlineAt: new Date(),
  });

  const { accessToken, refreshToken } = signAccessAndRefreshTokens({
    user: { _id: user._id, role: user.role },
    sessionId: session._id,
  });

  return { user, accessToken, refreshToken };
};

export const loginUser = async ({ email, password, userAgent, allowedRoles }) => {
  const user = await findAccountByEmailAndRoles(email, allowedRoles);
  if (!user) throw new AppError("Invalid email or password provided", 404);
  if (!(await user?.comparePassword(password))) throw new AppError("Invalid email or password provided", 404);
  if (user.role === USER_ROLES.CUSTOMER && !user.verified)
    throw new AppError("Your account is not verified yet. Check your email for the verification link", 404);

  const { accessToken, refreshToken } = await createPayload({ user, userAgent });

  return { user, accessToken, refreshToken };
};

export const refreshToken = async refreshToken => {
  if (!refreshToken) throw new Error("Invalid Refresh Token", 403);

  const payload = verifyJwtToken(refreshToken, refreshTokenSignOption);
  if (hasTokenExpired(payload)) throw new Error("Refresh Token Expired", 403);

  const { sessionId, user } = payload;
  const accessToken = signJwtToken({ user, sessionId }, accessTokenSignOption, accessTokenTimeStamp());
};

export const createPayload = async ({ user, userAgent }) => {
  const session = await SessionModel.create({ userAgent, user: user._id, exp: refreshTokenTimeStamp().exp, lastOnlineAt: new Date() });
  const { accessToken, refreshToken } = signAccessAndRefreshTokens({ user: { _id: user._id, role: user.role }, sessionId: session._id });
  return { accessToken, refreshToken };
};

export const syncPushToken = async ({ userId, deviceId, sessionId, token, voipToken, platform }) => {
  const ops = [
    {
      updateOne: {
        filter: { _id: userId },
        update: {
          $pull: { "notificationSubscriptions.mobile": { deviceId: deviceId } },
        },
      },
    },
    {
      updateOne: {
        filter: { _id: userId },
        update: {
          $push: {
            "notificationSubscriptions.mobile": {
              voipToken,
              platform,
              token,
              deviceId,
              sessionId,
              exp: refreshTokenTimeStamp().exp,
            },
          },
        },
      },
    },
  ];

  const CustomerModel = getAccountModelByRole(USER_ROLES.CUSTOMER);
  const ConciergeModel = getAccountModelByRole(USER_ROLES.CONCIERGE);
  const AdminModel = getAccountModelByRole(ADMIN_ROLES[0]);

  for (const Model of [CustomerModel, ConciergeModel, AdminModel]) {
    const exists = await Model.exists({ _id: userId });
    if (exists) return Model.bulkWrite(ops, { ordered: true });
  }

  throw new AppError("Invalid user", 404);
};

export const removePushToken = async ({ deviceId, userId, role }) => {
  const modelByRole = role ? getAccountModelByRole(role) : null;
  if (modelByRole) {
    const doc = await modelByRole.findByIdAndUpdate(userId, {
      $pull: {
        "notificationSubscriptions.mobile": { deviceId: deviceId },
      },
    });
    if (doc) return doc;
  }

  const CustomerModel = getAccountModelByRole(USER_ROLES.CUSTOMER);
  const ConciergeModel = getAccountModelByRole(USER_ROLES.CONCIERGE);
  const AdminModel = getAccountModelByRole(ADMIN_ROLES[0]);

  for (const Model of [CustomerModel, ConciergeModel, AdminModel]) {
    const doc = await Model.findByIdAndUpdate(userId, {
      $pull: {
        "notificationSubscriptions.mobile": { deviceId: deviceId },
      },
    });
    if (doc) return doc;
  }

  return null;
};
