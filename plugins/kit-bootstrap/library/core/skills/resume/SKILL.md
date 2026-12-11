---
name: resume
description: Continue work from .agent/handoff.md in a fresh session, after checking it against the repository's actual state. Use at the start of a session when the user wants to pick up where the last one stopped.
---

# Resume

1. Read `.agent/handoff.md`. If it does not exist, say so and ask what to work on.
2. Check it against reality: current branch, `git status`, `git log -5 --oneline`, and the work plan
   file it names. List any mismatch (other branch, uncommitted changes not mentioned, commits after
   the handoff time).
3. Load the active tech spec it names, and only the code the "In progress" and "Next step" lines
   point to.
4. Summarise for the user in three lines: goal, where things stand, the next step. Ask for a go
   ahead before changing anything if there was a mismatch; otherwise continue with the next step.
