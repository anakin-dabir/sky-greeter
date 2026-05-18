import fs from "fs/promises";
import { BookingModel, UserModel, getAccountModelByRole } from "../../models/index.js";
import { AppError, catchAsync, sendResponse } from "../../response/index.js";

export const exportAdminData = catchAsync(async (req, res) => {
  const [bookings, users] = await Promise.all([
    BookingModel.find({}).lean(),
    UserModel.find({}).lean(),
  ]);

  const payload = {
    exportedAt: new Date().toISOString(),
    bookings,
    users,
  };

  const fileName = `admin-export-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);
  res.status(200).send(JSON.stringify(payload, null, 2));
});

export const importAdminData = catchAsync(async (req, res) => {
  const file = req.files?.file?.[0];
  if (!file) throw new AppError("JSON file is required", 400);

  const raw = await fs.readFile(file.path, "utf8");
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new AppError("Invalid JSON file", 400);
  }

  const bookings = Array.isArray(parsed?.bookings) ? parsed.bookings : [];
  if (!bookings.length) {
    return sendResponse(res, 200, "No bookings found in import file", { upserted: 0 });
  }

  let upserted = 0;
  for (const booking of bookings) {
    if (!booking?._id) continue;
    await BookingModel.updateOne({ _id: booking._id }, { $set: booking }, { upsert: true });
    upserted += 1;
  }

  sendResponse(res, 200, "Bookings imported successfully", { upserted });
});

export const resetAdminData = catchAsync(async (req, res) => {
  const { password, beforeDate } = req.body || {};
  if (!password) throw new AppError("Password is required", 400);

  const AccountModel = getAccountModelByRole(req.user.role);
  const admin = AccountModel ? await AccountModel.findById(req.user._id) : null;
  if (!admin || !(await admin.comparePassword(password))) {
    throw new AppError("Invalid password", 403);
  }

  const filter = {
    $or: [{ bookingId: { $regex: "^TEST_" } }],
  };

  if (beforeDate) {
    const date = new Date(beforeDate);
    if (!Number.isNaN(date.getTime())) {
      filter.$or.push({ createdAt: { $lt: date } });
    }
  }

  const result = await BookingModel.deleteMany(filter);
  sendResponse(res, 200, "System reset completed", { deleted: result.deletedCount || 0 });
});
