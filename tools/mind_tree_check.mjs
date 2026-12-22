#!/usr/bin/env node
/* Kurenai OS — tools/mind_tree_check.mjs
   Mind's release check for its authored dialogues and content (docs/mind-plan.md §7.1, §13; design
   32i: "a tree with an unreachable branch never ships"). Loads js/data/mind.js and every
   js/data/content/mind-*.js in a bare window, then for every lesson:
     · its dialogue passes KOS.mindTree.validate (reachable, no dead end, no cycle, 2–4 choices and
       a way out at every question, every path 3–5 turns), speakers are Kurenai or Ren, and every
       face is one whose art is in assets/mind/img/;
     · every typed answer made of a choice's own words matches that choice (the keyword matcher);
     · the six-page contract (Hook · The idea · The case · The pushback · Check · Close) for an
       explain or contested lesson, a vote on the hook, a check of 3+ items with an apply scenario
       naming a concept the lesson teaches, the one prompt by kind (decision J), concepts that
       exist, each with 3–5 key points and at least one card;
     · a contested lesson's prompt has options; an explain lesson names its main concept;
     · a check or checkpoint item whose why is a list has one for every option, and its right option
       is not the longest;
     · every link between concepts, and to another subject's topic ("maths:S3.2"), goes somewhere.
   And for every concept of a released unit (invariant 137):
     · KOS.mind.reach, the app's own read, gives it all four rungs: Recall, Explain, Apply, Evaluate;
     · its own routes are whole: a scenario has 3 or 4 options, one right answer that is not the
       longest, and a why for every option, and repeats no question a lesson or checkpoint asks; a
       judged case has a rubric of exactly a reason, the other side and a limit.
   Exit 1 on any problem.   Run: node tools/mind_tree_check.mjs [a copy's folder, for smoke258]    */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), ".."));
const win = { KOS: {} };
win.window = win;
const ctx = vm.createContext(win);
function load(rel) { vm.runInContext(fs.readFileSync(path.join(ROOT, rel), "utf8"), ctx, { filename: rel }); }
load("js/core/mindtree.js");
load("js/data/mind.js");
load("js/core/mind.js");
const files = fs.readdirSync(path.join(ROOT, "js/data/content")).filter((f) => /^mind-.*\.js$/.test(f)).sort();
files.forEach((f) => load("js/data/content/" + f));

/* the topics another subject really has: a link to one that isn't there is a dead button */
const HERE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const maths = vm.createContext({});
maths.window = maths;
vm.runInContext(fs.readFileSync(path.join(HERE, "js/data/maths.js"), "utf8"), maths);
const topics = new Set();
(function walk(nodes) { (nodes || []).forEach((x) => { if (x.content && x.content.length) topics.add("maths:" + x.ref); walk(x.children); }); })(maths.KOS_DATA.maths.sections);

const T = win.KOS.mindTree, M = win.KOS_MIND;
const img = new Set(fs.readdirSync(path.join(ROOT, "assets/mind/img")));
function faceOk(who, face) {
  if (!face || face === "neutral") return img.has("mind.base." + who + ".a.webp");
  return img.has("mind.face." + who + "." + face + ".webp");
}
const problems = [];
let trees = 0, lessons = 0;
/* one why an option (an older item may give one text for all) */
function whysOk(it, at, bad) {
  if (!Array.isArray(it.why)) return;
  if (it.why.length !== it.options.length || it.why.some((w) => !w)) bad(at + ": a why for every option");
  if (it.options.every((o, j) => j === it.a || o.length < it.options[it.a].length)) bad(at + ": the right option is the longest");
}
const CONTRACT = ["Hook", "The idea", "The case", "The pushback", "Check", "Close"];

Object.keys(M.LESSONS).sort().forEach((id) => {
  const l = M.LESSONS[id];
  lessons++;
  const bad = (m) => problems.push(id + ": " + m);
  (l.concepts || []).forEach((c) => {
    const k = M.CONCEPTS[c];
    if (!k) return bad("unknown concept " + c);
    if (!k.keyPoints || k.keyPoints.length < 3 || k.keyPoints.length > 5) bad(c + ": " + (k.keyPoints || []).length + " key points (3–5)");
    if (!k.cards || !k.cards.length) bad(c + ": no card");
  });
  if (l.kind === "checkpoint") {
    const cp = M.CHECKPOINTS[l.unit];
    if (!cp) return bad("a checkpoint lesson with no checkpoint for " + l.unit);
    (cp.cards || []).forEach((k) => { const i = k.lastIndexOf(":"), c = M.CONCEPTS[k.slice(0, i)]; if (!c || !c.cards[+k.slice(i + 1)]) bad("checkpoint card " + k + " does not exist"); });
    if (!cp.apply || cp.apply.length < 2) bad("checkpoint: fewer than two apply scenarios");
    (cp.apply || []).forEach((a, i) => { if (!(a.a >= 0 && a.a < a.options.length)) bad("checkpoint apply " + i + ": no right answer"); if (!M.CONCEPTS[a.concept]) bad("checkpoint apply " + i + ": unknown concept"); whysOk(a, "checkpoint apply " + i, bad); });
    if (!cp.synthesis || !cp.synthesis.rubric || cp.synthesis.rubric.length < 3) bad("checkpoint: a rubric of 3+ rows");
    return;
  }
  const titles = (l.pages || []).map((p) => p.t);
  if (JSON.stringify(titles) !== JSON.stringify(CONTRACT)) bad("pages " + JSON.stringify(titles) + " (want the six-page contract)");
  const hook = (l.pages || [])[0];
  if (!hook || !hook.blocks.some((b) => b.vote && b.vote.options && b.vote.options.length >= 2)) bad("the hook has no vote");
  const chk = l.check || [];
  if (chk.length < 3) bad(chk.length + " check items (3+)");
  chk.forEach((it, i) => { if (!(it.a >= 0 && it.a < it.options.length)) bad("check " + i + ": no right answer"); if (!it.why) bad("check " + i + ": no explanation"); whysOk(it, "check " + i, bad); });
  (l.pages || []).forEach((p) => (p.blocks || []).forEach((b) => { if (b.also && !topics.has(b.also.ref)) bad("no such topic: " + b.also.ref); }));
  if (!chk.some((it) => it.apply && (l.concepts || []).indexOf(it.concept) >= 0)) bad("no apply scenario naming one of its concepts");
  if (l.kind === "explain" && l.prompt && !M.CONCEPTS[l.main]) bad("an explain-back with no main concept");
  if (l.kind === "contested" && !(l.prompt && l.prompt.options && l.prompt.options.length >= 2)) bad("a contested lesson's position needs options");
  if (l.prompt && l.kind !== "explain" && l.kind !== "contested") bad("a prompt on a " + l.kind + " lesson");
  if (!l.stories) bad("no \"For your stories\" note");
  if (!l.ref) bad("no quick reference");
  (l.field || []).forEach((f, i) => { if (f.options.indexOf(f.a) < 0 || !M.CONCEPTS[f.a]) bad("field item " + i + ": its answer is not an option"); });

  const tr = l.dialogue;
  if (!tr) return bad("no dialogue");
  trees++;
  T.validate(tr).forEach((p) => bad("dialogue: " + p));
  Object.keys(tr.nodes).forEach((nid) => {
    const n = tr.nodes[nid];
    if (!faceOk(n.who, n.face)) bad("dialogue " + nid + ": no art for " + n.who + " " + (n.face || "neutral"));
    (n.choices || []).forEach((ch, i) => {
      const m = T.match(n, ch.t);
      if (!m || m.index !== i) bad("dialogue " + nid + ": typing choice " + i + "'s own words (\"" + ch.t + "\") matches " + (m ? "choice " + m.index : "nothing"));
    });
  });
});

/* ---- every concept can climb the whole ladder ---- */
const asked = new Set();
const plain = (t) => String(t).replace(/^Apply · /, "").trim().toLowerCase();
Object.values(M.LESSONS).forEach((l) => (l.check || []).forEach((it) => asked.add(plain(it.q))));
Object.values(M.CHECKPOINTS).forEach((c) => (c.apply || []).forEach((it) => asked.add(plain(it.q))));
const taught = new Set();
Object.values(M.LESSONS).forEach((l) => (l.concepts || []).forEach((c) => taught.add(c)));
Object.keys(M.CONCEPTS).forEach((cid) => {
  const c = M.CONCEPTS[cid], r = c.routes || {}, bad = (m) => problems.push("concept " + cid + ": " + m);
  if (!taught.has(cid)) bad("no released lesson teaches it");
  (c.links || []).forEach((k) => { if (k.ref ? !topics.has(k.ref) : !M.CONCEPTS[k.to]) bad("a link to nothing: " + (k.ref || k.to)); });
  const missing = win.KOS.mind.RUNGS.filter((_, i) => !win.KOS.mind.reach(cid)[i]);
  if (missing.length) bad("cannot reach " + missing.join(", ") + " (write routes on the concept: js/data/mind.js)");
  Object.keys(r).forEach((k) => { if (!["explain", "apply", "evaluate"].includes(k)) bad("unknown route " + k); });
  if (r.explain && !r.explain.q) bad("its explain-back asks nothing");
  (r.apply || []).forEach((it, i) => {
    const at = "scenario " + i + ": ", n = (it.options || []).length;
    if (!it.q) return bad(at + "no question");
    if (asked.has(plain(it.q))) bad(at + "a lesson, checkpoint or scenario already asks this");
    asked.add(plain(it.q));
    if (n < 3 || n > 4) return bad(at + n + " options (3 or 4)");
    if (!(it.a >= 0 && it.a < n)) return bad(at + "no right answer");
    if (!Array.isArray(it.why) || it.why.length !== n || it.why.some((w) => !w)) bad(at + "a why for every option");
    if (it.options.every((o, j) => j === it.a || o.length < it.options[it.a].length)) bad(at + "the right option is the longest");
  });
  if (r.evaluate) {
    const ev = r.evaluate;
    if (!ev.q || !ev.case) bad("its judged case has no " + (ev.q ? "case" : "question"));
    if (JSON.stringify((ev.rubric || []).map((x) => x.k)) !== '["reason","other","limit"]' || ev.rubric.some((x) => !x.t)) bad("its rubric is not a reason, the other side and a limit");
  }
});

if (problems.length) { console.error(problems.join("\n")); console.error("\n" + problems.length + " problem(s)"); process.exit(1); }
console.log("mind_tree_check: " + lessons + " lessons, " + trees + " dialogues, " + Object.keys(M.CONCEPTS).length + " concepts with all four rungs, every one passes.");
