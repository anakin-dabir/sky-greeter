import { useDispatch } from "react-redux";
import merge from "lodash.merge";
import { apiUtil } from "../api";

export function useUpdateRTKCache() {
  const dispatch = useDispatch();

  /**
   * @param {string} endpointName - RTK Query endpoint name (e.g. "getBookings").
   * @param {any} queryArgs - Arguments originally passed to the query.
   * @param {Record<"idempotentPrepend" | "add" | "update" | "remove" | "replace" | "updateAndReorder" | "appendMany" | "prependMany" | "addAndSort", any> | ((draft: any) => void)} update - Update instructions.
   * @param {string} [dataKey] - Optional nested key inside draft.data.
   */
  const updateCache = (endpointName, queryArgs, update, dataKey) => {
    dispatch(
      apiUtil.updateQueryData(endpointName, queryArgs, draft => {
        try {
          if (typeof update === "function") {
            update(draft);
            return;
          }

          const target = dataKey ? draft?.data?.[dataKey] : draft?.data;

          if (Array.isArray(target)) {
            if (update.idempotentPrepend) {
              const { _id } = update.idempotentPrepend;
              const exists = target.some(x => x._id === _id);

              if (!exists) target.unshift(update.idempotentPrepend);
              return;
            }

            if (update.add) {
              target.unshift(update.add);
              return;
            }

            if (update.prependMany) {
              target.unshift(...update.prependMany);
              return;
            }

            if (update.appendMany) {
              target.push(...update.appendMany);
              return;
            }

            if (update.remove) {
              const idx = target.findIndex(x => x._id === update.remove);
              if (idx !== -1) target.splice(idx, 1);
              return;
            }

            if (update.addAndSort) {
              const { item, sortField = "createdAt" } = update.addAndSort;
              target.push(item);
              target.sort((a, b) => {
                const valA = a[sortField];
                const valB = b[sortField];

                if (valA > valB) return -1;
                if (valA < valB) return 1;
                return 0;
              });

              return;
            }

            if (update.update) {
              const { _id, ...fields } = update.update;
              const idx = target.findIndex(x => x._id === _id);
              if (idx !== -1) merge(target[idx], fields);
              return;
            }

            if (update.updateAndReorder) {
              const { _id, ...fields } = update.updateAndReorder;
              const idx = target.findIndex(x => x._id === _id);

              if (idx !== -1) {
                merge(target[idx], fields);
                if (idx > 0) {
                  const [item] = target.splice(idx, 1);
                  target.unshift(item);
                }
              } else {
                target.unshift(update.updateAndReorder);
              }
              return;
            }

            return;
          }

          if (typeof target === "object" && target !== null) {
            if (update.update) {
              merge(target, update.update);
              return;
            }

            if (update.replace) {
              if (dataKey) draft.data[dataKey] = update.replace;
              else draft.data = update.replace;
              return;
            }

            return;
          }
        } catch (err) {
          console.error("updateRTKCache:", err);
        }
      })
    );
  };

  /**
   * This creates the cache entry if it doesn't exist yet.
   * * @param {string} endpointName - e.g. "getConversationById"
   * @param {any} queryArgs - e.g. { conversationId: "123" }
   * @param {any} value - The full data object to insert
   */
  const seedCache = (endpointName, queryArgs, value) => {
    dispatch(apiUtil.upsertQueryData(endpointName, queryArgs, value));
  };

  return { updateCache, seedCache };
}
