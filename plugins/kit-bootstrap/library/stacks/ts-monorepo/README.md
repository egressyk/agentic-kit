# Stack pack: ts-monorepo

For TypeScript repositories with workspaces (pnpm/npm/yarn workspaces, optionally Turborepo or Nx).

The bootstrap uses this pack when `detect.mjs` reports TypeScript plus a workspace tool, and the user
agrees. It adds:

| Source | Goes to | Notes |
| --- | --- | --- |
| `rules/package.md.tmpl` | `.claude/rules/packages/<package>.md`, one per workspace package | `paths:` set to the package folder; filled from the package's `package.json` and README |
| `rules/typescript.md` | `.claude/rules/typescript.md` | path-scoped to `**/*.{ts,tsx}` |
| `rules/testing.md` | `.claude/rules/testing.md` | path-scoped to test files |
| `hooks/format-on-edit.mjs` | `.claude/hooks/format-on-edit.mjs` | formats edited files with the repo's own Prettier or Biome, if installed |
| `settings.fragment.json` | merged into `.claude/settings.json` | adds the format hook |

Commands per package: with Turborepo prefer `<pm> turbo run <task> --filter=<package>`; with Nx
`<pm> nx run <package>:<task>`; with plain workspaces `pnpm --filter <package> <task>` /
`npm run <task> -w <package>` / `yarn workspace <package> <task>`. Put the right form in `AGENTS.md`
under "Test (one package)".
