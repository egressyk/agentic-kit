#!/usr/bin/env node
// PreToolUse (Edit|Write|MultiEdit): guards spec files.
//   - Once a spec has been implemented (status implemented or superseded), only its status line may
//     change. Any other change must go into a new spec.
//   - No edit may set `status: approved`: only the user approves, through /approve or an "Approve"
//     click (see approval-gate.mjs), and both write the status through spec-tools.mjs, not this tool.
// It also guards review files in .agent/reviews/ (written by /specreview):
//   - a review file must carry `round: <n>` with the round `spec-tools.mjs round` gives, and that round
//     must be allowed (the norm, or the user's go-ahead); so review rounds are counted by the machine;
//   - go-ahead files (`<spec>.go-ahead`) are written only by the approval hook after the user's click.
// Exit 2 blocks the tool call; stderr is shown to Claude as the reason.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve, relative } from "node:path";

const FROZEN = new Set(["implemented", "superseded"]);
const SPEC_RE = /(^|\/)specs\/(idea|feature|tech)_specs\/[^/]+\.md$/;
const REVIEW_RE = /(^|\/)\.agent\/reviews\/((?:idea|feature|tech)_\d{8}-\d+_[a-z0-9-]+\.md)(\.go-ahead)?$/;

let input;
try { input = JSON.parse(readFileSync(0, "utf8")); } catch { process.exit(0); }
const ti = input?.tool_input ?? {};
const root = process.env.CLAUDE_PROJECT_DIR || input?.cwd || process.cwd();
if (!ti.file_path) process.exit(0);
const abs = resolve(root, ti.file_path);
const rel = relative(root, abs).split("\\").join("/");
const review = rel.match(REVIEW_RE);
if (!review && !SPEC_RE.test(rel)) process.exit(0);

const before = existsSync(abs) ? readFileSync(abs, "utf8") : ""; // "" for a new file
const statusOf = (t) => (t.match(/^status:\s*([a-z-]+)/m) || [])[1];
const status = statusOf(before);

const applyEdit = (text, e) => {
  if (typeof e.old_string !== "string" || typeof e.new_string !== "string") return null;
  if (!text.includes(e.old_string)) return text; // the tool itself will fail; nothing to judge
  return e.replace_all ? text.split(e.old_string).join(e.new_string) : text.replace(e.old_string, e.new_string);
};

let after = null;
if (typeof ti.content === "string") after = ti.content;
else if (Array.isArray(ti.edits)) {
  after = before;
  for (const e of ti.edits) { after = applyEdit(after, e); if (after === null) break; }
} else after = applyEdit(before, ti);

if (review) {
  const [, , spec, goAhead] = review;
  if (goAhead) {
    process.stderr.write(`${rel}: only the user allows a review round beyond the norm, by clicking ` +
      `"Run round <n>" in an AskUserQuestion that names ${spec}; the approval hook writes this file. See /specreview.\n`);
    process.exit(2);
  }
  const script = join(root, ".claude", "scripts", "spec-tools.mjs");
  if (after === null || !existsSync(script)) process.exit(0);
  let out = "", allowed = true;
  try {
    out = execFileSync(process.execPath, [script, "round", spec], {
      cwd: root, env: { ...process.env, CLAUDE_PROJECT_DIR: root }, encoding: "utf8",
    });
  } catch (e) { out = `${e.stdout ?? ""}`; allowed = false; }
  const expected = (out.match(/^round:\s*(\d+)/m) || [])[1];
  if (!expected) process.exit(0); // spec not found etc.: nothing to count
  const written = (after.match(/^round:\s*(\d+)/m) || [])[1];
  if (!allowed) {
    process.stderr.write(`${rel}: ${out.replace(/^(round|previous review):.*\n/gm, "").replace(/^\s*-\s*/, "").trim()}\n`);
    process.exit(2);
  }
  if (written !== expected) {
    process.stderr.write(`${rel}: a review file is written whole by /specreview, once per round, with the line ` +
      `"round: ${expected}" (from \`spec-tools.mjs round ${spec}\`); found ${written ? `"round: ${written}"` : "no round line"}.\n`);
    process.exit(2);
  }
  process.exit(0);
}

if (after !== null && status !== "approved" && statusOf(after) === "approved") {
  process.stderr.write(
    `${rel}: setting "status: approved" by editing is blocked. Only the user approves: they type ` +
    `/approve ${rel.split("/").pop()}, or you ask with AskUserQuestion (question names the spec file, one option ` +
    `labelled "Approve") and they click it. See specs/README.md.\n`
  );
  process.exit(2);
}
if (!FROZEN.has(status)) process.exit(0);

const strip = (t) => t.replace(/^status:.*$/m, "status:");
if (after !== null && strip(after) === strip(before)) process.exit(0);

process.stderr.write(
  `${rel} has status "${status}" and is frozen: only its status line may change. ` +
  `Put the change into a new spec instead (/bugspec for a defect, /featurespec or /techspec for a change, ` +
  `with fixes: or supersedes: pointing to this file). See specs/README.md.\n`
);
process.exit(2);
