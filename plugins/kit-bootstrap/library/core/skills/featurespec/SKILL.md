---
name: featurespec
description: Break one approved idea spec into digestible feature specs in specs/feature_specs/, clarifying each with questions. Use when an idea spec is approved and needs to be split into features.
argument-hint: "<idea spec file name>"
---

# Feature spec

Input: exactly one idea spec, named in `$ARGUMENTS` (file name in `specs/idea_specs/`). If none is
given, list ideas with `status: approved` and ask which one.

Read `specs/README.md` for the rules. Of the specs, load **only** the parent idea spec; do not read
other specs unless the user points to one. You may read the codebase where it helps to pin down
behaviour: what already exists, current flows, terms and constraints a feature must fit (use the
`explorer` agent for broad searches to keep the context small). The feature spec still says *what*
the user gets, not *how* it is built: no file names, modules or code design (that is the tech
spec's job). If you state something about current behaviour, check it in the code first.

## Steps

1. Check the idea's header: `status` must be `approved`. If not, stop and say so.
2. Propose a split into features. A good feature is user-visible or clearly testable, small enough
   to be specified on one page and implemented in a few sessions, and independent where possible.
   Show the list (name + one line each) and let the user adjust it.
3. For each agreed feature, ask the questions needed to pin down behaviour: user flow, rules and
   edge cases, acceptance criteria, what is explicitly out. One message per feature, at most 7
   questions.
4. Every feature spec **must** have an `Acceptance criteria` section with at least one numbered
   criterion (`F1`, `F2`, ...). Each criterion is observable and testable by someone who did not
   write it. Do not write the file until the criteria are agreed with the user.
5. Write each to `specs/feature_specs/<name>`, where `<name>` comes from
   `node .claude/scripts/spec-tools.mjs next-name feature <short-english-name>` (run it once per
   file, after writing the previous one, so the numbers count up), from
   [template.md](template.md). The **first line is `parent: <idea file name>`**; `status: draft`.
6. Tell the user the file names and the next steps for each: `/specreview` until it passes,
   `/approve`, then `/techspec <feature file name>`.
