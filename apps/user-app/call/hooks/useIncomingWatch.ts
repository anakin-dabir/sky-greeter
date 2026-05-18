import { useEffect } from "react";
import { CALL_TIMEOUT } from "../constants";

export function useIncomingWatch({ status, roomId, handleStatusUpdate }) {
  useEffect(() => {
    let timer: NodeJS.Timeout;

    if (status === "INCOMING") {
      timer = setTimeout(() => {
        if (status === "INCOMING") {
          handleStatusUpdate({ status: "MISSED" });
        }
      }, CALL_TIMEOUT);
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [status, roomId]);
}
