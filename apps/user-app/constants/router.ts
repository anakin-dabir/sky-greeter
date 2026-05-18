import { NativeStackScreenOptions } from "@/types";

export const SCREEN_OPTIONS: Record<"DEFAULT" | "ANIMATION", NativeStackScreenOptions> = {
  DEFAULT: {
    animation: "ios_from_right",
    headerShown: false,
  },
  ANIMATION: {
    animation: "ios_from_right",
  },
};
