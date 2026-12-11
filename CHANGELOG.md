# Changelog

## 0.2.0 (2026-12-11)
- Feature and tech specs must have a numbered acceptance criteria list (`F1`…, `T1 (covers F1)`…); every feature criterion is covered by a tech criterion. `implement` ticks criteria only when verified; `reviewer` checks them.

## 0.1.0 (2026-12-11)
- First version: `kit-bootstrap` plugin with the `project-init` skill and the `detect.mjs` and `leak-check.mjs` scripts.
- Core templates: AGENTS.md, CLAUDE.md, settings.json, specs/README.md; skills: ideaspec, featurespec, techspec, bugspec, implement, handoff, resume; agents: explorer, reviewer, test-runner; hooks: SessionStart, PreCompact.
- Stack pack: ts-monorepo.
