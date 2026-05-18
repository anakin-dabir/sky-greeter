import { apiUtil } from "@/api/index";
import { AppDispatch } from "@/store";
import * as SecureStore from "expo-secure-store";

export const logoutThunk = () => async (dispatch: AppDispatch) => {
  dispatch(apiUtil.resetApiState());
  dispatch({ type: "auth/logoutReducer" });
  try {
    await SecureStore.deleteItemAsync("refreshToken");
  } catch (error) {
    console.warn("Failed to delete refresh token:", error);
  }
};
