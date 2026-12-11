---
name: specstatus
description: Show the spec chain as a tree with statuses and review state, and what is waiting on what. Use when the user asks where things stand, what to do next, or for an overview of specs.
---

# Spec status

1. Run `node .claude/scripts/spec-tools.mjs tree`.
2. Show the output as is, then add at most three lines: what is waiting for review, what is ready to
   approve (draft with a fresh PASS review), and what is approved but not yet broken down or
   implemented.
