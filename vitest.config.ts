import { defineConfig } from "vitest/config";
import { resolve } from "node:path";
export default defineConfig({
  resolve: { alias: { "@shared": resolve("api/src/shared") } },
  test: { include: ["api/test/**/*.test.ts", "web/src/**/*.test.tsx"] },
});
