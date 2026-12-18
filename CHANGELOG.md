# Changelog

## 0.11.0 (2026-12-18)
- `/implement` delegates by default: a new `implementer` agent (`model: sonnet`; Read, Edit, Write, Grep, Glob, Bash) writes the code and tests of each step with fresh context and reports status (`done` / `blocked` / `failed`), changed files, checks and proven `T` criteria. The main session plans, checks the diff, ticks criteria, runs the `reviewer` and commits; the `implementer` never edits specs or commits, and stops on a contradiction with the spec.
- Implementing in the main session stays possible when the user asks for it. Claude passes no model override unless asked; a project changes its default in the `model:` line of `.claude/agents/implementer.md`. ADR 0007.

## 0.10.0 (2026-12-17)
- Converging spec reviews. `spec-reviewer` has a re-review mode (input `previous review: <path>`): it checks the earlier CRITICAL/HIGH findings and looks for new blocking problems only in changed text, without a new search for MEDIUM/LOW detail. Stricter severity rules (HIGH only for a wrong design direction, an uncovered parent criterion, an untestable requirement, a conflict between sections, or an open security, data-loss or irreversible side-effect risk); a gap in internal mechanics of a tech spec is at most MEDIUM. At most 12 findings (was 20).
- `/specreview`: a `FAIL` is fixed in one pass, then re-reviewed. Two rounds are the norm; after that Claude stops and asks (`Run round <n>`, split the spec, spike first, raise to parent). Rounds are counted by the machine: review files carry `round: <n>`, `spec-tools.mjs round` gives the next number and refuses a round beyond the norm without the user's go-ahead, `protect-specs.mjs` refuses review files with a wrong or disallowed round, and only the user's click on `Run round <n>` records a go-ahead (`approval-gate.mjs` runs `spec-tools.mjs allow-round`; Claude's own calls are blocked). On `PASS` it reports how many MEDIUM/LOW findings stay open. `/approve` is unchanged.
- Review files in `.agent/reviews/` are kept: `/implement` adds their open MEDIUM/LOW findings to the working plan and settles them in code and tests.
- `/techspec`: just in time (only the feature implemented next) and lean (decisions, files, public interfaces, data, risks, tests; no internal mechanics). Unverified framework behaviour is settled by a throwaway spike or written as "verify in step N" with a fallback. Later specs of the same pattern refer to the first one. Split guide: more than about 8 `T` criteria or 7 steps, or more than one concern.
- `specs/README.md`, `AGENTS.md` template and ADR 0006 updated.

## 0.9.0 (2026-12-17)
- `featurespec` may read the codebase (read-only, as needed, e.g. through the `explorer` agent) to ground behaviour in what already exists. It still loads only the parent idea among the specs, and the feature spec still describes behaviour, not implementation. `spec-reviewer` checks a feature spec's claims about current behaviour against the code and flags implementation design in it. `specs/README.md`, principles and ADR 0005 updated.

## 0.8.0 (2026-12-17)
- Spec approval by button: after a `PASS` review Claude asks with `AskUserQuestion` ("Approve <spec>?", `Approve` / `Not yet`). When the user clicks `Approve`, a new `PostToolUse` hook (`approval-gate.mjs`, run through `approval-gate.sh`) runs the approval gate and sets the status; Claude only reports the result. Typing `/approve <spec>` still works.
- Approval stays human-only, now enforced by hooks: Claude's own `spec-tools.mjs approve` calls and `AskUserQuestion` calls with pre-filled answers on an approval question are blocked, and `protect-specs.mjs` blocks any edit that sets `status: approved`. `/approve` runs the script as an injected command when the user types it (`--no-fail` keeps the problems visible).

## 0.7.0 (2026-12-16)
- .NET support: `detect.mjs` reports solutions (`.sln`/`.slnx`), projects (test projects and their framework), `global.json` SDK and test runner, repo-wide build files and suggested `dotnet` commands; `suggestedStacks` replaces `suggestedStack` and can list several packs.
- New `dotnet` stack pack: per-project rules, C# and test rules, whitespace format-on-edit hook (`dotnet format whitespace --folder`), `dotnet` command permissions. Combinable with `ts-monorepo`.
- Node.js stays the only script runtime, but is checked: `project-init` stops without it (step 0), `AGENTS.md` lists it as a prerequisite, the spec protection hook runs through `protect-specs.sh` and fails closed (blocks spec edits) when Node.js is missing, and the SessionStart hook warns.
- Core templates are stack-neutral: "package or project", "build (or typecheck)" instead of TypeScript-only wording.

## 0.6.0 (2026-12-12)
- Spec IDs: file names are `<level>_<YYYYMMDD>-<n>_<name>.md`; `<YYYYMMDD>-<n>` is unique within a level, `n` counts per level and day. `spec-tools.mjs next-name` assigns it. Replaces the `-2` clash suffix.

## 0.5.0 (2026-12-11)
- Spec review gate: `spec-reviewer` agent (fresh context, level-specific checks, PASS/FAIL) and `/specreview`; findings stay in `.agent/reviews/`, specs get no review section.
- `/approve`: the only way to approve; `spec-tools.mjs` checks review verdict on current content, parent status, acceptance criteria and F→T coverage.
- `/specstatus`: chain tree with statuses and review state. `/intake`: ticket or document to idea draft with a `source:` header.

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
