import "../config/env.config.js";
import mongoose from "mongoose";

const email = (process.argv[2] || "").trim().toLowerCase();

if (!email) {
  console.error("Usage: node src/scripts/delete-user-by-email.js <email>");
  process.exit(1);
}

async function deleteUserByEmail() {
  try {
    await mongoose.connect(process.env.MONGO || "mongodb://127.0.0.1:27017/Sky-greeter");

    const result = await mongoose.connection.db.collection("users").deleteOne({ email });

    if (result.deletedCount === 0) {
      console.log(`No user found in users collection for email: ${email}`);
    } else {
      console.log(`Deleted user from users collection for email: ${email}`);
    }
  } finally {
    await mongoose.disconnect();
  }
}

deleteUserByEmail().catch((error) => {
  console.error("Failed to delete user:", error);
  process.exit(1);
});
