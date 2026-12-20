import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { cpSync, mkdirSync } from "node:fs";
import { routes } from "./src/routes";
export default defineConfig({
  plugins: [
    react(),
    {
      // Static hosts serve each route directly, with no rewrite rule.
      name: "route-pages",
      apply: "build",
      closeBundle() {
        const dist = fileURLToPath(new URL("./dist", import.meta.url));
        for (const [path] of Object.values(routes)) {
          if (path === "/") continue;
          mkdirSync(dist + path, { recursive: true });
          cpSync(dist + "/index.html", dist + path + "/index.html");
        }
      },
    },
  ],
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
