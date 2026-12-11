---
paths:
  - "**/*.test.ts"
  - "**/*.test.tsx"
  - "**/*.spec.ts"
  - "**/*.spec.tsx"
  - "**/__tests__/**"
---

# Tests

- Use the test runner and helpers the package already uses; do not introduce a second framework.
- Test behaviour through public interfaces; name tests after the acceptance criterion they prove.
- Never skip, delete or loosen a failing test to get green; fix the cause or report it.
- Run only the affected package's tests while iterating; the full suite before calling work done.
