import { ExtractJwt, Strategy as JwtStrategy } from "passport-jwt";
import { AppError } from "../../response/index.js";
import { getToken } from "../../utils/index.js";
import { SessionModel } from "../../models/index.js";
import { findAccountByIdAndRole } from "../../models/account.utils.js";
import { config } from "../../config/cookie.config.js";

export const setupJwtStrategy = passport => {
  passport.use(
    new JwtStrategy(
      {
        jwtFromRequest: ExtractJwt.fromExtractors([
          req => {
            const accessToken = getToken(req, "accessToken");
            if (!accessToken) return null;
            return accessToken;
          },
        ]),
        secretOrKey: process.env.JWT_ACCESS_SECRET,
        algorithms: [config.JWT.ALGORITHM],
        issuer: config.JWT.ISSUER,
        passReqToCallback: true,
      },
      async (req, payload, done) => {
        try {
          const { user, sessionId } = payload;
          const session = await SessionModel.findOne({
            _id: sessionId,
            exp: { $gt: Math.floor(Date.now() / 1000) },
          });

          if (!user || !session) {
            return done(new AppError("Session has been expired", 403), false);
          }

          const account = await findAccountByIdAndRole(user._id, user.role);
          const autoLogoutMinutes = account?.userPreferences?.autoLogoutMinutes;

          if (autoLogoutMinutes && session.lastOnlineAt) {
            const inactiveMs = Date.now() - new Date(session.lastOnlineAt).getTime();
            if (inactiveMs > autoLogoutMinutes * 60 * 1000) {
              await SessionModel.updateOne({ _id: sessionId }, { exp: 1 });
              return done(new AppError("Session expired due to inactivity", 403), false);
            }
          }

          SessionModel.updateOne({ _id: sessionId }, { lastOnlineAt: new Date() }).catch(() => {});

          req.sessionId = sessionId;
          return done(null, user);
        } catch (error) {
          console.dir({ ERROR_IN_CATCH_JWT_STRATEGY: error }, { depth: null });
          return done(new AppError("Invalid access token", 401), false);
        }
      }
    )
  );
};
