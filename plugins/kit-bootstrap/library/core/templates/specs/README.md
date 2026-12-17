# Specs

This folder holds the project's specification chain. Every change in behaviour is traceable from
code back to the idea it came from:

```
commit / PR  ──"Spec:"──▶  tech spec  ──parent──▶  feature spec  ──parent──▶  idea spec
```

## Why three levels

Each level narrows the problem and lowers the cognitive load of the next one:

| Level | Folder | Skill | Answers | Reads (context) |
| --- | --- | --- | --- | --- |
| Idea | `idea_specs/` | `/ideaspec` | Why, for whom, what outcome? | The user's idea, questions and answers |
| Feature | `feature_specs/` | `/featurespec` | What exactly, in digestible pieces? | One approved idea spec + the codebase where needed (read-only, no design) |
| Tech | `tech_specs/` | `/techspec` | How: decisions, files, interfaces, tests? | One approved feature spec + the codebase (not the idea) |

Of the specs, a skill loads only the direct parent, never the grandparent. Reading code is separate:
`/featurespec` and `/techspec` may read the codebase; only the tech spec decides code organisation. An idea may yield several features; a
feature may yield several tech specs.

## File names

`<level>_<YYYYMMDD>-<n>_<short-english-name>.md`, e.g. `idea_20261212-1_offline-sync.md`,
`feature_20261212-1_offline-queue.md`, `feature_20261212-2_conflict-resolution.md`,
`tech_20261213-1_offline-queue-storage.md`.

- `<YYYYMMDD>-<n>` is the spec's **ID**, unique within its level: `n` counts up from 1 for each
  level and day (the second feature spec created on 2026-12-12 is `20261212-2`). Together with the
  level (`feature 20261212-2`) it identifies a spec without its name.
- Never pick `n` by hand: `node .claude/scripts/spec-tools.mjs next-name <level> <short-name>`
  prints the next free file name.
- `short-english-name`: kebab-case, 2–5 words.

## Header

The first lines of every spec are machine-readable, before the title:

```
parent: <parent file name | none>
status: <status>
fixes: <file name of the spec this one corrects>   # only for fixes
source: <ticket id or link>                        # ideas from /intake
supersedes: <idea file name>                       # ideas only: replaces an earlier idea
related: <idea file name>, ...                     # ideas only: overlaps, both stay valid
```

- Ideas have `parent: none`.
- Features point to an idea, tech specs to a feature, always by file name only.

## Implemented specs are frozen

Once a spec has reached `implemented` (and also when it is `superseded`), only its `status` line may
change. Any change in content goes into a new spec that points to it (`fixes:` for a defect,
`supersedes:` for a replaced idea). A `PreToolUse` hook (`.claude/hooks/protect-specs.mjs`) blocks
other edits. Before that point (`draft`, `approved`) a spec may still be edited, e.g. to tick
acceptance criteria during implementation.

## Conflicts between ideas

`/ideaspec` compares a new idea with the live earlier ideas (`draft`, `approved`, `implemented`),
reading only their headers and their Problem, Outcome and Scope sections. It is a judgement, not an
exact check; the user decides. A replaced idea is linked with `supersedes:` and becomes `superseded`
when the new idea is approved; an overlap is linked with `related:`. An idea with an unresolved
conflict cannot be approved.

Links are one-directional: only the newer spec names the older one, and the older file changes only
its status. To find what points to a spec, search: `grep -l "<file name>" specs/*/*.md`.

## Acceptance criteria

Every feature spec and every tech spec has an `Acceptance criteria` section; a spec without one
cannot be approved.

- Feature criteria are numbered `F1`, `F2`, ...: observable, testable statements of done.
- Tech criteria are numbered `T1`, `T2`, ...: each names the feature criteria it covers
  (`T1 (covers F1)`), plus technical checks. Every `F` is covered by at least one `T`.
- Implementation ticks a `T` only when its test passes or it is otherwise verified.

## Review and approval

```
write (/ideaspec, /featurespec, /techspec) ─▶ /specreview ─FAIL─▶ change the spec ─┐
                                                  ▲                                  │
                                                  └──────────────────────────────────┘
                                             PASS ─▶ /approve ─▶ next level
```

- `/specreview` runs an independent `spec-reviewer` subagent with fresh context: it sees only the
  spec and its direct parent (and, for tech specs, the code). Its verdict and findings go to
  `.agent/reviews/<spec file name>` (git-ignored, but kept: `/implement` reads it). Specs never get
  a review section: while a spec fails review it is changed until it passes.
- Reviews converge: a `FAIL` is fixed in one pass, and the re-review checks those findings and the
  changed text only. Two rounds are the norm; a third needs the user's go-ahead (a click on
  `Run round 3`), and so does every further round. `spec-tools.mjs round` counts the rounds and the
  review file records `round: <n>`; a hook refuses a review file with the wrong or a disallowed round.
- Only blocking problems are HIGH. MEDIUM and LOW findings are carried into `/implement`, not fixed
  in the spec.
- Tech specs are written just in time, one feature ahead of the implementation, and stay lean:
  decisions, changed files, public interfaces, data, risks, tests. Internal mechanics are left to
  the code.
- Only the user approves, in one of two ways: typing `/approve <spec>`, or clicking `Approve` when
  Claude asks with a question that names the spec (offered after a `PASS` review). Both run
  `.claude/scripts/spec-tools.mjs approve`; for the click, the `approval-gate` hook runs it after the
  user's answer. Claude cannot run it itself, and hooks block editing `status: approved` by hand.
  The script refuses unless: the spec is `draft`; the last review is `PASS` and was made on the current
  content; the parent is `approved` or `implemented`; acceptance criteria exist; every `F` of the
  parent feature is covered by a `T`; every `supersedes:`, `fixes:` and `related:` file exists.
- `/specstatus` prints the whole chain as a tree with statuses and review state.

## Sources

Work that arrives from outside (ticket, issue, email) enters through `/intake`, which writes an idea
draft with a `source: <id or link>` header line. The source system is never written to unless the
user asks.

## Statuses

| Status | Meaning | Next allowed |
| --- | --- | --- |
| `draft` | Being written, reviewed and changed | `approved` (only by the user: `/approve` or the `Approve` button), `rejected` |
| `approved` | Agreed; the next level may start from it | `implemented`, `superseded` |
| `implemented` | Merged into the codebase (tech specs; features/ideas when all children are) | `superseded` |
| `superseded` | Replaced by a newer spec (usually a fix); keep the file | – |
| `rejected` | Decided against; keep the file for the record | – |

A next-level spec can only start from an `approved` parent. Only the user approves, with `/approve` or the `Approve` button.

## Defects

Every defect comes from a mistake at some level. `/bugspec` finds that level and creates the new spec
there:

- **Technical mistake** (the feature was right, the implementation was not): a new tech spec whose
  `parent` is the feature where the behaviour was originally specified, with `fixes:` naming the
  faulty tech spec.
- **Conceptual mistake** (the feature itself was wrong or incomplete): a new feature spec whose
  `parent` is the original idea, with `fixes:` naming the faulty feature spec; then a new tech spec
  from it.
- The faulty spec becomes `superseded`. Over time, `fixes:` lines show where mistakes tend to arise.

Pure maintenance (dependency bumps, formatting, typos) needs no spec.

## Linking code to specs

Every implementation commit and PR description includes `Spec: <tech spec file name>`. To answer
"why is this code like this?": `git log` on the lines → `Spec:` → tech spec → `parent` → feature →
`parent` → idea.

## What does not belong here

Plans, notes, handoff state and anything temporary live in `.agent/` (git-ignored).
