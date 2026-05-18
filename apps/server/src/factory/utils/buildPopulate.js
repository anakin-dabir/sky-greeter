import { buildProjection } from "./buildProjection.js";

/**
 * @typedef {import("../../types/routes.js").Populate} Populate
 */
/**
 * @param {Array<Populate> | Populate | undefined | null} populate
 * @returns {Object[]}
 */
export function buildPopulate(populate) {
  if (!populate) return [];

  if (Array.isArray(populate)) {
    if (populate.length === 0) return [];
    return populate.flatMap(buildOnePopulate);
  }

  if (typeof populate === "object" && populate !== null) {
    return buildOnePopulate(populate);
  }

  return [];
}

/**
 * @param {Populate} pop
 * @returns {Object[]}
 */
function buildOnePopulate(pop) {
  if (!pop.path || !pop.from) return [];

  const pipeline = [...buildProjection(pop.select)];

  return [
    {
      $lookup: {
        from: pop.from,
        localField: pop.path,
        foreignField: pop?.foreignField || "_id",
        pipeline,
        as: pop?.as || pop.path,
      },
    },
    ...(pop.isArray
      ? []
      : [
          {
            $unwind: {
              path: `$${pop.path}`,
              preserveNullAndEmptyArrays: true,
            },
          },
        ]),
  ];
}
