import { config } from "dotenv";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";
import mongoose from "mongoose";

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, "../../../.env") });

import BookingModel from "../../models/booking.model.js";

async function backfillAssignmentServiceDuration() {
  try {
    await mongoose.connect(process.env.MONGO);
    console.log("Connected to MongoDB...");

    const rows = await BookingModel.find({
      dispatchStatus: "COMPLETED",
      $or: [
        { "assignment.serviceDurationSeconds": { $exists: false } },
        { "assignment.serviceDurationSeconds": null },
      ],
      "assignment.startedAt": { $exists: true, $ne: null },
    })
      .select("_id bookingId updatedAt assignment.startedAt assignment.completedAt assignment.serviceDurationSeconds")
      .lean();

    if (rows.length === 0) {
      console.log("No assignment service duration backfill needed.");
      return;
    }

    console.log(`Found ${rows.length} completed records missing assignment.serviceDurationSeconds.`);

    let modified = 0;
    let skipped = 0;

    for (const row of rows) {
      const completedAt = row?.assignment?.completedAt || row?.updatedAt;
      const startedAt = row?.assignment?.startedAt;

      if (!startedAt || !completedAt) {
        skipped += 1;
        continue;
      }

      const serviceDurationSeconds = Math.max(0, Math.round((new Date(completedAt).getTime() - new Date(startedAt).getTime()) / 1000));

      const result = await BookingModel.updateOne(
        { _id: row._id },
        {
          $set: {
            "assignment.completedAt": completedAt,
            "assignment.serviceDurationSeconds": serviceDurationSeconds,
          },
        }
      );

      modified += result.modifiedCount || 0;
    }

    console.log("Assignment service duration backfill complete.", {
      modified,
      skipped,
      matched: rows.length,
    });
  } catch (error) {
    console.error("Assignment service duration backfill failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB.");
  }
}

backfillAssignmentServiceDuration();
