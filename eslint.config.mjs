export default [{
  files: ["**/*.js", "**/*.cjs"],
  ignores: ["node_modules/**", "coverage/**"],
  languageOptions: {
    ecmaVersion: "latest",
    sourceType: "script",
    globals: Object.fromEntries([
      "window", "document", "navigator", "location", "localStorage", "FormData",
      "fetch", "AbortController", "setTimeout", "clearTimeout", "URL", "URLSearchParams",
      "setImmediate", "self", "caches", "require", "module", "__dirname", "Buffer", "console", "Event", "CustomEvent", "Notification", "crypto", "atob", "AbortSignal", "Response", "process", "Request", "structuredClone"
    ].map((name) => [name, "readonly"]))
  },
  rules: {
    "no-undef": "error",
    "no-unused-vars": ["error", { "argsIgnorePattern": "^_", "caughtErrors": "none" }],
    "eqeqeq": "error",
    "no-duplicate-case": "error",
    "no-unreachable": "error",
    "no-constant-condition": "error"
  }
}, { files: ["**/*.mjs"], languageOptions: { sourceType: "module", globals: Object.fromEntries(["process", "Request", "structuredClone", "Buffer", "URL", "fetch", "AbortSignal", "Response"].map(name => [name, "readonly"])) } }];
