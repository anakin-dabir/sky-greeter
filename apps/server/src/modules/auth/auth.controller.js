import axios from "axios";
import { generateSecret, generateURI, verify } from "otplib";
import QRCode from "qrcode";
import {
  changePasswordSchema,
  createInternalUserSchema,
  forgotPasswordSchema,
  loginSchema,
  oAuthSchema,
  registerSchema,
  resetPasswordSchema,
  updateInternalUserSchema,
  updatePushTokenSchema,
} from "../../common/validators/index.js";
import { LOG_EVENTS, getAppBaseUrl, getBaseUrlFromRequest } from "../../config/index.js";
import { AdminModel, ConciergeModel, SessionModel, UserModel, findAccountByEmailAndRoles, findAccountByIdAndRole, findOneByEmail } from "../../models/index.js";
import { catchAsync, AppError, sendResponse } from "../../response/index.js";
import {
  accessTokenSignOption,
  accessTokenTimeStamp,
  clearAuthenticationCookies,
  customTokenSignOption,
  customTokenTimeStamp,
  getToken,
  hasTokenExpired,
  logger,
  refreshTokenSignOption,
  refreshTokenTimeStamp,
  setAuthenticationCookies,
  signAccessAndRefreshTokens,
  signJwtToken,
  silent,
  normalizeEmail,
  toDotNotation,
  verifyJwtToken,
  verifyJwtTokenAndCheckExpiry,
} from "../../utils/index.js";
import { createLog } from "../log/logs.services.js";
import { sendTemplateEmail } from "../../mailer/index.js";
import { ADMIN_ROLES, getNotificationEventsForRole, AUTH_PROVIDERS, USER_ROLES } from "@worldwidegreeter/config";
import * as AuthServices from "./auth.services.js";
import { checkRateLimit, generateCreateUserMetaData, generateForgetPasswordMetadata } from "./auth.utils.js";

/** @typedef {'WEB' | 'APP'} Device */
/** @param {string[] | undefined} allowedRoles @param {Device} device */

const escapeRegex = (value = "") => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const buildExactEmailRegex = (email) => new RegExp(`^${escapeRegex(email)}$`, "i");

const getLegacyTargetModel = role => {
  if (role === USER_ROLES.CONCIERGE) return ConciergeModel;
  if (ADMIN_ROLES.includes(role)) return AdminModel;
  return null;
};

const findOneAndUpdateByEmail = async ({ filter, email, update, options }) => {
  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail) return null;

  const exact = await UserModel.findOneAndUpdate({ ...filter, email: normalizedEmail }, update, options);
  if (exact) return exact;

  const fallback = await UserModel.findOneAndUpdate(
    { ...filter, email: { $regex: buildExactEmailRegex(normalizedEmail) } },
    update,
    options
  );

  if (fallback?.email && fallback.email !== normalizedEmail) {
    try {
      await UserModel.updateOne({ _id: fallback._id }, { $set: { email: normalizedEmail } });
      fallback.email = normalizedEmail;
    } catch (error) {
      void error;
    }
  }

  return fallback;
};

const migrateLegacyNonCustomerAccount = async legacyUser => {
  const TargetModel = getLegacyTargetModel(legacyUser?.role);
  if (!TargetModel) return legacyUser;

  const replacement = legacyUser.toObject();
  const migrated = await TargetModel.findOneAndUpdate({ _id: legacyUser._id }, replacement, {
    upsert: true,
    new: true,
    overwrite: true,
    runValidators: true,
  });

  await UserModel.deleteOne({ _id: legacyUser._id });
  return migrated;
};

export const googleAuth = (allowedRoles, device) =>
  catchAsync(async (req, res) => {
    const userAgent = req.headers["user-agent"];
    const { accessToken: googleAccessToken } = oAuthSchema.parse(req.body);

    const { user, accessToken, refreshToken } = await AuthServices.loginWithGoogleService(googleAccessToken, userAgent, allowedRoles);

    if (device === "WEB") {
      silent(createLog(user._id, "GOOGLE_LOGIN", req));
      return setAuthenticationCookies({ req, res, accessToken, refreshToken })
        .status(200)
        .json({ message: "User logged in successfully", data: user });
    } else if (device === "APP") {
      silent(createLog(user._id, "GOOGLE_APP_LOGIN", req));
      return sendResponse(res, 200, "User logged in successfully", { user, accessToken, refreshToken });
    }
  });

/** @param {Device} device */
export const login = (allowedRoles, device) =>
  catchAsync(async (req, res) => {
    const body = loginSchema.parse({ ...req.body, userAgent: req.headers["user-agent"] });
    const { email, password, userAgent } = body;

    const { user, accessToken, refreshToken } = await AuthServices.loginUser({ allowedRoles, email, password, userAgent });

    if (device === "WEB") {
      silent(createLog(user._id, "USER_LOGIN", req));
      return setAuthenticationCookies({ req, res, accessToken, refreshToken })
        .status(200)
        .json({ message: "User logged in Successfully", data: user });
    } else if (device === "APP") {
      silent(createLog(user._id, "USER_APP_LOGIN", req));
      return sendResponse(res, 200, "User logged in successfully", { user, accessToken, refreshToken });
    }
  });

/** @param {Device} device */
export const customerRegister = device =>
  catchAsync(async (req, res) => {
    const body = registerSchema.parse(req.body);
    const { email, ...rest } = body;

    let user = await findOneByEmail(UserModel, email);
    if (user && user.role && user.role !== USER_ROLES.CUSTOMER) {
      await migrateLegacyNonCustomerAccount(user);
      user = null;
    }

    if (user && user.verified) {
      throw new AppError("User Already Exists, Login to continue", 409);
    }

    const { data, responseMessage, template, vars } = generateCreateUserMetaData(device, email);

    if (user && !user.verified) {
      user.set(rest);
      user.verification = data;
      if (rest.role === USER_ROLES.CUSTOMER) {
        user.legal = undefined;
      }

      await user.save();
    } else {
      user = await UserModel.create({
        email,
        ...rest,
        verified: false,
        verification: data,
      });
      silent(createLog(user._id, "USER_CREATED", req));
    }

    try {
      await sendTemplateEmail({
        subject: "Confirm Account",
        templateData: vars,
        templateName: template,
        to: email,
      });
      logger.log('[CUSTOMER_REGISTER] Email sent to:', email);
    } catch (err) {
      logger.error('[CUSTOMER_REGISTER] Email send failed:', err);
    }

    sendResponse(res, 200, responseMessage);
  });

/** @param {Device} device */
export const refresh = device => async (req, res) => {
  try {
    const refreshToken = getToken(req, "refreshToken");
    if (!refreshToken) throw new Error("Invalid Refresh Token", 403);

    const payload = verifyJwtToken(refreshToken, refreshTokenSignOption);
    if (hasTokenExpired(payload)) throw new Error("Refresh Token Expired", 403);

    const { sessionId, user } = payload;
    const accessToken = signJwtToken({ user, sessionId }, accessTokenSignOption, accessTokenTimeStamp());

    if (device === "WEB") {
      return setAuthenticationCookies({ req, res, accessToken, refreshToken }).status(200).json({ status: "success" });
    } else if (device === "APP") {
      return sendResponse(res, 200, null, { accessToken });
    }
  } catch (err) {
    if (device === "WEB") {
      return clearAuthenticationCookies(req, res).status(403).json({ status: "fail", message: "Session has been expired" });
    } else if (device === "APP") {
      return sendResponse(res, 403, "Session has been expired");
    }
  }
};

/** @param {Device} device */
export const logout = device =>
  catchAsync(async (req, res) => {
    const refreshToken = getToken(req, "refreshToken");
    if (!refreshToken) return sendResponse(res, 200, "Logged out successfully");

    const payload = verifyJwtToken(refreshToken, refreshTokenSignOption);
    const { sessionId, user } = payload;

    await SessionModel.findByIdAndUpdate(sessionId, { $set: { exp: 1 } });

    if (device === "WEB") {
      return clearAuthenticationCookies(req, res).status(200).json({ status: "success", message: "Logged out successfully" });
    } else if (device === "APP") {
      await AuthServices.removePushToken({ userId: user._id, role: user.role, deviceId: req.body.deviceId });
      return sendResponse(res, 200, "Logged out successfully");
    }
  });

/** @param {Device} device */
export const me = device =>
  catchAsync(async (req, res) => {
    const accessToken = getToken(req, "accessToken");
    if (!accessToken) throw new AppError("Access token not found", 401);

    const payload = verifyJwtToken(accessToken, accessTokenSignOption);
    if (hasTokenExpired(payload)) throw new AppError("Access token expired", 401);

    const { user, sessionId } = payload;
    const session = await SessionModel.exists({ _id: sessionId, exp: { $gt: Math.floor(Date.now() / 1000) } });
    if (!user || !session) {
      if (device === "WEB") {
        return clearAuthenticationCookies(req, res).status(403).json({ status: "fail", message: "Session has been expired" });
      } else if (device === "APP") {
        return sendResponse(res, 403, "Session has been expired");
      }
    }

    const data = await findAccountByIdAndRole(user._id, user.role);
    if (!data) throw new AppError("Invalid User", 404);

    return sendResponse(res, 200, null, data);
  });

export const verifyAccount = catchAsync(async (req, res) => {
  const { token } = req.params;
  if (!token) throw new AppError("Verification token is required", 400);

  const payload = verifyJwtTokenAndCheckExpiry(token, customTokenSignOption);

  const email = payload?.email;
  if (!email) throw new AppError("Invalid verification token payload", 400);

  const user = await findOneAndUpdateByEmail({
    filter: {
      "verification.token": token,
      "verification.exp": { $gt: Date.now() / 1000 },
    },
    email,
    update: {
      $set: {
        verified: true,
        verification: { verifiedAt: new Date() },
      },
    },
    options: { new: true, projection: { _id: 1 } },
  });
  if (!user) throw new AppError("Verification token is invalid, expired, or already used", 400);

  silent(createLog(user._id, "VERIFIED_ACCOUNT", req));
  return sendResponse(res, 200, "Account verified successfully!");
});

/** @param {string[] | undefined} allowedRoles @param {Device} device */
export const forgotPassword = (allowedRoles, device) =>
  catchAsync(async (req, res) => {
    const { email } = forgotPasswordSchema.parse(req.body);
    logger.log('[FORGOT_PASSWORD] Looking up user:', email, 'allowedRoles:', allowedRoles);
    const user = await findAccountByEmailAndRoles(email, allowedRoles);
    logger.log('[FORGOT_PASSWORD] User lookup result:', user ? 'FOUND' : 'NOT_FOUND');

    const sendSuccess = (cooldown, left) =>
      sendResponse(res, 200, `If an account exists, a ${device === "WEB" ? "reset link" : "verification code"} has been sent.`, {
        cooldown,
        resendAttemptsLeft: left,
      });

    if (!user) return sendSuccess(0, 2);

    const { isBlocked, cooldown, attemptsLeft, initialCooldownForNext, nextResendCount } = checkRateLimit(user.reset);
    if (isBlocked) return sendSuccess(cooldown, attemptsLeft);

    const { data, template, vars } = generateForgetPasswordMetadata(device, email, getBaseUrlFromRequest(req));

    user.reset = {
      ...data,
      requestedAt: new Date(),
      resendCount: nextResendCount,
    };

    await user.save();

    try {
      await sendTemplateEmail({
        subject: "Reset Password",
        templateName: template,
        templateData: vars,
        to: user.email,
      });
      logger.log('[FORGOT_PASSWORD] Email sent to:', user.email);
    } catch (err) {
      logger.error('[FORGOT_PASSWORD] Email send failed:', err);
    }

    return sendSuccess(initialCooldownForNext, attemptsLeft - 1);
  });

/** @param {string[] | undefined} allowedRoles @param {Device} device */
export const resetPassword = (allowedRoles, device) =>
  catchAsync(async (req, res) => {
    const { token, password } = resetPasswordSchema.parse(req.body);
    if (!token || !password) throw new AppError("Reset token or password is invalid", 400);

    const payload = verifyJwtTokenAndCheckExpiry(token, customTokenSignOption);

    const email = payload?.email;
    if (!email) throw new AppError("Invalid reset token payload", 400);
    const user = await findAccountByEmailAndRoles(email, allowedRoles);
    if (!user || user?.reset?.token !== token || Number(user?.reset?.exp || 0) <= Date.now() / 1000) {
      throw new AppError("Reset token is invalid, expired, or already used", 400);
    }

    user.password = password;
    user.reset = { resettedAt: new Date() };
    await user.save();

    silent(createLog(user._id, "RESET_PASSWORD", req));
    return sendResponse(res, 200, "Password has been reset successfully!");
  });

export const verifyResetPasswordToken = allowedRoles =>
  catchAsync(async (req, res) => {
    const { token } = req.params;

    if (!token) throw new AppError("Reset token is required", 400);

    const payload = verifyJwtTokenAndCheckExpiry(token, customTokenSignOption);
    const email = payload?.email;

    if (!email) throw new AppError("Invalid Token Payload", 400);
    const user = await findAccountByEmailAndRoles(email, allowedRoles);
    const validToken = user?.reset?.token === token && Number(user?.reset?.exp || 0) > Date.now() / 1000;
    if (!validToken) throw new AppError("Reset token is invalid or already used", 400);

    return sendResponse(res, 200, "Reset token is valid", { email });
  });

export const changePassword = catchAsync(async (req, res, next) => {
  const { password, newPassword } = changePasswordSchema.parse(req.body);
  const userId = req.user._id;
  const role = req.user.role;

  const user = await findAccountByIdAndRole(userId, role);
  if (!user) throw new AppError("Invalid user", 403);
  if (!(await user.comparePassword(password))) throw new AppError("Current password is incorrect, Try Again", 404);

  user.password = newPassword;
  await user.save();

  silent(createLog(userId, "PASSWORD_CHANGED", req));
  sendResponse(res, 200, "Password updated successfully");
});

export const resendOtp = catchAsync(async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  if (!email) throw new AppError("Email is required", 400);

  const user = await findOneByEmail(UserModel, email);
  if (!user) throw new AppError("User not found", 404);

  if (user.verified) throw new AppError("Account is already verified", 400);

  const { attemptsLeft, cooldown, initialCooldownForNext, isBlocked, nextResendCount } = checkRateLimit(user.verification);
  if (isBlocked) {
    return sendResponse(res, 200, `Verification code sent successfully!`, {
      cooldown,
      resendAttemptsLeft: attemptsLeft,
    });
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const otpExpiry = customTokenTimeStamp(60 * 10);

  user.verification = {
    otp,
    exp: otpExpiry.exp,
    requestedAt: new Date(),
    resendCount: nextResendCount,
  };

  await user.save();

  try {
    await sendTemplateEmail({
      subject: "New Verification Code",
      templateData: { otp: otp },
      templateName: "verify-otp",
      to: email,
    });
    logger.log('[RESEND_OTP] Email sent to:', email);
  } catch (err) {
    logger.error('[RESEND_OTP] Email send failed:', err);
  }

  return sendResponse(res, 200, "Verification code sent successfully!", {
    resendAttemptsLeft: attemptsLeft - 1,
    cooldown: initialCooldownForNext,
  });
});

export const verifyOtp = catchAsync(async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  const { otp } = req.body;

  if (!email || !otp) throw new AppError("Email and OTP are required", 400);

  const user = await findOneAndUpdateByEmail({
    filter: {
      "verification.otp": otp,
      "verification.exp": { $gt: Math.floor(Date.now() / 1000) },
    },
    email,
    update: {
      $set: {
        verification: { verifiedAt: new Date() },
        verified: true,
      },
    },
    options: { new: true },
  });

  if (!user) throw new AppError("Verification failed. The code is invalid or has expired.", 400);

  silent(createLog(user._id, "OTP_VERIFIED_ACCOUNT", req));
  const { accessToken, refreshToken } = await AuthServices.createPayload({ user, userAgent: req.headers["user-agent"] });

  return sendResponse(res, 200, "Account verified successfully!", { accessToken, refreshToken, user });
});

export const verifyResetOtp = catchAsync(async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  const { otp } = req.body;

  if (!email || !otp) throw new AppError("Email and OTP are required", 400);

  const timeStamp = customTokenTimeStamp(60 * 10);
  const token = signJwtToken({ email }, customTokenSignOption, timeStamp);

  const user = await findOneAndUpdateByEmail({
    filter: {
      "reset.otp": otp,
      "reset.exp": { $gt: Math.floor(Date.now() / 1000) },
    },
    email,
    update: {
      $set: {
        reset: { token, exp: timeStamp.exp },
      },
    },
    options: { new: true },
  });

  if (!user) throw new AppError("Verification failed. The code is invalid or has expired.", 400);

  return sendResponse(res, 200, "Verification code verified successfully!", { email, token });
});

export const setup2FA = catchAsync(async (req, res) => {
  const { _id, role } = req.user;
  const user = await findAccountByIdAndRole(_id, role);
  if (!user) throw new AppError("Invalid user", 403);

  const secret = generateSecret();
  const otpAuthUrl = generateURI({
    label: user.email,
    issuer: "Worldwide Greeter",
    secret,
  });
  const qrCode = await QRCode.toDataURL(otpAuthUrl);

  await user.updateOne({ $set: { "userPreferences.twoFactorAuthSecret": secret } });

  sendResponse(res, 200, "2FA setup initiated", { qrCode, secret });
});

export const verify2FA = catchAsync(async (req, res) => {
  const { _id, role } = req.user;
  const { code } = req.body;
  if (!code) throw new AppError("Verification code is required", 400);

  const user = await findAccountByIdAndRole(_id, role);
  if (!user) throw new AppError("Invalid user", 403);

  const secret = user.userPreferences?.twoFactorAuthSecret;
  if (!secret) throw new AppError("2FA setup not initiated", 400);

  const isValid = await verify({ token: code, secret });
  if (!isValid) throw new AppError("Invalid verification code", 400);

  await user.updateOne({ $set: { "userPreferences.enableTwoFactorAuth": true } });

  sendResponse(res, 200, "2FA enabled successfully");
});

export const disable2FA = catchAsync(async (req, res) => {
  const { _id, role } = req.user;
  const user = await findAccountByIdAndRole(_id, role);
  if (!user) throw new AppError("Invalid user", 403);

  await user.updateOne({
    $set: { "userPreferences.enableTwoFactorAuth": false },
    $unset: { "userPreferences.twoFactorAuthSecret": 1 },
  });

  sendResponse(res, 200, "2FA disabled successfully");
});

export const updatePushToken = catchAsync(async (req, res) => {
  const { deviceId, token, voipToken, platform } = updatePushTokenSchema.parse(req.body);
  const userId = req.user._id;
  const sessionId = req.sessionId;

  await AuthServices.syncPushToken({ deviceId, sessionId, userId, token, voipToken, platform });

  return sendResponse(res, 200);
});

/**
 * Confirm email with token
 */
export const confirmEmail = catchAsync(async (req, res) => {
  const { token } = req.params;
  
  if (!token) {
    throw new AppError("Confirmation token is required", 400);
  }

  const decoded = verifyJwtToken(token);
  
  if (!decoded || decoded.type !== "email-confirmation") {
    throw new AppError("Invalid or expired confirmation token", 400);
  }

  const user = await UserModel.findById(decoded.userId);
  if (!user) {
    throw new AppError("User not found", 404);
  }

  if (user.emailVerified) {
    return sendResponse(res, 200, "Email already confirmed");
  }

  // Mark email as verified
  user.emailVerified = true;
  user.emailVerifiedAt = new Date();
  await user.save();

  logger.log(`[EMAIL_CONFIRMATION] Email confirmed for user ${user.email}`);
  sendResponse(res, 200, "Email confirmed successfully");
});

/**
 * Resend confirmation email
 */
export const resendConfirmationEmail = catchAsync(async (req, res) => {
  const { email } = req.body;
  
  if (!email) {
    throw new AppError("Email is required", 400);
  }

  const user = await UserModel.findOne({ email }).select("_id email firstName lastName emailVerified");
  
  if (!user) {
    throw new AppError("User not found", 404);
  }

  if (user.emailVerified) {
    throw new AppError("Email already verified", 400);
  }

  // Generate new confirmation token
  const confirmationToken = signJwtToken(
    { userId: user._id, email: user.email, type: "email-confirmation" },
    customTokenSignOption,
    { expiresIn: "24h" }
  );

  const confirmationLink = `${getAppBaseUrl()}/auth/confirm-email/${confirmationToken}`;

  await sendTemplateEmail({
    to: user.email,
    subject: "Confirm your Worldwide Greeter account",
    templateName: "confirm-account",
    templateData: {
      firstName: user.firstName || "there",
      link: confirmationLink,
    },
  });

  logger.log(`[EMAIL_CONFIRMATION] Resent confirmation email to ${user.email}`);
  sendResponse(res, 200, "Confirmation email sent");
});
