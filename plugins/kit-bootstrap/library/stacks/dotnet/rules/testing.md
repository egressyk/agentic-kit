---
paths:
  - "**/*Tests/**"
  - "**/*.Tests/**"
  - "**/tests/**"
  - "**/test/**"
---

# Tests (.NET)

- Use the test framework, assertion and mocking libraries the test project already uses (xUnit,
  NUnit, MSTest; FluentAssertions, Shouldly, NSubstitute, Moq, ...); do not introduce a second one.
- Test behaviour through public interfaces; name tests after the acceptance criterion they prove.
- Never skip (`Skip =`, `[Ignore]`), delete or loosen a failing test to get green; fix the cause or
  report it.
- While iterating, run only the affected test project, or a single test with `--filter`; run the
  whole solution's tests before calling work done.
- Integration tests that need a database, container or external service: say so before running them.
