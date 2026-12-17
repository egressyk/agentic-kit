# 0002: Three-level spec chain

Date: 2026-12-11 · Status: accepted (amended by 0005: feature specs may read the code)

## Decision
Every project gets `specs/idea_specs`, `specs/feature_specs` and `specs/tech_specs`, with the
matching `ideaspec`, `featurespec` and `techspec` skills and a `specs/README.md` meta file.
File name: `<level>_<YYYYMMDD>-<n>_<short-english-name>.md`, where `<YYYYMMDD>-<n>` is the spec's ID,
unique within its level (`n` counts from 1 per level and day; see 0003). Header: `parent:`, `status:`, and `fixes:`
for corrections. Statuses: draft, approved, implemented, superseded, rejected. Commits and PRs carry
a `Spec: <tech spec>` line. Specs are committed; temporary working files live in the git-ignored
`.agent/` folder.

## Defects
A defect gets a new spec at the level of the mistake: a technical mistake gets a new tech spec under
the original feature; a conceptual mistake gets a new feature spec under the original idea, both with
a `fixes:` reference. Pure maintenance needs no spec.

## Why
Ideas become clear, agent-friendly units that are easy to implement, and the reason behind any piece
of code can be traced back later.
