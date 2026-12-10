/* Kurenai OS — smoke208.test.js
   Invariant 89c: every question shows what it points at, and a drawing's
   scheme shows the drawing.

     A · the diagram kinds draw: circuit, tree, node/edge (FSM, class, E-R),
         bars, boxplot; a list renders every figure; a tree never leaves
         the page; no NaN or undefined in what they draw.
     A2 · a lazy boot: the diagrams ride ink-ui; a circuit drawn before it
         is in waits (a miss), and draws once it arrives.
     B · examFromWorked lifts a worked step's figure into the derived
         item's msFig, and keeps the question's own figure as fig.
     C · mountExam: a part's figure shows with the part, the scheme's
         figure only after the model answer, under "What it should look
         like".
     D · a practice paper draws the question's and the part's figures on
         the sheet, and msFig in its mark scheme.
     E · the ink pad offers "Draw on the figure" when the question has one.
     F · the Companion's practice rows and authored papers carry fig and
         msFig through their builders.
     G · tools/fig_lint.mjs finds no question that points at nothing.

   Run: node tools/smoke208.test.js */
"use strict";
const fs = require("fs");
const path = require("path");
const { boot } = require("./lib/app-harness");

const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b)); }
const ROOT = path.join(__dirname, "..");
let app, K, doc;

const CIRCUIT = { items: [{ circuit: { inputs: ["A", "B"], gates: [{ id: "g1", type: "NAND", in: ["A", "B"] }, { id: "g2", type: "NOT", in: ["g1"] }], outs: { Q: "g2" } } }] };
const CURVE = { x: [-1, 3], y: [-2, 4], items: [{ fn: "x^2 - 2*x" }] };
const clean = (svg) => !/="[^"]*(?:NaN|undefined)[^"]*"/.test(svg.replace(/aria-label="[^"]*"/g, ""));

step("boot", async () => {
  app = await boot({ clock: "2026-12-08T10:00:00" });
  K = app.KOS; doc = app.document;
});

step("A · the diagram kinds draw", () => {
  const F = K.figures;
  const specs = {
    circuit: CIRCUIT,
    tree: { items: [{ tree: ["13", ["A 5"], ["8", ["B 3"], ["5", ["C 2"], ["D 3"]]]], at: [10, 10], edges: "01" }] },
    fsm: { items: [{ node: "S0", at: [60, 60], start: true }, { node: "S1", at: [200, 60], shape: "double" }, { edge: ["S0", "S1"], label: "1", dir: true }, { edge: ["S1", "S1"], loop: "n", label: "0" }] },
    cls: { items: [{ node: "Animal", at: [90, 10], shape: "class", lines: ["- id : int", "---", "+ Move()"] }, { node: "Zoo", at: [300, 40], shape: "box" }, { edge: ["Animal", "Zoo"], ends: ["1", "M"] }] },
    stats: { x: [0, 60], y: [0, 3], items: [{ bars: [[0, 10, 0.8], [10, 30, 2]] }, { boxplot: { min: 3, q1: 14, med: 21, q3: 33, max: 52 }, y: 2.6, h: 0.2 }] }
  };
  Object.keys(specs).forEach((k) => {
    const svg = F.render(specs[k]);
    assert(/<svg/.test(svg), k + " draws an SVG");
    assert(clean(svg), k + " draws no NaN or undefined");
  });
  assert((F.render(specs.circuit).match(/<path/g) || []).length >= 2, "two gate outlines");
  assert(/<circle[^>]*r="3/.test(F.render(specs.circuit)) || /bubble|<circle/.test(F.render(specs.circuit)), "a NAND/NOT has its bubble");
  assert(!/>NAND</.test(F.render(specs.circuit)), "gate names are hidden unless named: true");
  assert(/>NAND</.test(F.render({ items: [{ circuit: Object.assign({}, CIRCUIT.items[0].circuit, { named: true }) }] })), "and shown with it");
  const tl = F.render(specs.tree);
  const xs = [...tl.matchAll(/<circle cx="([-\d.]+)"/g)].map((m) => +m[1]);
  assert(xs.length >= 7 && Math.min(...xs) > 0, "a lopsided tree stays on the page: min cx " + Math.min(...xs));
  const both = F.renderAll([CURVE, CIRCUIT]);
  eq((both.match(/<svg/g) || []).length, 2, "renderAll draws a list");
  eq(F.list(CURVE).length, 1, "list takes one figure");
  eq(F.list(null).length, 0, "and nothing");
  assert(typeof F.toPNG === "function", "toPNG exists for the ink pad");
});

step("A2 · before ink-ui is in, a diagram misses and is drawn when it arrives (invariant 168)", async () => {
  const lz = await boot({ lazy: true, clock: "2026-12-08T10:00:00" });
  const F = lz.KOS.figures;
  assert(!F.toPNG, "figdiagram.js is not at boot");
  assert(/<svg/.test(F.render(CURVE)), "a curve still draws at boot");
  const wait = F.render(CIRCUIT);
  assert(/data-ui="figures\.wait"/.test(wait) && !/<svg/.test(wait), "a circuit waits");
  await lz.KOS.lazy.need(["ink-ui"]);
  assert(/<svg/.test(F.render(CIRCUIT)) && typeof F.toPNG === "function", "and draws once ink-ui is in");
});

step("B · examFromWorked: step figures become msFig", () => {
  const w = { worked: { tag: "exam", title: "T", src: "June 2022 · P1 Q3 · 4 marks", q: "The figure shows C. Sketch D.", fig: CURVE,
    steps: [{ m: "Shape.", mk: "B1", fig: { x: [-1, 3], y: [-2, 4], items: [{ fn: "2*x" }] } }, { m: "Done.", mk: "B1" }] } };
  const item = K.content.examFromWorked([w], "Edexcel")[0];
  assert(item.fig === CURVE || JSON.stringify(item.fig) === JSON.stringify(CURVE), "the question keeps its own figure");
  assert(Array.isArray(item.msFig) && item.msFig.length === 1, "the step's figure is the scheme's figure");
  const none = K.content.examFromWorked([{ worked: { tag: "exam", title: "U", src: "June 2021 · P2 Q1 · 1 mark", q: "Find x.", steps: [{ m: "x = 1", mk: "A1" }] } }], "AQA")[0];
  assert(!none.msFig, "no step figure, no msFig");
});

step("C · mountExam draws the part's figure, and the scheme's after the answer", () => {
  const holder = doc.createElement("div");
  doc.body.appendChild(holder);
  K.quiz.mountExam(holder, "compsci", "4.6.4.1", [{ q: "", marks: 3, parts: [
    { q: "Write the expression for Q in the figure.", marks: 1, ms: ["NOT (A NAND B)"], fig: CIRCUIT },
    { q: "Sketch y = x² − 2x.", marks: 2, ms: ["B1 shape", "B1 roots 0 and 2"], msFig: CURVE }] }]);
  assert(holder.querySelector("[data-ui~='quiz.part-fig'] svg"), "the part's circuit is drawn with the part");
  assert(!holder.querySelector("[data-ui~='quiz.ms-fig']"), "the scheme's figure is hidden before the answer");
  holder.querySelectorAll("[data-ui~='quiz.reveal']").forEach((b) => b.click());
  const ms = holder.querySelector("[data-ui~='quiz.ms-fig']");
  assert(ms && ms.querySelector("svg"), "after the answer the scheme's figure is drawn");
  assert(/What it should look like/.test(ms.textContent), "under its kicker");
  holder.remove();
  eq(app.errors, [], "no page errors");
});

step("D · a practice paper draws figures, and msFig in its scheme", () => {
  const a = { id: "t", subject: "compsci", title: "Test" };
  const paper = { title: "Paper 1", mins: 30, allowed: 30, marks: 3, blueprint: { board: "AQA", perMark: 1.2 }, questions: [
    { n: 1, marks: 3, fig: CIRCUIT, parts: [
      { label: "1.1", q: "Write the expression for Q.", marks: 1, ms: ["NOT (A NAND B)"], chips: [] },
      { label: "1.2", q: "Sketch the curve.", marks: 2, ms: ["B1 shape"], msFig: CURVE, fig: CURVE, chips: [] }] }] };
  const sheets = K.examPaperView.pageEls(a, paper, true);
  const host = doc.createElement("div"); sheets.forEach((s) => host.appendChild(s)); doc.body.appendChild(host);
  const paperFigs = host.querySelectorAll(".k-ex-pq [data-ui~='exams.pfig'] svg, .k-ex-pq-ctx svg");
  assert(paperFigs.length >= 2, "the question's and the part's figures are on the sheet: " + paperFigs.length);
  assert(host.querySelector("[data-ui~='exams.ms-page'] [data-ui~='exams.ms-fig'] svg"), "the scheme page draws msFig");
  /* full width, in a row of its own under the part's scheme row, labelled
     with the part (AQA's "1.1" style is not prefixed again) */
  const row = host.querySelector("[data-ui~='exams.ms-figrow']");
  assert(row && row.querySelector("td[colspan='4'] [data-ui~='exams.ms-fig']"), "msFig has a full-width row");
  assert(/1\.2/.test(row.textContent) && !/11\.2/.test(row.textContent), "the row names its part once");
  const qcells = [...host.querySelectorAll("[data-ui~='exams.ms-page'] tbody tr:not([data-ui]) td:first-child")].map((t) => t.textContent);
  assert(qcells.includes("1.1") && !qcells.some((t) => /^11\./.test(t)), "the Q column does not double the number: " + qcells.join(","));
  host.remove();
});

step("E · the ink pad offers Draw on the figure", () => {
  const src = fs.readFileSync(path.join(ROOT, "js/core/inkpad.js"), "utf8");
  assert(/pad\.place-fig/.test(src) && /KOS\.figures\.toPNG/.test(src) && /placeImage/.test(src), "the button rasterises the figures and places them");
  const qx = fs.readFileSync(path.join(ROOT, "js/engines/quiz-extra.js"), "utf8");
  assert(/figs:\s*figs\.pad/.test(qx), "mountExam passes the shown figures to the pad");
  const pv = fs.readFileSync(path.join(ROOT, "js/modules/exampaperview.js"), "utf8");
  assert(/figs:\s*shownFigs/.test(pv), "and so does the paper's answer pad");
});

step("F · builders carry fig and msFig", () => {
  const src = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
  assert(/fig:\s*o\.fig/.test(src("js/core/examdeep.js")) && /msFig:\s*o\.msFig/.test(src("js/core/examdeep.js")), "Companion practice rows");
  assert(/msFig/.test(src("js/core/exampaper.js")) && /fig:\s*q\.fig/.test(src("js/core/exampaper.js")), "authored papers");
  assert(/msFig/.test(src("js/core/examcompanion.js")), "the exam companion's items");
  assert(/msFig/.test(src("js/modules/examguide.js")), "Exam guide drills");
});

step("G · tools/fig_lint.mjs: no question points at nothing", () => {
  const r = require("child_process").spawnSync(process.execPath, [path.join(ROOT, "tools/fig_lint.mjs")], { cwd: ROOT, encoding: "utf8", timeout: 240000 });
  const out = (r.stdout || "") + (r.stderr || "");
  assert(r.status === 0 && / 0 problem\(s\)/.test(out), "fig_lint found problems:\n" + out.split("\n").slice(0, 14).join("\n"));
  assert(/(\d{4,}) questions checked/.test(out), "it walked the content: " + out.split("\n")[0]);
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + (e && e.stack ? e.stack.split("\n").slice(0, 3).join("\n       ") : e)); }
  }
  console.log(failed ? `\nSMOKE208 FAIL — ${failed} of ${steps.length} step(s)` : `\nSMOKE208 OK — ${steps.length} steps`);
  process.exit(failed ? 1 : 0);
})();
