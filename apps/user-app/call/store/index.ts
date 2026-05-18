import { storage } from "@/store/mmkv";
import { CALL_KEY, CALL_TIMEOUT } from "../constants";

export interface CallSession {
  roomId: string;
  callerInfo: any;
  status: string;
  isIdle: boolean;
}

export const CallStorage = {
  create: (payload: any) => {
    storage.set(CALL_KEY, JSON.stringify({ ...payload, timestamp: Date.now() }));
  },

  update: (payload: any) => {
    const data = CallStorage.get();
    if (data) {
      storage.set(CALL_KEY, JSON.stringify({ ...data, ...payload }));
    }
  },

  setIncoming: ({ roomId, caller }: { roomId: string; caller: any }) => {
    caller = typeof caller === "string" ? JSON.parse(caller) : caller;
    storage.set(
      CALL_KEY,
      JSON.stringify({
        roomId,
        callerInfo: caller,
        status: "INCOMING",
        isIdle: false,
        timestamp: Date.now(),
      })
    );
  },

  updateStatus: (status: string) => {
    const data = CallStorage.get();
    if (data) {
      const isIdle = ["IDLE", "ENDED", "BUSY", "DECLINED", "MISSED"].includes(status);
      storage.set(CALL_KEY, JSON.stringify({ ...data, status, isIdle }));
    }
  },

  get: (): CallSession | null => {
    const raw = storage.getString(CALL_KEY);
    if (!raw) return null;

    const data = JSON.parse(raw);

    if (data.status === "INCOMING" && Date.now() - data.timestamp > CALL_TIMEOUT) {
      return { ...data, status: "MISSED", isIdle: true };
    }

    return data;
  },

  clear: () => storage.remove(CALL_KEY),
};
