---
name: approve
description: Approve a draft spec after checking its gate (passed review on the current version, acceptance criteria, parent approved, coverage of the parent's criteria). Only the user runs it, by typing /approve <spec file name>.
argument-hint: "<spec file name>"
disable-model-invocation: true
allowed-tools: Bash(node "${CLAUDE_PROJECT_DIR}/.claude/scripts/spec-tools.mjs" approve *)
---

# Approve

Only the user approves specs. There are two ways, and both run `.claude/scripts/spec-tools.mjs`
without Claude's own tool calls:

- the user types `/approve <spec file name>` (this skill: the command below runs as it loads);
- the user clicks an option labelled `Approve` in an `AskUserQuestion` whose question names one spec
  file; the approval hook (`.claude/hooks/approval-gate.mjs`) then runs the same check and approval.

Result of the approval the user just started:

!`node "${CLAUDE_PROJECT_DIR}/.claude/scripts/spec-tools.mjs" approve $ARGUMENTS --no-fail`

1. If the result lists problems, show them and stop. Typical fixes: run `/specreview` again after a
   change, approve the parent first, add or map acceptance criteria. Never approve another way.
2. If it says `approved`, tell the user, and name the next step: `/featurespec` for an idea,
   `/techspec` for a feature, `/implement` for a tech spec. If the spec has `supersedes:`, set that
   spec to `status: superseded` now.
