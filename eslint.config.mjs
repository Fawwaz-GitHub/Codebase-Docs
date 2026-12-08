import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // The taste skill's shell (DESIGN.md): its stylesheets, fonts and scripts load in a fixed order as plain
    // files. type="module" scripts are deferred anyway; backgrounds.js must run before first paint.
    files: ["src/app/layout.tsx"],
    rules: {
      "@next/next/no-css-tags": "off",
      "@next/next/no-sync-scripts": "off",
      "@next/next/no-page-custom-font": "off",
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // not ours to lint: the kit submodule, the taste skill's assets, generated content
    "kit/**",
    "public/assets/**",
    "src/content/generated/**",
  ]),
]);

export default eslintConfig;
