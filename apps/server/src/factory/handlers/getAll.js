import { AppError, catchAsync } from "../../response/index.js";
import { buildPopulate } from "../utils/buildPopulate.js";
import { buildProjection } from "../utils/buildProjection.js";
import { parseFilterOperators } from "../utils/parseFilterOperators.js";

/**
 * @param {import("../../types/routes.js").FactoryOptions["getAll"]} factoryOptions
 */
export const getAll = (Model, factoryOptions) =>
  catchAsync(async (req, res) => {
    const options = typeof factoryOptions === "function" ? factoryOptions(req.user, req.sessionId, req.query) : factoryOptions;
    let { select, populate, sort, filter, pagination, limit = 10, $customPipeline = [], ignoreQueryKeys = [] } = options;
    limit = parseInt(req.query.limit || limit, 10);

    const parsedFilters = parseFilterOperators(req.query, ignoreQueryKeys);
    const match = { ...filter, ...parsedFilters };

    const matchStage = { $match: match };
    const remainingStages = [...buildPopulate(populate), ...$customPipeline, ...buildProjection(select)];

    let meta = {};
    let docs = [];

    if (pagination === "cursor") {
      sort = sort || { createdAt: -1 };
      const pipeline = cursorPagination(matchStage, { after: req.query.after || null, limit, sort }, remainingStages);

      const result = await Model.aggregate(pipeline);
      docs = result;

      const hasMore = docs.length > limit;
      const sliced = hasMore ? docs.slice(0, -1) : docs;

      const last = sliced[sliced.length - 1];
      const nextCursor = hasMore && last ? getFieldValue(last, Object.keys(sort)[0]) : null;

      meta = {
        hasMore,
        nextCursor,
      };

      return res.json({
        status: "success",
        data: sliced,
        meta,
      });
    } else if (pagination === "numeric") {
      const page = parseInt(req.query.page || "1", 10);
      const isFiltering = Object.keys(match).length > 0;

      const countPromise = isFiltering ? Model.countDocuments(match) : Model.estimatedDocumentCount();

      const pipeline = numericPagination(matchStage, { page, limit, sort }, remainingStages);

      const [totalCount, resultDocs] = await Promise.all([countPromise, Model.aggregate(pipeline)]);
      docs = resultDocs;
      const total = totalCount;

      meta = {
        currentPage: page,
        totalPages: Math.ceil(total / limit) || 1,
        totalDocuments: total,
        hasNextPage: page < (Math.ceil(total / limit) || 1),
        hasPrevPage: page > 1,
        skip: (page - 1) * limit,
      };

      return res.json({
        status: "success",
        data: docs,
        meta,
      });
    }

    const pipeline = [matchStage];
    if (sort) pipeline.push({ $sort: sort });
    pipeline.push(...remainingStages);

    docs = await Model.aggregate(pipeline);

    return res.json({
      status: "success",
      data: docs,
    });
  });

function cursorPagination(matchStage, options, remainingStages) {
  let pipeline = [matchStage];
  const { sort, limit, after } = options;
  const [[field, direction]] = Object.entries(sort);

  if (after) {
    pipeline.push({
      $match: {
        [field]: { [direction === 1 ? "$gt" : "$lt"]: after },
      },
    });
  }

  const sortWithTiebreaker = { ...sort, _id: direction };
  pipeline.push({ $sort: sortWithTiebreaker });
  pipeline.push({ $limit: limit + 1 });
  pipeline.push(...remainingStages);

  return pipeline;
}

function numericPagination(matchStage, options, remainingStages) {
  const pipeline = [matchStage];
  const { page, limit, sort } = options;
  const skip = (page - 1) * limit;
  if (sort) pipeline.push({ $sort: sort });
  pipeline.push({ $skip: skip });
  pipeline.push({ $limit: limit });
  pipeline.push(...remainingStages);

  return pipeline;
}

function getFieldValue(doc, path) {
  if (!doc || !path) return undefined;
  return path.split(".").reduce((acc, key) => {
    if (acc && Object.prototype.hasOwnProperty.call(acc, key)) return acc[key];
    return undefined;
  }, doc);
}
