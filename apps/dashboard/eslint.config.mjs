import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Two intentional patterns predate the React Compiler lints:
      //   - `setMounted(true)` in an effect is the standard next-themes
      //     hydration guard (the server must not know the theme).
      //   - the data hooks set `loading` synchronously when a fetch starts.
      // Keep the rule visible as a warning instead of silencing it per-line.
      "react-hooks/set-state-in-effect": "warn",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Generated widget bundle copied in by `pnpm build:widget`.
    "public/**",
  ]),
]);

export default eslintConfig;
