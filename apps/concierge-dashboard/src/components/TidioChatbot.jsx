import { useEffect } from "react";

const TIDIO_SCRIPT_ID = "tidio-script";
const TIDIO_SRC = "//code.tidio.co/dtl76ehlstvkvkmbulihnohjb9dldsoz.js";
let shouldOpenWhenReady = false;

function tryOpenTidio() {
  if (typeof window === "undefined") return false;

  const api = window.tidioChatApi;
  if (!api?.open) return false;

  api.open();
  shouldOpenWhenReady = false;
  return true;
}

export function openTidioChat() {
  shouldOpenWhenReady = true;
  return tryOpenTidio();
}

export function TidioChatbot() {
  useEffect(() => {
    if (typeof document === "undefined") return undefined;

    let intervalId;

    const startOpenWatcher = () => {
      intervalId = window.setInterval(() => {
        if (!shouldOpenWhenReady) return;
        tryOpenTidio();
      }, 300);
    };

    if (document.getElementById(TIDIO_SCRIPT_ID)) {
      startOpenWatcher();
      return () => {
        if (intervalId) window.clearInterval(intervalId);
      };
    }

    const script = document.createElement("script");
    script.src = TIDIO_SRC;
    script.async = true;
    script.id = TIDIO_SCRIPT_ID;
    document.body.appendChild(script);
    startOpenWatcher();

    return () => {
      if (intervalId) window.clearInterval(intervalId);
      if (document.getElementById(TIDIO_SCRIPT_ID)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  return null;
}
