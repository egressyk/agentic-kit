# Changelog

## 0.4.0 (2026-12-11)
- Implemented (and superseded) specs are frozen: only the `status` line may change; changes go into a new spec. Enforced by a new `PreToolUse` hook, `protect-specs.mjs`.

## 0.3.0 (2026-12-11)
- `ideaspec` checks a new idea against live earlier ideas (judgement, user decides). New idea header lines `supersedes:` and `related:`; links are one-directional, the replaced idea only changes status. Unresolved conflicts block approval.

## 0.2.0 (2026-12-11)
- Feature and tech specs must have a numbered acceptance criteria list (`F1`…, `T1 (covers F1)`…); every feature criterion is covered by a tech criterion. `implement` ticks criteria only when verified; `reviewer` checks them.

## 0.1.0 (2026-12-11)
- First version: `kit-bootstrap` plugin with the `project-init` skill and the `detect.mjs` and `leak-check.mjs` scripts.
- Core templates: AGENTS.md, CLAUDE.md, settings.json, specs/README.md; skills: ideaspec, featurespec, techspec, bugspec, implement, handoff, resume; agents: explorer, reviewer, test-runner; hooks: SessionStart, PreCompact.
- Stack pack: ts-monorepo.
