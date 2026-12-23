/* Kurenai OS — smoke261.test.js
   The full Companion for OCR IT F201, Big data and machine learning (docs/exams-plan.md §13.2,
   docs/exams-rework-plan.md §10; invariants 125, 127, 130).

     A · THE CONTRACT, leaf by leaf (invariant 130): at least one shape with working rules; three or
         more worked variations a shape, whose mark points add up to its marks; six or more practice
         questions over all three difficulties, whose schemes add up; ids that are unique.
     B · OCR'S SHAPE. A points-marked question is 1 to 4 marks: 6 and 9 marks are marked by level and
         live in the extended answers, each with its levels and tied to real leaves.
     C · A COMPLETE PAPER. No partial flag; a real F201 assessment reads it as its own paper and its
         guide's index lists all 15 leaves.
     D · THE PREDICTED PAPER (papers 1–3 are authored, so 4 on), seeds 4 to 23: 60 marks in 1 h 30,
         one 6 and one 9 and the rest 1 to 4, every topic area asked, all ours, reproducible; the
         levels answers carry descriptors and content and are marked mark by mark; the next paper sets
         different ones. A mock on Topic Area 2 keeps to it. Another board's paper has no such shape.
     E · A pack and a set of one leaf; the recognition drill has 20 stems, and draws a context as blocks.
     F · ONE RULE FOR NAMES, the notes': the specification's full name is the answer, in the three
         papers' schemes and the essentials' model answer; the IoT is not the IoE.
     G · The pages write nothing and raise nothing.
     I · THE PREDICTED PAPER'S PAGES: the Companion names and opens paper 4 (the authored three come
         first); Another paper reaches paper 5 on; [n], no total line and OCR's cover; no count of
         questions quoted from sittings there have not been. A CS predicted paper prints as it did.
     H · ON A LAZY BOOT the pages wait for the exams-deep bundle, then draw it.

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
/* ---------------- the paper, whole (not run for part of it) ---------------- */
let real, mock2;
const ext = (q) => /:extended:/.test(q.id), area = (ref) => ref.split(".").slice(0, 2).join(".");
const whole = (name, fn) => { if (!only) step(name, fn); };
whole("C · no partial flag; a real F201 assessment's index lists all 15 leaves", () => {
  assert(!app.window.KOS_EXAMS.deep[PID].partial && !d.partial, "not partial");
  real = K.exams.add({ preset: PID, tier: "real_exam", title: "F201", date: "2027-01-15", time: "09:00" }, { quiet: true });
  mock2 = K.exams.add({ preset: PID, tier: "mock", title: "Topic Area 2", date: "2027-01-06", scope: { include: ["it:F201.TA2"] } }, { quiet: true });
  eq([DD.paperOf(real, true), DD.papersFor(real)], [PID, [PID]], "its own, complete Companion");
  const refs = new Set();
  DD.index(real).units.forEach((u) => u.rows.forEach((r) => refs.add(r.ref)));
  eq([...refs].sort(), K.exams.leaves(real).map((k) => k.slice(3)).sort(), "every leaf of the scope in the index");
  eq(refs.size, 15, "all 15");
});
whole("D · predicted papers 4 to 23 are OCR's shape, ours and reproducible", () => {
  const bad = [], sets = [], seen6 = new Set(), seen9 = new Set();
  [1, 2, 3].forEach((n) => eq(P.build(real, n).kind, "authored", "paper " + n + " is authored"));
  for (let s = 4; s <= 23; s++) {
    const p = P.build(real, s), say = (m) => bad.push("paper " + s + ": " + m);
    if (JSON.stringify(P.build(real, s)) !== JSON.stringify(p)) say("not the same twice");
    if (p.kind !== "predicted" || p.marks !== 60 || p.mins !== 90) say(p.kind + ", " + p.marks + " marks, " + p.mins + " min");
    if (p.questions.reduce((t, q) => t + q.marks, 0) !== 60) say("its questions are not 60 marks");
    const long = p.questions.filter(ext), short = p.questions.filter((q) => !ext(q));
    if (JSON.stringify(long.map((q) => q.marks)) !== "[6,9]") say("extended " + long.map((q) => q.marks));
    if (short.some((q) => q.marks < 1 || q.marks > 4)) say("a short question over 4 marks");
    const areas = new Set(short.map((q) => area(q.ref)));
    if (areas.size !== 5) say("areas " + [...areas]);
    if (p.questions.some((q) => q.id.indexOf(PID + ":") !== 0 || q.src || !/KurenaiOS/.test(q.origin || ""))) say("a question that is not ours");
    if (new Set(p.questions.map((q) => q.id)).size !== p.questions.length) say("a question twice");
    const per = {}; short.forEach((q) => { per[q.key] = (per[q.key] || 0) + 1; });
    if (Object.values(per).some((n) => n > 3) || Object.values(per).filter((n) => n > 2).length > 1) say("too many from one leaf");
    long.forEach((q) => {
      const x = q.parts[0];
      if (!x.levels || x.levels.length !== 4 || !x.levels.slice(0, 3).every((t) => /^Level \d \(\d–\d marks\): /.test(t))) say(q.id + ": no level descriptors");
      if (!x.indicative || x.indicative.length < 5 || x.indicative.some((t) => /^•/.test(t))) say(q.id + ": no indicative content");
      if (x.chips.length !== q.marks || x.chips.some((c) => c.value !== 1) || P.partScore(x, { m0: true, m1: true }) !== 2) say(q.id + ": not marked mark by mark");
    });
    sets.push(p.questions.map((q) => q.id).join()); seen6.add(long[0] && long[0].id); seen9.add(long[1] && long[1].id);
    const prev = s > 4 ? P.build(real, s - 1).questions.filter(ext).map((q) => q.id) : [];
    if (long.some((q) => prev.indexOf(q.id) >= 0)) say("the paper before's extended answer again");
  }
  eq(bad, [], "OCR's shape");
  eq([new Set(sets).size, seen6.size, seen9.size], [20, 5, 5], "twenty different papers, using every extended answer");
});
whole("D · a mock on Topic Area 2 keeps to it; another board's paper has no such shape", () => {
  for (let s = 4; s <= 8; s++) {
    const p = P.build(mock2, s);
    assert(p.kind === "predicted" && p.questions.length >= 10 && p.marks <= 60 && p.mins === Math.round(p.marks * 1.5), "a paper, timed for its " + p.marks + " marks: " + p.mins);
    eq(p.questions.filter((q) => area(q.ref) !== "F201.2").map((q) => q.id), [], "only Topic Area 2");
    eq(p.questions.filter(ext).map((q) => q.marks), [6, 9], "still a 6 and a 9");
  }
  const cs = K.exams.add({ preset: "aqa-7517-2", tier: "real_exam", title: "Paper 2", date: "2027-06-10" }, { quiet: true }), c = P.build(cs, 1);
  assert(!("shape" in P.blueprint(cs)) && c.questions.filter(ext).length === 1 && c.questions.every((q) => q.parts.every((x) => !("levels" in x))), "AQA's paper as it was");
});
whole("E · a pack and a set of one leaf; the recognition drill's 20 stems", () => {
  const dOf = (q) => d.byLeaf["F201.2.2"].practice.find((p) => p.id === q.id).d;
  const pk = P.build(real, "pack-F201.2.2"), set = P.build(real, "set-F201.2.2");
  eq([pk.kind, pk.questions.length, new Set(pk.questions.map(dOf)).size], ["pack", 5, 3], "a pack of five, every difficulty");
  eq([set.kind, set.questions.filter((q) => !ext(q)).length], ["set", d.byLeaf["F201.2.2"].practice.length], "the whole practice set");
  eq(set.questions.filter(ext).map((q) => q.id), d.extended.practice.filter((p) => p.refs.includes("F201.2.2")).map((p) => p.id), "and the extended answers on that leaf");
  assert(pk.questions.concat(set.questions).every((q) => ext(q) || (q.ref === "F201.2.2" && q.parts[0].chips.every((c) => c.label === "✓"))), "of that leaf, each mark tied to its line");
  for (const s of [1, 2, 3]) {
    const r = DD.recognition(real, s, 20), per = {};
    r.items.forEach((x) => { per[x.arch] = (per[x.arch] || 0) + 1; });
    eq([r.items.length, Math.max(...Object.values(per)) <= 2, r.items.every((x) => d.byArch[x.arch])], [20, true, true], "20 stems, two a shape at most");
  }
});
whole("F · the specification's full names, as the notes give them", () => {
  const part = (n, q, l) => app.window.KOS_EXAMS.papers[PID][n - 1].questions[q - 1].parts.find((x) => x.label === l);
  eq(part(1, 1, "(a)").ms, ["Velocity of streamed data (1)"], "paper 1");
  eq(part(3, 1, "(a)").ms, ["Veracity of data (1)"], "paper 3");
  [part(1, 1, "(a)"), part(3, 1, "(a)")].forEach((x) => assert(/^Do not accept "\w+" alone/.test(x.guide), "the short form is not the answer: " + x.guide));
  assert(/^Internet of Everything/.test(part(2, 1, "(a)").ms[0]) && /^Do not accept Internet of Things/.test(part(2, 1, "(a)").guide), "paper 2: the IoT is not the IoE");
  eq(app.window.KOS_EXAMS.essentials[PID].templates.find((t) => /State/.test(t.w)).eg, "Velocity of streamed data.", "the model State answer");
});
whole("G · the pages draw, write nothing and raise nothing", async () => {
  const doc = app.document, snap = () => { const s = JSON.parse(JSON.stringify(K.store.state)); delete s.ui; delete s._rev; return JSON.stringify(s); };
  const before = snap();
  K.show("exams", { id: real.id, tab: "deep" }); await app.settle();
  eq(doc.querySelectorAll("[data-ui~='exams.deep-shape']").length, d.archs.length, "a row for every shape");
  K.show("exams", { id: real.id, tab: "deep", sub: "it.extended" }); await app.settle();
  assert(doc.querySelector(".k-ex-levels"), "the extended answers with their levels");
  K.show("exams", { id: real.id, tab: "paper", sub: "4" }); await app.settle();
  assert(/Predicted paper 4/.test(doc.querySelector("#main").textContent) && doc.querySelector(".k-ex-pq-ctx"), "predicted paper 4 is laid out");
  /* the drill, over a context that holds a table or a list */
  const deck = DD.recognition, stem = d.archs.reduce((o, x) => o.concat(x.variations), []).concat(d.leaves.reduce((o, l) => o.concat(l.practice), [])).find((v) => /\n\s*(\||- )/.test(v.ctx || ""));
  assert(stem, "a context with a table or a list exists");
  DD.recognition = () => ({ seed: 1, mins: 8, items: [{ kind: "recog", arch: "x", ref: "F201", title: "t", q: stem.q, ctx: stem.ctx, a: "a" }] });
  const ov = K.examGuide.drill(real, { recog: true });
  assert(ov.querySelector(".k-ex-drill table, .k-ex-drill ul, .k-ex-drill ol"), "drawn as blocks, not as one line: " + ov.querySelector(".k-ex-drill").innerHTML.slice(0, 400));
  ov.close(); DD.recognition = deck;
  eq(snap() === before, true, "nothing written");
  eq(app.errors.concat(app.consoleErrors || []), [], "no errors");
});
whole("I · the predicted paper's pages: its own number, OCR's print, a way to paper 5 on", async () => {
  const doc = app.document, $ = (h) => doc.querySelector("[data-ui~='" + h + "']"), all = (q) => [...doc.querySelectorAll(q)];
  const go = async (arg) => { K.show("exams", Object.assign({ id: real.id }, arg)); await app.settle(); };
  /* (1) the first predicted paper is the one after the authored three, by its label and its link */
  for (const [arg, hook] of [[{ tab: "deep" }, "exams.deep-predicted"], [{ tab: "deep", sub: d.archs[0].id }, "exams.deep-topredicted"]]) {
    await go(arg);
    eq($(hook).textContent, "Predicted paper 4", hook);
    $(hook).click(); await app.settle();
    assert(/^Predicted paper 4: /.test(doc.querySelector(".k-ex-cover-title h1").textContent), hook + " opens it: " + doc.querySelector(".k-ex-cover-title h1").textContent);
  }
  /* (2) Another paper: the one before and the two after */
  const near = async (sub) => { await go({ tab: "paper", sub: String(sub) }); return all("[data-ui~='exams.paper-seed']").map((b) => +/paper (\d+)/.exec(b.textContent)[1]); };
  eq([await near(1), await near(2), await near(3), await near(4), await near(9), await near("pack-F201.2.2")], [[2, 3, 4], [1, 3, 4], [2, 4, 5], [3, 5, 6], [8, 10, 11], [1, 2, 3]], "the papers near this one");
  await near(4);
  all("[data-ui~='exams.paper-seed']")[1].click(); await app.settle();
  assert(/^Predicted paper 5: /.test(doc.querySelector(".k-ex-cover-title h1").textContent), "paper 5 is reached");
  /* (3) [n] and no total line, on a predicted paper, a pack and a set; every question in the cover's grid */
  for (const sub of ["4", "10", "pack-F201.2.2", "set-F201.2.6"]) {
    await go({ tab: "paper", sub });
    const p = P.build(real, sub), marks = all(".k-ex-pq-part > b").map((b) => b.textContent).filter(Boolean);
    eq(marks, p.questions.reduce((o, q) => o.concat(q.parts.map((x) => "[" + x.marks + "]")), []), sub + ": OCR's marks");
    eq([all(".k-ex-pq-total").length, all(".k-ex-cover-grid > span").length], [0, p.questions.length], sub + ": no total line, every question on the cover");
    assert(/shown in brackets \[ \]/.test(doc.querySelector(".k-ex-cover").textContent) && !/Show your working/.test(doc.querySelector(".k-ex-cover").textContent), sub + ": OCR's cover");
    assert(!/questions a sitting/.test($("exams.paper-bp").textContent) && /60 marks in 1 h 30 min/.test($("exams.paper-bp").textContent), sub + ": no count quoted from sittings there have not been: " + $("exams.paper-bp").textContent);
  }
  /* a data table is a table, in one type, and each answer line is a rule of its own (a gradient prints as bars) */
  await go({ tab: "paper", sub: "3" });
  const tb = all(".k-ex-ptable").find((t) => /Freezer\s2/.test(t.textContent));
  assert(tb && tb.hasAttribute("data-plain") && tb.querySelectorAll("tbody tr").length === 4 && !/\|/.test($("exams.pages").textContent), "paper 3's sensor readings are a table");
  assert(all(".k-ex-lines").every((x) => x.children.length === +/--n:\s*(\d+)/.exec(x.getAttribute("style"))[1]), "a rule for every answer line");
  /* Edexcel and AQA print as they did */
  const cs = K.exams.add({ preset: "aqa-7517-2", tier: "real_exam", title: "Paper 2", date: "2027-06-10" }, { quiet: true });
  await go({ id: cs.id, tab: "deep" });
  eq($("exams.deep-predicted").textContent, "Predicted paper 1", "no authored paper: 1 is the first");
  await go({ id: cs.id, tab: "paper", sub: "1" });
  assert(all(".k-ex-pq-total").length > 0 && all(".k-ex-pq-part > b").filter((b) => b.textContent).every((b) => /^\(\d+\)$/.test(b.textContent)) && /questions a sitting/.test($("exams.paper-bp").textContent), "a CS predicted paper is unchanged");
  eq(app.errors.concat(app.consoleErrors || []), [], "no errors");
});
whole("H · a lazy boot: the pages wait for exams-deep, then draw it", async () => {
  const z = await boot({ clock: "2026-12-23T10:00:00", lazy: true }), Z = z.KOS;
  const has = () => z.lazy.loaded.some((s) => /exams\/ocr-f201-e\.js/.test(s));
  const a = Z.exams.add({ preset: PID, tier: "real_exam", title: "F201", date: "2027-01-15", scope: { include: ["it:F201"] } }, { quiet: true });
  assert(!has(), "the bundle is not in at boot");
  Z.show("exams", { id: a.id, tab: "deep" });
  eq(z.document.querySelectorAll("[data-ui~='exams.deep-shape']").length, 0, "nothing drawn before it is in");
  for (let i = 0; i < 40 && !z.document.querySelector("[data-ui~='exams.deep-shape']"); i++) await z.settle();
  assert(has(), "the bundle was asked for");
  eq(z.document.querySelectorAll("[data-ui~='exams.deep-shape']").length, d.archs.length, "every shape drawn");
  Z.show("exams", { id: a.id, tab: "paper", sub: "4" }); await z.settle();
  assert(/Predicted paper 4/.test(z.document.querySelector("#main").textContent), "and its predicted paper");
  eq([z.lazy.misses, z.errors], [[], []], "nothing read before it was in, no errors");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("PASS  " + name); } catch (e) { failed++; console.log("FAIL  " + name + "\n      " + (e && e.stack || e)); }
  }
  console.log(failed ? failed + " failed" : "all " + steps.length + " passed");
  process.exit(failed ? 1 : 0);
})();
