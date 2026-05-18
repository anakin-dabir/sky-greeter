import { config } from "dotenv";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";
import mongoose from "mongoose";

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, "../../../.env") });
import BookingModel from "../../models/booking.model.js";

async function fixStatusDrift() {
  try {
    await mongoose.connect(process.env.MONGO);
    console.log("Connected to MongoDB...");

    const drifted = await BookingModel.find({
      dispatchStatus: { $in: ["COMPLETED", "DONE"] },
      status: { $ne: "COMPLETED" },
    }).select("_id status subStatus dispatchStatus").lean();

    if (drifted.length === 0) {
      console.log("✨ No drifted bookings found.");
      return;
    }

    console.log(`Found ${drifted.length} drifted bookings...`);

    const result = await BookingModel.updateMany(
      { dispatchStatus: { $in: ["COMPLETED", "DONE"] }, status: { $ne: "COMPLETED" } },
      { $set: { status: "COMPLETED", subStatus: "COMPLETED" } }
    );

    console.log("✅ Migration complete:", { modified: result.modifiedCount });
  } catch (error) {
    console.error("❌ Migration failed:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB.");
  }
}

fixStatusDrift();
