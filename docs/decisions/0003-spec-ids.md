# 0003: Spec IDs in file names

Date: 2026-12-12 · Status: accepted

## Decision
Every spec file name carries an incremental number after the date:
`<level>_<YYYYMMDD>-<n>_<short-english-name>.md`, e.g. `idea_20261212-1_facebook-event-finder.md`.
`<YYYYMMDD>-<n>` is the spec's ID, unique within its level; `n` counts from 1 for each level and day.
`spec-tools.mjs next-name` picks the number, so it is never chosen by hand. This replaces the earlier
"`-2` suffix on a same-day name clash" rule.

## Why
The character string `20261212-1` identifies a spec of a given level on its own, independent of its
descriptive name.
