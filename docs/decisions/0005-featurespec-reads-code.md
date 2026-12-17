# 0005: Feature specs may read the code

Date: 2026-12-17 · Status: accepted · Amends: 0002

## Decision
`/featurespec` may read the codebase (read-only, as needed; broad searches through the `explorer`
agent). The spec-loading rule is unchanged: of the specs, it loads only the parent idea. The feature
spec still describes *what* the user gets, not *how* it is built; file names, modules and code design
stay in the tech spec. `spec-reviewer` checks a feature spec's statements about current behaviour
against the code and flags implementation design in it. `/ideaspec` is unchanged (`AGENTS.md` only,
unless the user asks).

## Why
Without the code, a feature spec could describe flows, terms or constraints that contradict what the
product already does, and the mismatch only surfaced at the tech spec. Reading the code is not the
same as designing it: keeping design out of the feature spec preserves the lower cognitive load of
each level that 0002 is about.
