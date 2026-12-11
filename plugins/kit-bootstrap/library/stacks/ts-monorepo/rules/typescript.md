---
paths:
  - "**/*.ts"
  - "**/*.tsx"
---

# TypeScript

- Keep `strict` type safety: no `any`, no non-null `!` or `as` casts to silence errors; narrow
  instead. If unavoidable, leave a one-line comment why.
- Import across packages only through the package's public entry (its `package.json` name), never
  via relative paths into another package's `src/`.
- Follow the existing module style of the package (ESM/CJS, named vs default exports).
- After changing types that other packages consume, run the typecheck for the dependants too.
