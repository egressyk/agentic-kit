# 0006: Converging spec reviews and lean tech specs

Date: 2026-12-17 · Status: accepted · Amends: 0002

## Decision
- `/specreview` converges. The first review finds the problems; a `FAIL` is fixed in one pass and
  re-reviewed. The re-review gets the previous review and checks its CRITICAL/HIGH findings and the
  changed text only; it does not search again for MEDIUM/LOW detail.
- Two rounds are the norm. Beyond that, Claude stops and offers: one more round, split the spec,
  a short spike, or raising the finding to the parent spec. Each round beyond the norm needs the
  user's click on `Run round <n>`.
- The rounds are counted by the machine, not by Claude's memory: review files carry `round: <n>`,
  `spec-tools.mjs round` computes the next number and refuses a disallowed round, `protect-specs.mjs`
  refuses review files with a wrong or disallowed round, and `approval-gate.mjs` records the user's
  go-ahead (`spec-tools.mjs allow-round`), which Claude cannot run itself.
- HIGH is reserved for blocking problems (wrong direction, uncovered parent criterion, untestable
  requirement, conflict between sections, open security, data-loss or irreversible side-effect risk).
  MEDIUM/LOW findings stay in the kept review file and are settled by `/implement` in code and tests.
- Tech specs are written just in time, one feature ahead of the implementation, and stay lean:
  decisions, changed files, public interfaces, data, risks and the test per criterion. Internal
  mechanics are left to the code. Unverified framework behaviour is settled by a throwaway spike or
  marked "verify in step N" with a fallback.
- `/approve` is unchanged: the last review must be `PASS` on the current content.

## Why
In practice, two tech specs of one feature needed 14 review rounds. After the first one or two, each
fresh-context review found a deeper layer of implementation detail (order of filters, error handling
inside a component, framework edge cases) and rated it HIGH, so the loop never converged. Idea and
feature specs were worth their cost; tech-spec detail written far ahead of the code was not, because
the code and its tests settle such detail more cheaply, and earlier features change later tech specs.

## Limits
The round guards stop an accidental endless loop, not a determined workaround (e.g. writing a review
file through the shell). A spec renamed into a new file starts counting again.
