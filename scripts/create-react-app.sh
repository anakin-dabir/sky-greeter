#!/usr/bin/env bash
set -e

echo "⚡️ Vite + React Setup Script (pnpm version)"

read -p "Enter your app name: " APP_NAME
if [ -z "$APP_NAME" ]; then
  echo "❌ App name cannot be empty."
  exit 1
fi

VITE_VERSION="latest"
echo "🚀 Creating new Vite React app named '$APP_NAME'..."

yes | pnpm create vite@$latest $APP_NAME --template react -- --no-interactive || true

cd $APP_NAME

cat <<EOF > package.json
{
  "name": "$APP_NAME",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "eslint .",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^19.2.0",
    "react-dom": "^19.2.0",
    "dayjs": "^1.11.18",
    "framer-motion": "^12.23.24",
    "lucide-react": "^0.545.0",
    "react-hook-form": "^7.65.0",
    "react-i18next": "^16.0.1",
    "react-router": "^7.9.4"
  },
  "devDependencies": {
    "@eslint/js": "^9.37.0",
    "@types/react": "^19.2.2",
    "@types/react-dom": "^19.2.2",
    "@vitejs/plugin-react": "^5.0.4",
    "babel-plugin-react-compiler": "19.1.0-rc.3",
    "eslint": "^9.37.0",
    "eslint-plugin-react-hooks": "^7.0.0",
    "eslint-plugin-react-refresh": "^0.4.23",
    "globals": "^16.4.0",
    "vite": "npm:rolldown-vite@7.1.16"
  }
}
EOF

echo "📦 Installing dependencies..."
pnpm install

echo "🧠 Creating jsconfig.json..."
cat <<EOF > jsconfig.json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"],
      "@ui/*": ["../../packages/ui/src/*"],
      "@config": ["../../packages/config/index"]
    }
  },
  "include": ["src", "../../packages"]
}
EOF

echo "Updating vite.config.js..."
cat <<EOF > vite.config.js
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { server, optimizeDeps, build, resolve, reactCompilerConfig, tailwindcss, defineEnvConfig } from "../../packages/ui/src/vite-config";

export default defineConfig({
  define: defineEnvConfig(loadEnv),
  server: {
    port: 5174,
    ...server,
  },
  optimizeDeps,
  build,
  resolve,
  plugins: [tailwindcss(), react(reactCompilerConfig)],
});
EOF

echo "📁 Creating base folder structure..."
mkdir -p src/{components,pages}

echo "Updating src/main.jsx..."
cat <<EOF > src/main.jsx
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { BrowserRouter } from "react-router";
import { Provider, PersistGate, persistor, store } from "@ui/store";
import { ToastProvider, LockLoader } from "@ui/components";
import "./index.css";
import "@ui/i18n";

ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <ToastProvider />
        <LockLoader />
        <App />
      </PersistGate>
    </Provider>
  </BrowserRouter>
);
EOF

echo "Updating src/index.css..."
cat <<EOF > src/index.css
@import "../../../packages/ui/src/styles/global.css";
@import "../../../packages/ui/src/styles/heroui.css";
EOF

echo "Updating src/App.jsx..."
cat <<EOF > src/App.jsx
import { Navigate, Outlet, useRoutes } from "react-router";
import { Loader } from "@ui/components";
import { useAuth, useSilentRefresh } from "@ui/hooks";

export default function App() {
  useSilentRefresh();
  const { isAuthenticated, loading } = useAuth();

  return useRoutes([
    {
      path: "/",
      element: loading ? <Loader /> : <Outlet />,
      children: [
        {
          path: "/",
          element: isAuthenticated ? <>Dashboard</> : <>Login</>,
        },
      ],
    },
  ]);
}
EOF

rm src/App.css 2>/dev/null || true

# --- Done ---
echo "✅ Setup complete for '$APP_NAME'!"
echo ""
read -p "👉 Start the Vite dev server now? (y/N): " choice
if [[ "$choice" =~ ^[Yy]$ ]]; then
  pnpm --filter $APP_NAME dev
else
  echo "✨ All set. Run 'pnpm run dev' when ready!"
fi
