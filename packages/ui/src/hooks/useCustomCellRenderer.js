import { useCallback } from "react";

/**
 * Custom hook to render table cells based on a renderMap.
 *
 * @param {Object} renderMap - An object mapping columnKey to render functions.
 * Each render function receives an object: { item, columnKey }.
 *
 * @returns {Function} renderCell - A function to render a cell given item and columnKey.
 */
export function useCustomCellRenderer(renderMap = {}, dependencyArray = []) {
  return useCallback(
    (item, columnKey) => {
      const customRenderer = renderMap[columnKey];
      const value = item[columnKey];

      if (typeof customRenderer === "function") {
        return customRenderer({ item, value });
      }

      return value;
    },
    [renderMap, ...dependencyArray]
  );
}
