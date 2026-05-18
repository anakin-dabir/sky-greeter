export const RESERVED_QUERY_KEYS = new Set(["page", "limit", "after", "cursor", "fields", "select", "populate", "sort", "order", "search", "searchIn"]);

const MONGO_OPS = new Set(["gte", "gt", "lte", "lt", "ne", "in", "nin", "eq"]);

function toMongoOperators(obj) {
  const result = {};
  for (const key of Object.keys(obj)) {
    if (MONGO_OPS.has(key)) {
      const val = obj[key];
      result[`$${key}`] = key === "in" || key === "nin" ? (typeof val === "string" ? val.split(",") : val) : val;
    }
  }
  return Object.keys(result).length ? result : null;
}

export function parseFilterOperators(query, ignoreKeys = []) {
  const filter = {};
  const ignored = new Set(ignoreKeys);

  for (const rawKey in query) {
    if (RESERVED_QUERY_KEYS.has(rawKey) || ignored.has(rawKey)) continue;

    const value = query[rawKey];
    if (value === undefined || value === null || value === "") continue;

    // Handle qs-parsed nested operator objects: { createdAt: { gte: "...", lte: "..." } }
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      const ops = toMongoOperators(value);
      if (ops) {
        filter[rawKey] = ops;
        continue;
      }
    }

    // Handle legacy bracket-notation strings: "createdAt[gte]"
    const m = rawKey.match(/(.+)\[(\$?)(gte|gt|lte|lt|ne|in|nin|eq)\]$/);
    if (m) {
      const field = m[1];
      const op = `$${m[3]}`;
      if (!filter[field]) filter[field] = {};
      filter[field][op] = op === "$in" || op === "$nin" ? (typeof value === "string" ? value.split(",") : value) : value;
      continue;
    }

    filter[rawKey] = value;
  }

  return filter;
}
