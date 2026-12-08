import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import { noDeadComponent, noNeobrutalist } from "./eslint-rules/dead-components.mjs";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["app/components/**/*.{ts,tsx}"],
    plugins: {
      local: {
        rules: {
          "no-dead-component": noDeadComponent,
          "no-neobrutalist": noNeobrutalist,
        },
      },
    },
    rules: {
      "local/no-dead-component": "error",
      "local/no-neobrutalist": "error",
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
