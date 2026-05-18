import passport from "passport";
import { SessionModel } from "../models/index.js";
import { clearAuthenticationCookies } from "../utils/cookie.js";
import { getAppBaseUrl } from "../config/index.js";
import { AppError } from "../response/index.js";
import { logger } from "../utils/logger.js";

export const verifyJWTToken = async (req, res, next) => {
  passport.authenticate("jwt", { session: false }, (error, user, info) => {
    if (error) {
      if (error.statusCode === 403) {
        return clearAuthenticationCookies(req, res).status(error.statusCode).json({ message: error.message, status: error.status });
      }
      return next(error);
    }

    if (!user) {
      if (info && info.name === "TokenExpiredError") {
        return next(new AppError("Access token has been expired", 401));
      }
      if (info && info.name === "JsonWebTokenError") {
        return next(new AppError("Invalid access token", 401));
      }
      return next(new AppError("Unauthorized access", 401));
    }

    req.user = user;
    next();
  })(req, res, next);
};

export const verifyGoogleToken = async (req, res, next) => {
  const { redirect } = req.query;
  const state = redirect ? Buffer.from(JSON.stringify({ redirect })).toString("base64") : undefined;

  passport.authenticate("google", {
    session: false,
    prompt: "select_account",
    state,
    failureRedirect: `${getAppBaseUrl("CUSTOMER")}/login`,
  })(req, res, next);
};
