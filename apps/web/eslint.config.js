import tsParser from "@typescript-eslint/parser";
import tsPlugin from "@typescript-eslint/eslint-plugin";
import reactHooks from "eslint-plugin-react-hooks";
import jsxA11y from "eslint-plugin-jsx-a11y";

export default [
  {
    ignores: ["dist/**", "coverage/**", "node_modules/**"]
  },
  {
    files: ["src/**/*.{ts,tsx}", "tests/**/*.ts"],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaFeatures: { jsx: true },
        ecmaVersion: "latest",
        sourceType: "module"
      }
    },
    plugins: {
      "@typescript-eslint": tsPlugin,
      "react-hooks": reactHooks,
      "jsx-a11y": jsxA11y
    },
    rules: {
      ...tsPlugin.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      ...jsxA11y.configs.recommended.rules,
      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-vars": ["error", { "argsIgnorePattern": "^_" }]
    }
  },
  {
    files: ["src/{api,app,auth,features}/**/*.{ts,tsx}"],
    rules: {
      "max-lines": ["error", { "max": 300, "skipBlankLines": true, "skipComments": true }],
      "no-restricted-imports": ["error", {
        "paths": [
          "@/App",
          "../App",
          "../../App",
          "../../../App",
          "@/data/mockPlatform",
          "../data/mockPlatform",
          "../../data/mockPlatform",
          "../../../data/mockPlatform",
          "@/data/platformServerState",
          "../data/platformServerState",
          "../../data/platformServerState",
          "../../../data/platformServerState"
        ]
      }]
    }
  }
];
