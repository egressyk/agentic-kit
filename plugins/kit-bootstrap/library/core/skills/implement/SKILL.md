---
name: implement
description: Implement an approved tech spec step by step, with tests, review and spec-linked commits. Use when the user asks to build or code something that has an approved tech spec.
argument-hint: "<tech spec file name>"
---

# Implement

Input: one tech spec in `specs/tech_specs/` (`$ARGUMENTS`). Its `status` must be `approved`; if it is
not, stop and say so. Load the tech spec and the code it names. Do not load the feature or idea spec
unless the tech spec is ambiguous; then read the parent feature only.

By default the code is written by the `implementer` subagent (Sonnet, fresh context per step); this
session plans, checks, reviews and commits. Implement in this session instead only when the user asks
for it (e.g. "implement inline" or "without subagent"). Do not pass a `model` when starting the
`implementer` unless the user asks for another model; the project's default lives in the `model:`
line of `.claude/agents/implementer.md`.

## Steps

1. Write a short working plan to `.agent/work/<tech spec name>.md` (git-ignored): the spec's steps
   as a checklist. Add the open MEDIUM and LOW findings from `.agent/reviews/<tech spec name>` under
   the step they belong to; settle them in the code and its tests, not in the spec. Update the plan
   as you go; it is what `/handoff` and `/resume` rely on.
2. For each step, start the `implementer` subagent with the tech spec file name, the step, the
   working plan path and the findings of that step. Small adjacent steps may go in one call. Read
   its report and check the diff (`git diff`); if it reports `failed` or the diff is out of scope,
   start it again with what to fix, or fix it here. Tick the step in the working plan. (Inline mode:
   change the code, add or update the tests the spec lists, build (or typecheck) and test the touched
   packages or projects (`AGENTS.md` has the commands); use the `test-runner` subagent for long
   runs.)
3. Commit per step when the user wants commits. Every commit message ends with
   `Spec: <tech spec file name>`.
4. If reality contradicts the spec (the `implementer` reports `blocked`), stop and tell the user. (This applies while the spec is
   `approved`; an `implemented` spec is frozen and only a new spec can change it.) Either the spec is updated (still
   `approved`, with a short "Changed during implementation" note), or the work goes back to
   `/techspec`.
5. When all steps are done, check every acceptance criterion (`T1`, ...) of the tech spec: tick it in
   the spec only when its test passes or it is otherwise verified. Then run the `reviewer` subagent
   against the spec and fix what it finds. Work is not done while a criterion is unticked.
6. Tell the user what was done. After merge, set the tech spec to `status: implemented`; if it has a
   `fixes:` line, set that spec to `status: superseded`. When all tech specs of a feature are
   implemented, offer to mark the feature `implemented` too.
