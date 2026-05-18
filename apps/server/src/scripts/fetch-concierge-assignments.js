import "../config/env.config.js";
import mongoose from "mongoose";
import dotenv from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const firstArg = (args[0] || "").trim();
const currentFilePath = fileURLToPath(import.meta.url);
const currentDir = dirname(currentFilePath);

dotenv.config({ path: resolve(currentDir, "../../.env") });

const options = args.slice(1).reduce(
  (acc, arg) => {
    if (arg === "--json") {
      acc.json = true;
      return acc;
    }
    if (arg.startsWith("--status=")) acc.status = arg.split("=")[1];
    if (arg.startsWith("--subStatus=")) acc.subStatus = arg.split("=")[1];
    if (arg.startsWith("--limit=")) acc.limit = Number(arg.split("=")[1]) || acc.limit;
    if (arg.startsWith("--page=")) acc.page = Number(arg.split("=")[1]) || acc.page;
    if (arg.startsWith("--email=")) acc.email = arg.split("=")[1]?.trim().toLowerCase() || "";
    if (arg.startsWith("--mongo=")) acc.mongo = arg.split("=")[1]?.trim() || "";
    return acc;
  },
  { status: "", subStatus: "", limit: 100, page: 1, json: false, email: "", mongo: "" }
);

const escapeRegex = (value = "") => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function fetchAssignments() {
  try {
    const mongoUri = options.mongo || process.env.MONGO || process.env.MONGO_URI || process.env.DATABASE_URL;
    if (!mongoUri) {
      throw new Error("Mongo URI not provided. Use --mongo=<uri> or set MONGO/MONGO_URI/DATABASE_URL.");
    }

    await mongoose.connect(mongoUri);
    const bookingsCollection = mongoose.connection.db.collection("bookings");
    const conciergesCollection = mongoose.connection.db.collection("concierges");
    const usersCollection = mongoose.connection.db.collection("users");

    const emailFromFirstArg = firstArg.includes("@") ? firstArg.toLowerCase() : "";
    const email = options.email || emailFromFirstArg;

    let conciergeId = firstArg && mongoose.Types.ObjectId.isValid(firstArg) ? firstArg : "";
    if (!conciergeId && email) {
      const concierge =
        (await conciergesCollection.findOne({ email }, { projection: { _id: 1, email: 1 } })) ||
        (await conciergesCollection.findOne(
          { email: { $regex: new RegExp(`^${escapeRegex(email)}$`, "i") } },
          { projection: { _id: 1, email: 1 } }
        ));

      if (!concierge?._id) {
        console.error(`No concierge account found for email: ${email}`);
        process.exit(1);
      }
      if (concierge.email && concierge.email !== email) {
        await conciergesCollection.updateOne({ _id: concierge._id }, { $set: { email } });
      }
      conciergeId = String(concierge._id);
    }

    if (!conciergeId || !mongoose.Types.ObjectId.isValid(conciergeId)) {
      console.error(
        "Usage: node src/scripts/fetch-concierge-assignments.js <conciergeUserId|conciergeEmail> [--email=concierge@email.com] [--status=ACTIVE] [--subStatus=ACTIVE] [--limit=100] [--page=1] [--json]"
      );
      process.exit(1);
    }

    const baseFilter = {
      $or: [
        { concierge: new mongoose.Types.ObjectId(conciergeId) },
        { participants: new mongoose.Types.ObjectId(conciergeId) },
      ],
    };

    if (options.status) baseFilter.status = options.status;
    if (options.subStatus) baseFilter.subStatus = options.subStatus;

    const skip = Math.max(0, (options.page - 1) * options.limit);

    const [total, rows] = await Promise.all([
      bookingsCollection.countDocuments(baseFilter),
      bookingsCollection
        .find(baseFilter)
        .project({
          bookingId: 1,
          status: 1,
          subStatus: 1,
          serviceType: 1,
          createdAt: 1,
          "flight.dateTime": 1,
          "flight.airport.name": 1,
          "flight.airport.code": 1,
          "price.basePrice": 1,
          user: 1,
          concierge: 1,
          participants: 1,
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(options.limit)
        .toArray(),
    ]);

    const userIds = [
      ...new Set(
        rows
          .map(row => row.user)
          .filter(Boolean)
          .map(id => String(id))
      ),
    ].map(id => new mongoose.Types.ObjectId(id));

    const users = userIds.length
      ? await usersCollection.find({ _id: { $in: userIds } }).project({ firstName: 1, lastName: 1, email: 1 }).toArray()
      : [];
    const userMap = new Map(users.map(user => [String(user._id), user]));

    const data = rows.map(row => {
      const user = row.user ? userMap.get(String(row.user)) : null;
      return {
        _id: row._id,
        bookingId: row.bookingId,
        status: row.status,
        subStatus: row.subStatus,
        serviceType: row.serviceType,
        createdAt: row.createdAt,
        flightDateTime: row.flight?.dateTime || null,
        airport: row.flight?.airport || null,
        amount: row.price?.basePrice ?? null,
        customer: user
          ? {
              _id: user._id,
              firstName: user.firstName,
              lastName: user.lastName,
              email: user.email,
            }
          : null,
      };
    });

    const result = {
      conciergeId,
      filters: {
        ...(options.status ? { status: options.status } : {}),
        ...(options.subStatus ? { subStatus: options.subStatus } : {}),
      },
      pagination: {
        page: options.page,
        limit: options.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / options.limit)),
      },
      data,
    };

    if (options.json) {
      process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    } else {
      process.stdout.write(`Concierge: ${conciergeId}\n`);
      process.stdout.write(`Total assignments: ${total}\n`);
      process.stdout.write(`Page ${options.page} of ${result.pagination.totalPages}\n\n`);

      data.forEach((item, index) => {
        const customerName = item.customer ? `${item.customer.firstName || ""} ${item.customer.lastName || ""}`.trim() : "N/A";
        process.stdout.write(
          `${index + 1}. ${item.bookingId || item._id}\n` +
            `   Status: ${item.status}/${item.subStatus}\n` +
            `   Service: ${item.serviceType || "-"}\n` +
            `   Customer: ${customerName}\n` +
            `   Created: ${item.createdAt || "-"}\n` +
            `   Flight: ${item.flightDateTime || "-"}\n` +
            `   Airport: ${item.airport?.code || item.airport?.name || "-"}\n` +
            `   Amount: ${item.amount ?? "-"}\n\n`
        );
      });
    }
  } finally {
    await mongoose.disconnect();
  }
}

fetchAssignments().catch(error => {
  console.error("Failed to fetch concierge assignments:", error);
  process.exit(1);
});
