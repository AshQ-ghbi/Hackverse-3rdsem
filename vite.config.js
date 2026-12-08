import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Recommended local workflow: `vercel dev` (serves /api/*.js AND runs Vite together).
// Alternative: `npm run dev` for UI only. To also reach a separately running API server,
// set API_PROXY_TARGET (e.g. http://localhost:3000) in .env.local and /api will be proxied.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiTarget = env.API_PROXY_TARGET;

  return {
    plugins: [react(), tailwindcss()],
    server: {
      // `vercel dev` injects PORT for the framework dev server; fall back to 5173.
      host: true,
      proxy: apiTarget
        ? {
            "/api": {
              target: apiTarget,
              changeOrigin: true,
            },
          }
        : undefined,
    },
    build: {
      outDir: "dist",
      sourcemap: false,
    },
  };
});
