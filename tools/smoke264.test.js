/* Kurenai OS — smoke264.test.js
   The full Companion for AQA CS Paper 1 (docs/exams-plan.md §13.2; invariants 125, 127, 130).

     A · THE CONTRACT for every leaf (tools/companion_check.js): shapes with working rules, three or
         more worked variations whose mark points add up, six or more practice questions over the
         three difficulties whose schemes add up; ids unique; every indexed question linked; a trap
         cites only a report note that exists; no question set twice.
     B · A WHOLE PAPER. No partial flag; a leaf for each of Paper 1's 57; its programs to write
         (P.extended) are 9 to 12 marks, marked point by point, tied to real leaves.
     C · THE PREDICTED PAPER, eight seeds: about 100 marks, exactly one program and it is last, the
         rest from the leaves, all ours, the same twice, and the programs change with the seed.
     D · ON THE PAGE: a table or a listing in a worked step is drawn, never raw marks; a program's
         listing follows its marks and is hidden while the steps are blind; a Paper 2 question with a
         table is a table.
     E · The shipped logic question has exactly one answer, found by trying every case.
     F · Nothing is written by looking, no error, no request.

   Run: node tools/smoke264.test.js   */
"use strict";
const { boot } = require("./lib/app-harness");
const { check } = require("./companion_check");
const steps = [], PID = "aqa-7517-1";
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b)); }

const main = () => app.window.document.getElementById("main");
let app, K, DD, P, d, real;
step("boot", async () => {
  app = await boot({ clock: "2026-12-23T10:00:00" });
  K = app.KOS; DD = K.examDeep; P = K.examPaper; d = DD.data(PID);
  real = K.exams.add({ preset: PID, tier: "real_exam", subject: "compsci", date: "2027-06-10", title: "Paper 1", scope: { include: ["compsci:Paper 1"] } }, { quiet: true });
  eq(app.errors, [], "boot errors");
});

step("A · every leaf meets the content contract", () => {
  const r = check(app, PID);
  eq(r.bad, [], "the contract");
  assert(r.n.leaves === 57 && r.n.shapes >= 130 && r.n.variations >= 550 && r.n.questions >= 450, "no thinner than it was written: " + JSON.stringify(r.n));
});

step("B · a whole paper, with its programs to write", () => {
  assert(!d.partial, "not partial");
  eq(K.spec.resolve(["compsci:Paper 1"]).map((k) => k.split(":")[1]).filter((x) => !d.byLeaf[x]), [], "a leaf for every leaf of Paper 1");
  eq([DD.paperOf(real), DD.paperOf(real, true)], [PID, PID], "its own paper, for the guide and for predicted papers");
  const e = d.extended, bad = [];
  assert(e && e.variations.length >= 6 && e.practice.length >= 10, "worked and practice programs");
  e.variations.forEach((v) => { if (v.m < 9 || v.m > 12 || v.levels || !v.code || v.steps.reduce((s, x) => s + x.value, 0) !== v.m) bad.push("worked " + v.v); });
  e.practice.forEach((p) => {
    const ch = P.chips({ marks: p.marks, ms: p.ms });
    if (p.marks < 9 || p.marks > 12 || ch.reduce((s, c) => s + c.value, 0) !== p.marks) bad.push("practice " + (p.i + 1) + ": " + p.marks);
    if (!p.refs.length || p.refs.some((r) => !d.byLeaf[r])) bad.push("practice " + (p.i + 1) + ": its leaves " + p.refs);
  });
  eq(bad, [], "9 to 12 marks, marked point by point, on real leaves");
});

step("C · the predicted paper asks for one program, last", async () => {
  const seen = new Set(), ids = new Set(d.extended.practice.map((p) => p.id));
  for (let s = 1; s <= 8; s++) {
    const p = P.build(real, s), last = p.questions[p.questions.length - 1], n = p.questions.filter((q) => ids.has(q.id)).length;
    eq([p.kind, n, ids.has(last.id)], ["predicted", 1, true], "paper " + s);
    assert(p.marks >= 90 && p.marks <= 110, "paper " + s + " is " + p.marks + " marks");
    assert(p.questions.every((q) => /KurenaiOS/.test(q.origin || "")), "paper " + s + ": every question is ours");
    eq(P.build(real, s).questions.map((q) => q.id), p.questions.map((q) => q.id), "paper " + s + " is the same twice");
    seen.add(last.id);
  }
  assert(seen.size >= 6, "the program changes with the paper: " + seen.size + " in eight");
  K.show("exams", { id: real.id, tab: "paper", sub: "3" });
  await app.settle();
  const pages = [...main().querySelectorAll(".k-ex-pbody")], bad = pages.filter((x) => /\|---|```/.test(x.textContent)).map((x) => x.textContent.slice(0, 80));
  assert(pages.length > 20, "the paper is laid out: " + pages.length + " parts");
  eq(bad, [], "a table in a question is drawn on the sheet");
});

async function open(id, a) { K.show("exams", { id: (a || real).id, tab: "deep", sub: id }); await app.settle(); return main(); }
step("D · tables and listings are drawn; a program's listing waits for its marks", async () => {
  const raw = [];
  let tables = 0, fences = 0;
  for (const a of d.archs) {
    if (!a.variations.some((v) => v.steps.some((s) => /\n\||```/.test(s.text)))) continue;
    for (const v of a.variations) {
      const has = v.steps.filter((s) => /\n\||```/.test(s.text));
      if (!has.length) continue;
      const m = await open(a.id);
      const b = [...m.querySelectorAll("button")].find((x) => x.textContent.trim() === v.v || x.textContent.trim().indexOf(v.v + " ") === 0 || x.textContent.indexOf("Variation " + v.v) >= 0);
      if (b) { b.click(); await app.settle(); }
      const st = [...main().querySelectorAll("[data-ui='exams.deep-step']")];
      if (!st.length) { raw.push(a.id + ": no steps"); continue; }
      if (st.some((x) => /```|\|---/.test(x.textContent))) raw.push(a.id + " " + v.v);
      tables += st.reduce((n, x) => n + x.querySelectorAll("table").length, 0);
      fences += st.reduce((n, x) => n + x.querySelectorAll("pre, .k-code, code").length, 0);
      break;
    }
  }
  eq(raw, [], "steps drawn with raw marks");
  assert(tables > 0 && fences > 0, "tables and listings are drawn: " + tables + ", " + fences);
  const m = await open(d.extended.id), list = () => main().querySelector("[data-ui='exams.deep-listing']"), stepsOf = () => [...main().querySelectorAll("[data-ui='exams.deep-step']")];
  assert(list(), "the worked program shows its listing: " + m.textContent.slice(0, 200));
  assert(stepsOf().pop().compareDocumentPosition(list()) & 4, "after its marks");
  main().querySelector("[data-ui='exams.deep-blind']").click(); await app.settle();
  assert(!list() && stepsOf().every((x) => x.hidden), "blind hides the marks and the listing");
  for (let i = 0; i < 14 && main().querySelector("[data-ui='exams.deep-next-step']"); i++) { main().querySelector("[data-ui='exams.deep-next-step']").click(); await app.settle(); }
  assert(list() && stepsOf().every((x) => !x.hidden), "and the last step brings it back");
  const p2 = K.exams.add({ preset: "aqa-7517-2", tier: "real_exam", subject: "compsci", date: "2027-06-12", title: "Paper 2", scope: { include: ["compsci:Paper 2"] } }, { quiet: true });
  await open("cs.number-sets", p2);
  const vq = main().querySelector(".k-ex-vq");
  assert(vq.querySelector("table") && !/\|---/.test(vq.textContent), "Paper 2's table question is a table");
});

step("E · the four statements have exactly one answer", () => {
  const src = require("fs").readFileSync(require("path").join(__dirname, "../js/data/content/bank-cs-44a.js"), "utf8");
  assert(/S1: \\"S3 is true\.\\" S2: \\"S1 and S4 are true\.\\" S3: \\"S2 is true\.\\" S4: \\"S3 is false\.\\"/.test(src), "the statements as tried here");
  const says = [(t) => t[2], (t) => t[0] && t[3], (t) => t[1], (t) => !t[2]];
  const fit = [0, 1, 2, 3].filter((i) => { const t = [0, 1, 2, 3].map((k) => k === i); return says.every((f, k) => !!f(t) === t[k]); });
  eq(fit, [3], "only S4 can be the true one");
});

step("F · nothing written, no error, no request", async () => {
  const strip = () => { const s = JSON.parse(JSON.stringify(K.store.state)); delete s.ui; return JSON.stringify(s); };
  const before = strip();
  await open(d.archs[0].id);
  K.show("exams", { id: real.id, tab: "paper", sub: "2" }); await app.settle();
  eq(strip() === before, true, "looking writes nothing");
  eq(app.errors, [], "errors"); assert(!app.fetches.length, "no request");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok  " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 4).join("\n       ")); }
  }
  console.log(failed ? "smoke264: " + failed + " failed" : "smoke264: all " + steps.length + " passed");
  process.exit(failed ? 1 : 0);
})();
