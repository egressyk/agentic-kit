# 0004: Spec approval by button

Date: 2026-12-17 · Status: accepted

## Decision
A spec can be approved in two ways, both started by the user: typing `/approve <spec>`, or clicking
`Approve` in an `AskUserQuestion` that names exactly one spec file (Claude offers it after a `PASS`
review). For the click, the `approval-gate.mjs` `PostToolUse` hook reads the user's answer and runs
`spec-tools.mjs approve` itself. Claude never runs the approval: hooks block its `spec-tools.mjs approve`
calls, approval questions with pre-filled answers, and edits that set `status: approved`.

## Why
`/approve` had `disable-model-invocation: true`, so after the user clicked an `Approve` button Claude
could not invoke it, and the user had to type the command. The click is the user's own act, so it
counts as approval; the hook makes that path deterministic instead of relying on Claude's judgement.

## Limits
The guards stop accidental self-approval, not a determined workaround (e.g. a shell rewrite of the
status line). Reviews of the diff remain the backstop. The click path needs Node.js, like the rest of
the spec tooling.
