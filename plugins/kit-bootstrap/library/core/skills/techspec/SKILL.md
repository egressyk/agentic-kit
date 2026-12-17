---
name: techspec
description: Turn one approved feature spec into a lean tech spec in specs/tech_specs/ that fixes decisions, files, interfaces, data, risks and tests, using the codebase. Write it just in time, for the feature implemented next. Use when a feature spec is approved and its implementation is next.
argument-hint: "<feature spec file name>"
---

# Tech spec

Input: exactly one feature spec, named in `$ARGUMENTS` (file name in `specs/feature_specs/`). If none
is given, list features with `status: approved` and ask which one.

Read `specs/README.md` for the rules. Load the parent feature spec and the codebase. **Do not load
the idea spec** (the grandparent): the feature is the contract.

- **Just in time.** Write the tech spec only for the feature implemented next, not for every approved
  feature up front: earlier features change the later tech specs. If the user asks for several at
  once, say so and suggest one.
- **Lean.** Fix only what the reviewer and the implementer must agree on: decisions and reasons,
  changed files and public interfaces, data changes, risks, and the test per criterion. Do not
  describe internal mechanics in prose; they belong to the code and its tests.
- **Patterns.** When several features follow one pattern, the first tech spec defines the pattern;
  later ones refer to it and describe only their differences.

## Steps

1. Check the feature's header: `status` must be `approved`. If not, stop and say so.
2. Map the affected code. Use the `explorer` subagent for broad searches so the main context stays
   small; ask it for file paths, existing patterns and constraints, not file dumps.
3. Ask the user only about genuine technical choices (2–3 options with a recommendation each). If
   the design depends on framework or library behaviour you have not verified, settle it with a
   short throwaway spike in the scratchpad (not committed). Otherwise write "verify in step N" with
   a fallback instead of a definite claim.
4. Write `specs/tech_specs/<name>`, where `<name>` comes from
   `node .claude/scripts/spec-tools.mjs next-name tech <short-english-name>`, from
   [template.md](template.md). The **first line is `parent: <feature file name>`**; `status: draft`.
   Be concrete where it is a decision: packages or projects, files to add or change, public
   interfaces and types, data changes, tests to write, order of steps. Each step should be small
   enough for one commit.
5. The tech spec **must** have an `Acceptance criteria` section (`T1`, `T2`, ...). Every feature
   criterion (`F1`, ...) is covered by at least one tech criterion that names it; add technical
   criteria where needed (build and typecheck clean, migration reversible, no new dependency cycle, ...).
   Name the test that proves each one.
6. Split the tech spec when it has more than about 8 `T` criteria or 7 steps, or more than one
   independent concern (e.g. a package upgrade next to a new API convention). Say so.
7. Tell the user the file name and the next steps: `/specreview` (normally two rounds at most),
   `/approve`, then `/implement <tech file name>`.
