import jwt from "jsonwebtoken";
import cookie from "cookie";
import { SessionModel } from "../../models/index.js";
import { accessTokenSignOption, hasTokenExpired, logger, verifyJwtToken } from "../../utils/index.js";
import { AppError } from "../../response/index.js";

export const socketAuth = (socket, next) => {
  authenticateSocket(socket)
    .then(({ user, sessionId }) => {
      socket.user = user;
      socket.sessionId = sessionId;
      next();
    })
    .catch(err => {
      logger.error("❌ Socket Auth Failed:", err);
      next(new AppError(`Unauthorized: ${err?.message}`, 401));
    });
};

/**
 * Auth logic wrapped in a single Promise chain.
 */
function authenticateSocket(socket) {
  return new Promise(async (resolve, reject) => {
    try {
      const token = extractToken(socket);
      if (!token) return reject(new AppError("Missing token", 401));

      const payload = verifyJwtToken(token, accessTokenSignOption);
      if (hasTokenExpired(payload)) {
        return reject(new AppError("Access token expired", 401));
      }

      const isValid = await SessionModel.exists({
        _id: payload.sessionId,
        exp: { $gt: Math.floor(Date.now() / 1000) },
      });

      if (!isValid) return reject(new AppError("Session expired", 401));

      return resolve({
        user: payload.user,
        sessionId: payload.sessionId,
      });
    } catch (err) {
      return reject(err);
    }
  });
}

/**
 * Extract token from:
 * - Web clients (Cookie)
 * - Mobile (socket.auth.token)
 */
function extractToken(socket) {
  try {
    // Mobile
    if (socket.handshake.auth?.token) {
      return socket.handshake.auth.token;
    }

    // Web
    const rawCookie = socket.handshake.headers?.cookie;
    if (!rawCookie) return null;

    const parsed = cookie.parse(rawCookie);
    return parsed.accessToken || null;
  } catch {
    return null;
  }
}
