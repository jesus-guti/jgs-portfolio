import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import noLintSuppressions from "./eslint-rules/no-lint-suppressions.mjs";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["**/*.{js,mjs,cjs,ts,tsx}"],
    plugins: {
      local: { rules: { "no-lint-suppressions": noLintSuppressions } },
    },
    rules: {
      "local/no-lint-suppressions": "error",
      "@next/next/no-img-element": "error",
    },
  },
  {
    files: ["app/components/mocks/rely-v2/camera-photo.tsx"],
    rules: {
      "@next/next/no-img-element": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
