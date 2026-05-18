import { fetchBaseQuery, BaseQueryFn, FetchArgs, FetchBaseQueryError } from "@reduxjs/toolkit/query/react";
import { Mutex } from "async-mutex";
import * as SecureStore from "expo-secure-store";
import Toast from "react-native-toast-message";
import { setAccessToken, optionLoadingReducer } from "@ui/store/slice";
import { getCustomUserAgent } from "@/utils";
import { RootState } from "@/store";
import { logoutThunk } from "@/hooks/thunk/logoutThunk";
import { API_URL } from "@/constants/env";

const mutex = new Mutex();

const baseQuery = fetchBaseQuery({
  baseUrl: API_URL.BASE,
  prepareHeaders: async (headers, { getState, endpoint }) => {
    const userAgent = getCustomUserAgent();
    headers.set("user-agent", userAgent);
    if (endpoint === "refreshToken" || endpoint === "logout") {
      const refreshToken = await SecureStore.getItemAsync("refreshToken");
      if (refreshToken) headers.set("authorization", `Bearer ${refreshToken}`);
    } else {
      const token = (getState() as RootState).auth.accessToken;
      if (token) headers.set("authorization", `Bearer ${token}`);
    }
    return headers;
  },
});

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const MAX_RETRY_429 = 3;
const getRetryDelay = (attempt: number) => Math.pow(2, attempt) * 1000;

export const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (args, api, extraOptions, retryAttempt = 0) => {
  await mutex.waitForUnlock();
  let result = await baseQuery(args, api, extraOptions);

  if (result.error?.status === 403) {
    api.dispatch(logoutThunk());
  } else if (result.error?.status === 401) {
    if (!mutex.isLocked()) {
      const release = await mutex.acquire();
      try {
        api.dispatch(optionLoadingReducer(true));
        const refreshToken = await SecureStore.getItemAsync("refreshToken");
        if (!refreshToken) throw new Error("No refresh token found");
        let response = await baseQuery({ url: "/auth/app/session/refresh", method: "POST" }, { ...api, endpoint: "refreshToken" }, extraOptions);
        if (response?.data) {
          const data = response.data as any;
          api.dispatch(setAccessToken(data.data.accessToken));
          result = await baseQuery(args, api, extraOptions);
        } else {
          api.dispatch(logoutThunk());
        }
      } catch (err) {
        api.dispatch(logoutThunk());
      } finally {
        api.dispatch(optionLoadingReducer(false));
        release();
      }
    } else {
      await mutex.waitForUnlock();
      result = await baseQuery(args, api, extraOptions);
    }
  }

  // @ts-ignore
  else if (result.error?.originalStatus === 429) {
    // if (!retryAttempt) { Toast.show({ type: "error", text1: "Rate limit hit, retrying..." })}

    if (retryAttempt < MAX_RETRY_429) {
      const waitTime = getRetryDelay(retryAttempt);
      await delay(waitTime);
      // @ts-ignore
      result = await baseQueryWithReauth(args, api, extraOptions, retryAttempt + 1);
    }
  }

  return result;
};
