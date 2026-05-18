import mongoose from "mongoose";
import { logger } from "../utils/index.js";

const connectDb = async url => {
  if (mongoose.connection.readyState === 1) return;
  try {
    await mongoose.connect(url);
    logger.log(`✅ DB Connected`);
  } catch (err) {
    logger.error(`❌ DB connection error`, err);
    process.exit(1);
  }
};
export default connectDb;

const __COLLECTION__ = "";
mongoose.set("debug", function (collectionName, method, query, doc, options) {
  if (collectionName === __COLLECTION__) {
    logger.log(`🟣 [${collectionName}.${method}]`, query, doc || "", options || "");
  }
});
