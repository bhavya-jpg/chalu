import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@shared": fileURLToPath(new URL("../api/src/shared", import.meta.url)),
    },
  },
  server: {
    strictPort: true,
    port: 5173,
    proxy: { "/api": process.env.API_PROXY || "http://127.0.0.1:8787" },
  },
});
