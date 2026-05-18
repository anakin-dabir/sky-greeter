import { useCallback } from "react";
import { BackHandler } from "react-native";
import { useRouter, Href, useFocusEffect } from "expo-router";

type BackHandlerConfig = {
  route?: Href;
  callback?: () => void;
  type?: "replace" | "push" | "navigate" | "back";
};

export function useBackHandler({ route, callback, type = "navigate" }: BackHandlerConfig = {}) {
  const router = useRouter();

  const onBackPress = useCallback(() => {
    callback?.();

    if (type === "back") {
      if (router.canGoBack()) {
        router.back();
      }
    } else if (route) {
      router[type](route);
    }

    return true;
  }, [route, callback, type, router]);

  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener("hardwareBackPress", onBackPress);
      return () => subscription.remove();
    }, [onBackPress])
  );
}
