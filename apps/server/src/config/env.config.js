import dotenv from "dotenv";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, "../../.env") });

console.log("[env] GOOGLE_ROUTES_API_KEY loaded:", Boolean(process.env.GOOGLE_ROUTES_API_KEY));

global._ = null;
global.__DEV__ = process.env.NODE_ENVIRONMENT === "development";
