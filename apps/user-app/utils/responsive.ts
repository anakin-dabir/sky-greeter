import { Dimensions, PixelRatio } from "react-native";

// Get device screen dimensions
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

// Base dimensions from standard iPhone X (used for scaling reference)
const BASE_WIDTH = 375;
const BASE_HEIGHT = 812;

/**
 * Returns width value scaled to screen width
 * @example wp(50) -> 50% of device width
 */
export const wp = (percentage: number): number =>
  (SCREEN_WIDTH * percentage) / 100;

/**
 * Returns height value scaled to screen height
 * @example hp(10) -> 10% of device height
 */
export const hp = (percentage: number): number =>
  (SCREEN_HEIGHT * percentage) / 100;

/**
 * Scales font size (and small UI elements) to match across screen DPIs
 * Ensures consistent look across phones, tablets, and high-density displays.
 */
export const normalize = (size: number): number => {
  const scale = SCREEN_WIDTH / BASE_WIDTH;
  const newSize = size * scale;
  return Math.round(PixelRatio.roundToNearestPixel(newSize));
};

/**
 * Optional — recompute on screen rotation (if your app supports landscape)
 */
export const screenDimensions = () => ({
  width: Dimensions.get("window").width,
  height: Dimensions.get("window").height,
});
