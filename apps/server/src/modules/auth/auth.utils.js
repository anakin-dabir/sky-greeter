import axios from "axios";
import { OAuth2Client } from "google-auth-library";
import { customTokenSignOption, customTokenTimeStamp, signJwtToken } from "../../utils/index.js";
import { getAppBaseUrl } from "../../config/index.js";
import { AppError } from "../../response/index.js";

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const verifyGoogleToken = async token => {
  const isIdToken = token.length > 500 && token.includes(".");

  try {
    if (isIdToken) {
      const ticket = await client.verifyIdToken({
        idToken: token,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      const payload = ticket.getPayload();

      return {
        email: payload.email,
        firstName: payload.given_name,
        lastName: payload.family_name,
        img_url: payload.picture,
      };
    } else {
      const { data } = await axios.get(`https://www.googleapis.com/oauth2/v3/userinfo?access_token=${token}`);

      return {
        email: data.email,
        firstName: data.given_name,
        lastName: data.family_name,
        img_url: data.picture,
      };
    }
  } catch (error) {
    throw new AppError("Failed to verify Google OAuth", 403);
  }
};

const LIMITS = {
  FIRST_COOLDOWN: 1 * 60 * 1000,
  SECOND_COOLDOWN: 5 * 60 * 1000,
  ONE_DAY: 24 * 60 * 60 * 1000,
  MAX_RESENDS: 2,
};

export const checkRateLimit = (tracker = {}) => {
  const now = Date.now();
  let resendCount = tracker.resendCount || 0;
  const lastRequest = tracker.requestedAt ? new Date(tracker.requestedAt).getTime() : 0;

  if (lastRequest && now - lastRequest >= LIMITS.ONE_DAY) {
    resendCount = 0;
  }

  let requiredWait = 0;
  if (resendCount >= 1) requiredWait = LIMITS.FIRST_COOLDOWN;
  if (resendCount >= 2) requiredWait = LIMITS.SECOND_COOLDOWN;

  let cooldown = 0;
  if (lastRequest && requiredWait > 0) {
    const diff = now - lastRequest;
    if (diff < requiredWait) {
      cooldown = Math.ceil((requiredWait - diff) / 1000);
    }
  }

  const attemptsLeft = Math.max(0, LIMITS.MAX_RESENDS - resendCount);
  const isBlocked = cooldown > 0 || attemptsLeft <= 0;

  return {
    isBlocked,
    cooldown,
    attemptsLeft,
    nextResendCount: resendCount + 1,
    initialCooldownForNext: resendCount === 0 ? 60 : 300,
  };
};

export const generateForgetPasswordMetadata = (device, email, baseUrl) => {
  if (device === "WEB") {
    const timeStamp = customTokenTimeStamp(60 * 30);
    const token = signJwtToken({ email }, customTokenSignOption, timeStamp);
    return {
      data: { token, otp: undefined, exp: timeStamp.exp },
      template: "reset-password",
      vars: { link: `${baseUrl}/reset-password/${token}` },
    };
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const timeStamp = customTokenTimeStamp(60 * 10);
  return {
    data: { otp, token: undefined, exp: timeStamp.exp },
    template: "reset-password-otp",
    vars: { otp },
  };
};

export const generateCreateUserMetaData = (device, email) => {
  if (device === "WEB") {
    const timeStamp = customTokenTimeStamp(60 * 30);
    const token = signJwtToken({ email }, customTokenSignOption, timeStamp);

    return {
      data: { token, otp: undefined, exp: timeStamp.exp },
      template: "confirm-account",
      vars: { link: `${getAppBaseUrl("CUSTOMER")}/confirm-account/${token}` },
      responseMessage: "User created Successfully, Please check email to verify.",
    };
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const timeStamp = customTokenTimeStamp(60 * 10);

  return {
    data: { otp, token: undefined, exp: timeStamp.exp },
    template: "verify-otp",
    vars: { otp },
    responseMessage: "Verification code sent to your email.",
  };
};
