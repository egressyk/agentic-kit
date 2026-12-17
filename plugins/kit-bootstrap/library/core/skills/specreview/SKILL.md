---
name: specreview
description: Review a draft spec with an independent spec-reviewer subagent and record the verdict in .agent/reviews/. A spec must pass review before /approve; two rounds are the norm. Use after writing or changing an idea, feature or tech spec.
argument-hint: "<spec file name>"
---

# Spec review

Input: one spec file name (`$ARGUMENTS`) in `specs/*_specs/` with `status: draft`.

Reviews should converge: the first review finds the problems, a re-review checks the fixes. Two
rounds (the first review plus one re-review) are the norm; the machine counts them.

1. Get the round: `node .claude/scripts/spec-tools.mjs round <file name>`. It prints `round: <n>`
   and, from round 2 on, `previous review: .agent/reviews/<file name>`. If it exits with a problem,
   the round needs the user's go-ahead: go to step 7 instead of reviewing.
2. On a re-review, read the previous review file first (it is overwritten in step 4). Run the
   `spec-reviewer` subagent with the file name and, on a re-review, the line
   `previous review: .agent/reviews/<file name>`. Give it nothing else: no summary, no explanation
   of intent. A fresh reader is the point.
3. Compute the spec's content hash: `node .claude/scripts/spec-tools.mjs hash <file name>`.
4. Write `.agent/reviews/<file name>` (git-ignored; overwrite the previous review). A hook checks
   that `round` is the number from step 1:
   ```
   spec: <file name>
   round: <n>
   sha256: <hash>
   reviewed: <YYYY-MM-DD HH:MM>
   verdict: <PASS|FAIL>

   <the reviewer's findings, verbatim>
   ```
   Keep this file: `/implement` takes the open MEDIUM and LOW findings from it.
5. Show the user the verdict and the findings.
6. On `FAIL`: fix all CRITICAL and HIGH findings in one pass, asking the user only where a decision
   is needed, then run `/specreview` again (the re-review). Do not fix MEDIUM or LOW findings on the
   way unless the fix is one line; they stay in the review file for `/implement`. The spec itself
   never gets a review section; the review only gates it.
7. Round limit: if the second round still fails (or step 1 refused a round), stop. Do not review
   again on your own. List the open CRITICAL and HIGH findings, then call `AskUserQuestion` with one
   question that names the spec file, e.g. "<file name> still fails review after <n-1> rounds. How do
   we go on?", and these options (leave `answers` out):
   - `Run round <n>`: fix once more and re-review;
   - `Split the spec`: the spec carries more than one concern;
   - `Spike first`: a short throwaway spike settles a framework question, then the spec is fixed;
   - `Raise to parent`: the finding is really a problem of the parent spec.
   Only a click on `Run round <n>` allows that round (the approval hook records it); each further
   round needs its own click. Never run more than three rounds without the user saying so.
8. On `PASS`: say how many MEDIUM and LOW findings stay open for the implementation. Then offer the approval as a button. Call `AskUserQuestion` with one question that names the
   spec file, e.g. "Approve <file name>?", and the options `Approve` and `Not yet`. Do not fill in
   `answers`. If the user clicks `Approve`, the approval hook runs the gate and sets the status, and
   its result arrives with the tool result: report it and name the next step as `/approve` does.
   Never approve any other way; the user can also type `/approve <file name>`.
