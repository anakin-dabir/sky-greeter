import "../src/config/env.config.js";
import mongoose from "mongoose";
import UserModel from "../src/models/user.model.js";

await mongoose.connect(process.env.MONGO);

const email = "igamerryt@gmail.com";
const password = "Admin123!";

const existing = await UserModel.findOne({ email });
if (existing) {
  console.log("User already exists:", existing._id);
  await mongoose.disconnect();
  process.exit(0);
}

const user = await UserModel.create({
  email,
  password,
  role: "SUPER_ADMIN",
  firstName: "Admin",
  lastName: "User",
  verified: true,
});

console.log("Created admin:", user._id);
await mongoose.disconnect();
