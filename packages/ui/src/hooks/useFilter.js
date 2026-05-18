import { useMemo, useState } from "react";
import Fuse from "fuse.js";

export function useFilter({ items, keys = [] }) {
  const normalizedKeys = Array.isArray(keys) ? keys : [keys];
  const [filterValue, filterValueSet] = useState("");

  const fuse = useMemo(() => {
    return new Fuse(items, {
      keys: normalizedKeys,
      threshold: 0.3,
      ignoreLocation: true,
      includeScore: false,
      useExtendedSearch: true,
    });
  }, [items, normalizedKeys]);

  const filteredItems = useMemo(() => {
    if (!filterValue) return items;

    return fuse.search(filterValue).map(r => r.item);
  }, [filterValue, fuse]);

  return { filteredItems, filterValue, filterValueSet, hasSearchFilter: Boolean(filterValue) };
}
