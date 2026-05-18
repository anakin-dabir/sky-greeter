import "../../config/env.config.js";
import mongoose from "mongoose";
import connectDb from "../../services/db.js";
import BookingSchema from "../../models/booking.model.js";
import { customAlphabet } from "nanoid";
import dotenv from "dotenv";
import { generateNanoId } from "../../utils/nanoid.js";

dotenv.config({ path: new URL("../../../.env", import.meta.url).pathname });

async function migrateBookingIds() {
  try {
    await mongoose.connect(process.env.MONGO);
    console.log("Connected to MongoDB...");

    const bookingsToUpdate = await BookingSchema.find({ bookingId: { $exists: false } }, { _id: 1 }).lean();

    if (bookingsToUpdate.length === 0) {
      console.log("✨ No legacy bookings found. Migration unnecessary.");
      await mongoose.disconnect();
      return;
    }

    console.log(`Found ${bookingsToUpdate.length} bookings to update...`);

    const bulkOps = bookingsToUpdate.map(doc => {
      return {
        updateOne: {
          filter: { _id: doc._id },
          update: { $set: { bookingId: generateNanoId() } },
        },
      };
    });

    const result = await BookingSchema.bulkWrite(bulkOps, { ordered: false });

    console.log("✅ Migration complete:", {
      totalFound: bookingsToUpdate.length,
      modified: result.modifiedCount,
    });
  } catch (error) {
    console.error("❌ Migration failed:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB.");
  }
}

migrateBookingIds();
