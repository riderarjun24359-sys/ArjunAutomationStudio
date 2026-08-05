import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
    /** Limit parallelism so in-process perf budgets stay deterministic on Windows CI/dev hosts */
    fileParallelism: false,
    maxWorkers: 2,
  },
});
