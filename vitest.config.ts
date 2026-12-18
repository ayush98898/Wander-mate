import path from "node:path";

import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  test: {
    include: ["tests/**/*.test.ts"],
    globalSetup: ["tests/stays/global-setup.ts"],
    // The booking tests share one database and run one file at a time.
    fileParallelism: false,
    testTimeout: 20_000,
  },
});
