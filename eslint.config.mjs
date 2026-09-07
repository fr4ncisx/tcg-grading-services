import { defineConfig, globalIgnores } from "eslint/config";
import nextTs from "eslint-config-next/typescript";
import sonarjs from "eslint-plugin-sonarjs";

const eslintConfig = defineConfig([
  ...nextTs,
  sonarjs.configs.recommended,
  {
    rules: {
      "sonarjs/no-nested-conditional": "off",
      "sonarjs/cognitive-complexity": "off",
      "sonarjs/no-nested-functions": "off",
      "sonarjs/no-nested-template-literals": "off",
      "sonarjs/super-linear-regex": "off",
      "sonarjs/no-dead-store": "off",
      "sonarjs/no-redundant-assignments": "off",
    },
  },
  {
    files: [
      "**/*.test.ts",
      "**/*.test.tsx",
      "tests/**/*",
      "src/lib/data/mocks.ts",
    ],
    rules: {
      "sonarjs/no-hardcoded-passwords": "off",
      "sonarjs/hardcoded-secret-signatures": "off",
      "sonarjs/no-fixed-wait-in-tests": "off",
      "sonarjs/pseudo-random": "off",
      "sonarjs/assertions-in-tests": "off",
      "sonarjs/prefer-specific-assertions": "off",
      "sonarjs/no-trivial-assertions": "off",
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "scratch/**",
    "coverage/**",
  ]),
]);

export default eslintConfig;
