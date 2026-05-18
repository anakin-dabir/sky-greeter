import { toast } from "@/components/Toast";
import * as WebBrowser from "expo-web-browser";
import { useCallback } from "react";

export const useExternalLink = () => {
  const openLink = useCallback(async (url: string) => {
    try {
      if (!url || !url.startsWith("http")) {
        toast.error("The URL provided is not valid.", "Invalid Link");
        return;
      }

      await WebBrowser.openBrowserAsync(url, {
        controlsColor: "#0F172A",
        toolbarColor: "#F8FAFC",
        showTitle: true,
      });
    } catch (error) {
      toast.error("Error", "Could not open the browser.");
    }
  }, []);

  return { openLink };
};
