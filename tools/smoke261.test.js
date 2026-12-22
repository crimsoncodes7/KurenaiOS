/* Kurenai OS — smoke261.test.js
   The full Companion for OCR IT F201, Big data and machine learning (docs/exams-plan.md §13.2,
   docs/exams-rework-plan.md §10; invariants 125, 127, 130).

     A · THE CONTRACT, leaf by leaf (invariant 130): at least one shape with working rules; three or
         more worked variations a shape, whose mark points add up to its marks; six or more practice
         questions over all three difficulties, whose schemes add up; ids that are unique.
     B · OCR'S SHAPE. A points-marked question is 1 to 4 marks: 6 and 9 marks are marked by level and
         live in the extended answers, each with its levels and tied to real leaves.

   Run: node tools/smoke261.test.js            the whole paper
        node tools/smoke261.test.js F201.1     only the leaves written so far under a reference   */
"use strict";
const { boot } = require("./lib/app-harness");
const steps = [], only = process.argv[2] || null, PID = "ocr-f201";
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a, null, 1) + ", want " + JSON.stringify(b)); }

let app, K, DD, P, d;
step("boot", async () => {
  app = await boot({ clock: "2026-12-23T10:00:00" });
  K = app.KOS; DD = K.examDeep; P = K.examPaper;
  eq(app.errors, [], "boot errors");
  d = DD.data(PID);
  assert(d && d.sid === "it", "the paper's material is read, for IT");
});
const mine = () => d.leaves.filter((l) => !only || l.ref === only || l.ref.indexOf(only + ".") === 0);

step("A · every leaf meets the content contract", () => {
  const bad = [], want = K.spec.resolve(["it:F201"]).map((k) => k.slice(3));
  if (!only) eq(want.filter((r) => !d.byLeaf[r]), [], "a Companion entry for every leaf of F201");
  mine().forEach((l) => {
    if (want.indexOf(l.ref) < 0) bad.push(l.ref + ": not a leaf of F201");
    if (!l.archetypes.length) bad.push(l.ref + ": no shape");
    l.archetypes.forEach((a) => {
      if (!/^it\./.test(a.id)) bad.push(a.id + ": an IT shape's id starts with it.");
      if (a.title === a.id) bad.push(a.id + ": no title");
      if (a.variations.length < 3) bad.push(a.id + ": " + a.variations.length + " variations");
      if (!a.rules.length) bad.push(a.id + ": no working rules");
      a.traps.filter((t) => t.sitting).forEach((t) => bad.push(a.id + ": cites a report, and OCR has published none we hold: " + t.sitting));
      a.variations.forEach((v) => {
        const sum = v.steps.reduce((s, x) => s + x.value, 0);
        if (sum !== v.m) bad.push(a.id + " " + v.v + ": mark points " + sum + " of " + v.m);
        if (!v.q || !v.t || !v.steps.length) bad.push(a.id + " " + v.v + ": incomplete");
      });
    });
    if (l.practice.length < 6) bad.push(l.ref + ": " + l.practice.length + " practice questions");
    if ([1, 2, 3].some((k) => !l.practice.some((p) => p.d === k))) bad.push(l.ref + ": not all three difficulties");
    l.practice.forEach((p) => {
      const ch = P.chips({ marks: p.marks, ms: p.ms });
      if (!p.ms.length || ch.reduce((s, c) => s + c.value, 0) !== p.marks || ch.some((c) => /^\d+$/.test(c.label))) bad.push(l.ref + " practice " + (p.i + 1) + ": its scheme does not add up to " + p.marks);
      if (!p.arch || !d.byArch[p.arch]) bad.push(l.ref + " practice " + (p.i + 1) + ": names no shape of this paper");
    });
  });
  eq(bad, [], "the contract");
  const ids = d.archs.map((a) => a.id);
  eq(ids.filter((x, i) => ids.indexOf(x) !== i), [], "shape ids are unique");
  const qs = []; mine().forEach((l) => { l.practice.forEach((p) => qs.push((p.ctx || "") + p.q)); l.archetypes.forEach((a) => a.variations.forEach((v) => qs.push((v.ctx || "") + v.q))); });
  eq(qs.filter((x, i) => qs.indexOf(x) !== i), [], "no question is set twice");
  console.log("      " + mine().length + " leaves, " + mine().reduce((s, l) => s + l.archetypes.length, 0) + " shapes, " + mine().reduce((s, l) => s + l.archetypes.reduce((t, a) => t + a.variations.length, 0), 0) + " variations, " + mine().reduce((s, l) => s + l.practice.length, 0) + " questions");
});
step("B · points-marked questions are 1 to 4 marks; 6 and 9 are the extended answers", () => {
  const bad = [];
  mine().forEach((l) => {
    l.archetypes.forEach((a) => a.variations.forEach((v) => { if (v.m < 1 || v.m > 4) bad.push(a.id + " " + v.v + ": " + v.m + " marks"); }));
    l.practice.forEach((p) => { if (p.marks < 1 || p.marks > 4) bad.push(l.ref + " practice " + (p.i + 1) + ": " + p.marks + " marks"); });
  });
  eq(bad, [], "OCR's marks");
  if (only && !d.extended) return;
  const e = d.extended;
  assert(e && e.variations.length >= 4 && e.variations.every((v) => v.levels && v.levels.length >= 3 && v.steps.length >= 3), "worked extended answers with their levels");
  assert([6, 9].every((m) => e.variations.some((v) => v.m === m) && e.practice.some((p) => p.marks === m)), "both the 6 and the 9");
  assert(e.practice.length >= 6 && e.practice.every((p) => p.refs.length && p.refs.every((r) => d.byLeaf[r] || only)), "practice answers tied to real leaves");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("PASS  " + name); } catch (e) { failed++; console.log("FAIL  " + name + "\n      " + (e && e.stack || e)); }
  }
  console.log(failed ? failed + " failed" : "all " + steps.length + " passed");
  process.exit(failed ? 1 : 0);
})();
