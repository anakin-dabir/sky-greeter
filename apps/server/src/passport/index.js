import passport from "passport";
import { setupJwtStrategy } from "./strategy/jwt.strategy.js";

function initializePassport() {
  setupJwtStrategy(passport);
}

initializePassport();
export { passport };
