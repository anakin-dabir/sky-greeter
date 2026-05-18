// apps/server/src/utils/uploadToR2.js

/**
 * This function expects a Base64 string or file buffer
 * from the frontend and uploads it to Cloudflare R2.
 */

import { r2 } from "../config/r2.config.js"; 
import { randomUUID } from "crypto";

export async function uploadToR2(base64String) {
  if (!base64String) return null;

  const fileBuffer = Buffer.from(base64String.split(",")[1], "base64");
  const fileName = `concierge/${randomUUID()}.jpg`;

  await r2
    .putObject({
      Key: fileName,
      Body: fileBuffer,
      ContentType: "image/jpeg",
    })
    .promise();

  // Public URL
  return `${process.env.R2_PUBLIC_URL}/${fileName}`;
}
