import { USER_ROLES, ADMIN_ROLES } from "@worldwidegreeter/config";

const adminUrlMap = (url) => Object.fromEntries(ADMIN_ROLES.map(role => [role, url]));

const URL_CONFIG = {
  development: {
    [USER_ROLES.CUSTOMER]: "http://localhost:5173",
    ...adminUrlMap("http://localhost:5174"),
    [USER_ROLES.CONCIERGE]: "http://localhost:5175",
    default: "http://localhost:5173",
  },
  staging: {
    [USER_ROLES.CUSTOMER]: "https://staging.worldwidegreeter.com",
    ...adminUrlMap("https://admin-staging.worldwidegreeter.com"),
    [USER_ROLES.CONCIERGE]: "https://concierge-staging.worldwidegreeter.com",
    default: "https://staging.worldwidegreeter.com",
  },
  production: {
    [USER_ROLES.CUSTOMER]: "https://www.worldwidegreeter.com",
    ...adminUrlMap("https://admin.worldwidegreeter.com"),
    [USER_ROLES.CONCIERGE]: "https://concierge.worldwidegreeter.com",
    default: "https://www.worldwidegreeter.com",
  },
};

/**
 * @param {string} role - The user's role (CUSTOMER, ADMIN, CONCIERGE)
 */
export const getAppBaseUrl = role => {
  const env = process.env.NODE_ENVIRONMENT || "development";

  const envUrls = URL_CONFIG[env] || URL_CONFIG.development;
  return envUrls[role] || envUrls.default;
};

export const getBaseUrlFromRequest = req => {
  const origin = req.headers.origin || req.headers.referer;
  if (!origin) return getAppBaseUrl();
  try { return new URL(origin).origin; } catch { return getAppBaseUrl(); }
};
