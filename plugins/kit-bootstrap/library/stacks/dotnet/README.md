# Stack pack: dotnet

For .NET repositories (C#, also F#): one or more solutions (`.sln`/`.slnx`) or projects
(`.csproj`/`.fsproj`), optionally with `global.json`, `Directory.Build.props` and central package
management (`Directory.Packages.props`).

The bootstrap uses this pack when `detect.mjs` reports a `dotnet` section, and the user agrees. It
can be combined with `ts-monorepo` (e.g. a .NET API with a TypeScript front end).

| Source | Goes to | Notes |
| --- | --- | --- |
| `rules/project.md.tmpl` | `.claude/rules/projects/<project>.md`, one per non-test project | `paths:` set to the project folder; filled from the project file and its README |
| `rules/csharp.md` | `.claude/rules/csharp.md` | path-scoped to `**/*.cs` |
| `rules/testing.md` | `.claude/rules/dotnet-testing.md` | path-scoped to test projects; adjust `paths:` to the repo's layout |
| `hooks/format-on-edit-dotnet.mjs` | `.claude/hooks/format-on-edit-dotnet.mjs` | whitespace-formats edited `.cs`/`.fs` files by `.editorconfig`, fast, no MSBuild load |
| `settings.fragment.json` | merged into `.claude/settings.json` | adds the format hook and `dotnet` command permissions |

Commands (take them from `detect.mjs` → `dotnet.commands` and confirm with the user):

- Build: `dotnet build <solution>`; the build is the typecheck, so `AGENTS.md` gets no separate
  typecheck line. Treat new warnings as part of "build clean" if the repo sets
  `TreatWarningsAsErrors`.
- Test all: `dotnet test <solution>`. One project: `dotnet test <test project>`. One test:
  `dotnet test <test project> --filter "FullyQualifiedName~<name>"`.
- If `global.json` sets `"test": { "runner": "Microsoft.Testing.Platform" }` (detect reports
  `dotnet.testRunner`), `dotnet test` takes `--solution <sln>` / `--project <csproj>` instead of a
  positional path, and filters are framework-specific (e.g. xUnit v3 `--filter-method`). Verify the
  form by running it once.
- Format: `dotnet format <solution>`; check only: `dotnet format <solution> --verify-no-changes`.
- Several solutions or none: ask which solution or project is the main entry; put it in `AGENTS.md`.

Layout section of `AGENTS.md`: list each project with one line on its role (web API, worker,
library, test), and name the dependency direction between them (e.g. Api → Application → Domain).
