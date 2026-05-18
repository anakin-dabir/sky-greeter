import { defaultSerializeQueryArgs } from "@reduxjs/toolkit/query";

export function cursor({ dataKey = "data", metaKey = "meta" } = {}) {
  return {
    serializeQueryArgs: ({ endpointName, queryArgs }) => {
      const { after, limit, ...filters } = queryArgs;
      return defaultSerializeQueryArgs({
        endpointName,
        queryArgs: filters,
      });
    },

    merge: (current, incoming, { arg }) => {
      if (!arg.after) {
        current[dataKey] = incoming[dataKey];
      } else {
        current[dataKey].push(...incoming[dataKey]);
      }
      current[metaKey] = incoming[metaKey];
    },

    forceRefetch({ currentArg, previousArg }) {
      if (!previousArg) return false;
      return currentArg.after !== previousArg.after;
    },
  };
}
