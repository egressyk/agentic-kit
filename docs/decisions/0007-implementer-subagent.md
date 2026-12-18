# 0007: Implementation runs in a Sonnet subagent by default

Date: 2026-12-18 · Status: accepted

## Decision
`/implement` hands every step of the tech spec (or a few small adjacent steps) to the `implementer`
agent, which runs on Sonnet (`model: sonnet`) with fresh context. The main session keeps the working
plan, checks each report and diff, ticks acceptance criteria, runs the `reviewer` agent and commits.
The `implementer` never edits `specs/`, never commits and stops on a contradiction with the spec, so
the spec rules and the human-only gates stay with the main session (the spec hooks also fire inside
subagents).

Implementing in the main session remains an option the user asks for. Claude passes no per-call model
override unless the user asks; a project that wants another default edits the `model:` line of
`.claude/agents/implementer.md` (or sets `CLAUDE_CODE_SUBAGENT_MODEL_FORCE`).

## Why
Implementation is the longest, noisiest phase: file reads, build and test output fill the main
context and push the planning and review state out. A fresh subagent per step keeps the main
session small, which also makes `/handoff` and `/resume` cheaper. With an approved, lean tech spec the
coding work is well specified, so Sonnet is enough and cheaper; judgement-heavy work (specs, reviews,
deciding what to do on a contradiction) stays in the main session's model.
