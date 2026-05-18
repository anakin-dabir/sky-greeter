/**
 * Applies pagination to a Mongoose query and returns pagination metadata
 * @param {import('mongoose').Query} query - Mongoose query object
 * @param {Object} options - Pagination options
 * @param {number} options.page - Current page number (from req.query.page)
 * @param {number} options.limit - Items per page (from req.query.limit)
 * @param {number} options.defaultLimit - Default limit if not provided
 * @param {import('mongoose').Model} Model - Mongoose model for counting total documents
 * @param {Object} countFilter - Filter object for counting total documents
 * @returns {Promise<{query: import('mongoose').Query, pagination: Object}>}
 */
export const applyPagination = async (query, options = {}) => {
  const { page: reqPage, limit: reqLimit, defaultLimit = 100, Model, countFilter = {} } = options;

  const page = Math.max(1, parseInt(reqPage) || 1);
  const limit = Math.max(1, parseInt(reqLimit) || defaultLimit);
  const skip = (page - 1) * limit;

  const paginatedQuery = query.skip(skip).limit(limit);

  const totalDocuments = await Model.countDocuments(countFilter);
  const totalPages = Math.ceil(totalDocuments / limit);
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;

  const pagination = {
    currentPage: page,
    totalPages,
    totalDocuments,
    limit,
    hasNextPage,
    hasPrevPage,
    nextPage: hasNextPage ? page + 1 : null,
    prevPage: hasPrevPage ? page - 1 : null,
    skip,
    results: 0,
  };

  return {
    query: paginatedQuery,
    pagination,
  };
};

/**
 * Formats paginated response data
 * @param {Array} docs - Query results
 * @param {Object} pagination - Pagination metadata from applyPagination
 * @returns {Object} Formatted response with data and pagination
 */
export const formatPaginatedResponse = (docs, pagination) => {
  return {
    results: docs.length,
    pagination: {
      ...pagination,
      results: docs.length,
    },
    data: docs,
  };
};

/**
 * Simple pagination utility for basic use cases
 * @param {import('mongoose').Query} query - Mongoose query
 * @param {Object} req - Express request object
 * @param {import('mongoose').Model} Model - Mongoose model
 * @param {Object} countFilter - Filter for counting
 * @param {number} defaultLimit - Default limit
 * @returns {Promise<Object>} Paginated response
 */
export const paginateQuery = async (query, req, Model, countFilter = {}, defaultLimit = 100) => {
  const { query: paginatedQuery, pagination } = await applyPagination(query, {
    page: req.query.page,
    limit: req.query.limit,
    defaultLimit,
    Model,
    countFilter,
  });

  const docs = await paginatedQuery;
  return formatPaginatedResponse(docs, pagination);
};

/**
 * Cursor-based infinite pagination
 *
 * @param {import("mongoose").Query} query - base mongoose query without pagination
 * @param {Object} options
 * @param {string} options.after - cursor string (_id or any indexed field)
 * @param {number} options.limit - number of items to load
 * @param {string} options.cursorField - field used for pagination (default _id)
 * @param {string} options.sort - used for sorting (default -1 = newest to oldest)
 * @returns {Promise<{ data, nextCursor, hasMore }>}
 */
export async function applyInfinitePagination(query, options = {}) {
  const { after = null, limit = 20, cursorField = "createdAt", sort = -1 } = options;

  let mongoQuery = query;

  if (after) {
    mongoQuery = mongoQuery.find({
      [cursorField]: { $lt: new Date(after) },
    });
  }

  const docs = await mongoQuery.sort({ [cursorField]: sort }).limit(limit + 1);

  const hasMore = docs.length > limit;
  const data = hasMore ? docs.slice(0, -1) : docs;

  const nextCursor = hasMore ? data[data.length - 1][cursorField] : null;

  return {
    data,
    nextCursor,
    hasMore,
  };
}

export const formatInfiniteResponse = (data, nextCursor, hasMore) => ({
  results: data.length,
  nextCursor,
  hasMore,
  data,
});
