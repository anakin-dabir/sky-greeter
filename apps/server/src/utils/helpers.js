/**
 * Flattens an object for Mongoose $set updates (Dot Notation).
 * Skips undefined values.
 * @param {Object} obj - The object to flatten
 * @param {string} [prefix] - Optional prefix (e.g. "passenger")
 */
export const toDotNotation = (obj, prefix = "") => {
  const result = {};

  Object.keys(obj || {}).forEach(key => {
    const value = obj[key];

    if (value === undefined) return;

    const newKey = prefix ? `${prefix}.${key}` : key;

    if (value && typeof value === "object" && !Array.isArray(value) && !(value instanceof Date)) {
      Object.assign(result, toDotNotation(value, newKey));
    } else {
      result[newKey] = value;
    }
  });

  return result;
};

/**
 * Converts flat keys (e.g., "user[0].name") back into nested objects/arrays.
 * @param {Object} flatBody - The req.body from Multer
 * @returns {Object} - Nested object
 */
export function unflattenBody(flatBody) {
  const result = {};
  for (const key in flatBody) {
    const keys = key.split(/[.[\]]+/).filter(Boolean);
    keys.reduce((acc, part, i) => {
      if (i === keys.length - 1) {
        acc[part] = flatBody[key];
      } else {
        const nextIsArray = !isNaN(keys[i + 1]);
        acc[part] = acc[part] || (nextIsArray ? [] : {});
      }
      return acc[part];
    }, result);
  }
  return result;
}
