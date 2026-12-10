import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(__dirname, "src") },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.{ts,tsx}"],
    setupFiles: ["tests/setup.ts"],
    // These tests exercise the billing arithmetic, the signature protocols
    // and the authorization rules. None of them needs a live credential; the
    // ones that would are listed in DEPLOYMENT.md as manual verification.
    testTimeout: 20_000,
  },
});
