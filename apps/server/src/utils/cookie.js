import { config } from "../config/index.js";
import { getTimeStamp } from "./generators.js";

const defaults = {
  secure: __DEV__ ? false : true,
  sameSite: "lax",
};

function getDomainFromRequest(req) {
  if (__DEV__) return undefined;
  const origin = req.headers.origin || req.headers.referer;
  if (!origin) return undefined;
  try { return new URL(origin).hostname; } catch { return undefined; }
}

export const getRefreshTokenCookieOptions = domain => ({
  ...defaults,
  httpOnly: true,
  expires: getTimeStamp(config.JWT.REFRESH_EXP).toDate(),
  path: config.REFRESH_PATH,
  domain,
});

export const getAccessTokenCookieOptions = domain => ({
  ...defaults,
  expires: getTimeStamp(config.JWT.ACCESS_EXP).toDate(),
  path: "/",
  domain,
});

export const setAuthenticationCookies = ({ req, res, accessToken, refreshToken }) => {
  const domain = getDomainFromRequest(req);
  return res
    .cookie("accessToken", accessToken, getAccessTokenCookieOptions(domain))
    .cookie("refreshToken", refreshToken, getRefreshTokenCookieOptions(domain));
};

export const clearAuthenticationCookies = (req, res) => {
  const domain = getDomainFromRequest(req);

  return res
    .clearCookie("accessToken", {
      path: "/",
      domain,
    })
    .clearCookie("refreshToken", {
      path: config.REFRESH_PATH,
      domain,
    });
};

export function getToken(req, tokenKey) {
  if (req.cookies[tokenKey]) return req.cookies[tokenKey];

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.split(" ")[1];
  }

  return null;
}
