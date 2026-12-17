---
name: specreview
description: Review a draft spec with an independent spec-reviewer subagent and record the verdict in .agent/reviews/. A spec must pass review before /approve. Use after writing or changing an idea, feature or tech spec.
argument-hint: "<spec file name>"
---

# Spec review

Input: one spec file name (`$ARGUMENTS`) in `specs/*_specs/` with `status: draft`.

1. Run the `spec-reviewer` subagent with the file name. Give it nothing else: no summary, no
   explanation of intent. A fresh reader is the point.
2. Compute the spec's content hash: `node .claude/scripts/spec-tools.mjs hash <file name>`.
3. Write `.agent/reviews/<file name>` (git-ignored; overwrite any previous review):
   ```
   spec: <file name>
   sha256: <hash>
   reviewed: <YYYY-MM-DD HH:MM>
   verdict: <PASS|FAIL>

   <the reviewer's findings, verbatim>
   ```
4. Show the user the verdict and the findings.
5. On `FAIL`: work through the CRITICAL and HIGH findings with the user, change the spec, and run
   `/specreview` again. Repeat until it passes. MEDIUM and LOW findings are the user's call.
   The spec itself never gets a review section; the review only gates it.
6. On `PASS`: offer the approval as a button. Call `AskUserQuestion` with one question that names the
   spec file, e.g. "Approve <file name>?", and the options `Approve` and `Not yet`. Do not fill in
   `answers`. If the user clicks `Approve`, the approval hook runs the gate and sets the status, and
   its result arrives with the tool result: report it and name the next step as `/approve` does.
   Never approve any other way; the user can also type `/approve <file name>`.
