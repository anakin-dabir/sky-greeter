import { storage } from "@/store/mmkv";

/**
 * Sync Selector for Persisted Redux State
 * @param slice The name of the reducer slice (e.g., 'auth', 'call')
 * @param key The specific property you want from that slice
 */
export const getSyncState = <T = any>(slice: string, key?: string): T | null => {
  try {
    const persistKey = `persist:root`;
    const data = storage.getString(persistKey);

    if (!data) return null;

    const root = JSON.parse(data);

    const sliceRaw = root[slice];
    if (!sliceRaw) return null;

    const sliceData = JSON.parse(sliceRaw);

    if (key) {
      return sliceData[key] as T;
    }
    return sliceData as T;
  } catch (error) {
    console.error(`MMKV Sync Error (${slice}.${key}):`, error);
    return null;
  }
};
