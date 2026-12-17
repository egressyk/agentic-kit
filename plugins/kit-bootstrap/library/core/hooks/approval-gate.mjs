#!/usr/bin/env node
// Human-only spec approval. Two ways to approve a spec, both started by the user:
//   - the user types /approve <spec> (the skill runs spec-tools.mjs itself, without Claude's Bash tool);
//   - the user clicks an "Approve" option in an AskUserQuestion that names one spec file. This hook
//     sees the user's answer after the tool returns and runs the approval itself.
// Claude never runs the approval: this hook blocks Claude's own calls to `spec-tools.mjs approve`
// and AskUserQuestion calls that arrive with an approval answer already filled in.
//
// Events (one script, registered in .claude/settings.json through approval-gate.sh):
//   PreToolUse  Bash             block `spec-tools.mjs approve`
//   PreToolUse  AskUserQuestion  block pre-filled answers on an approval question
//   PostToolUse AskUserQuestion  the user picked "Approve ..." for a question naming one spec: approve it
// Exit 2 blocks a PreToolUse call; stderr is shown to Claude as the reason.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const SPEC_NAME = /\b(?:idea|feature|tech)_\d{8}-\d+_[a-z0-9-]+\.md\b/g;
const isApproveLabel = (label) => typeof label === "string" && /^\s*approve\b/i.test(label);

let input;
try { input = JSON.parse(readFileSync(0, "utf8")); } catch { process.exit(0); }
const event = input?.hook_event_name;
const tool = input?.tool_name;
const ti = input?.tool_input ?? {};
const root = process.env.CLAUDE_PROJECT_DIR || input?.cwd || process.cwd();

const block = (reason) => { process.stderr.write(`${reason}\n`); process.exit(2); };
const questionsOf = (q) => (Array.isArray(q) ? q.filter((x) => x && typeof x.question === "string") : []);
const isApprovalQuestion = (q) => Array.isArray(q.options) && q.options.some((o) => isApproveLabel(o?.label));

const HOW = "Only the user approves specs: they type /approve <spec file name>, or you ask with AskUserQuestion " +
  "(the question names the spec file, one option labelled \"Approve\") and they click it; the approval hook then " +
  "approves it. See specs/README.md.";

if (event === "PreToolUse" && tool === "Bash") {
  const cmd = typeof ti.command === "string" ? ti.command : "";
  if (/spec-tools\.mjs['"]?\s+approve\b/.test(cmd)) block(`Blocked: Claude does not run the spec approval. ${HOW}`);
  process.exit(0);
}

if (event === "PreToolUse" && tool === "AskUserQuestion") {
  const prefilled = ti.answers && typeof ti.answers === "object" && Object.keys(ti.answers).length > 0;
  if (prefilled && questionsOf(ti.questions).some(isApprovalQuestion)) {
    block("Blocked: an approval question must be answered by the user, so leave `answers` out. " + HOW);
  }
  process.exit(0);
}

if (event === "PostToolUse" && tool === "AskUserQuestion") {
  const resp = input?.tool_response;
  const answers = (resp && typeof resp === "object" && resp.answers) || ti.answers || {};
  const questions = questionsOf(resp?.questions ?? ti.questions);
  const results = [];
  for (const q of questions) {
    if (q.multiSelect || !isApprovalQuestion(q)) continue;
    const answer = answers[q.question];
    const chosen = q.options.find((o) => o?.label === answer);
    if (!chosen || !isApproveLabel(chosen.label)) continue;
    const names = new Set([
      ...(q.question.match(SPEC_NAME) ?? []),
      ...(`${chosen.label} ${chosen.description ?? ""}`.match(SPEC_NAME) ?? []),
    ]);
    if (names.size !== 1) {
      results.push(`The user chose "${chosen.label}", but the question must name exactly one spec file ` +
        `(found ${names.size}). Nothing was approved; ask again naming one spec, or the user types /approve <spec>.`);
      continue;
    }
    const [name] = names;
    const script = join(root, ".claude", "scripts", "spec-tools.mjs");
    if (!existsSync(script)) { results.push(`${name}: not approved, ${script} is missing.`); continue; }
    let out;
    try {
      out = execFileSync(process.execPath, [script, "approve", name], {
        cwd: root, env: { ...process.env, CLAUDE_PROJECT_DIR: root }, encoding: "utf8",
      });
    } catch (e) {
      out = `${e.stdout ?? ""}${e.stderr ?? ""}` || String(e.message);
    }
    results.push(`Approval by the user's click on "${chosen.label}" (approval hook ran spec-tools.mjs approve):\n${out.trim()}`);
  }
  if (results.length) {
    process.stdout.write(JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PostToolUse",
        additionalContext: results.join("\n\n") +
          "\nIf a spec was approved, continue as /approve describes (next step; supersedes:). " +
          "If problems were listed, show them to the user; do not approve the spec any other way.",
      },
    }));
  }
  process.exit(0);
}

process.exit(0);
