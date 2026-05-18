import { useRef, useState, useCallback } from "react";
import { View, Dimensions } from "react-native";
import { useReanimatedKeyboardAnimation } from "react-native-keyboard-controller";
import { useAnimatedStyle, useSharedValue } from "react-native-reanimated";

const { height: WINDOW_HEIGHT } = Dimensions.get("window");
const SAFE_TOP = 50;

export function useDropdown(dropdownHeight = 200, bottomTabHeight = 60, customWidth?: number) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<View>(null);

  const measurements = useSharedValue({ x: 0, y: 0, w: 0, h: 0 });
  const shouldAnimate = useSharedValue(false);
  const keyboard = useReanimatedKeyboardAnimation();

  const measure = useCallback(() => {
    return new Promise<void>(resolve => {
      if (!triggerRef.current) {
        resolve();
        return;
      }

      triggerRef.current.measure((_x, _y, width, height, pageX, pageY) => {
        const greaterVal = Math.max(customWidth, width);
        const smallVal = Math.min(customWidth, width);
        if (width || height) {
          measurements.value = {
            x: customWidth ? pageX - (greaterVal - smallVal) / 2 : pageX, // pageX + (greaterVal - smallVal) / 2 (if width is greater)
            y: pageY,
            w: customWidth || width,
            h: height,
          };
        }
        resolve();
      });
    });
  }, []);

  const open = useCallback(async () => {
    await measure();
    shouldAnimate.value = true;
    setIsOpen(true);
  }, [measure]);

  const close = useCallback(() => {
    shouldAnimate.value = false;
    setIsOpen(false);
  }, []);

  const toggle = useCallback(() => {
    if (isOpen) close();
    else open();
  }, [isOpen, open, close]);

  const animatedStyle = useAnimatedStyle(() => {
    if (!shouldAnimate.value) return { display: "none" };

    const layout = measurements.value;
    const keyboardH = Math.abs(keyboard.height.value);

    const isKeyboardOpen = keyboardH > 20;
    const bottomOffset = isKeyboardOpen ? 0 : bottomTabHeight;
    const visibleFloor = WINDOW_HEIGHT - keyboardH - bottomOffset;

    const naturalTop = layout.y + layout.h + 6;
    const pushedUpTop = visibleFloor - dropdownHeight;

    let finalTop = Math.min(naturalTop, pushedUpTop);
    finalTop = Math.max(finalTop, SAFE_TOP);

    const availableHeight = visibleFloor - finalTop;
    const finalHeight = Math.min(dropdownHeight, availableHeight);

    return {
      position: "absolute",
      left: layout.x,
      width: layout.w,
      top: finalTop,
      height: finalHeight,
      display: "flex",
    };
  });

  return {
    triggerRef,
    isOpen,
    toggle,
    close,
    animatedStyle,
  };
}
