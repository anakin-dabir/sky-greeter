// @ts-check
import { ROLE_GROUPS } from "@worldwidegreeter/config";

/**
 * Resolve role-based factory options for a given controller method.
 * Allows configs to be static objects or functions that receive the user.
 * * @template {import("../../types/routes.js").ControllerMethod} M
 * @param {M} method
 * @param {import("../../types/routes.js").RoleConfigMap<M>} configs
 * @returns {(user: {role: import("../../types/routes.js").Roles}) => import("../../types/routes.js").FactoryOptionsFor<M>}
 */
export function defineFactoryOptions(method, configs) {
  return (user, sessionId, queryParams) => {
    const role = user.role;
    const category = Object.keys(ROLE_GROUPS).find(cat => ROLE_GROUPS[cat].includes(role));

    const resolve = configEntry => {
      if (typeof configEntry === "function") {
        return configEntry(user, queryParams);
      }
      return configEntry || {};
    };

    const categoryConfig = category ? resolve(configs[category]) : {};
    const defaultConfig = resolve(configs.default);

    return {
      ...defaultConfig,
      ...categoryConfig,
    };
  };
}
