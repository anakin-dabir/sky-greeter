import { configureStore, combineReducers } from "@reduxjs/toolkit";
import { persistReducer, persistStore } from "redux-persist";
import storage from "redux-persist/lib/storage";
import { api } from "../api";
import { authSlice, optionSlice, stateSlice, chatSlice, callSlice } from "./slice";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { getPersistConfig } from "redux-deep-persist";

const appReducer = combineReducers({
  [api.reducerPath]: api.reducer,
  auth: authSlice,
  option: optionSlice,
  common: stateSlice,
  chatQueue: chatSlice,
  call: callSlice,
});

const rootReducer = (state, action) => {
  if (action.type === "auth/logoutReducer") {
    // state = { common: state.common };
    state = undefined;
  }

  return appReducer(state, action);
};

const persistConfig = getPersistConfig({
  key: "root",
  storage,
  whitelist: ["auth.user", "auth.sessionInvalid", "chatQueue"],
  rootReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

const store = configureStore({
  reducer: persistedReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: false,
    }).concat(api.middleware),
});

const persistor = persistStore(store);

export { Provider, PersistGate, store, persistor };
export * from "./slice";
