import { NativeModules, Platform } from "react-native";
const { CallControl } = NativeModules;

export function launchCall() {
  if (Platform.OS === "android" && CallControl) {
    CallControl.launchCallActivity({});
  }
}

export function closeCallScreen() {
  if (Platform.OS === "android" && CallControl) {
    CallControl.closeCallScreen();
  }
}
