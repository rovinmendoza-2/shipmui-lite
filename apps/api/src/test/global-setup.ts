import { execSync } from "node:child_process";

/** Applies migrations to the test database before the API test suite runs. */
export default function setup() {
  const url = process.env.DATABASE_URL ?? "postgresql://shipmui:shipmui@localhost:5432/shipmui_lite_test?schema=public";
  execSync("pnpm exec prisma migrate deploy", { stdio: "inherit", env: { ...process.env, DATABASE_URL: url } });
}
