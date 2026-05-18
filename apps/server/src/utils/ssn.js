import * as crypto from "crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;

const SECRET_KEY = Buffer.from(process.env.SSN_SECRET_KEY, "hex");

export const encryptSSN = text => {
  if (SECRET_KEY.length !== 32) throw new Error("Invalid Key Length. Needs 32 bytes.");

  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, SECRET_KEY, iv);

  let encrypted = cipher.update(text, "utf8", "hex"); 
  encrypted += cipher.final("hex");
  const authTag = cipher.getAuthTag().toString("hex");

  return iv.toString("hex") + ":" + authTag + ":" + encrypted;
};

export const decryptSSN = text => {
  try {
    const textParts = text.split(":");
    if (textParts.length !== 3) throw new Error("Invalid encrypted string format");

    const iv = Buffer.from(textParts[0], "hex");
    const authTag = Buffer.from(textParts[1], "hex");
    const encryptedText = textParts[2];

    const decipher = crypto.createDecipheriv(ALGORITHM, SECRET_KEY, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encryptedText, "hex", "utf8");
    decrypted += decipher.final("utf8");

    return decrypted;
  } catch (error) {
    console.error("SSN Decryption Failed:", error.message);
    return null;
  }
};
