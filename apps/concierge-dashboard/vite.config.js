import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { server, envDir, optimizeDeps, build, resolve, reactCompilerConfig, tailwindcss, nodePolyfillsPlugin } from "../../packages/ui/src/vite-config";

export default defineConfig({
  server: {
    port: 5175,
    ...server,
  },
  envDir,
  optimizeDeps,
  build,
  resolve,
  plugins: [tailwindcss(), react(reactCompilerConfig), nodePolyfillsPlugin],
});
