import "../config/env.config.js";
import mongoose from "mongoose";

async function deleteAllBookings() {
  try {
    await mongoose.connect(process.env.MONGO || "mongodb://127.0.0.1:27017/Sky-greeter");

    const result = await mongoose.connection.db.collection("bookings").deleteMany({});
    process.stdout.write(`Deleted ${result.deletedCount} bookings\n`);
  } finally {
    await mongoose.disconnect();
  }
}

deleteAllBookings().catch((error) => {
  console.error("Failed to delete bookings:", error);
  process.exit(1);
});
