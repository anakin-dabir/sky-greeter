import { config } from "dotenv";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";
import mongoose from "mongoose";

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, "../../../.env") });

import BookingModel from "../../models/booking.model.js";

const LEGACY_STATUS_MAP = {
  ON_THE_WAY: "EN_ROUTE",
  ON_LOCATION: "ON_SITE",
  DONE: "COMPLETED",
};

async function normalizeDispatchStatusChain() {
  try {
    await mongoose.connect(process.env.MONGO);
    console.log("Connected to MongoDB...");

    const legacyStatuses = Object.keys(LEGACY_STATUS_MAP);

    const legacyRows = await BookingModel.find({
      dispatchStatus: { $in: legacyStatuses },
    })
      .select("_id bookingId status subStatus dispatchStatus")
      .lean();

    const completedDriftRows = await BookingModel.find({
      dispatchStatus: "COMPLETED",
      status: { $ne: "COMPLETED" },
    })
      .select("_id bookingId status subStatus dispatchStatus")
      .lean();

    if (legacyRows.length === 0 && completedDriftRows.length === 0) {
      console.log("No dispatch status normalization needed.");
      return;
    }

    console.log(`Found ${legacyRows.length} legacy dispatch status records.`);
    console.log(`Found ${completedDriftRows.length} completed-status drift records.`);

    let modified = 0;

    for (const row of legacyRows) {
      const nextDispatchStatus = LEGACY_STATUS_MAP[row.dispatchStatus];
      const update = { dispatchStatus: nextDispatchStatus };

      if (nextDispatchStatus === "COMPLETED") {
        update.status = "COMPLETED";
        update.subStatus = "COMPLETED";
      }

      const result = await BookingModel.updateOne({ _id: row._id }, { $set: update });
      modified += result.modifiedCount || 0;
    }

    if (completedDriftRows.length > 0) {
      const driftResult = await BookingModel.updateMany(
        { dispatchStatus: "COMPLETED", status: { $ne: "COMPLETED" } },
        { $set: { status: "COMPLETED", subStatus: "COMPLETED" } }
      );
      modified += driftResult.modifiedCount || 0;
    }

    console.log("Dispatch status normalization complete.", {
      modified,
      legacyStatusesMapped: legacyRows.length,
      completedDriftFixed: completedDriftRows.length,
    });
  } catch (error) {
    console.error("Dispatch status normalization failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB.");
  }
}

normalizeDispatchStatusChain();
