---
paths:
  - "**/*.cs"
---

# C#

- Follow the repo's `.editorconfig` and the style of the surrounding code (file-scoped namespaces,
  `var` usage, naming). Do not reformat code you did not change.
- Respect nullable reference types: no `!` (null-forgiving) or `#pragma warning disable` to silence
  warnings; handle the null case. If unavoidable, leave a one-line comment why.
- Async all the way: no `.Result`, `.Wait()` or `async void` (except event handlers); pass
  `CancellationToken` through where the callers have one.
- Use the dependency injection, logging (`ILogger<T>`) and options patterns the project already uses;
  do not new up services that are registered in the container.
- Add NuGet packages only with the user's agreement. With central package management
  (`Directory.Packages.props`) put the version there, not in the project file.
- Never put secrets in `appsettings*.json`; use the configuration source the project uses
  (user secrets, environment variables, a vault).
- After changing a public type or interface that other projects use, build the whole solution.
