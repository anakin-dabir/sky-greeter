import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "./redux";
import { loginReducer, setAccessToken, setLoading } from "@ui/store/slice";
import { useMeQuery, useRefreshTokenMutation } from "@/api/index";
import { jwtDecode } from "jwt-decode";
import { logoutThunk } from "./thunk/logoutThunk";

export function useAuth() {
  const dispatch = useAppDispatch();
  const { user, accessToken, sessionValid, sessionInvalid } = useAppSelector(state => state.auth);

  let isTokenExpired = false;
  if (accessToken) {
    try {
      const decoded: any = jwtDecode(accessToken);
      const currentTime = Date.now() / 1000;
      if (decoded.exp < currentTime + 10) {
        isTokenExpired = true;
      }
    } catch (e) {
      isTokenExpired = true;
    }
  }

  const [refresh, { isLoading: isRefreshing }] = useRefreshTokenMutation();

  const shouldSkipMe = !accessToken || sessionInvalid || sessionValid || isTokenExpired;

  const { data, isLoading, isFetching } = useMeQuery(undefined, {
    skip: shouldSkipMe,
    refetchOnMountOrArgChange: true,
  });

  useEffect(() => {
    if (data?.data) {
      dispatch(
        loginReducer({
          user: data.data,
        })
      );
    }
  }, [data, dispatch]);

  useEffect(() => {
    if (accessToken && isTokenExpired && !sessionInvalid) {
      const performRefresh = async () => {
        try {
          const result = await refresh().unwrap();
          if (result?.data?.accessToken) dispatch(setAccessToken(result.data.accessToken));
        } catch (err) {
          dispatch(logoutThunk());
        }
      };
      performRefresh();
    }
  }, [accessToken, isTokenExpired, sessionInvalid, dispatch, refresh, user]);

  const isAuthLoading = isLoading || isFetching || isRefreshing || (!!accessToken && !user);

  return {
    user,
    isAuthenticated: sessionValid,
    isLoading: isAuthLoading,
  };
}
