import { config } from "dotenv";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";
import mongoose from "mongoose";

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, "../../../.env") });

import BookingModel from "../../models/booking.model.js";

const ACTIVE_OR_COMPLETED_DISPATCH_STATUSES = ["IN_PROGRESS", "EN_ROUTE", "ON_SITE", "WITH_CLIENT", "COMPLETED"];

function resolveStartedAt(row) {
  return row?.assignment?.acceptedAt || row?.assignment?.assignedAt || row?.createdAt || null;
}

async function backfillAssignmentStartedAt() {
  try {
    await mongoose.connect(process.env.MONGO);
    console.log("Connected to MongoDB...");

    const rows = await BookingModel.find({
      dispatchStatus: { $in: ACTIVE_OR_COMPLETED_DISPATCH_STATUSES },
      $or: [
        { "assignment.startedAt": { $exists: false } },
        { "assignment.startedAt": null },
      ],
    })
      .select("_id bookingId dispatchStatus createdAt assignment.acceptedAt assignment.assignedAt assignment.startedAt")
      .lean();

    if (rows.length === 0) {
      console.log("No assignment startedAt backfill needed.");
      return;
    }

    console.log(`Found ${rows.length} records missing assignment.startedAt.`);

    let modified = 0;
    let skipped = 0;

    for (const row of rows) {
      const startedAt = resolveStartedAt(row);

      if (!startedAt) {
        skipped += 1;
        continue;
      }

      const result = await BookingModel.updateOne(
        { _id: row._id },
        { $set: { "assignment.startedAt": startedAt } }
      );

      modified += result.modifiedCount || 0;
    }

    console.log("Assignment startedAt backfill complete.", {
      modified,
      skipped,
      matched: rows.length,
    });
  } catch (error) {
    console.error("Assignment startedAt backfill failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB.");
  }
}

backfillAssignmentStartedAt();
