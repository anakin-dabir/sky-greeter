import multer from "multer";
import path from "path";
import fs from "fs";
import express from "express";
import { sendResponse } from "../response/index.js";

export const staticDir = path.join(process.cwd(), "src", "public");

/** @type {Record<string, string>} */
export const MIME_MAP = {
  // Images
  JPG: "image/jpeg",
  JPEG: "image/jpeg",
  PNG: "image/png",
  WEBP: "image/webp",
  // Documents
  PDF: "application/pdf",
  DOCX: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  JSON: "application/json",
};

/**
 * @typedef {Object} FieldConfig
 * @property {string} folder - The subfolder name (e.g., "resumes")
 * @property {Array<keyof typeof MIME_MAP>} types - Array of short keys like ["JPG", "PDF"]
 * @property {number} [maxCount=1] - Maximum number of files for this field
 * @property {number} [maxSize=5] - Max file size in Megabytes
 */

/**
 * @typedef {Record<string, FieldConfig>} UploadConfigMap
 */

export const uploadDir = __DEV__ ? path.join(process.cwd(), "src", "public") : "/var/www/assets";
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const config = req.uploadConfig?.[file.fieldname];
    const targetPath = path.join(uploadDir, config?.folder || "misc");

    if (!fs.existsSync(targetPath)) {
      fs.mkdirSync(targetPath, { recursive: true });
    }
    cb(null, targetPath);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const config = req.uploadConfig?.[file.fieldname];
  if (!config) return cb(new Error(`Unexpected field: ${file.fieldname}`), false);

  // Convert short keys ("PNG") to actual mimetypes ("image/png")
  const allowedMimeTypes = config.types.map(type => MIME_MAP[type]);

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type for ${file.fieldname}. Allowed: ${config.types.join(", ")}`), false);
  }
};

const internalMulter = multer({
  storage,
  fileFilter,
  limits: { fileSize: 20 * 1024 * 1024 },
});

/**
 * Higher-order middleware to handle categorized file uploads.
 * Sets configuration on the request object and executes a single Multer instance.
 * * @param {UploadConfigMap} configMap - Configuration for each expected field
 * @returns {import('express').RequestHandler}
 */
export const uploadWithConfig = configMap => {
  return (req, res, next) => {
    req.uploadConfig = configMap;

    const fields = Object.keys(configMap).map(key => ({
      name: key,
      maxCount: configMap[key].maxCount || 1,
    }));

    return internalMulter.fields(fields)(req, res, err => {
      if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_UNEXPECTED_FILE") {
          return sendResponse(res, 400, `Too many files for field ${err.field}`);
        }
        return sendResponse(res, 400, err.message);
      } else if (err) {
        return sendResponse(res, 400, err.message);
      }
      next();
    });
  };
};
