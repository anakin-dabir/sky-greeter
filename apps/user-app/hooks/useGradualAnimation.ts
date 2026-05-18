import { useReanimatedKeyboardAnimation } from "react-native-keyboard-controller";
import { useAnimatedStyle } from "react-native-reanimated";

export const useGradualAnimation = () => {
  const { height, progress } = useReanimatedKeyboardAnimation();
  const fakeView = useAnimatedStyle(() => {
    return {
      height: Math.abs(height.value),
    };
  }, []);

  const input = useAnimatedStyle(() => {
    return {
      bottom: Math.abs(height.value),
    };
  });

  return { height, fakeView, input };
};
