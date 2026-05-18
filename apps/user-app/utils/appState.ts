import { AppState, AppStateStatus } from "react-native";

let currentStatus: AppStateStatus = AppState.currentState;

AppState.addEventListener("change", nextState => {
  currentStatus = nextState;
});

export const AppStateTracker = {
  get current() {
    return currentStatus;
  },

  run: (action: (state: AppStateStatus) => void, targetState?: AppStateStatus) => {
    if (!targetState || currentStatus === targetState) {
      action(currentStatus);
    }
  },

  isActive: () => currentStatus === "active",
  isBackground: () => currentStatus === "background",
};
