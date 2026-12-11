# 0001: Lay down, then step away

Date: 2026-12-11 · Status: accepted

## Decision
The marketplace holds a single bootstrap plugin. The shared skills, agents and hooks do not run as
plugins inside projects; the bootstrap copies them into the project's `.claude/` folder.

## Why
The framework is universal, but once loaded into a project it should only lay down the frame, leak
nothing, and take no part in further development.

## Consequence
Improvements to the framework reach only projects bootstrapped afterwards. Existing projects can
adopt them by hand.
