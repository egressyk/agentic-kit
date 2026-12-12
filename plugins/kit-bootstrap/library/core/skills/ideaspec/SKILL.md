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
4. Check for conflicts and overlaps with earlier ideas. List `specs/idea_specs/` and read only the
   ideas whose `status` is `draft`, `approved` or `implemented`, and from each only the header, the
   title and the `Problem`, `Outcome` and `Scope` sections. This is a judgement, not an exact check:
   report each candidate to the user in one line (which idea, conflict or overlap, why) and let them
   decide:
   - **Replaces** an earlier idea → `supersedes: <idea file>` in the new header; when the new idea is
     approved (`/approve` does this), set the old one to `status: superseded` (the only edit to the old file).
   - **Overlaps** but both stay valid → `related: <idea file>, <idea file>`.
   - **Conflicts** and neither replaces the other → narrow one of them first. An idea with an
     unresolved conflict cannot be approved.
   If nothing relevant is found, say so in one line.
5. Get the file name with `node .claude/scripts/spec-tools.mjs next-name idea <short-english-name>`
   (it adds today's date and the next number, e.g. `idea_20261212-1_offline-sync.md`) and write
   `specs/idea_specs/<that name>` from [template.md](template.md).
6. Set `status: draft`. Tell the user the file name and the next steps: `/specreview <file name>`
   until it passes, then `/approve <file name>`, then `/featurespec <file name>`.
