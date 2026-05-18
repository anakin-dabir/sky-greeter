import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import passport from "passport";

export const setupGoogleStrategy = passport => {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: "/v1/auth/google/callback",
        scope: ["profile", "email"],
        passReqToCallback: true,
      },
      async (_, __, ___, profile, done) => {
        try {
          const user = {
            firstName: profile.name.givenName,
            lastName: profile.name?.familyName,
            email: profile._json.email,
            img_url: profile._json.picture,
          };

          return done(null, user);
        } catch (error) {
          console.log(error);
          return done(error, false);
        }
      }
    )
  );
};
