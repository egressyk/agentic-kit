#!/usr/bin/env node
// Deterministic helpers for the spec chain. No network, reads specs/ and .agent/reviews/ only;
// writes only the status line in `approve` and the go-ahead file in `allow-round`.
//   node .claude/scripts/spec-tools.mjs hash <spec>      content hash used by reviews
//   node .claude/scripts/spec-tools.mjs round <spec>     number of the next review round and the previous
//     review's path; exit 1 when that round needs the user's go-ahead (more than ROUND_NORM rounds)
//   node .claude/scripts/spec-tools.mjs allow-round <spec> <n>   record the user's go-ahead for rounds up to n
//     (only the approval hook runs it, after the user clicks "Run round <n>"; Claude's own calls are blocked)
//   node .claude/scripts/spec-tools.mjs gate <spec>      check approval preconditions (exit 1 on failure)
//   node .claude/scripts/spec-tools.mjs approve <spec>   gate, then set status: approved
//     (only the user starts this: /approve, or the approval hook after an "Approve" click; Claude's
//     own Bash calls to it are blocked by .claude/hooks/approval-gate.mjs)
//   --no-fail   exit 0 even when the gate fails (problems are still printed); used by /approve
//   node .claude/scripts/spec-tools.mjs tree             print the chain with statuses
//   node .claude/scripts/spec-tools.mjs next-name <level> <short-name>   next free file name for today
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const LEVELS = { idea: "idea_specs", feature: "feature_specs", tech: "tech_specs" };
const PARENT_LEVEL = { feature: "idea", tech: "feature" };
const ROUND_NORM = 2; // the first review plus one re-review; every further round needs the user's go-ahead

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

const reviewPath = (name) => join(root, ".agent", "reviews", name);
const goAheadPath = (name) => `${reviewPath(name)}.go-ahead`;
const roundOf = (reviewText) => Number((reviewText.match(/^round:\s*(\d+)/m) || [])[1] || 1);

// The next review round of a spec: 1 without a previous review, else the previous round + 1.
function nextRound(name) {
  const r = reviewPath(name);
  const previous = existsSync(r) ? roundOf(readFileSync(r, "utf8")) : 0;
  const g = goAheadPath(name);
  const allowed = existsSync(g) ? Number((readFileSync(g, "utf8").match(/^rounds:\s*(\d+)/m) || [])[1] || 0) : 0;
  const round = previous + 1;
  return { round, previous: previous ? `.agent/reviews/${name}` : null, ok: round <= Math.max(ROUND_NORM, allowed) };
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
        review = `review ${v ?? "?"}, round ${roundOf(t)}${fresh ? "" : " (stale)"}`;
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
} else if (cmd === "round" && name) {
  const f = pathOf(name);
  if (!f || !existsSync(f)) { console.error(`spec not found: ${name}`); process.exit(1); }
  const { round, previous, ok } = nextRound(name);
  console.log(`round: ${round}`);
  if (previous) console.log(`previous review: ${previous}`);
  if (!ok) {
    console.log(`  - round ${round} needs the user's go-ahead: ${ROUND_NORM} rounds are the norm. Stop, show the open ` +
      `findings, and ask with AskUserQuestion naming the spec, with an option labelled "Run round ${round}" ` +
      `(see /specreview). Do not review again until the user clicks it.`);
    fail(1);
  }
} else if (cmd === "allow-round" && name && /^\d+$/.test(arg2 || "")) {
  const f = pathOf(name);
  if (!f || !existsSync(f)) { console.error(`spec not found: ${name}`); process.exit(1); }
  mkdirSync(join(root, ".agent", "reviews"), { recursive: true });
  writeFileSync(goAheadPath(name), `spec: ${name}\nrounds: ${arg2}\n`);
  console.log(`${name}: the user allowed review rounds up to ${arg2}`);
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
  console.error("usage: spec-tools.mjs hash|gate|approve|round <spec file> [--no-fail] | allow-round <spec file> <n> | tree | next-name <level> <short-name>");
  fail(2);
}
