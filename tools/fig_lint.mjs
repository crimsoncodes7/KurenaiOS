#!/usr/bin/env node
/* tools/fig_lint.mjs — every question that points at something shows it
   (invariant 89c). Walks every exam subject's worked examples, quiz items,
   exam items (authored and derived), Companion variations and the authored
   practice papers, and checks:

     ref     the question points at a figure, diagram, graph, table, code or
             data ("Figure 3 shows…", "the table below", "the following
             pseudocode", "complete the truth table") → the item carries it:
             a `fig`, a table, a code block, or a fill-in part of that kind;
     num     a numbered figure ("Figure 3") names one the item actually has
             (an item with one figure says "the figure" or "Figure 1");
     sketch  the answer is drawn ("Sketch…", "Draw the tree…", "Shade…")
             → the mark scheme shows what it should look like: `msFig`, a
             worked step's `fig`, or a table/code in the scheme;
     leak    a question's own figure must not print the answer: a worked
             question's figure is `worked.fig`, never only a step's.

     node tools/fig_lint.mjs              report, exit 1 on any problem
     node tools/fig_lint.mjs maths        one subject (compsci | maths | it | papers | deep)
     node tools/fig_lint.mjs --json FILE  also write every problem as JSON
     node tools/fig_lint.mjs --suggest    also list questions whose type
                                          usually comes with a diagram */
import { createRequire } from "module";
import { writeFileSync } from "fs";
const require = createRequire(import.meta.url);
const { boot } = require("./lib/app-harness");

const argv = process.argv.slice(2);
const jsonAt = argv.indexOf("--json");
const jsonFile = jsonAt >= 0 ? argv[jsonAt + 1] : null;
const suggest = argv.includes("--suggest");
const only = argv.find((a, i) => !a.startsWith("--") && (jsonAt < 0 || i !== jsonAt + 1)) || null;

const app = await boot({ clock: "2026-12-08T10:00:00" });
const C = app.window.KOS_CONTENT, E = app.window.KOS_EXAMS;
const problems = [], hints = [];
const F_LIST = (f) => (Array.isArray(f) ? f.length : f ? 1 : 0);
let seen = 0;

/* ---------- what a text points at ---------- */
const NOUN = "figure|fig\\.?|diagram|graph|chart|histogram|box ?plots?|scatter (?:diagram|graph)|cumulative frequency (?:graph|curve|diagram)|network|circuit|logic circuit|flow ?chart|tree|binary tree|table|trace table|truth table|data|code|pseudo-?code|algorithm|program|subroutine|class diagram|state(?: transition)? diagram|fsm|finite state machine|e-?r diagram|entity[- ]relationship diagram|map|sketch|extract|spreadsheet|screenshot|graphs";
/* nouns that, after "this"/"these", are a picture on the page rather than
   an idea in the prose ("this algorithm has O(n) time" is not a pointer) */
const PICT = "figure|diagram|graph|chart|histogram|box ?plots?|circuit|logic circuit|flow ?chart|binary tree|tree diagram|truth table|trace table|class diagram|state(?: transition)? diagram|fsm|e-?r diagram|entity[- ]relationship diagram|spreadsheet|screenshot";
const REF = [
  /\b(?:figure|fig\.?)\s*\d+/i,
  new RegExp("\\b(?:the|this|these) (?:" + NOUN + ")\\s+(?:below|above|opposite|shown|given here)", "i"),
  new RegExp("\\b(?:shown|given|drawn|illustrated|represented|displayed|printed|summarised) (?:below|above|opposite|in the (?:" + NOUN + "))\\b", "i"),
  new RegExp("\\bthe following (?:" + NOUN + ")\\b", "i"),
  new RegExp("\\b(?:this|these) (?:" + PICT + ")\\b(?! (?:is|are|has|have|can|will|would|should|must|uses?|works?|means?|makes?|runs?|gives?|takes?|was|were)\\b)", "i"),
  new RegExp("\\bin the (?:" + PICT + "|table)\\b", "i"),
  /\b(?:Table|Diagram|Graph|Source|Extract)\s+\d+\b/,
  /* "A histogram shows…", "The graph of y = f(x) below…" (not "a truth
     table shows that…", which states a fact rather than printing one) */
  new RegExp("\\b(?:a|the|this) (?:" + PICT + "|curve|sketch|network|graph of [^.]{1,40}?) (?:shows(?! that)|represents|illustrates|summarises|displays|below|above|opposite)\\b", "i"),
  /\b(?:copy and )?complete the (?:table|trace table|truth table|diagram|graph|grid)\b/i,
  /\b(?:use|using|from|read off|refer to|look at|study) the (?:table|diagram|graph|figure|chart|code|pseudo-?code|algorithm|data|histogram|box ?plots?|tree|network|circuit|flowchart)\b/i
];
const SKETCH = [
  /\bsketch(?:es)?\b/i,
  /\bdraw(?:s|n)?\b(?! (?:a |the )?conclusions?)(?! on)(?! up)(?! attention)(?! out)/i,
  /\bshade\b/i,
  /\bplot (?:the|a|these|your)\b/i,
  /\bon the (?:axes|grid|diagram|graph)\b/i,
  /\blabel(?:led)? (?:the|a|your) (?:diagram|sketch|graph|axes)\b/i,
  /\bconstruct (?:a|the) (?:truth table|trace table|frequency (?:table|polygon)|histogram|box plot|binary tree|tree|graph)\b/i,
  /\bcomplete the (?:graph|diagram|tree|state diagram|circuit)\b/i
];
/* questions whose type normally arrives with a picture (--suggest only) */
const LIKELY = [
  /\b(?:inclined|rough|smooth) (?:plane|slope)\b/i, /\bpulley\b/i, /\bladder\b/i, /\b(?:rod|beam|plank) [A-Z]{2}\b/i, /\bparticles? [A-Z] and [A-Z]\b.*\bstring\b/i,
  /\btriangle [A-Z]{3}\b/i, /\bsector\b/i, /\bsegment\b/i, /\bcircle\b.*\btangent\b/i, /\bshaded region\b/i, /\bregion R\b/i,
  /\bhistogram\b/i, /\bbox plot\b/i, /\bcumulative frequency\b/i, /\bscatter\b/i, /\bstem and leaf\b/i, /\bvenn\b/i, /\btree diagram\b/i,
  /\bdijkstra\b/i, /\badjacency\b/i, /\bbinary (?:search )?tree\b/i, /\bfinite state\b|\bFSM\b|\bstate transition\b/i, /\blogic (?:gate|circuit)\b/i, /\bkarnaugh\b/i,
  /\bentity[- ]relationship\b|\bE-?R diagram\b/i, /\bclass diagram\b/i, /\bnetwork topology\b|\bstar topology\b|\bmesh\b/i, /\bflowchart\b/i,
  /\bspreadsheet\b/i, /\bdata flow diagram\b|\bDFD\b/i
];
const anyOf = (res, s) => res.find((r) => r.test(s));

/* ---------- what an item carries ---------- */
const TABLE_MD = /(^|\n)\s*\|.+\|\s*(\n|$)/;
const FENCE = /```/;
function textOf(x) {
  if (x == null) return "";
  if (typeof x === "string") return x;
  if (Array.isArray(x)) return x.map(textOf).join("\n");
  if (typeof x === "object") return [x.q, x.t, x.text, x.p, x.ctx, x.stem, x.body, x.h].map(textOf).join("\n");
  return String(x);
}
/* visuals a block list (or string) carries: fig | table | code | fill kinds */
function visualsIn(x, out) {
  out = out || new Set();
  if (x == null) return out;
  if (typeof x === "string") { if (TABLE_MD.test(x)) out.add("table"); if (FENCE.test(x)) out.add("code"); return out; }
  if (Array.isArray(x)) { x.forEach((y) => visualsIn(y, out)); return out; }
  if (typeof x === "object") {
    if (x.fig) out.add("fig");
    if (x.table) out.add("table");
    if (x.code) out.add("code");
    if (x.img || x.image) out.add("fig");
    ["grid", "trace", "sql", "gates", "predict", "lab"].forEach((k) => { if (x[k] != null && typeof x[k] !== "boolean") out.add(k); });
    ["q", "ctx", "stem", "body", "p", "t", "blocks", "text"].forEach((k) => { if (x[k] != null) visualsIn(x[k], out); });
  }
  return out;
}
function figCount(x) {
  let n = 0;
  (function walk(y) {
    if (!y || typeof y !== "object") return;
    if (Array.isArray(y)) return y.forEach(walk);
    if (y.fig) n += Array.isArray(y.fig) ? y.fig.length : 1;
    ["q", "ctx", "stem", "blocks", "parts"].forEach((k) => walk(y[k]));
  })(x);
  return n;
}
/* does a reference need a particular kind of visual? */
function kindNeeded(s) {
  if (/\b(?:pseudo-?code|code|algorithm|program|subroutine|trace table)\b/i.test(s)) return "code";
  if (/\btruth table\b/i.test(s)) return "table";
  /* a picture noun needs a picture: a table of bar heights is not a histogram */
  if (new RegExp("\\b(?:" + PICT.replace("|truth table|trace table", "") + "|curve|sketch|network|map)\\b", "i").test(s)) return "pict";
  if (/\btable|data|spreadsheet|extract\b/i.test(s)) return "table";
  return "fig";
}
function satisfies(have, need) {
  if (have.has(need)) return true;
  if (need === "code") return have.has("trace") || have.has("predict") || have.has("sql") || have.has("fig");
  if (need === "table") return have.has("grid") || have.has("trace") || have.has("fig") || have.has("sql");
  if (need === "pict") return have.has("fig") || have.has("gates") || have.has("lab");
  if (need === "fig") return have.has("gates") || have.has("lab") || have.has("table");
  return false;
}
function bad(area, where, rule, msg, text) {
  problems.push({ area, where, rule, msg, text: String(text || "").slice(0, 400) });
}

/* one question: q = what is asked, have = visuals it carries, scheme =
   visuals its mark scheme carries (or null when there is no scheme) */
function check(area, where, q, have, nFigs, scheme, ok) {
  seen++;
  /* `figOk: "why"` on an item records a deliberate exception (the words
     describe the picture in full, or the drawing is marked in words) */
  if (ok) return;
  const s = String(q || "");
  const hit = anyOf(REF, s);
  if (hit) {
    const m = s.match(hit)[0];
    const need = kindNeeded(m);
    if (!satisfies(have, need)) bad(area, where, "ref", "points at \"" + m + "\" but carries no " + need, s);
  }
  const num = s.match(/\b(?:figure|fig\.?)\s*(\d+)/i);
  if (num && +num[1] > Math.max(1, nFigs)) bad(area, where, "num", "names Figure " + num[1] + " but has " + nFigs + " figure(s)", s);
  if (scheme && anyOf(SKETCH, s) && !scheme.size) bad(area, where, "sketch", "asks for a drawing (\"" + s.match(anyOf(SKETCH, s))[0] + "\") but its mark scheme shows none", s);
  if (suggest && !hit && !have.size) { const l = anyOf(LIKELY, s); if (l) hints.push({ area, where, why: s.match(l)[0], text: s.slice(0, 300) }); }
}
function msVisuals(ms, msFig, extra) {
  const v = visualsIn(ms);
  if (msFig) v.add("fig");
  if (extra) extra.forEach((x) => v.add(x));
  return v;
}

/* ---------- walk ---------- */
const SUBJECTS = ["compsci", "maths", "it"];
function want(area) { return !only || only === area; }
function walkWorked(area, where, w) {
  const wh = where + " · " + (w.title || w.src || "worked");
  const have = visualsIn(w.q);
  if (w.fig) have.add("fig");
  const steps = w.steps || [];
  const stepFig = steps.some((st) => st && st.fig);
  const stepVis = new Set();
  steps.forEach((st) => { if (st) { if (st.fig) stepVis.add("fig"); visualsIn(st.m, stepVis); } });
  if (w.result) visualsIn(w.result, stepVis);
  /* the question's figure lives on the question: a figure only on a step
     is the ANSWER (it is drawn after "Reveal"), so a question that points
     at a figure and has one only on its steps is the leak case */
  const s = textOf(w.q);
  const hit = anyOf(REF, s);
  if (hit && !w.figOk && !satisfies(have, kindNeeded(s.match(hit)[0])) && stepFig) {
    seen++;
    bad(area, wh, "leak", "the question's figure is only on a step of the answer: move a question version to worked.fig", s);
  } else check(area, wh, s, have, figCount({ q: w.q }) + (w.fig ? 1 : 0), stepVis, w.figOk);
}
function walkBlocks(area, where, blocks) {
  for (const b of blocks || []) {
    if (!b || typeof b !== "object") continue;
    if (b.worked) walkWorked(area, where, b.worked);
    if (b.callout && Array.isArray(b.callout.body)) walkBlocks(area, where, b.callout.body);
  }
}
function walkExamItem(area, where, it) {
  if (it.parts && it.parts.length) {
    const stemHave = visualsIn(it.ctx);
    if (it.fig) stemHave.add("fig"); if (it.code) stemHave.add("code");
    const nStem = (it.fig ? 1 : 0) + figCount({ ctx: it.ctx });
    it.parts.forEach((p, pi) => {
      const have = new Set([...stemHave, ...visualsIn(p.q)]);
      if (p.fig) have.add("fig"); if (p.code) have.add("code");
      ["grid", "trace", "sql", "gates", "predict"].forEach((k) => { if (p[k]) have.add(k); });
      const sch = msVisuals(p.ms, p.msFig || it.msFig, null);
      check(area, where + " (" + String.fromCharCode(97 + pi) + ")", textOf(it.ctx) + "\n" + textOf(p.q), have, nStem + (p.fig ? 1 : 0), sch, p.figOk || it.figOk);
    });
  } else {
    const have = visualsIn(it.q); visualsIn(it.ctx, have);
    if (it.fig) have.add("fig"); if (it.code || it.partCode) have.add("code");
    visualsIn(it.try, have);
    ["grid", "trace", "sql", "gates", "predict"].forEach((k) => { if (it[k]) have.add(k); });
    check(area, where, textOf(it.q), have, (it.fig ? 1 : 0) + figCount({ q: it.q }), msVisuals(it.ms, it.msFig, null), it.figOk);
  }
}
for (const key of Object.keys(C)) {
  const sid = key.split(":")[0];
  if (!SUBJECTS.includes(sid) || !want(sid)) continue;
  const c = C[key];
  for (const p of Array.isArray(c.notes) ? c.notes : []) walkBlocks(sid, key, p && p.blocks ? p.blocks : [p]);
  (c.quiz || []).forEach((q, i) => {
    const have = visualsIn(q.q); if (q.fig) have.add("fig"); if (q.code) have.add("code");
    check(sid, key + " quiz " + (i + 1), textOf(q.q), have, (q.fig ? 1 : 0), null, q.figOk);
  });
  /* a flashcard's front is a question too: it cannot point at a picture
     it does not have (a card has no mark scheme, so no sketch rule) */
  (c.flashcards || []).forEach((fc, i) => {
    const front = Array.isArray(fc) ? fc[0] : fc && (fc.q || fc.f);
    if (typeof front !== "string") return;
    check(sid, key + " card " + (i + 1), front, visualsIn(front), 0, null, fc && fc.figOk);
  });
  /* derived items (examFromWorked) are checked at their worked example */
  (c.exam || []).forEach((it, i) => { if (!it._derived && !it.fromWorked) walkExamItem(sid, key + " exam " + (i + 1), it); });
}
if (E && E.deep && want("deep")) {
  for (const p of Object.keys(E.deep)) for (const ref of Object.keys(E.deep[p].leaves || {})) for (const a of E.deep[p].leaves[ref].archetypes || []) for (const v of a.variations || []) {
    const have = visualsIn(v.q); if (v.fig) have.add("fig"); if (v.code) have.add("code"); visualsIn(v.ctx, have);
    const sch = new Set(); (v.steps || []).forEach((s) => { if (s && s[3]) sch.add("fig"); visualsIn(s && s[1], sch); });
    check("deep", p + " " + ref + " " + a.id + " " + v.v, textOf(v.ctx) + "\n" + textOf(v.q), have, (v.fig ? 1 : 0), sch, v.figOk);
  }
  /* practice rows: [difficulty, marks, q, ms, {code, ctx, arch, fig, msFig}] */
  for (const p of Object.keys(E.deep)) for (const ref of Object.keys(E.deep[p].leaves || {})) (E.deep[p].leaves[ref].practice || []).forEach((r, i) => {
    const o = (r && r[4]) || {};
    const have = visualsIn(r[2]); visualsIn(o.ctx, have); if (o.fig) have.add("fig"); if (o.code) have.add("code");
    check("deep", p + " " + ref + " practice " + (i + 1), textOf(o.ctx) + "\n" + textOf(r[2]), have, o.fig ? F_LIST(o.fig) : 0, msVisuals(r[3], o.msFig, null), o.figOk);
  });
}
if (E && E.papers && want("papers")) {
  for (const set of Object.keys(E.papers)) for (const paper of E.papers[set] || []) {
    const pctx = visualsIn(paper.context);
    for (const q of paper.questions || []) {
      const qhave = new Set([...pctx, ...visualsIn(q.stem)]); if (q.fig) qhave.add("fig"); if (q.code) qhave.add("code"); if (q.table) qhave.add("table");
      /* a part reads everything printed above it on the paper: the stem and
         the earlier parts' code, tables and figures */
      (q.parts || []).forEach((p) => {
        if (p.fig) qhave.add("fig"); if (p.code) qhave.add("code"); if (p.table) qhave.add("table"); if (p.fill) qhave.add("grid");
        const have = new Set([...qhave, ...visualsIn(p.q)]);
        check("papers", paper.id + " Q" + q.n + p.label, textOf(q.stem) + "\n" + textOf(p.q), have, (q.fig ? 1 : 0) + (p.fig ? 1 : 0), msVisuals(p.ms, p.msFig, null), p.figOk || q.figOk);
      });
    }
  }
}

const by = {};
problems.forEach((p) => { const k = p.area + " " + p.rule; by[k] = (by[k] || 0) + 1; });
console.log("fig_lint: " + seen + " questions checked; " + problems.length + " problem(s)" + (Object.keys(by).length ? " — " + Object.entries(by).map(([k, n]) => k + " " + n).join(", ") : ""));
if (suggest) console.log("fig_lint: " + hints.length + " question(s) of a kind that usually has a diagram");
if (jsonFile) writeFileSync(jsonFile, JSON.stringify({ problems, hints }, null, 1));
else problems.slice(0, 60).forEach((p) => console.log("  " + p.rule + " · " + p.where + ": " + p.msg));
process.exit(problems.length ? 1 : 0);
