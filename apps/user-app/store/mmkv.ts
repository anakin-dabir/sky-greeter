import { createMMKV } from "react-native-mmkv";
import { Storage } from "redux-persist";

export const storage = createMMKV({
  id: "app-storage",
  encryptionKey: "super-secret-key",
});

export const reduxStorage: Storage = {
  setItem: (key: string, value: string) => {
    storage.set(key, value);
    return Promise.resolve(true);
  },
  getItem: (key: string) => {
    const value = storage.getString(key);
    return Promise.resolve(value);
  },
  removeItem: (key: string) => {
    storage.remove(key);
    return Promise.resolve();
  },
};

export const STORAGE_KEYS = {
  HAS_SEEN_ONBOARDING: "has_seen_onboarding",
};
