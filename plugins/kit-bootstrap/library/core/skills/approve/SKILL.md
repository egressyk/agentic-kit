---
name: approve
description: Approve a draft spec after checking its gate (passed review on the current version, acceptance criteria, parent approved, coverage of the parent's criteria). Use only when the user asks to approve a spec.
argument-hint: "<spec file name>"
disable-model-invocation: true
---

# Approve

Only the user approves specs; this skill is the only way to set `status: approved`.

1. Run `node .claude/scripts/spec-tools.mjs approve $ARGUMENTS`.
2. If it prints problems, show them and stop. Typical fixes: run `/specreview` again after a change,
   approve the parent first, add or map acceptance criteria.
3. If it prints `approved`, tell the user, and name the next step: `/featurespec` for an idea,
   `/techspec` for a feature, `/implement` for a tech spec. If the spec has `supersedes:`, set that
   spec to `status: superseded` now.
