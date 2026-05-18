import { ADMIN_ROLES, USER_ROLES } from "@worldwidegreeter/config";
import { validateDomain, verifyJWTToken } from "../../middleware/index.js";
import {
  googleAuth,
  logout,
  refresh,
  customerRegister,
  me,
  login,
  forgotPassword,
  verifyResetPasswordToken,
  resetPassword,
  verifyAccount,
  changePassword,
  verifyOtp,
  resendOtp,
  verifyResetOtp,
  updatePushToken,
  setup2FA,
  verify2FA,
  disable2FA,
  confirmEmail,
  resendConfirmationEmail,
} from "./auth.controller.js";
import { rateLimiter } from "../../utils/rateLimiter.js";

/** @type {import('../../types/routes.js').CustomRouteFunction} */
export const authRouter = (router, Model) => {
  router.use("/", rateLimiter(20));

  router.post("/google", validateDomain, googleAuth([USER_ROLES.CUSTOMER], "WEB"));

  router.post("/user/login", login([USER_ROLES.CUSTOMER], "WEB"));
  router.post("/admin/login", login(ADMIN_ROLES, "WEB"));
  router.post("/concierge/login", login([USER_ROLES.CONCIERGE], "WEB"));

  router.post("/user/register", customerRegister("WEB"));

  // Email confirmation routes
  router.get("/confirm-email/:token", confirmEmail);
  router.post("/resend-confirmation", resendConfirmationEmail);

  router.get("/user/verify-account/:token", verifyAccount);
  router.post("/user/forgot-password", forgotPassword([USER_ROLES.CUSTOMER], "WEB"));
  router.get("/user/reset-password/verify/:token", verifyResetPasswordToken([USER_ROLES.CUSTOMER]));
  router.post("/user/reset-password", resetPassword([USER_ROLES.CUSTOMER], "WEB"));
  router.post("/admin/forgot-password", forgotPassword(ADMIN_ROLES, "WEB"));
  router.get("/admin/reset-password/verify/:token", verifyResetPasswordToken(ADMIN_ROLES));
  router.post("/admin/reset-password", resetPassword(ADMIN_ROLES, "WEB"));
  router.post("/concierge/forgot-password", forgotPassword([USER_ROLES.CONCIERGE], "WEB"));
  router.get("/concierge/reset-password/verify/:token", verifyResetPasswordToken([USER_ROLES.CONCIERGE]));
  router.post("/concierge/reset-password", resetPassword([USER_ROLES.CONCIERGE], "WEB"));
  router.patch("/change-password", verifyJWTToken, changePassword);

  router.post("/2fa/setup", verifyJWTToken, setup2FA);
  router.post("/2fa/verify", verifyJWTToken, verify2FA);
  router.delete("/2fa/disable", verifyJWTToken, disable2FA);

  /** Secure (with refreshToken) */
  router.get("/session/user", me("WEB"));
  router.post("/session/refresh", refresh("WEB"));
  router.post("/session/logout", logout("WEB"));

  /** App Routes */
  router.post("/app/google", googleAuth([USER_ROLES.CUSTOMER], "APP"));
  router.post("/app/user/login", login([USER_ROLES.CUSTOMER], "APP"));
  router.post("/app/concierge/login", login([USER_ROLES.CONCIERGE], "APP"));

  router.post("/app/register", customerRegister("APP"));
  router.post("/app/resend-otp", resendOtp);
  router.post("/app/verify-otp", verifyOtp);

  router.post("/app/forgot-password", forgotPassword([USER_ROLES.CUSTOMER], "APP"));
  router.post("/app/reset-password/verify-otp", verifyResetOtp);
  router.post("/app/reset-password", resetPassword([USER_ROLES.CUSTOMER], "APP"));

  router.get("/app/session/user", me("APP"));
  router.post("/app/session/refresh", refresh("APP"));
  router.post("/app/session/logout", logout("APP"));

  router.post("/app/push-token", verifyJWTToken, updatePushToken);

  return router;
};
