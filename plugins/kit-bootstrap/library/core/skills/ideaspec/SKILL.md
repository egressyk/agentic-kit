---
name: ideaspec
description: Clarify a new, still abstract idea through questions and write it up as an idea spec in specs/idea_specs/. Use when the user brings a new idea, product direction or larger change that has no spec yet.
argument-hint: "[the idea in a sentence]"
---

# Idea spec

Turn the user's idea into an idea spec. Stay at the level of *why* and *what outcome*; do not design
features or code. Do not read the codebase beyond `AGENTS.md` unless the user asks.

Read `specs/README.md` first for naming, header and status rules.

## Steps

1. Restate the idea in one sentence (`$ARGUMENTS` if given).
2. Ask clarifying questions in **one** message, at most 7, only where the answer is not obvious:
   problem and who has it; desired outcome and how we will know it worked; scope and explicit
   non-goals; constraints (time, money, legal, technical); risks and open unknowns; priority.
3. Iterate until the user says it is clear enough. Record unanswered points as open questions
   rather than guessing.
4. Write `specs/idea_specs/idea_<YYYYMMDD>_<short-english-name>.md` from [template.md](template.md)
   with today's date. Check the folder first for a name clash (`-2` suffix).
5. Set `status: draft`. Tell the user the file name and that the next step after their approval is
   `/featurespec <file name>`. Only the user changes the status to `approved`.
