import { useDerivedValue, withSpring } from "react-native-reanimated";
import { useReanimatedKeyboardAnimation } from "react-native-keyboard-controller";

const SPRING_CONFIG = {
  damping: 50,
  stiffness: 500,
  mass: 3,
};

export function useSmoothKeyboard() {
  const { height } = useReanimatedKeyboardAnimation();

  return useDerivedValue(() => {
    const targetHeight = Math.abs(height.value);
    return withSpring(targetHeight, SPRING_CONFIG);
  });
}
