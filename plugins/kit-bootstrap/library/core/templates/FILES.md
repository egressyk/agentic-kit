# Files the bootstrap lays down

| Path | Source | Committed |
| --- | --- | --- |
| `AGENTS.md` | generated from `AGENTS.md.tmpl` | yes |
| `CLAUDE.md` | generated from `CLAUDE.md.tmpl` | yes |
| `.claude/settings.json` | generated from `settings.json.tmpl` (+ stack fragment) | yes |
| `.claude/rules/*.md` | stack pack rules, one per package or project with `paths:` | yes |
| `.claude/skills/*` | copied from `core/skills` | yes |
| `.claude/agents/*` | copied from `core/agents` | yes |
| `.claude/scripts/*` | copied from `core/scripts` (needs Node.js) | yes |
| `.claude/hooks/*` | copied from `core/hooks` (+ stack hooks; `protect-specs.sh` blocks spec edits without Node.js; `approval-gate.sh` keeps approval and extra review rounds with the user) | yes |
| `specs/README.md` | copied from `templates/specs/README.md` | yes |
| `specs/idea_specs/`, `specs/feature_specs/`, `specs/tech_specs/` | created empty | yes |
| `.gitignore` | `gitignore.snippet` appended | yes |
| `.agent/` | created by skills and hooks at work time | no |
