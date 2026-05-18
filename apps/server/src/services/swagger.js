import SwaggerParser from "@apidevtools/swagger-parser";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const OPENAPI_PATH = path.join(__dirname, "../docs/openapi.yaml");

export const swaggerSpec = await SwaggerParser.bundle(OPENAPI_PATH);
