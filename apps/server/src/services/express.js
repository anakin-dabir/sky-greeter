import express from "express";
import cors from "cors";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import hpp from "hpp";
import compression from "compression";
import { xss } from "express-xss-sanitizer";
import helmet from "helmet";
import appRouter from "../routes/appRouter.js";
import { errorHandler, AppError } from "../response/index.js";
import { passport } from "../passport/index.js";
import { staticDir } from "./multer.js";
import { rateLimiter } from "../utils/index.js";
import { getAllowedOrigins } from "../config/cors.config.js";
import { USER_ROLES } from "@worldwidegreeter/config";
import { googleAuth } from "../modules/auth/auth.controller.js";

const app = express();

app.use(morgan(__DEV__ ? "dev" : "combined"));
if (!__DEV__) app.set("trust proxy", 1);

if (__DEV__) {
  app.use(helmet({ contentSecurityPolicy: false }));
} else {
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "https://apis.google.com"],
          styleSrc: ["'self'", "https://fonts.googleapis.com"],
          fontSrc: ["'self'", "https://fonts.gstatic.com"],
          imgSrc: ["'self'", "data:", "https:"],
        },
      },
    })
  );
}
// app.set("query parser", "extended");
app.use((req, res, next) => {
  if (req.originalUrl.includes("/stripe-webhook") || req.originalUrl.includes("/flight-webhook") || req.originalUrl.includes("/call/voice")) return next();
  express.json({ limit: "10kb" })(req, res, next);
});
app.use(express.urlencoded({ extended: true, limit: "10kb" }));
app.use(cookieParser());
app.use(
  cors({
    origin: getAllowedOrigins(),
    credentials: true,
  })
);
app.use(xss());
app.use(hpp());
app.use(compression());
app.use(passport.initialize());

app.use(
  "/public",
  (req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    next();
  },
  express.static(staticDir)
);

app.use(rateLimiter());
app.post("/v1/auth/app/google", rateLimiter(20), googleAuth([USER_ROLES.CUSTOMER], "APP"));
app.use(appRouter);

app.use((req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

app.use(errorHandler);

export default app;
