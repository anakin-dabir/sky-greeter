/**
 * @param {string | string[] | Object.<string,1|0>} select
 * @returns {Object[]}  // array of pipeline stages
 */
export function buildProjection(select) {
  if (!select) return [];

  let proj = null;

  if (typeof select === "string") {
    proj = {};
    select
      .split(/[\s,]+/)
      .filter(Boolean)
      .forEach(token => {
        if (token.startsWith("-")) {
          proj[token.slice(1)] = 0;
        } else {
          proj[token] = 1;
        }
      });
  } else if (Array.isArray(select)) {
    proj = {};
    for (const field of select) {
      if (typeof field === "string" && field.trim()) {
        proj[field.trim()] = 1;
      }
    }
  } else if (typeof select === "object") {
    proj = { ...select };
  }

  if (!proj || Object.keys(proj).length === 0) return [];

  if (!("_id" in proj)) proj._id = 1;

  return [{ $project: proj }];
}
