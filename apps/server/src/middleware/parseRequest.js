import { Types } from "mongoose";
import qs from "qs";

/**
 *
 * @typedef {string | Partial<Record<import("../types/routes.js").Roles, string>>} Inject
 * @param {"query" | "body" | "params"} target - request type
 * @param {import("zod").ZodSchema} schemas - Zod schemas
 *
 * @param {{injectCurrUserIdAs: Inject}} [inject] - Injection configuration
 */
export const parseRequest = (target, schema, inject = {}) => {
  return (req, res, next) => {
    try {
      const injectField = inject?.injectCurrUserIdAs;
      if (!injectField && !schema) return next();

      let input;

      if (target === "query") {
        // Express keeps bracket-notation keys flattened in req.query. Re-parse the raw query string
        // so validators can coerce filters like flight.dateTime[gte] into typed operator objects.
        input = qs.parse(req._parsedUrl?.query || "");
      } else {
        input = req[target] && typeof req[target] === "object" ? { ...req[target] } : {};
      }

      if (schema) {
        const result = schema.safeParse(input);
        if (!result.success) throw result.error;
        input = result.data;
      }

      if (injectField && req.user?._id) {
        const role = req.user.role;
        const userId = new Types.ObjectId(req.user._id);

        if (typeof injectField === "string") input[injectField] = userId;
        else if (injectField && typeof injectField === "object") {
          const fieldName = injectField[role];
          if (typeof fieldName === "string") input[fieldName] = userId;
        }
      }

      if (target === "query" && req[target] && input) Object.assign(req[target], input);
      else if (target === "body" || target === "params") req[target] = input;

      next();
    } catch (err) {
      next(err);
    }
  };
};
