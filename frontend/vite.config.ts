import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const rootEnvDir = fileURLToPath(new URL("../", import.meta.url));
  const env = loadEnv(mode, rootEnvDir, "API_PROXY_");
  const apiProxyTarget = env.API_PROXY_TARGET;

  if (!apiProxyTarget) {
    throw new Error("Missing API_PROXY_TARGET in the root .env file.");
  }

  return {
    plugins: [react()],
    server: {
      proxy: {
        "/api": {
          target: apiProxyTarget,
        },
      },
    },
  };
});
