import Toast from "react-native-toast-message";

const COMMON_PROPS: any = {
  text1Style: {
    fontFamily: "DMSans-Medium",
    fontWeight: "500",
  },
  text2Style: {
    fontFamily: "DMSans-Regular",
    fontSize: 12,
  },
  visibilityTime: 2000,
};

export const toast = {
  success: (message: string, title?: string, onPress?: () => void) => {
    Toast.show({
      type: "success",
      text1: title || "Success",
      text2: message,
      onPress,
      ...COMMON_PROPS,
    });
  },
  error: (message: string, title?: string, onPress?: () => void) => {
    Toast.show({
      type: "error",
      text1: title || "Error",
      text2: message,
      onPress,
      ...COMMON_PROPS,
    });
  },
};
