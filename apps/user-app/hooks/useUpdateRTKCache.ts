import merge from "lodash.merge";
import { apiUtil } from "@/api/index";
import { useAppDispatch } from "./redux";

interface EntityWithId {
  _id: string;
  [key: string]: any;
}

interface UpdateOperations<T> {
  add?: T;
  appendMany?: T[];
  remove?: string;
  update?: Partial<T> & { _id?: string };
  replace?: T | T[];
  updateAndReorder?: Partial<T> & { _id?: string };
  idempotentPrepend?: Partial<T> & { _id?: string };
  addAndSort?: { sortField?: string; item: Partial<T> };
}

type UpdateFn = (draft: any) => void;

export function useUpdateRTKCache() {
  const dispatch = useAppDispatch();

  const updateCache = <T extends EntityWithId>(endpointName: string, queryArgs: any, update: UpdateOperations<T> | UpdateFn, dataKey?: string) => {
    dispatch(
      // @ts-ignore - endpointName is dynamic, suppressing strict keyof check
      apiUtil.updateQueryData(endpointName, queryArgs, (draft: any) => {
        try {
          if (typeof update === "function") {
            update(draft);
            return;
          }

          // 2. Determine Target
          const target = dataKey ? draft?.data?.[dataKey] : draft?.data;

          if (!target) return;

          // 3. Array Operations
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

            if (update.appendMany) {
              target.push(...update.appendMany);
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

            if (update.remove) {
              const idx = target.findIndex((x: T) => x._id === update.remove);
              if (idx !== -1) target.splice(idx, 1);
              return;
            }

            if (update.update) {
              const { _id, ...fields } = update.update;
              const lookupId = _id;
              if (lookupId) {
                const idx = target.findIndex((x: T) => x._id === lookupId);
                if (idx !== -1) merge(target[idx], fields);
              }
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

          // 4. Object Operations
          if (typeof target === "object" && target !== null) {
            if (update.update) {
              merge(target, update.update);
              return;
            }

            if (update.replace) {
              if (dataKey && draft.data) {
                draft.data[dataKey] = update.replace;
              } else {
                draft.data = update.replace;
              }
              return;
            }
          }
        } catch (err) {
          console.error("updateRTKCache error:", err);
        }
      })
    );
  };

  const seedCache = (endpointName: string, queryArgs: any, value: any) => {
    dispatch(
      // @ts-ignore - endpointName is dynamic, suppressing strict keyof check
      apiUtil.upsertQueryData(endpointName, queryArgs, value)
    );
  };

  return { updateCache, seedCache };
}
