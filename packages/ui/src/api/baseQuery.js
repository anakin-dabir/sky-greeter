import toast from "react-hot-toast";
import { API_URL } from "../../../config";
import { optionLoadingReducer } from "../store/slice";
import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { Mutex } from "async-mutex";
import { logoutThunk } from "../hooks";

const mutex = new Mutex();

const baseQuery = fetchBaseQuery({
  baseUrl: API_URL.BASE,
  credentials: "include",
  prepareHeaders: (headers, { getState }) => {
    // Add any custom headers if needed
    headers.set('Accept', 'application/json');
    headers.set('Content-Type', 'application/json');
    return headers;
  },
});

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

const MAX_RETRY_429 = 3;

const getRetryDelay = attempt => Math.pow(2, attempt) * 1000;

export const baseQueryWithReauth = async (args, api, extraOptions, retryAttempt = 0) => {
  await mutex.waitForUnlock();

  let result = await baseQuery(args, api, extraOptions);

  if (result?.error?.status === 403) {
    api.dispatch(logoutThunk());
  } else if (result?.error?.status === 401) {
    if (!mutex.isLocked()) {
      const release = await mutex.acquire();
      try {
        api.dispatch(optionLoadingReducer(true));
        const refreshResult = await baseQuery({ method: "POST", url: "/auth/session/refresh" }, api, extraOptions);
        if (refreshResult?.data) {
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
  } else if (result?.error?.originalStatus === 429) {
    if (!retryAttempt) toast.error(result?.error?.data);
    if (retryAttempt < MAX_RETRY_429) {
      const waitTime = getRetryDelay(retryAttempt);
      console.warn(`[429] Rate limit hit. Retrying in ${waitTime}ms...`);
      await delay(waitTime);
      result = await baseQueryWithReauth(args, api, extraOptions, retryAttempt + 1);
    } else {
      console.error("[429] Max retry attempts reached.");
    }
  }

  return result;
};
