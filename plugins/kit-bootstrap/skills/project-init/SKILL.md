---
name: project-init
description: Lay down the agentic development environment for the current project (AGENTS.md, CLAUDE.md, rules, skills, agents, hooks, spec chain), then step away. Run once per project.
disable-model-invocation: true
argument-hint: "[optional: stack name, e.g. ts-monorepo]"
allowed-tools: Read, Glob, Grep, Write, Edit, Bash(node *), Bash(git status*), Bash(git diff*), Bash(git log*), Bash(ls *), Bash(cat *)
---

# Project init

You are setting up the agentic development environment of the project in the current working directory.
The framework's job ends when this skill ends: after it, the project must be **self-contained**.

Library root (read-only source of templates): `${CLAUDE_PLUGIN_ROOT}/library`
Scripts: `${CLAUDE_PLUGIN_ROOT}/scripts`

Talk to the user in the language they write in. Everything you write into the project is in English
unless the user asks otherwise.

## Hard rules (no leakage)

1. Read only the current repository and the library. Never read other projects, the user's home
   directory, or other plugins.
2. Write nothing into the project that refers back to the framework: no `agentic-kit`, no
   `kit-bootstrap`, no `${CLAUDE_PLUGIN_ROOT}`, no plugin cache paths, no marketplace entry in
   settings, no version marker.
3. Nothing from this project goes back into the library.
4. Do not commit or push unless the user approves the diff in step 7.

## Steps

### 1. Survey (deterministic)

Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/detect.mjs"` from the project root. It prints JSON with
package manager, workspace tool, packages, scripts (build/test/lint/typecheck/format), CI files and
existing instruction files. Treat its output as facts; read files yourself only to fill gaps.

If the repo is empty (new project), say so and go straight to the interview.

### 2. Interview (short)

Ask only what the code cannot tell you, in one message, max 6 questions:
- What is the project, for whom, and what does "done" look like? (1–3 sentences)
- Hard constraints or no-go areas (production systems, data, licences, APIs that must not be called)?
- Anything the agent must always or never do here?
- Confirm the detected commands, or give the right ones.
- Stack pack: suggest one from `library/stacks/` if detection matches (e.g. `ts-monorepo` when a
  workspace tool is found); the user can decline. `$ARGUMENTS` may already name it.

Wait for answers before writing.

### 3. Plan the diff

Show the user a short list of files you will create or change (see the table in
`library/core/templates/FILES.md`). If `AGENTS.md`, `CLAUDE.md` or `.claude/` already exist,
plan a **merge**: keep the user's content, add what is missing, never silently overwrite.

### 4. Copy (verbatim)

Copy from `library/core/` into the project, unchanged:
- `skills/*` → `.claude/skills/*`
- `agents/*` → `.claude/agents/*`
- `scripts/*` → `.claude/scripts/*`
- `hooks/*` → `.claude/hooks/*` (keep them executable: `chmod +x`). `protect-specs.mjs` and
  `scripts/spec-tools.mjs` need Node.js on the machine; if `node` is not available, tell the user
  that the hook and `/approve`, `/specstatus` will not work until Node.js is installed.
- `templates/specs/README.md` → `specs/README.md`, and create empty `specs/idea_specs/`,
  `specs/feature_specs/`, `specs/tech_specs/` (each with a `.gitkeep`).

If a stack pack was chosen, also copy its `hooks/*` into `.claude/hooks/`.

### 5. Generate (hybrid: template skeleton, you fill)

- `AGENTS.md` from `templates/AGENTS.md.tmpl`. Replace every `<!-- fill: ... -->` marker with
  project facts from steps 1–2. Keep the headings. Hard limit: 200 lines. Facts only; procedures
  belong in skills.
- `CLAUDE.md` from `templates/CLAUDE.md.tmpl`.
- `.claude/settings.json` from `templates/settings.json.tmpl`: add `permissions.allow` entries for
  the confirmed project commands (e.g. `Bash(pnpm test *)`). Merge the stack pack's
  `settings.fragment.json` if one was chosen.
- `.claude/rules/`: with a stack pack, create one rule per workspace package from the pack's
  `rules/package.md.tmpl` (with `paths:` set to that package), and copy the pack's general rules.
- Append `templates/gitignore.snippet` to `.gitignore` (create it if missing), without duplicates.

### 6. Verify

- Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/leak-check.mjs"` from the project root. It fails on
  framework references, plugin paths, and unfilled `<!-- fill:` markers. Fix every finding.
- Run each confirmed command once if it is cheap (typecheck, lint, a single test package); report
  which ones work. Do not "fix" the project's code here.
- Report the always-loaded size: line count of `AGENTS.md` + `CLAUDE.md` + rules without `paths:`.

### 7. Approve and step away

Show `git status` and a summary of the diff. Ask the user to approve. On approval, commit with the
message `chore: set up agentic development environment`. Then tell the user:
- the project is self-contained; the bootstrap plugin can be disabled,
- how to start: `/intake` for a ticket, `/ideaspec` for a new idea, `/bugspec` for a defect,
  `/specstatus` for an overview, `/resume` to continue work.
