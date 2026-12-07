import js from "@eslint/js";
import globals from "globals";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";

// Variables desestructuradas solo para omitir un campo ({ campo: _, ...resto }) y parámetros con prefijo _
const noUnusedVars = ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_", ignoreRestSiblings: true }];

export default [
  { ignores: ["dist", "coverage", "public", "node_modules"] },

  // Código de la aplicación (React en el navegador)
  {
    files: ["src/**/*.{js,jsx}"],
    ignores: ["src/test/**"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    settings: { react: { version: "detect" } },
    plugins: { react, "react-hooks": reactHooks },
    rules: {
      ...js.configs.recommended.rules,
      "no-unused-vars": noUnusedVars,
      ...react.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      "react/react-in-jsx-scope": "off",
      "react/prop-types": "off",
    },
  },

  // Pruebas Jest + RTL (entorno Node con jsdom y globales de Jest)
  {
    files: ["src/test/**/*.{js,jsx}"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: { ...globals.browser, ...globals.node, ...globals.jest },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    settings: { react: { version: "detect" } },
    plugins: { react, "react-hooks": reactHooks },
    rules: {
      ...js.configs.recommended.rules,
      "no-unused-vars": noUnusedVars,
      ...react.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      "react/react-in-jsx-scope": "off",
      "react/prop-types": "off",
    },
  },

  // Pruebas E2E de Cypress (globales de Cypress y Mocha)
  {
    files: ["cypress/**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: { ...globals.browser, ...globals.node, cy: "readonly", Cypress: "readonly", describe: "readonly", it: "readonly", before: "readonly", beforeEach: "readonly", after: "readonly", afterEach: "readonly", expect: "readonly" },
    },
    rules: { ...js.configs.recommended.rules, "no-unused-vars": noUnusedVars },
  },

  // Configuración en Node (Vite, Jest, Cypress)
  {
    files: ["*.config.{js,cjs}", "vite.config.js", "jest.config.cjs"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: globals.node,
    },
    rules: { ...js.configs.recommended.rules, "no-unused-vars": noUnusedVars },
  },
];
