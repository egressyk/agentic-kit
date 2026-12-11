---
name: handoff
description: Save the current work state to .agent/handoff.md so a fresh session can continue without the chat history. Use when context is getting full, before stopping mid-task, or when the user says to hand off.
---

# Handoff

Write `.agent/handoff.md` (create `.agent/` if missing; it is git-ignored). Overwrite the previous
handoff. Keep it under 60 lines and use exactly this structure:

```
# Handoff
updated: <YYYY-MM-DD HH:MM>
branch: <git branch>
spec: <active tech spec file name, or none>
work plan: <.agent/work/... file, or none>

## Goal
<one or two sentences>

## Done
- ...

## In progress
- <what, where (file:line), what state it is in>

## Decisions
- <decision> (why)

## Next step
<the single next concrete action>

## Watch out
- <failing tests, traps, things not to redo>
```

Facts only, no narrative. Name files and commands exactly. Then tell the user the handoff is saved
and that a new session can continue with `/resume`.
