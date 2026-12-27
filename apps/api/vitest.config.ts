import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    // Integration tests need PostgreSQL (see README: docker compose up -d). Migrations are applied automatically.
    globalSetup: ["./src/test/global-setup.ts"],
    fileParallelism: false,
    env: {
      NODE_ENV: "test",
      DATABASE_URL: process.env.TEST_DATABASE_URL ?? "postgresql://shipmui:shipmui@localhost:5432/shipmui_lite_test?schema=public",
      JWT_SECRET: "test-secret-that-is-at-least-32-characters-long",
      RATE_LIMIT_DISABLED: "true",
    },
  },
});
