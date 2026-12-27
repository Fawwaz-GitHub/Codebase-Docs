import path from "node:path";
import { defineConfig } from "vitest/config";

// the same "@/…" alias as tsconfig.json, so tests can import sections (e.g. PROBLEM_CARDS)
export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  esbuild: { jsx: "automatic" },
});
