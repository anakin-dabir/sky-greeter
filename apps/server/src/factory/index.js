import { Types } from "mongoose";
import { catchAsync, sendResponse, AppError } from "../response/index.js";
import { applyPagination, applyQueryModifiers, buildQuery, formatPaginatedResponse } from "../utils/index.js";
import qs from "qs";

/**
 * @param {import("../types/routes.js").FactoryOptions["create"]} options
 */
const createOne = (Model, options = {}) =>
  catchAsync(async (req, res, next) => {
    const { selectFields, populateOptions, response = true } = options;

    let doc = await Model.create(req.body);

    if (response && (populateOptions || selectFields)) {
      let query = Model.findById(doc._id);

      if (selectFields) query = query.select(selectFields);
      if (populateOptions) query = query.populate(populateOptions);

      doc = await query;
    }

    sendResponse(res, 201, "Document created successfully", response ? doc : null);
  });

/**
 * @param {import("../types/routes.js").FactoryOptions["getOne"]} options
 */
const getOne = (Model, options = {}) =>
  catchAsync(async (req, res, next) => {
    const { selectFields, populateOptions } = options;

    if (!Types.ObjectId.isValid(req.params.id)) throw new AppError("No document found with that ID", 404);

    let query = Model.findById(req.params.id);
    query = applyQueryModifiers(query, req, { selectFields, populateOptions });
    const doc = await query;

    if (!doc) throw new AppError("No document found with that ID", 404);
    sendResponse(res, 200, "Document retrieved successfully", doc);
  });

function convertOperators(obj) {
  if (Array.isArray(obj)) {
    return obj.map(convertOperators);
  }

  if (obj !== null && typeof obj === "object") {
    const newObj = {};
    for (const key in obj) {
      const value = obj[key];

      // Convert gte → $gte
      const newKey = ["gte", "gt", "lte", "lt", "ne", "in", "nin"].includes(key) ? `$${key}` : key;

      newObj[newKey] = convertOperators(value);
    }
    return newObj;
  }

  return obj;
}

/**
 * @param {import("../types/routes.js").FactoryOptions["update"]} options
 */
const updateOne = (Model, options = {}) =>
  catchAsync(async (req, res, next) => {
    const { selectFields, populateOptions, returnNew = true, runValidators = true, nestedFields = [], response = true } = options;

    let updateData = { ...req.body };

    if (nestedFields.length > 0) {
      const dotNotationUpdate = {};

      nestedFields.forEach(fieldName => {
        if (updateData[fieldName] && typeof updateData[fieldName] === "object") {
          Object.keys(updateData[fieldName]).forEach(nestedKey => {
            dotNotationUpdate[`${fieldName}.${nestedKey}`] = updateData[fieldName][nestedKey];
          });
          delete updateData[fieldName];
        }
      });

      updateData = { ...updateData, ...dotNotationUpdate };
    }

    let query = Model.findByIdAndUpdate(req.params.id, updateData, {
      new: returnNew,
      runValidators,
    });

    if (response && selectFields) query = query.select(selectFields);
    if (response && populateOptions) query = query.populate(populateOptions);

    const doc = await query;

    if (!doc) {
      throw new AppError("No document found with that ID", 404);
    }

    sendResponse(res, 200, "Document updated successfully", response ? doc : null);
  });

/**
 * @param {import("../types/routes.js").FactoryOptions["updateMany"]} options
 */
const updateMany = (Model, options = {}) =>
  catchAsync(async (req, res, next) => {
    const { runValidators = true } = options;

    const filter = req.body.filter || {};
    const update = req.body.update || {};

    const result = await Model.updateMany(filter, update, { runValidators });

    sendResponse(res, 200, `${result.modifiedCount} documents updated successfully`, {
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount,
    });
  });

const deleteOne = Model =>
  catchAsync(async (req, res, next) => {
    const doc = await Model.findByIdAndDelete(req.params.id);

    if (!doc) {
      throw new AppError("No document found with that ID", 404);
    }

    sendResponse(res, 204, "Document deleted successfully");
  });

const deleteMany = Model =>
  catchAsync(async (req, res, next) => {
    const filter = req.body.filter || {};
    const result = await Model.deleteMany(filter);

    sendResponse(res, 200, `${result.deletedCount} documents deleted successfully`, {
      deletedCount: result.deletedCount,
    });
  });

/**
 * @param {import("../types/routes.js").FactoryOptions["softDelete"]} options
 */
const softDeleteOne = (Model, options = {}) =>
  catchAsync(async (req, res, next) => {
    const { deleteField = "isActive", deleteValue = false, response = false } = options;

    let query = Model.findByIdAndUpdate(req.params.id, { [deleteField]: deleteValue }, { new: response });
    if (response) query = query.select(deleteField).lean();
    const doc = await query;

    if (!doc) {
      throw new AppError("No document found with that ID", 404);
    }

    sendResponse(res, 200, "Document modified successfully", response ? doc : null);
  });

/**
 * @param {import("../types/routes.js").FactoryOptions["restore"]} options
 */
const restoreOne = (Model, options = {}) =>
  catchAsync(async (req, res, next) => {
    const { deleteField = "isActive", restoreValue = true, response = true } = options;

    let query = Model.findByIdAndUpdate(req.params.id, { [deleteField]: restoreValue }, { new: response });
    if (response) query = query.select(deleteField).lean();
    const doc = await query;

    if (!doc) {
      throw new AppError("No document found with that ID", 404);
    }

    sendResponse(res, 200, "Document modified successfully", response ? doc : null);
  });

/**
 * @param {import("../types/routes.js").FactoryOptions["count"]} options
 */
const countDocuments = (Model, options = {}) =>
  catchAsync(async (req, res, next) => {
    const queryObj = qs.parse(req._parsedUrl.query);
    const excludedFields = ["page", "sort", "limit", "fields", "populate"];
    excludedFields.forEach(el => delete queryObj[el]);

    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(/\b(gte|gt|lte|lt|ne|in|nin)\b/g, match => `$${match}`);

    const count = await Model.countDocuments(JSON.parse(queryStr));

    sendResponse(res, 200, "Document count retrieved successfully", { count });
  });

/**
 * @param {import("../types/routes.js").FactoryOptions["aggregate"]} options
 */
const aggregateData = (Model, options = {}) =>
  catchAsync(async (req, res, next) => {
    const { pipeline = [] } = options;

    const customPipeline = req.body.pipeline || pipeline;
    const result = await Model.aggregate(customPipeline);

    sendResponse(res, 200, "Aggregation completed successfully", result);
  });


export { createOne, getOne, updateOne, updateMany, deleteOne, deleteMany, softDeleteOne, restoreOne, countDocuments, aggregateData };
export * from "./handlers/getAll.js";
