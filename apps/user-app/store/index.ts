// import { setupListeners } from "@reduxjs/toolkit/query";
import { configureStore, combineReducers } from "@reduxjs/toolkit";
import { persistReducer, persistStore } from "redux-persist";
import { api } from "@/api";
import { reduxStorage } from "./mmkv";
import { authSlice, optionSlice, stateSlice, chatSlice, callSlice } from "@ui/store/slice";
import { getPersistConfig } from "redux-deep-persist";
import geoSlice from "./slices/geo.slice";

const appReducer = combineReducers({
  [api.reducerPath]: api.reducer,
  auth: authSlice,
  option: optionSlice,
  common: stateSlice,
  chatQueue: chatSlice,
  call: callSlice,
  geo: geoSlice,
});

const rootReducer = (state: any, action: any) => {
  if (action.type === "auth/logoutReducer") {
    // state = { common: state.common };
    state = undefined;
  }

  return appReducer(state, action);
};

const persistConfig = getPersistConfig({
  key: "root",
  storage: reduxStorage,
  whitelist: ["auth.user", "auth.accessToken", "auth.sessionInvalid", "chatQueue", "geo"],
  rootReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: getDefaultMiddleware =>
    // @ts-ignore
    getDefaultMiddleware({
      serializableCheck: false,
    }).concat(api.middleware),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;
