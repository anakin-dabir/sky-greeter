import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { BrowserRouter } from "react-router";
import { Provider, PersistGate, persistor, store } from "@ui/store";
import { ToastProvider, LockLoader, NotificationProvider, PreferencesSync } from "@ui/components";
import "./index.css";
import "@ui/i18n";

ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <PreferencesSync />
        <ToastProvider />
        <NotificationProvider />
        <LockLoader />
        <App />
      </PersistGate>
    </Provider>
  </BrowserRouter>
);
