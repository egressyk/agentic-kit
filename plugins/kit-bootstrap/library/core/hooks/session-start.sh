#!/usr/bin/env bash
# SessionStart: put the current handoff (if any) into the new session's context.
# stdout of a SessionStart hook is added to Claude's context.
set -euo pipefail
cd "${CLAUDE_PROJECT_DIR:-.}"

if ! command -v node >/dev/null 2>&1; then
  echo "WARNING: Node.js is not installed. Spec files cannot be edited (the protection hook fails closed), and /approve, /specstatus and spec file naming (.claude/scripts/spec-tools.mjs) do not work. Tell the user to install Node.js (LTS)."
fi

branch="$(git branch --show-current 2>/dev/null || true)"; branch="${branch:-unknown}"

if [[ -f .agent/handoff.md ]]; then
  echo "A handoff from an earlier session exists (.agent/handoff.md, current branch: ${branch})."
  echo "Do not act on it automatically; if the user wants to continue, use /resume."
  echo "----- .agent/handoff.md (first 80 lines) -----"
  head -n 80 .agent/handoff.md
fi
exit 0
