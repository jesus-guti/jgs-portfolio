import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import { noDeadComponent, noNeobrutalist } from "./eslint-rules/dead-components.mjs";
import noCssZoom from "./eslint-rules/no-css-zoom.mjs";
import noLintSuppressions from "./eslint-rules/no-lint-suppressions.mjs";

const localPlugin = {
  rules: {
    "no-dead-component": noDeadComponent,
    "no-neobrutalist": noNeobrutalist,
    "no-css-zoom": noCssZoom,
    "no-lint-suppressions": noLintSuppressions,
  },
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["**/*.{js,mjs,cjs,ts,tsx}"],
    plugins: { local: localPlugin },
    rules: {
      "local/no-lint-suppressions": "error",
      "@next/next/no-img-element": "error",
    },
  },
  {
    files: ["app/components/**/*.{ts,tsx}"],
    plugins: { local: localPlugin },
    rules: {
      "local/no-dead-component": "error",
      "local/no-neobrutalist": "error",
    },
  },
  {
    files: ["app/**/*.{js,mjs,cjs,ts,tsx}"],
    plugins: { local: localPlugin },
    rules: {
      "local/no-css-zoom": "error",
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
