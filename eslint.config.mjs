import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Figure & engine Hairline yang di-generate oleh hairline/sync.mjs
    "src/components/illustrations/hairline/**",
    // Halaman uji hasil build skill hairline-create
    "hairline/*.html",
  ]),
]);

export default eslintConfig;
