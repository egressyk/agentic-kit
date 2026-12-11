#!/usr/bin/env bash
# PreCompact: stdout becomes instructions for the compaction summary.
# Also writes a mechanical snapshot to .agent/snapshot.md (git-ignored).
set -euo pipefail
cd "${CLAUDE_PROJECT_DIR:-.}"
mkdir -p .agent

{
  echo "# Snapshot before compaction"
  echo "time: $(date '+%Y-%m-%d %H:%M')"
  b="$(git branch --show-current 2>/dev/null || true)"; echo "branch: ${b:-unknown}"
  echo
  echo "## git status"
  git status --short 2>/dev/null | head -n 50 || true
  echo
  echo "## last commits"
  git log -5 --oneline 2>/dev/null || true
} > .agent/snapshot.md

cat <<'MSG'
When summarising, preserve exactly:
- the active spec file names (specs/...) and the work plan file (.agent/work/...),
- the current step and the single next action,
- decisions made in this session and why,
- failing tests or errors with file:line,
- files changed and not yet committed.
After compaction, update .agent/handoff.md with the /handoff structure before continuing.
MSG
exit 0
