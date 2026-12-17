#!/usr/bin/env node
// Deterministic helpers for the spec chain. No network, reads specs/ and .agent/reviews/ only;
// writes only the status line in `approve`.
//   node .claude/scripts/spec-tools.mjs hash <spec>      content hash used by reviews
//   node .claude/scripts/spec-tools.mjs gate <spec>      check approval preconditions (exit 1 on failure)
//   node .claude/scripts/spec-tools.mjs approve <spec>   gate, then set status: approved
//     (only the user starts this: /approve, or the approval hook after an "Approve" click; Claude's
//     own Bash calls to it are blocked by .claude/hooks/approval-gate.mjs)
//   --no-fail   exit 0 even when the gate fails (problems are still printed); used by /approve
//   node .claude/scripts/spec-tools.mjs tree             print the chain with statuses
//   node .claude/scripts/spec-tools.mjs next-name <level> <short-name>   next free file name for today
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const LEVELS = { idea: "idea_specs", feature: "feature_specs", tech: "tech_specs" };
const PARENT_LEVEL = { feature: "idea", tech: "feature" };

const levelOf = (name) => (name.match(/^(idea|feature|tech)_\d{8}-\d+_[a-z0-9-]+\.md$/) || [])[1];
const idOf = (name) => (name.match(/^[a-z]+_(\d{8}-\d+)_/) || [])[1];
const pathOf = (name) => { const l = levelOf(name); return l ? join(root, "specs", LEVELS[l], name) : null; };

function parse(file) {
  const text = readFileSync(file, "utf8");
  const header = {};
  for (const line of text.split("\n")) {
    if (!line.trim()) break;
    const m = line.match(/^([a-z]+):\s*(.*?)\s*(#.*)?$/);
    if (!m) break;
    header[m[1]] = m[2];
  }
  const acc = text.split(/^## /m).find((s) => /^Acceptance criteria/i.test(s)) ?? "";
  const criteria = [...acc.matchAll(/^- \[[ xX]\]\s*([FT]\d+)\b(.*)$/gm)].map((m) => ({ id: m[1], text: m[2] }));
  return { text, header, criteria };
}

const hash = (text) => createHash("sha256").update(text.replace(/^status:.*$/m, "status:")).digest("hex").slice(0, 16);

function gate(name) {
  const problems = [];
  const file = pathOf(name);
  if (!file) return [`file name does not match <level>_<YYYYMMDD>-<n>_<short-name>.md: ${name}`];
  if (!existsSync(file)) return [`spec not found: ${name}`];
  const level = levelOf(name);
  const spec = parse(file);
  const h = spec.header;

  if (!("parent" in h)) problems.push("missing header line: parent");
  if (!("status" in h)) problems.push("missing header line: status");
  if (h.status !== "draft") problems.push(`status is "${h.status}", only draft specs can be approved`);

  if (level !== "idea") {
    const parentFile = h.parent && pathOf(h.parent);
    if (!parentFile || !existsSync(parentFile)) problems.push(`parent not found: ${h.parent}`);
    else if (levelOf(h.parent) !== PARENT_LEVEL[level]) problems.push(`parent of a ${level} spec must be a ${PARENT_LEVEL[level]} spec`);
    else {
      const parent = parse(parentFile);
      if (!["approved", "implemented"].includes(parent.header.status)) problems.push(`parent status is "${parent.header.status}", must be approved or implemented`);
      const prefix = level === "feature" ? "F" : "T";
      const own = spec.criteria.filter((c) => c.id.startsWith(prefix));
      if (!own.length) problems.push(`no acceptance criteria (${prefix}1, ${prefix}2, ...) in "## Acceptance criteria"`);
      if (level === "tech") {
        const covered = new Set(own.flatMap((c) => [...c.text.matchAll(/F\d+/g)].map((m) => m[0])));
        const missing = parent.criteria.filter((c) => c.id.startsWith("F") && !covered.has(c.id)).map((c) => c.id);
        if (missing.length) problems.push(`feature criteria not covered by any T criterion: ${missing.join(", ")}`);
      }
    }
  }

  for (const key of ["supersedes", "fixes", "related"]) {
    for (const ref of (h[key] || "").split(",").map((s) => s.trim()).filter(Boolean)) {
      if (!pathOf(ref) || !existsSync(pathOf(ref))) problems.push(`${key}: ${ref} not found`);
    }
  }

  const review = join(root, ".agent", "reviews", name);
  if (!existsSync(review)) problems.push("no review found: run /specreview first");
  else {
    const r = readFileSync(review, "utf8");
    const verdict = (r.match(/^verdict:\s*(\S+)/m) || [])[1];
    const rh = (r.match(/^sha256:\s*(\S+)/m) || [])[1];
    if (verdict !== "PASS") problems.push(`last review verdict is ${verdict ?? "missing"}: fix the findings and run /specreview again`);
    if (rh !== hash(spec.text)) problems.push("the spec changed after its last review: run /specreview again");
  }
  return problems;
}

function tree() {
  const all = {};
  for (const [level, dir] of Object.entries(LEVELS)) {
    const d = join(root, "specs", dir);
    if (!existsSync(d)) continue;
    for (const f of readdirSync(d).filter((f) => f.endsWith(".md"))) {
      const s = parse(join(d, f));
      const r = join(root, ".agent", "reviews", f);
      let review = "not reviewed";
      if (existsSync(r)) {
        const t = readFileSync(r, "utf8");
        const v = (t.match(/^verdict:\s*(\S+)/m) || [])[1];
        const fresh = (t.match(/^sha256:\s*(\S+)/m) || [])[1] === hash(s.text);
        review = `review ${v ?? "?"}${fresh ? "" : " (stale)"}`;
      }
      all[f] = { level, status: s.header.status ?? "?", parent: s.header.parent, review, children: [] };
    }
  }
  const roots = [];
  for (const [f, s] of Object.entries(all)) {
    if (s.parent && all[s.parent]) all[s.parent].children.push(f);
    else roots.push(f);
  }
  const print = (f, depth) => {
    const s = all[f];
    const extra = s.status === "draft" ? `, ${s.review}` : "";
    const orphan = depth === 0 && s.level !== "idea" ? "  [parent missing]" : "";
    console.log(`${"  ".repeat(depth)}${f}  [${s.status}${extra}]${orphan}`);
    s.children.sort().forEach((c) => print(c, depth + 1));
  };
  if (!roots.length) console.log("No specs yet. Start with /ideaspec or /intake.");
  roots.sort().forEach((f) => print(f, 0));
}

const argv = process.argv.slice(2);
const noFail = argv.includes("--no-fail");
const [cmd, arg, arg2] = argv.filter((a) => a !== "--no-fail");
const fail = (code) => process.exit(noFail ? 0 : code);
const name = arg ? basename(arg) : null;
if (cmd === "hash" && name) {
  const f = pathOf(name);
  if (!f || !existsSync(f)) { console.error(`spec not found: ${name}`); process.exit(1); }
  console.log(hash(readFileSync(f, "utf8")));
} else if ((cmd === "gate" || cmd === "approve") && name) {
  const problems = gate(name);
  if (problems.length) {
    console.log(`${name}: not ready for approval`);
    problems.forEach((p) => console.log(`  - ${p}`));
    fail(1);
  }
  if (cmd === "approve") {
    const f = pathOf(name);
    writeFileSync(f, readFileSync(f, "utf8").replace(/^status:.*$/m, "status: approved"));
    console.log(`${name}: approved`);
  } else console.log(`${name}: ready for approval`);
} else if (cmd === "next-name" && LEVELS[arg]) {
  const short = (arg2 || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  if (!short) { console.error("usage: spec-tools.mjs next-name <idea|feature|tech> <short-english-name>"); process.exit(2); }
  const d = new Date();
  const day = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const dir = join(root, "specs", LEVELS[arg]);
  const used = existsSync(dir) ? readdirSync(dir).map(idOf).filter((id) => id && id.startsWith(`${day}-`)).map((id) => Number(id.split("-")[1])) : [];
  console.log(`${arg}_${day}-${Math.max(0, ...used) + 1}_${short}.md`);
} else if (cmd === "tree") {
  tree();
} else {
  console.error("usage: spec-tools.mjs hash|gate|approve <spec file> [--no-fail] | tree | next-name <level> <short-name>");
  fail(2);
}
