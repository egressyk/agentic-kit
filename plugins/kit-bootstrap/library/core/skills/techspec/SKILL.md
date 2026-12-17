---
name: techspec
description: Turn one approved feature spec into a tech spec in specs/tech_specs/ that fixes what to implement down to code organisation, using the codebase. Use when a feature spec is approved and implementation needs to be planned.
argument-hint: "<feature spec file name>"
---

# Tech spec

Input: exactly one feature spec, named in `$ARGUMENTS` (file name in `specs/feature_specs/`). If none
is given, list features with `status: approved` and ask which one.

Read `specs/README.md` for the rules. Load the parent feature spec and the codebase. **Do not load
the idea spec** (the grandparent): the feature is the contract.

## Steps

1. Check the feature's header: `status` must be `approved`. If not, stop and say so.
2. Map the affected code. Use the `explorer` subagent for broad searches so the main context stays
   small; ask it for file paths, existing patterns and constraints, not file dumps.
3. Ask the user only about genuine technical choices (2–3 options with a recommendation each).
4. Write `specs/tech_specs/<name>`, where `<name>` comes from
   `node .claude/scripts/spec-tools.mjs next-name tech <short-english-name>`, from
   [template.md](template.md). The **first line is `parent: <feature file name>`**; `status: draft`.
   Be concrete: packages or projects, modules, files to add or change, public interfaces and types, data
   changes, tests to write, order of steps. Each step should be small enough for one commit.
5. The tech spec **must** have an `Acceptance criteria` section (`T1`, `T2`, ...). Every feature
   criterion (`F1`, ...) is covered by at least one tech criterion that names it; add technical
   criteria where needed (build and typecheck clean, migration reversible, no new dependency cycle, ...).
   Name the test that proves each one.
6. If the feature is too big for one tech spec, split it and say so.
7. Tell the user the file name and the next steps: `/specreview` until it passes, `/approve`, then
   `/implement <tech file name>`.
