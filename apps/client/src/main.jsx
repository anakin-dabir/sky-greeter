import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { BrowserRouter } from "react-router";
import { Provider, PersistGate, persistor, store } from "@ui/store";
import { ToastProvider, LockLoader } from "@ui/components";
import { GoogleOAuthProvider } from "./pages/auth/providers/google-oauth-provider.jsx";
import "./index.css";
import "@ui/i18n";

ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <ToastProvider />
        <LockLoader />
        <GoogleOAuthProvider>
          <App />
        </GoogleOAuthProvider>
      </PersistGate>
    </Provider>
  </BrowserRouter>
);
