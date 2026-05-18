import { useDispatch } from "react-redux";
import { apiUtil, useLogoutMutation } from "../api";
import { callApi } from "../utils";
import Cookies from "js-cookie";

export function useLogout() {
  const [logoutFn, { isLoading }] = useLogoutMutation();
  const dispatch = useDispatch();

  const logout = async () => {
    await callApi(logoutFn, null, { success: "User logged out successfuly", error: "User logged out successfuly" }, null, () => {
      dispatch(logoutThunk());
    });
  };

  return { logout, isLoading };
}

export const logoutThunk = () => dispatch => {
  dispatch({ type: "auth/logoutReducer" });
  localStorage.clear();
  Cookies.remove("accessToken");
};
