---
name: bugspec
description: Triage a defect to the spec level where the mistake happened (feature = conceptual, tech = technical) and write the corrective spec there. Use when the user reports a bug, regression or wrong behaviour.
argument-hint: "[bug description or issue link]"
---

# Bug spec

Every defect comes from a mistake, either conceptual or technical. Find the level where it happened
and write the corrective spec **there**. Read `specs/README.md` for the rules.

## Steps

1. Reproduce or pin down the defect: expected vs actual behaviour, where it shows. Ask the user only
   what you cannot find out.
2. Find the origin. Use `git log` / `git blame` on the affected code and look for `Spec:` lines in
   the commits to find the tech spec, then follow its `parent` to the feature spec. If no spec is
   linked (legacy code), say so and treat the nearest fitting feature as the parent, or propose a
   new idea/feature first.
3. Decide the level, and explain the reasoning to the user in two or three sentences:
   - **Technical**: the feature spec describes the right behaviour; the implementation or tech spec
     got it wrong.
   - **Conceptual**: the feature spec itself is wrong, ambiguous or missing a case.
   Let the user confirm the level.
4. Write the corrective spec:
   - Technical → a new tech spec (`/techspec` rules and template) with
     `parent: <original feature file>` and `fixes: <faulty tech spec file>`.
   - Conceptual → a new feature spec (`/featurespec` rules and template) with
     `parent: <original idea file>` and `fixes: <faulty feature spec file>`; then offer to continue
     with `/techspec` for it once approved.
   Name the file after the corrected behaviour, not "bug".
5. Do not change the faulty spec's status yet; it becomes `superseded` when the fix is merged
   (`/implement` does this).
