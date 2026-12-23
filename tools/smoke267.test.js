/* Kurenai OS — smoke267.test.js
   QUESTION-TYPE MASTERY (invariant 130c): how you do on each shape of the full Companion, read from the
   marks already logged, and the mixed set made from the weakest.

     A · THE CATALOGUE. No two shapes of a subject share a short code; every shape has a question a set
         can ask, whose scheme adds up to its marks; no shape id is held by two different papers.
     B · A MIXED SET is eight types, reproducible from its seed alone, asks another question next time,
         keeps to 40 characters (KOS.attempts cuts a seed there) and never two long answers.
     C · LOGGING IT tags each question with its type; full marks, no marks and half marks land as
         secure-to-be, weak and building; a question with no ticks is not evidence.
     D · PLACING what carries no tag: a past paper by the index; an old app paper rebuilt from its seed
         only when every row still agrees; a one-shape topic; anything else is counted, not guessed.
     E · THE RECORD: the tag passes the tracker's one gate, an unsafe one is dropped, an edit keeps it,
         a deleted attempt takes its evidence with it, and nothing is written by reading.
     F · TWO DEVICES AND A RESTORE. Attempts logged on two devices merge with their tags and count once
         each; export and import bring back the same table.
     G · THE PAGE: #/exams/<id>/types draws for one paper and for a school's mock over two, names the
         weakest first, opens the set, and writes nothing; an exam with no Companion says so.
     H · STATES: the last five tries only; Secure needs two; two months without a try is stale.

   Run: node tools/smoke267.test.js */
"use strict";
const { boot } = require("./lib/app-harness");
const steps = [];
function step(n, f) { steps.push([n, f]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b)); }
let app, K, W, T, P, DD, f201, ppe;
const CLOCK = "2026-12-23T10:00:00";
/* mark a paper: how(i, q) → 1 full, 0 none, null unmarked, or a fraction */
function ticksFor(p, how) {
  const t = {};
  p.questions.forEach((q, i) => {
    t[q.n] = {};
    q.parts.forEach((x, j) => {
      const h = how(i, q);
      if (h == null) return;
      const n = Math.round(x.chips.length * h);
      t[q.n][j] = n ? Object.fromEntries(x.chips.slice(0, n).map((c) => [c.id, true])) : { _zero: true };
    });
  });
  return t;
}
function sit(k, a, seed, how, date) { const p = k.examPaper.build(a, seed); return k.tracker.add(k.examPaper.toAttempt(p, ticksFor(p, how), { date: date || "2026-12-22" })); }

step("boot", async () => {
  app = await boot({ clock: CLOCK }); K = app.KOS; W = app.window; T = K.examTypes; P = K.examPaper; DD = K.examDeep;
  eq(app.errors, [], "boot errors");
  f201 = K.exams.add({ tier: "real_exam", preset: "ocr-f201", date: "2027-01-12" });
  ppe = K.exams.add({ tier: "real_exam", preset: "aqa-7517-ppe", date: "2027-02-01" });
});
step("A · codes are unique, and every shape can be asked", () => {
  const codes = {}, held = {}, bad = [];
  Object.keys(W.KOS_EXAMS.deep).forEach((pid) => {
    const d = DD.data(pid);
    d.archs.concat(d.extended ? [d.extended] : []).forEach((x) => {
      const c = d.sid + T.code(x.id), leaves = W.KOS_EXAMS.deep[pid].leaves;
      if (codes[c] && codes[c] !== x.id) bad.push("code " + c + ": " + codes[c] + " and " + x.id);
      codes[c] = x.id;
      const k = d.sid + ":" + x.id;
      if (held[k] && held[k] !== leaves) bad.push(k + " is in two papers");
      held[k] = leaves;
      const items = DD.itemsOfShape(pid, x.id);
      if (items.length < 2) bad.push(x.id + ": " + items.length + " question(s)");
      items.forEach((it) => {
        const sum = it.parts.reduce((s, p) => s + p.marks, 0);
        const paid = it.parts.every((p) => p.ms.length && P.chips(p).reduce((s, c2) => s + c2.value, 0) === p.marks);
        if (sum !== it.marks || !paid || !it.parts.every((p) => p.q)) bad.push(it.id + ": marks");
      });
    });
  });
  eq(bad, [], "the catalogue");
  assert(Object.keys(codes).length > 500, "every live Companion is covered: " + Object.keys(codes).length);
});
step("B · a mixed set is reproducible, varied and short of a cut", () => {
  K.exams.presets().forEach((pr) => {
    const a = K.exams.add({ tier: "topic_test", preset: pr.id, date: "2027-03-01" }), t = T.table(a);
    if (!t) return;
    const m = T.mix(a, t);
    eq(m.picks.length, 8, pr.id + " picks"); assert(m.seed.length <= 40, pr.id + " seed " + m.seed.length);
    const p = P.build(a, m.seed), again = P.build(a, m.seed), next = P.build(a, m.seed.replace(/^mix-\d+/, "mix-" + (m.n + 1)));
    eq(p.kind, "mix", "kind"); eq(p.questions.map((q) => q.shape), m.picks.map((r) => r.id), pr.id + " asks the types picked, in order");
    eq(JSON.stringify(p), JSON.stringify(again), pr.id + " is the same paper twice");
    assert(p.questions.every((q, i) => q.id !== next.questions[i].id), pr.id + " asks other questions next time");
    assert(p.questions.filter((q) => /extended/.test(q.id)).length <= 1, pr.id + " one long answer at most");
    assert(p.marks === m.marks && p.mins > 0 && p.allowed >= p.mins, pr.id + " marks and time");
    K.exams.remove(a.id);
  });
  const none = P.build(f201, "mix-3-0000");
  eq([none.kind, none.questions.length], ["mix", 0], "a set whose types are gone has no questions, and is not paper 1");
  assert(!T.isMix("mix-1-abc") && !T.isMix("mix-1-<b>x") && T.isMix("mix-12-abcd"), "seeds are checked");
});
step("C · logging a set tags and measures it", () => {
  const m = T.mix(f201), p = P.build(f201, m.seed);
  const e = sit(K, f201, m.seed, (i) => (i === 7 ? null : i < 3 ? 1 : i < 6 ? 0 : 0.5));
  eq(e.questions.map((q) => q.shape), p.questions.map((q) => q.shape), "each row carries its type");
  const t = T.table(f201), by = Object.fromEntries(t.rows.map((r) => [r.id, r]));
  p.questions.forEach((q, i) => {
    const r = by[q.shape];
    if (i === 7) return eq([r.tries, r.state], [0, "new"], "an unmarked question is not evidence");
    eq(r.tries, 1, q.shape); eq([r.got, r.max], [e.questions[i].got, q.marks], q.shape + " marks");
    if (i < 3) eq(r.state, "building", "one full-mark try is not yet secure");
    else if (i < 6) eq(r.state, "weak", "no marks is weak");
  });
  eq([t.placed, t.unplaced], [7, 0], "placed");
  const next = T.mix(f201);
  eq(next.n, 2, "the next set");
  assert(p.questions.slice(3, 6).every((q) => next.picks.some((r) => r.id === q.shape)), "the ones that got nothing come back");
  assert(next.picks.filter((r) => r.state === "new").length >= 2, "and at least two are new");
  const w = T.weakest(f201, 5);
  assert(w.slice(0, 3).every((r) => r.state === "weak"), "weakest first");
  assert(T.weakest(f201, 50).every((r) => r.got < r.max), "full marks cost nothing");
});
step("D · placing marks that carry no type", () => {
  const un0 = T.evidence("compsci").unplaced;
  /* a real past paper, from the index */
  const ix = W.KOS_EXAMS.index, pid = "aqa-7517-2", s = ix.papers[pid].sittings.filter((x) => /^\d/.test(x))[0], fill = K.examIndex.paperFill(pid, s);
  const rows = K.examIndex.questions(pid, s).map((q) => ({ q: (q.section && q.section !== "A" ? q.section.charAt(0) + " " : "") + q.q, max: q.marks, got: q.marks, refs: q.refs }));
  assert(fill && rows.length > 10, "a sitting to log");
  const e = K.tracker.add({ kind: "paper", subject: "compsci", paper: "P2", source: { kind: "past-paper", ref: pid + ":" + s }, questions: rows, date: "2026-12-01" });
  const placed = e.questions.map((q) => T.place(e, q)), t = K.examCompanion.tags();
  assert(placed.filter(Boolean).length >= rows.length * 0.7, "most of a sitting is placed: " + placed.filter(Boolean).length + " of " + rows.length);
  K.examIndex.questions(pid, s).forEach((q, i) => { const tag = t.of[[pid, s, q.section, q.q].join("|")]; if (tag && DD.data(pid).byArch[tag]) eq(placed[i], tag, q.q + " is placed by the catalogue's tag"); });
  eq(T.evidence("compsci").unplaced - un0, placed.filter((x) => !x).length, "the rest is counted, not guessed");
  K.tracker.remove(e.id);
  /* a paper sat before rows carried a type */
  const p2 = K.exams.add({ tier: "real_exam", preset: "aqa-7517-2", date: "2027-06-01" }), p = P.build(p2, "9"), raw = P.toAttempt(p, ticksFor(p, () => 1), { date: "2026-12-02" }), had = raw.questions.map((q) => q.shape);
  assert(had.every(Boolean), "a practice or predicted paper's rows are typed when the Companion wrote them");
  raw.questions.forEach((q) => { delete q.shape; });
  const old = K.tracker.add(raw);
  eq(old.questions.some((q) => "shape" in q), false, "an untyped row gains no empty field");
  eq(old.questions.map((q) => T.place(old, q)), had, "rebuilt from its seed");
  const odd = K.tracker.update(old.id, { questions: old.questions.map((q, i) => (i ? q : Object.assign({}, q, { max: q.max + 1 }))) });
  const one = (q) => { const l = DD.papersFor(p2).map((x) => DD.data(x).byLeaf[q.refs[0].slice(8)]).filter(Boolean)[0]; return l && l.archetypes.length === 1 ? l.archetypes[0].id : null; };
  eq(odd.questions.map((q) => T.place(odd, q)), odd.questions.map(one), "a paper that no longer agrees is not trusted: only one-shape topics are placed");
  K.tracker.remove(old.id); K.exams.remove(p2.id);
  /* an exam question answered on its own, from a topic or the Questions section */
  const qs = K.examSession.questions(ppe), q1 = qs.filter((q) => T.fromSrc(q.sid, q.ref, q.item.src))[0], id = T.fromSrc(q1.sid, q1.ref, q1.item.src);
  eq(DD.data(DD.paperOfShape(ppe, id)).byArch[id].ref, q1.ref, "a question modelled on a real one takes its type, on its own topic");
  eq([T.fromSrc("compsci", q1.ref, "AQA-style"), T.fromSrc("compsci", "4.1.1.1", null), T.fromSrc("compsci", "9.9", q1.item.src)], [null, null, null], "no source, or another topic's, names no type");
  const was = (T.evidence("compsci").by[id] || []).length;
  K.questions.answer(q1.qk, { kind: "exam", sid: q1.sid, ref: q1.ref, got: q1.marks, max: q1.marks });
  K.questions.answer(q1.qk, { kind: "exam", sid: q1.sid, ref: q1.ref, got: 0, max: q1.marks });
  const now = T.evidence("compsci").by[id];
  eq([now.length - was, now[0].got, now[1].got], [2, 0, q1.marks], "both tries count, newest first");
});
step("E · the record", () => {
  const e = K.tracker.add({ subject: "it", paper: "x", questions: [{ q: "1", max: 2, got: 1, shape: "it.6vs-name" }, { q: "2", max: 2, got: 1, shape: "<img src=x>" }, { q: "3", max: 2, got: 1, shape: "it.not-a-shape" }] });
  eq(e.questions.map((q) => q.shape || null), ["it.6vs-name", null, "it.not-a-shape"], "the gate");
  eq(e.questions.map((q) => T.place(e, q)), ["it.6vs-name", null, null], "an unknown type is not counted as one");
  const up = K.tracker.update(e.id, { notes: "n", questions: e.questions.map((q) => Object.assign({}, q, { redo: q.q === "1" })) });
  eq(up.questions[0].shape, "it.6vs-name", "an edit keeps it");
  const before = T.evidence("it").by["it.6vs-name"].length;
  K.tracker.remove(e.id);
  eq((T.evidence("it").by["it.6vs-name"] || []).length, before - 1, "a deleted attempt takes its marks with it");
  const st = JSON.stringify(K.store.state); T.table(f201); T.mix(ppe); T.weakest(ppe, 3);
  eq(JSON.stringify(K.store.state) === st, true, "reading writes nothing");
});
step("F · two devices and a restore", async () => {
  const base = JSON.parse(JSON.stringify(K.store.state));
  const m = T.mix(f201);
  const local = JSON.parse(JSON.stringify(base)), remote = JSON.parse(JSON.stringify(base));
  const mk = (state, uid, id, added) => {
    const p = P.build(f201, m.seed), e = K.tracker.normalise(P.toAttempt(p, ticksFor(p, () => 1), { date: "2026-12-23" }), { id, uid, added });
    e.id = id; state.tracker.entries.push(e); state.tracker.nextId = id + 1; return e;
  };
  const id = base.tracker.nextId, ea = mk(local, "devaaaa1", id, 1), eb = mk(remote, "devbbbb2", id, 2);
  const merged = K.cloudmerge.merge(base, local, remote).doc;
  const got = merged.tracker.entries.filter((e) => e.uid === ea.uid || e.uid === eb.uid);
  eq(got.length, 2, "both attempts survive the same local id");
  got.forEach((e) => eq(e.questions.map((q) => q.shape), ea.questions.map((q) => q.shape), "with their types"));
  /* the backup */
  const was = JSON.stringify(T.table(f201).rows.map((r) => [r.id, r.tries, r.got, r.max, r.state]));
  const file = await new Promise((ok, no) => K.backupFile.write((err, out) => (err ? no(err) : ok(out.blob))));
  K.store.state.tracker.entries = [];
  assert(T.table(f201).rows.every((r) => !r.tries), "emptied");
  await new Promise((ok, no) => K.store.importFull(file, (err) => (err ? no(err) : ok())));
  eq(JSON.stringify(T.table(K.exams.get(f201.id)).rows.map((r) => [r.id, r.tries, r.got, r.max, r.state])), was, "a restore brings back the same table");
  f201 = K.exams.get(f201.id); ppe = K.exams.get(ppe.id);
});
step("G · the page", async () => {
  sit(K, ppe, T.mix(ppe).seed, (i) => (i % 2 ? 1 : 0));
  const main = W.document.getElementById("main"), errs = app.errors.length;
  for (const a of [f201, ppe]) {
    const st = JSON.stringify([K.store.state.tracker, K.store.state.exams, K.store.state.sessions, K.store.state.governor]);
    K.show("exams", { id: a.id, tab: "types" });
    const q = (s) => main.querySelectorAll(s), t = T.table(a);
    eq(q('[data-ui="exams.types"]').length, 1, a.title + " draws");
    eq(q('[data-ui="exams.types-all"] [data-ui="exams.type"]').length, t.rows.length, "every type is listed");
    const w = T.weakest(a, 8);
    eq([...q('[data-ui="exams.types-weak"] [data-ui="exams.type"]')].map((x) => x.getAttribute("data-shape")), w.map((r) => r.id), "the weakest, in order");
    eq(q(".k-ex-typespaper").length, t.papers.length > 1 ? t.papers.length : 0, "papers are named when there are two");
    eq(JSON.stringify([K.store.state.tracker, K.store.state.exams, K.store.state.sessions, K.store.state.governor]) === st, true, "drawing writes nothing");
    q('[data-ui~="exams.types-mix"]')[0].click();
    assert(/\/paper\/mix-\d+-/.test(decodeURIComponent(W.location.hash)), "opens the set: " + W.location.hash);
    eq(q('[data-ui="exams.paper"]').length, 1, "the set's paper draws");
    assert(/Question types/.test(q('[data-ui~="exams.paper-back"]')[0].textContent), "and goes back to the types");
  }
  K.show("exams", { id: f201.id, tab: "deep", sub: T.weakest(f201, 1)[0].id });
  eq(main.querySelectorAll('[data-ui="exams.shape-marks"]').length, 1, "a shape's page shows its marks");
  const none = K.exams.add({ tier: "topic_test", subject: "it", title: "Nothing in scope", date: "2027-01-20" });
  K.show("exams", { id: none.id, tab: "types" });
  assert(/No question types/.test(main.textContent), "an exam with no Companion says so");
  eq(app.errors.length, errs, "no errors");
});
step("H · states", () => {
  const x = (got, max, date) => ({ got, max, date: date || "2026-12-20" });
  eq(T.measure([]).state, "new", "none");
  eq(T.measure([x(4, 4)]).state, "building", "one full try");
  eq(T.measure([x(4, 4), x(4, 5)]).state, "secure", "two");
  eq(T.measure([x(2, 4)]).state, "building", "half is building"); eq(T.measure([x(1, 4)]).state, "weak", "under half");
  const many = T.measure([x(1, 1), x(1, 1), x(1, 1), x(1, 1), x(1, 1), x(0, 9)]);
  eq([many.state, many.tries, many.used, many.max], ["secure", 6, 5, 5], "only the last five count");
  eq([T.measure([x(4, 4, "2026-10-01"), x(4, 4, "2026-10-01")]).stale, T.measure([x(4, 4)]).stale], [true, false], "stale after two months");
});
(async () => {
  let bad = 0;
  for (const [n, f] of steps) { try { await f(); console.log("  ok  " + n); } catch (e) { bad++; console.log("FAIL  " + n + "\n      " + (e.stack || e).toString().split("\n").slice(0, 4).join("\n      ")); if (n === "boot") break; } }
  console.log(bad ? "\n" + bad + " failed" : "\nsmoke267: all passed"); process.exit(bad ? 1 : 0);
})();
