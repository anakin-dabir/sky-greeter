import path from "path";
import { fileURLToPath } from "url";
import { assetDir, chunkFileNames, entryFileNames, processAssetFileNames } from "./utils/build";
import tailwindcss from "@tailwindcss/vite";
import { nodePolyfills } from "vite-plugin-node-polyfills";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, "../../../../");
export const envDir = path.resolve(root, "apps/server");

export function defineEnvConfig(loadEnv, mode = "production") {
  const allEnv = loadEnv(mode, envDir, "");
  const viteOnly = Object.fromEntries(Object.entries(allEnv).filter(([key]) => key.startsWith("VITE_")));

  return {
    "import.meta.env": viteOnly,
  };
}

export const resolve = {
  alias: {
    "@": "/src",
    "@ui": path.resolve(__dirname, "../"), // points to /packages/ui/src
    "@config": path.resolve(__dirname, "../../../config/index"), // ✅ now correct
  },
  dedupe: ["react", "react-dom"],
};

export const server = {
  fs: {
    allow: ["..", path.resolve(__dirname, "../../../ui")],
  },
  proxy: {
    "/api": {
      target: process.env.VITE_API_PROXY_TARGET || "https://api.worldwidegreeter.com",
      changeOrigin: true,
      secure: !process.env.VITE_API_PROXY_TARGET || process.env.VITE_API_PROXY_TARGET.startsWith("https"),
      cookieDomainRewrite: "localhost",
      configure: (proxy, options) => {
        proxy.on('proxyReq', (proxyReq, req, res) => {
          // Log proxy requests for debugging
          console.log('[Proxy]', req.method, req.url, '→', options.target + req.url);
        });
        proxy.on('error', (err, req, res) => {
          console.error('[Proxy Error]', err);
        });
      },
    },
    "/socket.io": {
      target: process.env.VITE_API_PROXY_TARGET || "https://api.worldwidegreeter.com",
      changeOrigin: true,
      secure: !process.env.VITE_API_PROXY_TARGET || process.env.VITE_API_PROXY_TARGET.startsWith("https"),
      ws: true,
    },
  },
  host: true,
};

export const optimizeDeps = {
  include: ["react/jsx-runtime"],
};

export const build = {
  minify: true,
  assetsDir: assetDir,
  assetsInlineLimit: 0,
  emptyOutDir: true,
  rollupOptions: {
    output: {
      entryFileNames: entryFileNames,
      assetFileNames: processAssetFileNames,
      chunkFileNames: chunkFileNames,
    },
  },
};

export const reactCompilerConfig = {
  babel: {
    plugins: [
      [
        "babel-plugin-react-compiler",
        // {
        //   logger: {
        //     logEvent(filename, event) {
        //       if (event.kind === "CompileError") {
        //         console.error(`\nCompilation failed: ${filename}`);
        //         console.error(`Reason: ${event.detail.reason}`);

        //         if (event.detail.description) {
        //           console.error(`Details: ${event.detail.description}`);
        //         }

        //         if (event.detail.loc) {
        //           const { line, column } = event.detail.loc.start;
        //           console.error(`Location: Line ${line}, Column ${column}`);
        //         }

        //         if (event.detail.suggestions) {
        //           console.error("Suggestions:", event.detail.suggestions);
        //         }
        //       }
        //     },
        //   },
        // },
      ],
    ],
  },
};

const nodePolyfillsPlugin = nodePolyfills({
  globals: {
    Buffer: true,
    global: true,
    process: true,
  },
  protocolImports: true,
});

export { tailwindcss, nodePolyfillsPlugin };
