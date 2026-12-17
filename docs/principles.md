# Principles

1. **Lay down, then step away.** The framework works only at bootstrap time. Everything the project
   uses is written into the project's own files and belongs to the project from then on.
2. **No leakage in either direction.** Templates contain no data from specific projects; the project
   gets no reference to the framework (no marketplace entry, no version marker); nothing flows back
   from a project automatically. `leak-check.mjs` enforces this.
3. **Thin, always-loaded context.** `AGENTS.md` stays under 200 lines and holds only facts that are
   always true. Area-specific knowledge goes into path-scoped rules, multi-step procedures into skills.
4. **Deterministic where possible.** What must happen every time (formatting, protecting secrets,
   handoff snapshots) is a hook or a permission rule, not a request in a prompt.
5. **Spec chain.** Idea → feature → tech, with lower cognitive load at each level; each skill loads
   only the direct parent spec (feature and tech skills may also read the code; see ADR 0005). Defects get a new spec at the level where the mistake happened.
6. **Abstract core, swappable stack packs.**
7. **Open to other tools.** The project description lives in `AGENTS.md`; skills, agents and hooks
   are Claude Code specific.
8. **Hybrid generation.** Templates provide the skeleton and headings; Claude fills them in from the
   survey and the interview.
