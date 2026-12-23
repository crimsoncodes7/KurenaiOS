/* Kurenai OS — smoke265.test.js
   The full Companions for Edexcel A-level Maths, Papers 1 to 3 (docs/exams-plan.md §13.2;
   invariants 125, 127, 130).

     A · THE CONTRACT for every leaf (tools/companion_check.js), and marks as Edexcel writes them:
         M, A, B, never a bare point; a dM or an A never comes before the M it needs.
     B · WHOLE. No partial flag; a leaf for each of Pure's 62 and Paper 3's 27; Papers 1 and 2 hold
         one set of leaves, and each reads its own sittings.
     C · THE MATHS SETS: every formula in every question, step, note, rule, trap and scheme goes
         through KaTeX with no error, and no $ or half an environment is left in the text.
     D · THE PREDICTED PAPERS, eight seeds each: about 100 marks, all ours, the same twice; Papers 1
         and 2 ask Pure only; Paper 3 is Statistics then Mechanics, about 50 marks each, headed.
     E · ON THE PAGE: a question in parts shows its parts and their marks; nothing written, no error.

   Run: node tools/smoke265.test.js   */
"use strict";
const { boot } = require("./lib/app-harness");
const { check } = require("./companion_check");
const steps = [], PIDS = ["edexcel-9ma0-1", "edexcel-9ma0-2", "edexcel-9ma0-3"];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a).slice(0, 1500) + ", want " + JSON.stringify(b).slice(0, 300)); }

let app, K, DD, P;
const real = {};
step("boot", async () => {
  app = await boot({ clock: "2026-12-23T10:00:00" });
  K = app.KOS; DD = K.examDeep; P = K.examPaper;
  PIDS.forEach((p, i) => { real[p] = K.exams.add({ preset: p, tier: "real_exam", subject: "maths", date: "2027-06-0" + (i + 2), title: "Maths " + (i + 1), scope: { include: i === 2 ? ["maths:Statistics", "maths:Mechanics"] : ["maths:Pure"] } }, { quiet: true }); });
  eq(app.errors, [], "boot errors");
});

const all = (d) => d.archs.flatMap((a) => a.variations.map((v) => ({ id: a.id + " " + v.v, v })));
step("A · every leaf meets the content contract, marked as Edexcel marks", () => {
  PIDS.forEach((p) => eq(check(app, p).bad, [], p));
  const bad = [];
  PIDS.slice(1).forEach((p) => all(DD.data(p)).forEach(({ id, v }) => {
    let m = 0;
    v.steps.forEach((s, i) => {
      const t = [].concat(s.marks || []).map((x) => (typeof x === "string" ? x : x.label)).join(" ");
      if (s.value && !/[MAB]\d/.test(t)) bad.push(id + " step " + (i + 1) + ": " + t);
      if (/dM\d/.test(t) && !m) bad.push(id + " step " + (i + 1) + ": dM before any M");
      if (/M\d/.test(t)) m = 1;
      if (/(^|[^A-Za-z])A\d/.test(t) && !m) bad.push(id + " step " + (i + 1) + ": an A before any M");
    });
  }));
  eq(bad, [], "M, A and B marks in an order that can be earned");
});

step("B · whole papers", () => {
  const D = app.window.KOS_EXAMS.deep;
  eq(PIDS.filter((p) => D[p].partial), [], "none is partial");
  assert(D[PIDS[0]].leaves === D[PIDS[1]].leaves, "Papers 1 and 2 hold one set of leaves");
  eq([DD.data(PIDS[1]).leaves.length, DD.data(PIDS[2]).leaves.length], [62, 27], "leaves");
  PIDS.forEach((p) => {
    const d = DD.data(p), want = K.spec.resolve(p === PIDS[2] ? ["maths:Statistics", "maths:Mechanics"] : ["maths:Pure"]).map((k) => k.split(":")[1]);
    eq(want.filter((r) => !d.byLeaf[r]), [], p + ": a leaf for every leaf of the paper");
    eq([DD.paperOf(real[p]), DD.paperOf(real[p], true)], [p, p], "its own paper, for the guide and for predicted papers");
    const sat = d.archs.flatMap((a) => DD.instances(p, a));
    assert(sat.length > 50 && sat.every((q) => q.paper === undefined || q.paper === p), p + " reads its own sittings: " + sat.length);
  });
});

step("C · every formula sets", () => {
  /* the app loads KaTeX from its CDN; here it is a test-only package (npm install katex@0.16.11) */
  let X = null;
  try { X = require("katex"); } catch (e) { console.log("       (katex is not installed: braces and environments are counted instead)"); X = { renderToString: (t) => { const k = (r) => (t.match(r) || []).length; if (k(/(^|[^\\])\{/g) !== k(/(^|[^\\])\}/g) && k(/\{/g) !== k(/\}/g)) throw new Error("braces"); if (k(/\\begin\{/g) !== k(/\\end\{/g) || k(/\\left\b/g) !== k(/\\right\b/g)) throw new Error("a half environment"); } }; }
  const bad = [], seen = new Set();
  let n = 0;
  const one = (id, t) => {
    t = String(t == null ? "" : t);
    if (!t || seen.has(t)) return;
    seen.add(t);
    const rest = t.replace(/```[\s\S]*?```/g, "").replace(/`[^`]*`/g, "").replace(/\\\$/g, "").replace(/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g, (m, a, b) => {
      n++;
      try { X.renderToString(a || b, { throwOnError: true, displayMode: !!a, strict: false }); } catch (e) { bad.push(id + ": " + (a || b).slice(0, 80) + " · " + String(e.message).slice(0, 90)); }
      return "";
    });
    if (/\$|\\(frac|sqrt|begin|int|sum|times|theta|left)\b/.test(rest)) bad.push(id + ": maths outside $…$: " + rest.slice(0, 100));
  };
  const walk = (id, o, depth) => {
    if (typeof o === "string") return one(id, o);
    if (!o || typeof o !== "object" || depth > 9) return;
    Object.keys(o).forEach((k) => { if (!/^(id|ref|key|match|fig|msFig|code|arch|sitting)$/.test(k)) walk(id, o[k], depth + 1); });
  };
  PIDS.slice(1).forEach((p) => DD.data(p).leaves.forEach((l) => {
    l.archetypes.forEach((a) => { walk(a.id, { t: a.title, r: a.rules, tr: a.traps.map((x) => x.text) }, 0); a.variations.forEach((v) => walk(a.id + " " + v.v, v, 0)); });
    l.practice.forEach((q) => walk(l.ref + " practice " + (q.i + 1), q, 0));
  }));
  eq(bad, [], "formulas");
  assert(n > 3000, "the formulas were read: " + n);
});

step("D · the predicted papers", async () => {
  PIDS.forEach((p) => {
    const sets = new Set();
    for (let s = 1; s <= 8; s++) {
      const b = P.build(real[p], s), of = (q) => K.exams.nodeOf(q.key).paper;
      eq(b.kind, "predicted", p + " " + s);
      assert(b.marks >= 96 && b.marks <= 104, p + " " + s + " is " + b.marks + " marks");
      assert(b.questions.every((q) => /KurenaiOS/.test(q.origin || "")), p + ": every question is ours");
      eq(P.build(real[p], s).questions.map((q) => q.id), b.questions.map((q) => q.id), p + " " + s + " is the same twice");
      sets.add(b.questions.map((q) => q.id).sort().join());
      if (p !== PIDS[2]) { assert(b.questions.every((q) => of(q) === "Pure" && !q.section), p + ": Pure only, no sections"); continue; }
      const ord = b.questions.map(of), first = ord.indexOf("Mechanics"), sum = (x) => b.questions.filter((q) => of(q) === x).reduce((t, q) => t + q.marks, 0);
      assert(first > 0 && ord.slice(0, first).every((x) => x === "Statistics") && ord.slice(first).every((x) => x === "Mechanics"), "Statistics, then Mechanics: " + ord);
      assert(Math.abs(sum("Statistics") - 50) <= 2 && Math.abs(sum("Mechanics") - 50) <= 2, "about 50 and 50: " + sum("Statistics") + ", " + sum("Mechanics"));
      eq(b.questions.map((q, i) => (q.section ? i : -1)).filter((i) => i >= 0), [0, first], "each section is headed once");
    }
    assert(sets.size === 8, p + ": eight seeds, eight papers");
  });
  K.show("exams", { id: real[PIDS[2]].id, tab: "paper", sub: "2" }); await app.settle();
  /* a stem is a paragraph: bare text in a prose block puts each formula on a row of its own */
  const loose = [...app.window.document.querySelectorAll("#main .k-prose")].filter((n) => [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()));
  eq(loose.map((n) => n.textContent.slice(0, 80)), [], "a stem's text stands in a paragraph");
  const heads = [...app.window.document.querySelectorAll("#main [data-ui='exams.psection']")].map((x) => x.textContent);
  assert(heads.length === 2 && /Section A: Statistics/.test(heads[0]) && /Section B: Mechanics/.test(heads[1]), "the headings are on the sheets: " + heads);
});

step("E · on the page", async () => {
  const strip = () => { const s = JSON.parse(JSON.stringify(K.store.state)); delete s.ui; return JSON.stringify(s); }, before = strip();
  let parts = 0;
  for (const p of PIDS.slice(1)) {
    const d = DD.data(p);
    for (const l of d.leaves) {
      const a = l.archetypes[0];
      K.show("exams", { id: real[p].id, tab: "deep", sub: a.id }); await app.settle();
      const m = app.window.document.getElementById("main"), st = m.querySelectorAll("[data-ui='exams.deep-step']").length;
      assert(st === a.variations[0].steps.length, a.id + ": its steps are drawn: " + st);
      const want = DD.archetype(p, a.id).practice.filter((q) => q.parts).reduce((t, q) => t + q.parts.length, 0), got = m.querySelectorAll("[data-ui='exams.deep-part']").length;
      eq(got, want, a.id + ": the parts of its practice questions");
      parts += got;
    }
  }
  assert(parts > 40, "questions in parts: " + parts);
  /* a worked question's parts start on lines of their own, as a paper sets them */
  PIDS.forEach((p) => DD.data(p).archs.forEach((s) => s.variations.forEach((v) => assert(!/\(\d+\)\*{0,2} \([b-h]\) /.test(v.q), s.id + " " + v.v + ": parts run together"))));
  /* every shape's section holds that shape: Pure's units are P1 to P10, its leaves 1.1 to 10.5 */
  PIDS.forEach((p) => DD.data(p).archs.forEach((s) => { const x = DD.archetype(p, s.id); assert(x.siblings.indexOf(x.a) >= 0 && x.siblings.every((o) => o.ref.split(".")[0] === s.ref.split(".")[0]), p + " " + s.id + ": its section's shapes: " + x.siblings.length); }));
  /* the shapes list: a formula stays inside its title; the header names the paper's sections */
  K.show("exams", { id: real["edexcel-9ma0-3"].id, tab: "deep", sub: "m.newton-line" }); await app.settle();
  const main = app.window.document.getElementById("main"), titles = [...main.querySelectorAll("[data-ui='exams.deep-sib'] .k-ex-arow-t")];
  assert(titles.length && titles.every((t) => t.children.length === 1), "one title, one line of text");
  eq(K.examSession.papersLabel(["maths:Statistics", "Mechanics"].map((x) => x.split(":").pop())), "Statistics and Mechanics", "named sections");
  eq(K.examSession.papersLabel(["edexcel-9ma0-1", "edexcel-9ma0-2"]), "Papers 1 and 2", "numbered papers");
  eq(strip() === before, true, "looking writes nothing");
  eq(app.errors, [], "errors"); assert(!app.fetches.length, "no request");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok  " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 4).join("\n       ")); }
  }
  console.log(failed ? "smoke265: " + failed + " failed" : "smoke265: all " + steps.length + " passed");
  process.exit(failed ? 1 : 0);
})();
