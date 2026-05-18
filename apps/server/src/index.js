import "./config/env.config.js";
import http from "http";
import app from "./services/express.js";
import connectDb from "./services/db.js";
import { seedServices } from "./seed/service.seed.js";
import { seedPricing } from "./seed/pricing.seed.js";
import testing from "./test.js";
import { initSocket } from "./socket/index.js";
import { logger } from "./utils/logger.js";
import { initializeScheduler } from "./services/scheduler.js";

async function init() {
  const server = http.createServer(app);
  await initSocket(server);

  await connectDb(process.env.MONGO || "mongodb://127.0.0.1:27017/Sky-greeter");
  await seedServices();
  await seedPricing();
  
  // Initialize scheduled jobs for email reminders
  initializeScheduler();
  
  server.listen(process.env.PORT || 5000, () => logger.log("✅ Server listening on PORT:" + process.env.PORT));

  testing();
}

init();
