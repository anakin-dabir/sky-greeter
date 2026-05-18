import qs from "qs";

/**
 * @param {import('mongoose').Model} Model - Mongoose model
 * @param {import('express').Request} req - Express request
 * @param {Object} options - Additional options
 * @param {string} [options.defaultSort='-createdAt']
 * @param {Object} [options.defaultFilter={}]
 * @param {string} [options.selectFields]
 * @param {Object|Array} [options.populateOptions]
 * @returns {{query: import('mongoose').Query, filterObj: object}} Mongoose query ready to execute
 */
export const buildQuery = (Model, req, options = {}) => {
  const { defaultSort = "-createdAt", defaultFilter = {}, selectFields, populateOptions } = options;

  const queryObj = qs.parse(req._parsedUrl?.query || "");
  const excludedFields = ["page", "sort", "limit", "fields", "populate"];
  excludedFields.forEach(el => delete queryObj[el]);

  let queryStr = JSON.stringify(queryObj);
  queryStr = queryStr.replace(/\b(gte|gt|lte|lt|ne|in|nin)\b/g, match => `$${match}`);
  const filterObj = { ...defaultFilter, ...JSON.parse(queryStr) };

  let query = Model.find(filterObj);

  if (req.query.fields) {
    query = query.select(req.query.fields.split(",").join(" "));
  } else if (selectFields) {
    query = query.select(selectFields);
  } else {
    query = query.select("-__v");
  }

  if (req.query.populate) {
    const populateFields = req.query.populate.split(";");
    populateFields.forEach(field => {
      const [path, select] = field.split(":");
      query = select ? query.populate(path.trim(), select.split(",").join(" ")) : query.populate(path.trim());
    });
  } else if (populateOptions) {
    query = query.populate(populateOptions);
  }

  if (req.query.sort) {
    query = query.sort(req.query.sort.split(",").join(" "));
  } else {
    query = query.sort(defaultSort);
  }

  return { query, filterObj };
};

/**
 * @param {import('mongoose').Query} query - Mongoose query
 * @param {import('express').Request} req - Express request
 * @param {Object} options - Additional options
 * @param {string} [options.selectFields]
 * @param {Object|Array} [options.populateOptions]
 * @returns {import('mongoose').Query} Mongoose query ready to execute
 */
export const applyQueryModifiers = (query, req, options = {}) => {
  const { selectFields, populateOptions } = options;

  if (req.query.fields) {
    query = query.select(req.query.fields.split(",").join(" "));
  } else if (selectFields) {
    query = query.select(selectFields);
  } else {
    query = query.select("-__v");
  }

  if (req.query.populate) {
    const populateFields = req.query.populate.split(";");
    populateFields.forEach(field => {
      const [path, select] = field.split(":");
      query = select ? query.populate(path.trim(), select.split(",").join(" ")) : query.populate(path.trim());
    });
  } else if (populateOptions) {
    query = query.populate(populateOptions);
  }

  return query;
};
