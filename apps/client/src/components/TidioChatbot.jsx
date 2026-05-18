import { useEffect } from "react";

export const openTidioChat = () => {
  if (typeof window === "undefined") return false;
  if (!window.tidioChatApi?.open) return false;

  window.tidioChatApi.open();
  return true;
};

export const TidioChatbot = () => {
  useEffect(() => {
    if (document.getElementById("tidio-script")) return;

    const script = document.createElement("script");
    script.src = "//code.tidio.co/dtl76ehlstvkvkmbulihnohjb9dldsoz.js";
    script.async = true;
    script.id = "tidio-script";
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  return null;
};
