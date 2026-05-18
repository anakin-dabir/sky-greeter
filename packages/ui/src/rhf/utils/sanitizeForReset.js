export function sanitizeForReset(defaultShape, newData) {
  if (typeof defaultShape !== "object" || defaultShape === null) return newData ?? defaultShape;

  if (Array.isArray(defaultShape)) {
    return Array.isArray(newData) ? [...newData] : [...defaultShape];
  }

  const sanitized = {};
  for (const key of Object.keys(defaultShape)) {
    sanitized[key] = sanitizeForReset(defaultShape[key], newData?.[key]);
  }

  for (const key of Object.keys(newData || {})) {
    if (!(key in sanitized)) sanitized[key] = newData[key];
  }

  return sanitized;
}
