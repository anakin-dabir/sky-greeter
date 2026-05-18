/**
 * Builds query string from parameters object
 * Supports nested objects for MongoDB operators like createdAt[gte]
 * @param {Object} params - Parameters object
 * @returns {string} - Query string with leading ? or empty string
 */
export const buildQueryParams = (params = {}) => {
  const searchParams = new URLSearchParams();

  const addParam = (key, value, prefix = "") => {
    const fullKey = prefix ? `${prefix}[${key}]` : key;

    if (value !== undefined && value !== null && value !== "") {
      if (typeof value === "object" && !Array.isArray(value) && !(value instanceof Date)) {
        // Handle nested objects like { createdAt: { gte: '2024-01-01', lte: '2024-01-31' } }
        Object.entries(value).forEach(([nestedKey, nestedValue]) => {
          addParam(nestedKey, nestedValue, key);
        });
      } else if (Array.isArray(value)) {
        // Handle arrays like { status: ['PENDING', 'CUTTING'] }
        if (fullKey === "populate") {
          searchParams.append(fullKey, value.join(";"));
        } else {
          searchParams.append(fullKey, value.join(","));
        }
      } else {
        // Handle primitive values
        searchParams.append(fullKey, value.toString());
      }
    }
  };

  Object.entries(params).forEach(([key, value]) => {
    addParam(key, value);
  });

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : "";
};
