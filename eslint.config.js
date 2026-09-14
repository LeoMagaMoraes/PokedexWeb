// Configuração mínima do ESLint (flat config) para js/ — scripts clássicos
// de navegador, sem bundler. Ver README para rodar com `npm run lint`.
module.exports = [
  {
    files: ["js/**/*.js"],
    languageOptions: {
      ecmaVersion: 2021,
      sourceType: "script",
      globals: {
        window: "readonly",
        document: "readonly",
        localStorage: "readonly",
        fetch: "readonly",
        console: "readonly",
        URLSearchParams: "readonly",
        URL: "readonly",
        Blob: "readonly",
        Audio: "readonly",
        IntersectionObserver: "readonly",
        setTimeout: "readonly",
        clearTimeout: "readonly",
        location: "readonly",
        module: "writable",
        require: "readonly",
        globalThis: "readonly",
      },
    },
    rules: {
      "no-unused-vars": ["warn", { args: "none" }],
      "no-undef": "error",
      "no-redeclare": "error",
      "no-var": "warn",
    },
  },
];
