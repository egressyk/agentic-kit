#!/usr/bin/env bash
# PreToolUse (Edit|Write|MultiEdit) wrapper for protect-specs.mjs.
# Fail closed: without Node.js the spec protection cannot run, so edits to spec files are blocked
# (exit 2) instead of silently passing. Edits to other files are never blocked here.
input="$(cat)"
if command -v node >/dev/null 2>&1; then
  printf '%s' "$input" | node "${CLAUDE_PROJECT_DIR:-.}/.claude/hooks/protect-specs.mjs"
  exit $?
fi
re='"file_path"[[:space:]]*:[[:space:]]*"[^"]*specs[/\\]+(idea|feature|tech)_specs[/\\]'
if [[ "$input" =~ $re ]]; then
  echo "Node.js is not installed, so the spec protection hook cannot check this edit. Install Node.js (LTS) and retry; until then spec files under specs/ cannot be edited." >&2
  exit 2
fi
exit 0
