#!/usr/bin/env bash
# Wrapper for approval-gate.mjs (PreToolUse Bash|AskUserQuestion, PostToolUse AskUserQuestion).
# Without Node.js nothing can approve a spec (spec-tools.mjs needs it too), so this passes through
# instead of blocking every Bash call. session-start.sh warns when Node.js is missing.
command -v node >/dev/null 2>&1 || exit 0
exec node "${CLAUDE_PROJECT_DIR:-.}/.claude/hooks/approval-gate.mjs"
