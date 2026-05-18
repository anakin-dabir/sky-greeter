import "../config/env.config.js";
import mongoose from "mongoose";
import dotenv from "dotenv";
import { ADMIN_ROLES, USER_ROLES } from "@worldwidegreeter/config";
import UserModel from "../models/user.model.js";
import AdminModel from "../models/admin.model.js";
import ConciergeModel from "../models/concierge.model.js";

dotenv.config({ path: new URL("../../../.env", import.meta.url).pathname });

const DRY_RUN = process.argv.includes("--dry-run");

async function backfillRoleCollections() {
  try {
    await mongoose.connect(process.env.MONGO);
    console.log("Connected to MongoDB");

    const adminFilter = { role: { $in: ADMIN_ROLES } };
    const conciergeFilter = { role: USER_ROLES.CONCIERGE };

    const [admins, concierges] = await Promise.all([
      UserModel.find(adminFilter).lean(),
      UserModel.find(conciergeFilter).lean(),
    ]);

    console.log(`Found ${admins.length} admins and ${concierges.length} concierges in users collection.`);
    if (!admins.length && !concierges.length) {
      console.log("No data to backfill.");
      return;
    }

    if (!DRY_RUN) {
      if (admins.length) {
        await AdminModel.bulkWrite(
          admins.map((doc) => ({
            replaceOne: {
              filter: { _id: doc._id },
              replacement: doc,
              upsert: true,
            },
          })),
          { ordered: false }
        );
      }

      if (concierges.length) {
        await ConciergeModel.bulkWrite(
          concierges.map((doc) => ({
            replaceOne: {
              filter: { _id: doc._id },
              replacement: doc,
              upsert: true,
            },
          })),
          { ordered: false }
        );
      }

      const deleted = await UserModel.deleteMany({
        role: { $in: [...ADMIN_ROLES, USER_ROLES.CONCIERGE] },
      });

      console.log(`Deleted ${deleted.deletedCount} records from users collection.`);
    } else {
      console.log("Dry run mode enabled: no writes executed.");
    }

    console.log("Backfill complete", {
      movedAdmins: admins.length,
      movedConcierges: concierges.length,
      dryRun: DRY_RUN,
    });
  } catch (error) {
    console.error("Backfill failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
  }
}

backfillRoleCollections();
