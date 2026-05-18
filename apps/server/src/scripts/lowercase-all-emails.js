import "../config/env.config.js";
import mongoose from "mongoose";
import dotenv from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { normalizeEmail } from "../utils/normalizeEmail.js";

const args = process.argv.slice(2);
const currentFilePath = fileURLToPath(import.meta.url);
const currentDir = dirname(currentFilePath);

dotenv.config();
dotenv.config({ path: resolve(currentDir, "../../.env"), override: false });

const options = args.reduce(
  (acc, arg) => {
    if (arg === "--dry-run") acc.dryRun = true;
    if (arg.startsWith("--collection=")) acc.collection = arg.split("=")[1]?.trim() || "";
    if (arg.startsWith("--mongo=")) acc.mongo = arg.split("=")[1]?.trim() || "";
    return acc;
  },
  { dryRun: false, collection: "", mongo: "" }
);

/**
 * Collect dot-notation $set updates for string fields that represent emails.
 * @param {any} value
 * @param {string} path
 * @param {Record<string, string>} updates
 */
function collectEmailUpdates(value, path, updates) {
  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      collectEmailUpdates(item, path ? `${path}.${index}` : `${index}`, updates);
    });
    return;
  }

  if (!value || typeof value !== "object") return;

  Object.entries(value).forEach(([key, innerValue]) => {
    const nextPath = path ? `${path}.${key}` : key;

    const isEmailField = key.toLowerCase().includes("email");
    const isEmailValue = typeof innerValue === "string" && innerValue.includes("@");

    if (isEmailField && isEmailValue) {
      const lowered = normalizeEmail(innerValue);
      if (lowered && lowered !== innerValue) {
        updates[nextPath] = lowered;
      }
      return;
    }

    collectEmailUpdates(innerValue, nextPath, updates);
  });
}

async function flushBulk(collection, bulkOps, summary) {
  if (!bulkOps.length) return;
  if (options.dryRun) {
    summary.matched += bulkOps.length;
    summary.modified += bulkOps.length;
    bulkOps.length = 0;
    return;
  }

  try {
    const result = await collection.bulkWrite(bulkOps, { ordered: false });
    summary.matched += result.matchedCount || 0;
    summary.modified += result.modifiedCount || 0;
  } catch (error) {
    const writeErrors = error?.writeErrors || [];
    for (const writeError of writeErrors) {
      if (writeError?.code === 11000) summary.duplicateConflicts += 1;
      else summary.errors += 1;
    }
    if (!writeErrors.length) summary.errors += 1;
  } finally {
    bulkOps.length = 0;
  }
}

async function run() {
  const mongoUri =
    options.mongo ||
    process.env.MONGO ||
    process.env.MONGO_URI ||
    process.env.MONG_URI ||
    process.env.MONGODB_URI ||
    process.env.DATABASE_URL;
  if (!mongoUri) {
    throw new Error("Mongo URI not provided. Set MONGO, MONGO_URI, MONG_URI, MONGODB_URI, or DATABASE_URL.");
  }
  await mongoose.connect(mongoUri);

  const db = mongoose.connection.db;
  const allCollections = await db.listCollections().toArray();
  const collectionNames = allCollections
    .map(item => item.name)
    .filter(name => !name.startsWith("system."));

  const targetCollections = options.collection ? collectionNames.filter(name => name === options.collection) : collectionNames;

  if (!targetCollections.length) {
    console.log("No matching collections found.");
    await mongoose.disconnect();
    return;
  }

  const globalSummary = {
    scanned: 0,
    matched: 0,
    modified: 0,
    duplicateConflicts: 0,
    errors: 0,
  };

  console.log(`[lowercase-all-emails] mode=${options.dryRun ? "DRY_RUN" : "WRITE"} collections=${targetCollections.length}`);

  for (const collectionName of targetCollections) {
    const collection = db.collection(collectionName);
    const cursor = collection.find({});
    const bulkOps = [];
    const summary = {
      scanned: 0,
      matched: 0,
      modified: 0,
      duplicateConflicts: 0,
      errors: 0,
    };

    for await (const doc of cursor) {
      summary.scanned += 1;
      const updates = {};
      collectEmailUpdates(doc, "", updates);

      if (!Object.keys(updates).length) continue;

      bulkOps.push({
        updateOne: {
          filter: { _id: doc._id },
          update: { $set: updates },
        },
      });

      if (bulkOps.length >= 500) {
        await flushBulk(collection, bulkOps, summary);
      }
    }

    await flushBulk(collection, bulkOps, summary);

    globalSummary.scanned += summary.scanned;
    globalSummary.matched += summary.matched;
    globalSummary.modified += summary.modified;
    globalSummary.duplicateConflicts += summary.duplicateConflicts;
    globalSummary.errors += summary.errors;

    console.log(
      `[${collectionName}] scanned=${summary.scanned} matched=${summary.matched} modified=${summary.modified} duplicateConflicts=${summary.duplicateConflicts} errors=${summary.errors}`
    );
  }

  console.log(
    `[TOTAL] scanned=${globalSummary.scanned} matched=${globalSummary.matched} modified=${globalSummary.modified} duplicateConflicts=${globalSummary.duplicateConflicts} errors=${globalSummary.errors}`
  );

  if (options.dryRun) {
    console.log("Dry run complete. Re-run without --dry-run to apply changes.");
  }

  await mongoose.disconnect();
}

run().catch(async error => {
  console.error("[lowercase-all-emails] failed:", error);
  try {
    await mongoose.disconnect();
  } catch (_) {}
  process.exit(1);
});
