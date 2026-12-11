#!/usr/bin/env bash
# SessionStart: put the current handoff (if any) into the new session's context.
# stdout of a SessionStart hook is added to Claude's context.
set -euo pipefail
cd "${CLAUDE_PROJECT_DIR:-.}"

branch="$(git branch --show-current 2>/dev/null || true)"; branch="${branch:-unknown}"

if [[ -f .agent/handoff.md ]]; then
  echo "A handoff from an earlier session exists (.agent/handoff.md, current branch: ${branch})."
  echo "Do not act on it automatically; if the user wants to continue, use /resume."
  echo "----- .agent/handoff.md (first 80 lines) -----"
  head -n 80 .agent/handoff.md
fi
exit 0
