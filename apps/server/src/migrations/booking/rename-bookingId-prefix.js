import "../../config/env.config.js";
import mongoose from "mongoose";
import BookingSchema from "../../models/booking.model.js";
import dotenv from "dotenv";

dotenv.config({ path: new URL("../../../.env", import.meta.url).pathname });

async function renameBookingIdPrefix() {
  try {
    await mongoose.connect(process.env.MONGO);
    console.log("Connected to MongoDB...");

    const bookings = await BookingSchema.find(
      { bookingId: { $regex: /^SG/ } },
      { _id: 1, bookingId: 1 }
    ).lean();

    if (bookings.length === 0) {
      console.log("No bookings with SG prefix found.");
      await mongoose.disconnect();
      return;
    }

    console.log(`Found ${bookings.length} bookings to rename...`);

    const bulkOps = bookings.map(doc => ({
      updateOne: {
        filter: { _id: doc._id },
        update: { $set: { bookingId: doc.bookingId.replace(/^SG/, "WG") } },
      },
    }));

    const result = await BookingSchema.bulkWrite(bulkOps, { ordered: false });

    console.log("Migration complete:", {
      totalFound: bookings.length,
      modified: result.modifiedCount,
    });
  } catch (error) {
    console.error("Migration failed:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB.");
  }
}

renameBookingIdPrefix();
