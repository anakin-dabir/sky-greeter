import cron from "node-cron";
import { logger } from "../utils/index.js";
import { sendBookingReminders } from "./bookingReminders.js";

/**
 * Initialize all scheduled jobs
 */
export function initializeScheduler() {
  logger.log("[SCHEDULER] Initializing scheduled jobs...");

  // Run booking reminders every hour
  cron.schedule("0 * * * *", async () => {
    logger.log("[SCHEDULER] Running booking reminder job...");
    try {
      await sendBookingReminders();
    } catch (error) {
      logger.error("[SCHEDULER] Error in booking reminder job:", error);
    }
  });

  // Run booking reminders for 24-hour window every 6 hours
  cron.schedule("0 */6 * * *", async () => {
    logger.log("[SCHEDULER] Running 24-hour booking reminder job...");
    try {
      await sendBookingReminders(24);
    } catch (error) {
      logger.error("[SCHEDULER] Error in 24-hour booking reminder job:", error);
    }
  });

  logger.log("[SCHEDULER] ✅ Scheduled jobs initialized successfully");
}
