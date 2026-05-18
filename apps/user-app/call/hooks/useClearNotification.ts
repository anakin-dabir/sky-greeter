import { useEffect } from "react";
import { clearNotification } from "../utils";

export function useClearNotification(roomId?: string) {
  useEffect(() => {
    if (!roomId) return;

    clearNotification(roomId);
  }, [roomId]);
}
