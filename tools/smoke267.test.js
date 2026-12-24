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
     I · THE REVIEW'S CASES: cost ranks before state, a type never asked is worth next to nothing, the
         parts of a question are one try, each part keeps its own topic, the hand-checked tables name
         real questions and decide everywhere, long answers stay in scope, an old set holds its numbers
         and questions as the content grows, and a filtered list is typeset.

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
  K.tracker.remove(old.id);
  /* a written paper's part left without a type stays without, whatever its topic holds */
  const w = P.build(ppe, "1"), log = K.tracker.add(P.toAttempt(w, ticksFor(w, () => 1), { date: "2026-12-02" })), bare = log.questions.filter((q) => !q.shape);
  assert(w.kind === "authored" && bare.length, "the written paper leaves some parts untyped");
  eq(bare.map((q) => T.place(log, q)).filter(Boolean), [], "none of them is credited to its topic's only type");
  K.tracker.remove(log.id); K.exams.remove(p2.id);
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
step("I · what the independent review found", () => {
  const row = (q, id, got, max, refs) => ({ q, max, got, refs: refs || [], shape: id });
  const log = (sid, questions, more) => K.tracker.add(Object.assign({ kind: "paper", subject: sid, paper: "x", questions, date: "2026-12-20" }, more || {}));
  const p1 = K.exams.add({ tier: "real_exam", preset: "edexcel-9ma0-1", date: "2027-06-01" }), get = (id) => T.table(p1).rows.filter((r) => r.id === id)[0];
  /* cost before state, and a type the papers have never asked last */
  const never = T.table(p1).rows.filter((r) => ["1", "2"].every((n) => { const d = DD.data("edexcel-9ma0-" + n); return !DD.freq("edexcel-9ma0-" + n, DD.instances("edexcel-9ma0-" + n, d.byArch[r.id])).appear; }))[0].id;
  let e = log("maths", [row("1", "m.take-logs", 1, 4), row("2", "m.exp-model", 5, 10), row("3", never, 1, 4), row("4", "m.limit-sum", 1, 4)]);
  const w = T.weakest(p1, 9).map((r) => r.id);
  eq([get("m.take-logs").state, get("m.exp-model").state, w[0]], ["weak", "building", "m.exp-model"], "the dearest first, whatever its state");
  assert(w.indexOf(never) === w.length - 1, "never asked in eight sittings costs least: " + w);
  K.tracker.remove(e.id);
  /* Papers 1 and 2 share one set of topics: what either asks counts for the Pure mock, and for the other */
  const pure = K.exams.add({ tier: "mock", preset: "edexcel-9ma0-pure-mock", date: "2027-01-20" }), p2p = K.exams.add({ tier: "real_exam", preset: "edexcel-9ma0-2", date: "2027-06-08" });
  e = log("maths", [row("1", "m.param-diff", 0, 8), row("2", "m.exp-model", 9, 10)]);
  eq([pure, p1, p2p].map((x) => T.weakest(x, 1)[0].id), ["m.param-diff", "m.param-diff", "m.param-diff"], "asked most years on Paper 2 only");
  K.tracker.remove(e.id); K.exams.remove(pure.id); K.exams.remove(p2p.id);
  const cs1 = K.exams.add({ tier: "real_exam", preset: "aqa-7517-1", date: "2027-06-01" }), wp = T.table(cs1).rows.filter((r) => r.id === "cs.write-program")[0];
  assert(!wp || wp.worth > 0.3, "the index stops at Section A of CS Paper 1, so silence there is not evidence");
  /* the parts of one question are one try */
  const try1 = (labels) => { const x = log("maths", labels.map((q) => row(q, "m.exp-model", 2, 2))); const m = get("m.exp-model"), out = [m.tries, m.got, m.max, m.state]; K.tracker.remove(x.id); return out; };
  eq(try1(["3(a)", "3(b)", "3(c)"]), [1, 6, 6, "building"], "(a), (b) and (c) are one try, not Secure");
  eq([try1(["Q11.1", "Q11.4"])[0], try1(["3(a)", "4(a)"])[0], try1(["1", "2", "11"])[0]], [1, 2, 3], "dotted parts too, and two questions are two");
  /* a part keeps its own topic, and an older row is not placed by its question's first part */
  const au = P.build(ppe, "1"), raw = P.toAttempt(au, ticksFor(au, () => 1)), flat = [].concat(...au.questions.map((q) => q.parts.map((x) => ({ q, x }))));
  eq(raw.questions.map((r) => r.refs[0]), flat.map((y) => (y.x.ref ? "compsci:" + y.x.ref : y.q.key)), "each row's topic is its part's");
  const only = (ref) => { const l = DD.papersFor(ppe).map((x) => DD.data(x).byLeaf[ref]).filter(Boolean)[0]; return l && l.archetypes.length === 1 ? l.archetypes[0].id : null; };
  raw.questions.forEach((r, i) => { delete r.shape; r.refs = [flat[i].q.key]; });
  e = K.tracker.add(raw);
  eq(e.questions.map((r) => T.place(e, r)), flat.map((y) => y.x.shape || only(y.x.ref || "")), "an older row is placed by its own part's type or topic, or not at all");
  K.tracker.remove(e.id);
  /* the topic page and a practice paper agree on a question's type; and the tables name real things */
  const tables = W.KOS_EXAMS.typeOf || {}, wrong = [], leaf = {};
  Object.keys(tables).forEach((sid) => Object.keys(tables[sid]).forEach((k) => {
    const [ref, n] = k.split("#"), id = tables[sid][k], info = leaf[sid + ref] = leaf[sid + ref] || K.examCompanion.leafInfo(sid + ":" + ref), it = K.examCompanion.itemsOf(info).filter((x) => x.qid === n)[0];
    const own = T.papersOf(sid).map((x) => DD.data(x).byArch[id]).filter(Boolean)[0];
    if (!it) wrong.push(sid + " " + k + ": no such question"); else if (!own || own.ref !== ref) wrong.push(sid + " " + k + ": " + id + " is not a type of its topic");
    else if (T.typeOfItem(sid, ref, n, { item: { src: it.src } }) !== id) wrong.push(sid + " " + k + ": the table does not decide");
  }));
  eq(wrong, [], "the hand-checked tables");
  const pr = P.build(p1, "31"), t0 = tables.maths, q0 = pr.questions.filter((q) => /#/.test(q.id))[0];
  if (q0) { const id = T.table(p1).rows.filter((r) => r.ref === q0.ref)[0].id; W.KOS_EXAMS.typeOf = Object.assign({}, tables, { maths: Object.assign({}, t0, { [q0.ref + "#" + K.examCompanion.itemsOf(K.examCompanion.leafInfo(q0.key)).filter((x) => x.id === q0.id)[0].qid]: id }) });
    eq(P.build(p1, "31").questions.filter((q) => q.id === q0.id)[0].shape, id, "a practice paper asks the table too"); W.KOS_EXAMS.typeOf = tables; }
  /* two new types even with a stale one waiting */
  const rs = T.table(p1).rows, pick8 = rs.filter((r, i) => rs.findIndex((x) => x.ref === r.ref) === i).slice(0, 8).map((r) => r.id);
  e = log("maths", pick8.slice(0, 7).map((id, i) => row(String(i + 1), id, 1, 4))); const e2 = log("maths", [row("1", pick8[7], 4, 4), row("2", pick8[7], 4, 4)], { date: "2026-09-01" });
  const mx = T.mix(p1).picks; eq([mx.filter((r) => r.state === "new").length, mx.some((r) => r.id === pick8[7])], [2, true], "two new, and the stale one");
  K.tracker.remove(e.id); K.tracker.remove(e2.id);
  /* long answers only on what the exam covers */
  const on = {}; K.exams.leaves(ppe).forEach((k) => { on[k] = true; });
  for (let n = 1; n < 7; n++) P.build(ppe, "mix-" + n + "-" + T.code("cs.essay")).questions.forEach((q) => assert(on[q.key] || DD.data("aqa-7517-2").extended.practice.filter((x) => x.id === q.id)[0].refs.some((r) => on["compsci:" + r]), "an essay outside the scope: " + q.id));
  const rx = K.exams.add({ tier: "topic_test", subject: "compsci", title: "Regex", scope: { kind: "refs", refs: ["compsci:4.4.2.3"] }, date: "2027-01-20" }), rt = T.table(rx);
  if (rt) assert(!rt.rows.some((r) => r.id === "cs.section-b-program" && !DD.data(r.pid).extended.practice.some((x) => x.refs.indexOf(r.ref) !== -1 || x.refs.some((y) => K.exams.leaves(rx).indexOf("compsci:" + y) !== -1))), "no long-answer type for a topic none of them touch");
  /* an old set after the content has moved: the numbers hold, and most questions with them */
  const seed = "mix-1-" + pick8.map(T.code).join(""), was = P.build(p1, seed), gone = P.build(p1, "mix-1-" + T.code(pick8[0]) + "0000" + T.code(pick8[1]));
  eq(gone.questions.map((q) => [q.n, q.shape]), [[1, pick8[0]], [3, pick8[1]]], "a type taken out leaves the others' numbers");
  const real = DD.itemsOfShape; let kept = 0, all = 0;
  DD.itemsOfShape = (pid, id) => { const l = real(pid, id); return [Object.assign({}, l[0], { id: l[0].id + "-new" })].concat(l); };
  for (let n = 1; n < 4; n++) { const now = P.build(p1, seed.replace("mix-1", "mix-" + n)); DD.itemsOfShape = real; const then = P.build(p1, seed.replace("mix-1", "mix-" + n)); then.questions.forEach((q, i) => { all++; if (q.id === now.questions[i].id) kept++; }); DD.itemsOfShape = (pid, id) => { const l = real(pid, id); return [Object.assign({}, l[0], { id: l[0].id + "-new" })].concat(l); }; }
  DD.itemsOfShape = real;
  assert(kept >= all * 0.6, "a question added to every type changes few of an old set's: " + kept + " of " + all + " held");
  for (const id of pick8) { const len = real(DD.paperOfShape(p1, id), id).length, seen = {}; for (let n = 1; n <= len; n++) seen[P.build(p1, "mix-" + n + "-" + T.code(id)).questions[0].id] = 1; eq(Object.keys(seen).length, len, id + ": every question is asked before one comes back"); }
  assert(was.questions.length === 8, "whole");
  /* and never the question just asked, however far the sets go */
  const twice = [];
  [p1, cs1, f201, ppe].forEach((x) => T.table(x).rows.forEach((r) => { let last = null, len = real(r.pid, r.id).length; for (let n = 1; n <= 2 * len + 2; n++) { const id = (T.itemsOf(x, "mix-" + n + "-" + T.code(r.id))[0] || {}).id; if (id === last && len > 1 && !r.extended) twice.push(r.id + " at " + n); last = id; } }));
  eq(twice, [], "no question twice running");
  /* Review: a question in parts is checked part by part, and by which question it was */
  let hit = null; for (const r of T.table(p1).rows) { const s2 = "mix-1-" + T.code(r.id), p = P.build(p1, s2); if (p.questions[0].parts.length > 1) { hit = { s: s2, p }; break; } }
  e = K.tracker.add(P.toAttempt(hit.p, ticksFor(hit.p, () => 1)));
  assert(e.questions.every((q) => /^[0-9a-z]{1,7}$/.test(q.item)), "each row keeps which question it was");
  eq(K.examReview.paperFor(p1, e).questions.length, 1, "the same question is shown");
  const mock = (f) => { DD.itemsOfShape = (pid, id) => f(real(pid, id)); const n = K.examReview.paperFor(p1, e).questions.length; DD.itemsOfShape = real; return n; };
  eq(mock((l) => l.filter((q) => q.id !== hit.p.questions[0].id)), 0, "another question is not");
  eq(mock((l) => l.map((q) => Object.assign({}, q, { parts: q.parts.map((x, i) => (i ? x : Object.assign({}, x, { q: "Another question." }))) }))), 0, "even one in the same place with the same marks and parts");
  const back = JSON.parse(JSON.stringify(K.store.state.tracker)); assert(JSON.stringify(back).indexOf('"item":"') !== -1, "and it is kept");
  K.tracker.remove(e.id);
  /* a timed set with a number missing: every question in turn, one Finish, no error */
  const M8 = T.mix(f201).seed.split("-")[2].match(/.{4}/g), root = W.document.getElementById("main"), before = app.errors.length;
  for (const miss of [0, 1]) {
    const c = M8.slice(); c[miss] = "0000"; const sd = "mix-1-" + c.join(""), want = P.build(f201, sd).questions.map((q) => String(q.n)), cur = () => root.querySelector(".k-ex-tq-n").textContent;
    K.show("exams", { id: f201.id, tab: "paper", sub: sd }); root.querySelector('[data-ui~="exams.timed-start"]').click();
    const path2 = [cur()]; for (let i = 0; i < 9; i++) { const nx = root.querySelector('[data-ui~="exams.tnext"]'); if (!nx) break; nx.click(); path2.push(cur()); }
    eq(path2, want, "Next walks the set with question " + (miss + 1) + " gone");
    want.forEach((n) => { [...root.querySelectorAll(".k-ex-tnav-b")].filter((x) => x.textContent === n)[0].click(); eq(cur(), n, "the navigator opens " + n); });
    delete K.store.state.ui.examPaperSess;
  }
  eq(app.errors.slice(before), [], "no errors");
  /* a filter's list is typeset, not raw LaTeX */
  let set = 0; const ts = K.content.typeset; K.content.typeset = (n) => { set++; return n; };
  K.show("exams", { id: p1.id, tab: "types" }); const first = set; [...W.document.querySelectorAll('#main [data-ui="exams.types"] .k-tab, #main [data-ui="exams.types"] [role="tab"]')].pop().click();
  K.content.typeset = ts; assert(first > 0 && set > first, "typeset again: " + first + ", " + set);
  [p1, cs1, rx].forEach((x) => K.exams.remove(x.id));
});
(async () => {
  let bad = 0;
  for (const [n, f] of steps) { try { await f(); console.log("  ok  " + n); } catch (e) { bad++; console.log("FAIL  " + n + "\n      " + (e.stack || e).toString().split("\n").slice(0, 4).join("\n      ")); if (n === "boot") break; } }
  console.log(bad ? "\n" + bad + " failed" : "\nsmoke267: all passed"); process.exit(bad ? 1 : 0);
})();
