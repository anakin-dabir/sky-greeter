export function extractModifiedFields(values, dirty) {
  if (dirty === true) {
    return values;
  }

  if (typeof dirty === "object" && dirty !== null) {
    if (Array.isArray(dirty)) {
      return dirty.map((d, i) => extractModifiedFields(values[i], d));
    } else {
      return Object.keys(dirty).reduce((acc, key) => {
        const extracted = extractModifiedFields(values[key], dirty[key]);
        if (extracted !== undefined) {
          acc[key] = extracted;
        }
        return acc;
      }, {});
    }
  }

  return undefined;
}
