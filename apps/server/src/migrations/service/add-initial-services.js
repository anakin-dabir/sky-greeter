import "../../config/env.config.js";
import mongoose from "mongoose";
import connectDb from "../../services/db.js";
import { SERVICE_TYPES_ENUM } from "@worldwidegreeter/config";
import ServiceSchema from "../../models/service.model.js";
import dotenv from "dotenv";
dotenv.config({ path: new URL("../../../.env", import.meta.url).pathname });

async function migrateServicePrices() {
  mongoose.connect(process.env.MONGO);

  const defaultCurrency = "USD";
  const pricing = { base: 75, family: 110 };

  const bulkOps = SERVICE_TYPES_ENUM.map(service => {
    return {
      updateOne: {
        filter: { _id: service },
        update: {
          $set: {
            name: service,
            basePrice: pricing.base,
            familyPrice: pricing.family,
            currency: defaultCurrency,
          },
        },
        upsert: true,
      },
    };
  });

  const result = await ServiceSchema.bulkWrite(bulkOps);
  console.log("✅ Bulk migration complete:", {
    matched: result.matchedCount,
    modified: result.modifiedCount,
    upserted: result.upsertedCount,
  });

  await mongoose.disconnect();
}

migrateServicePrices();
