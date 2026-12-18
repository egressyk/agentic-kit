# agentic-kit

A private Claude Code marketplace with a single plugin, `kit-bootstrap`. The plugin lays down the
agentic development environment in a new or existing project, then steps away. From then on the
project is self-contained: it holds no reference to this repository, and this repository takes no
part in its further development.

## Usage

Once, on your machine:

```
/plugin marketplace add egressyk/agentic-kit
/plugin install kit-bootstrap@agentic-kit
```

(The repository is private, so your local git credentials must be able to reach it.)

In a project, in a Claude Code session started from the project root:

```
/kit-bootstrap:project-init
```

The skill surveys the repository, asks a few questions, shows the files it plans to write, generates
them, runs a leak check, and commits them in one commit after your approval. It is set to
`disable-model-invocation: true`, so it never enters the context of other sessions; it runs only
when you call it.

## What the project gets

Requires Node.js (LTS) on every developer machine, also in non-JavaScript projects (e.g. .NET): the bootstrap, the spec tools and the spec protection hook run on it. Without Node.js the bootstrap stops, and spec files cannot be edited.

- `AGENTS.md` (project description, max. 200 lines) and `CLAUDE.md` (imports `AGENTS.md`)
- `.claude/settings.json`: permissions and hooks
- `.claude/skills/`: `intake`, `ideaspec`, `featurespec`, `techspec`, `specreview`, `approve`, `specstatus`, `bugspec`, `implement`, `handoff`, `resume`
- `.claude/agents/`: `explorer`, `spec-reviewer`, `implementer` (Sonnet; writes the code for `/implement`), `reviewer`, `test-runner`
- `.claude/scripts/spec-tools.mjs`: deterministic approval gate, review round counter and spec tree
- `.claude/hooks/`: reload the handoff at session start; snapshot and summary instructions before compaction; block edits to implemented specs other than their status; keep approval with the user (`/approve` or an `Approve` click, never Claude itself)
- `specs/` with the three-level spec chain (idea → feature → tech) and its `specs/README.md` meta file
- with stack packs (`ts-monorepo`, `dotnet`; combinable): path-scoped rules per package or project, a format-on-edit hook and command permissions

Details: [docs/principles.md](docs/principles.md); decisions: [docs/decisions/](docs/decisions/).

## Layout

```
.claude-plugin/marketplace.json
plugins/kit-bootstrap/
  .claude-plugin/plugin.json
  skills/project-init/SKILL.md     # the bootstrap procedure
  scripts/detect.mjs               # repository survey (JSON)
  scripts/leak-check.mjs           # leak check
  library/core/                    # stack-independent templates, copied into the project
  library/stacks/ts-monorepo/      # optional stack pack: TypeScript workspaces
  library/stacks/dotnet/           # optional stack pack: .NET solutions and projects
docs/
```

The template library lives inside the plugin folder because only the plugin folder is installed.

## Development

```
claude plugin validate . --strict
claude --plugin-dir ./plugins/kit-bootstrap   # try it locally in a test project
```
