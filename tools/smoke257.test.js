/* Kurenai OS — smoke257.test.js
   Mind's and Creatives' lessons load on first use (invariant 168; js/core/lazy.js, the bundles
   content-mind and content-creatives).

   Their lessons, concepts, checkpoints, unit projects and cards are not at boot: js/data/lazy-index.js
   carries stand-ins (tools/gen_lazy_index.mjs SPACES names the light fields). One account with work in
   both spaces is booted twice, eager and lazy, and the two must agree on everything computed.

     A · THE STAND-INS ARE SMALL AND WORDLESS. No content file is at boot; the index holds none of
         the lessons' long text; every lazily registered object has a row.
     B · THE SAME FIGURES. Before its bundles: spine, locks, progress, evidence, ladder and reach,
         due counts and queues, the Daily 15 and the Daily Creative (in and out of Exam Season),
         milestones, badges, goals, today, search: eager = lazy, nothing fetched, nothing read
         early, the same saved state. The same again once the bundles are in.
     C · THE REAL THING TAKES THE STAND-IN'S PLACE: each unit's lessons once and in order, the same
         registries, no stand-in left.
     D · EVERY PAGE OPENED COLD shows what the eager boot shows, with nothing read early.
     E · EVERY LESSON, project and check of both spaces draws the eager boot's words.
     F · FROM ELSEWHERE: Today's Daily Creative starts a study with its text written; a piece opened
         from Reports has its critique; the Assistant's tools read the words.

   Run: node tools/smoke257.test.js                                        */
"use strict";
const fs = require("fs");
const path = require("path");
const { boot } = require("./lib/app-harness");
const { dump } = require("./lib/lazy-fixture");

const ROOT = path.join(__dirname, "..");
const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + String(JSON.stringify(a)).slice(0, 500) + ", want " + String(JSON.stringify(b)).slice(0, 500)); }
function diff(a, b, p, out) {
  if (out.length > 12 || a === b) return;
  if (typeof a !== typeof b || a === null || b === null || typeof a !== "object") { out.push(p + ": " + String(JSON.stringify(a)).slice(0, 90) + " ≠ " + String(JSON.stringify(b)).slice(0, 90)); return; }
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diff(a[k], b[k], p + "." + k, out);
}
const same = (a, b, m) => { const out = []; diff(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), "", out); eq(out, [], m); };
const BUNDLES = ["content-mind", "content-creatives"];
const mainText = (app) => app.document.getElementById("main").textContent.replace(/\s+/g, " ").trim();
const waiting = (app) => app.document.querySelector("[data-ui='lazy.wait']");
const missList = (app) => app.lazy.misses.map((m) => m.split("\n").slice(0, 5).join(" < "));
const settle = async (app, n) => { for (let i = 0; i < (n || 3); i++) await app.settle(); };

/* ---------------- the account ---------------- */
/* Work in both spaces, made with the app's own functions: lessons finished, a check half right, an
   explain-back, a position revised, a checkpoint tried and passed, cards rated and due; studies saved
   and checked, a project with a milestone, theory cards due, goals and an exam eleven days out. */
let ids = {};
async function seed() {
  const { IDBFactory } = require("fake-indexeddb");
  const indexedDB = new IDBFactory();
  const app = await boot({ indexedDB });
  await settle(app);
  const K = app.KOS, W = app.window, M = K.mind, CR = K.creatives, st = K.store.state, day = K.srs.todayISO();
  const finish = (id) => { M.pages(id).forEach((_, i) => M.markPage(id, i)); M.checkItems(id).forEach((it, qi) => M.answerCheck(id, qi, it.a)); };
  const f1 = M.unitLessons("F1");
  f1.slice(0, 6).forEach((l) => finish(l.id));
  const long = ["It gives one reason or more for a claim, and the claim is the conclusion you should accept."];
  M.saveExplain("F1.1", long, { 0: true, 1: true, 2: true });
  M.saveExplain("F1.2", ["short"], { 0: true, 1: true });
  M.park("F1.3");
  M.markPage("F1.7", 0); M.markPage("F1.7", 1);
  M.answerCheck("F1.7", 0, (M.checkItems("F1.7")[0].a + 1) % 3);
  M.takePosition("F1.7", { answer: 0, conf: 80, reason: "It wins trust.", objection: "It takes time.", reply: "Time well spent." });
  M.takePosition("F1.7", { answer: 1, conf: 65, reason: "Mostly.", changed: "A long argument." });
  st.mind.positions["F1.7"].revisit.due = day;
  M.recordCheckpoint("F1", { cards: 4, apply: { 0: true }, synth: { bullets: ["A start."], ticks: { 0: true } } });
  Object.keys(st.mind.cards).forEach((k, i) => { st.mind.cards[k].due = K.srs.addDays(day, (i % 5) - 2); });
  M.due(day, true).slice(0, 7).forEach((k, i) => M.rateCard(k, [3, 1, 4, 2, 3, 3, 1][i]));
  M.setBq("What do I owe a stranger?");
  /* a later unit with work of its own, so its stand-ins are counted too */
  const f2 = M.unitLessons("F2");
  if (f2[0]) finish(f2[0].id);

  const work = (rec, text) => new Promise((res) => CR.addWork(rec, text, res));
  const doLesson = async (lid, n) => {
    CR.pagesOf(lid).forEach((_, i) => CR.markPage(lid, i));
    for (const s of CR.lesson(lid).studies.slice(0, n)) {
      const id = await work({ lesson: lid, study: s.id, kind: "text", title: s.t, words: 40 }, "A cat sat on the sill. It watched the rain.");
      CR.setCheck(id, { rows: CR.lesson(lid).check.rows.map(() => true) });
      ids.work = ids.work || id;
    }
  };
  for (const lid of ["W1.1", "W1.2", "W1.3"]) await doLesson(lid, 9);
  await doLesson("D1.1", 1);
  CR.markPage("A1.1", 0);
  ids.unchecked = await work({ lesson: "A1.1", study: "a", kind: "text", title: "Lines", words: 0 }, "lines");
  ids.piece = await work({ unit: "W1", ms: 0, track: "write", kind: "text", title: "A moment", words: 300 }, "The bus was late.");
  CR.promote(ids.work, true);
  CR.logDrill("kerning", { reps: 5 });
  ["W1.1", "W1.2", "D1.1"].forEach((lid) => K.srs.cardsFor("creatives", lid).slice(0, 3).forEach((c, i) => {
    K.srs.rate(c.key, i === 1 ? 0 : 2); st.srs[c.key].due = K.srs.addDays(day, -i);
  }));
  st.ui.creatives.track = "write";
  ["cr-studies", "cr-projects", "cr-words", "mind-daily15"].forEach((t) => { if (K.goals.typeDef(t)) K.goals.add({ type: t, target: 5, title: t }); });
  K.exams.add({ preset: "aqa-7517-2", tier: "real_exam", date: K.srs.addDays(day, 60) });
  M.syncAll(); CR.syncAll(); K.store.save();
  await settle(app, 4);
  await K.store.flush();
  eq(app.errors, [], "the account was made clean");
  assert(M.unitState("F1").done >= 6 && M.due(day, true).length >= 3 && CR.cardsDue() >= 3 && CR.projectState("W1").n === 1 && CR.portfolio().length === 1,
    "the account has work in both spaces: " + JSON.stringify([M.unitState("F1").done, M.due(day, true).length, CR.cardsDue(), CR.projectState("W1").n]));
  return { storage: dump(W), indexedDB };
}
async function lazyBoot(fx, more) {
  const app = await boot(Object.assign({ storage: fx.storage, indexedDB: fx.indexedDB, lazy: true, lazyTrace: true }, more || {}));
  await settle(app);
  return app;
}

/* ---------------- everything computed ---------------- */
async function snap(app) {
  const K = app.KOS, W = app.window, M = K.mind, CR = K.creatives, day = K.srs.todayISO();
  const plain = (n) => n && { after: n.after, need: n.need.map((x) => [x.label, x.sub]) };
  const cids = Object.keys(W.KOS_MIND.CONCEPTS), lids = Object.keys(W.KOS_MIND.LESSONS), units = Object.keys(W.KOS_CR.UNITS);
  const planOf = (d) => { const p = CR.planDay(d); if (p.project) p.project = [p.project.project.t, p.project.project.after, p.project.n]; return p; };
  const badges = await new Promise((res) => K.achievements.list(res));
  const goals = await new Promise((res) => K.goals.compute((e, x) => res(x)));
  const days = [0, 1, 2, 3, 45, 59, 61].map((n) => K.srs.addDays(day, n));
  return {
    spine: [W.KOS_DATA.mind, W.KOS_DATA.creatives], leaves: ["mind", "creatives"].map((s) => K.hub.LEAVES[s].map((l) => [l.ref, l.title, l.content])),
    orders: [cids, lids, Object.keys(W.KOS_MIND.CHECKPOINTS), W.KOS_MIND.TENSIONS.map((t) => t.id), Object.keys(W.KOS_CR.LESSONS), units.map((u) => W.KOS_CR.UNITS[u].lessons)],
    mind: {
      lessons: lids.map((id) => [id, M.evidence(id), M.finished(id), M.completed(id), M.hasPrompt(id), M.promptDone(id), M.sittingOf(id), M.pages(id).length, M.checkItems(id).length, K.store.peekProgress("mind", id)]),
      units: W.KOS_MIND.PATHS.map((p) => p.units.map((u) => { const s = M.unitState(u.id); return [u.id, s.state, s.done, s.completed, s.released, s.next && s.next.id, plain(M.lock(u.id)), M.cpRule(u.id)]; })),
      ladder: cids.map((c) => [M.ladder(c), M.reach(c), M.cardKeys(c)]), stats: M.stats(), furthest: M.furthest(), miles: M.milestones(),
      due: days.map((d) => [M.due(d), M.due(d, true), M.revisitsDue(d).map((p) => p.lesson), M.question(d), M.planDay(d)]),
      tensions: M.tensionsDue().map((t) => t.id), parked: M.parkedList(), next: M.nextLesson() && M.nextLesson().id, suggested: M.suggestedNext() && M.suggestedNext().unit.id,
      positions: M.positions().map((p) => [p.lesson, p.versions.length, p.current.answer])
    },
    creatives: {
      lessons: CR.lessons().map((l) => [l.id, CR.evidence(l.id), CR.done(l.id), CR.cardKeys(l.id), CR.trackOf(l.id), K.hub.leafPercent("creatives", l.id), K.store.peekProgress("creatives", l.id)]),
      units: units.map((u) => { const s = CR.unitState(u), p = CR.projectState(u); return [u, s.state, s.done, s.total, s.next && s.next.id, plain(CR.lock(u)), p && [p.project.t, p.project.after, p.project.milestones, p.ms, p.offered, p.ready]]; }),
      plan: days.map(planOf), stats: CR.stats(), track: CR.currentTrack(), place: CR.tracks().map((t) => CR.trackPlace(t.id)), next: CR.tracks().map((t) => { const n = CR.nextStudy(t.id, 10); return n && [n.lesson.id, n.study.id, n.study.min]; })
    },
    cards: K.srs.allCards().filter((c) => /^creatives:/.test(c.key)).map((c) => c.key), dueCards: K.srs.dueCards().map((c) => c.key),
    today: K.today.spaces().map((s) => Object.assign({}, s, { review: s.review && [s.review.n, s.review.label, s.review.sub] })),
    badges: badges.map((b) => [b.id, b.tier, Math.round((b.p || 0) * 1000), b.value]), goals: JSON.parse(JSON.stringify(goals || null)),
    season: K.exams.season(day).on
  };
}

let fx, E, L, first;

/* ---------------- A ---------------- */
step("A · no content file of either space is at boot, and the stand-ins carry no long text", async () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8"), held = {};
  for (const m of html.matchAll(/<template data-lazy="([^"]+)">([\s\S]*?)<\/template>/g)) for (const x of m[2].matchAll(/src="([^"]+)"/g)) held[x[1]] = m[1];
  fs.readdirSync(path.join(ROOT, "js/data/content")).filter((f) => /^(cr|mind)-/.test(f)).forEach((f) =>
    eq(held["js/data/content/" + f], /^cr/.test(f) ? "content-creatives" : "content-mind", f + " rides its space's bundle"));
  fx = await seed();
  E = await boot({ storage: fx.storage, indexedDB: fx.indexedDB }); await settle(E);
  const ix = E.window.KOS_LAZY_INDEX, text = JSON.stringify([ix.spaces, ix.content.filter((r) => /^(creatives|mind):/.test(r[0]))]);
  const leaks = [];
  const heavy = (o, k) => { const v = o && o[k]; [].concat(v == null ? [] : v).forEach((x) => { const s = JSON.stringify(typeof x === "string" ? x : x && (x.q || x.t || x.p || x.say || x.why) || ""); if (s.length > 40 && text.indexOf(s) >= 0) leaks.push(k + " " + s.slice(0, 50)); }); };
  const KM = E.window.KOS_MIND, KC = E.window.KOS_CR;
  Object.values(KM.LESSONS).forEach((l) => { ["stories", "ref"].forEach((k) => heavy(l, k)); (l.check || []).forEach((c) => ["q", "options", "why"].forEach((k) => heavy(c, k))); if (l.prompt) ["q", "options"].forEach((k) => heavy(l.prompt, k)); });
  Object.values(KM.CONCEPTS).forEach((c) => { heavy(c, "gist"); heavy(c, "keyPoints"); (c.cards || []).forEach((x) => [0, 1].forEach((k) => heavy(x, k))); });
  Object.values(KM.CHECKPOINTS).forEach((c) => { heavy(c.synthesis, "q"); (c.synthesis.rubric || []).forEach((r) => heavy(r, "t")); });
  (ix.spaces.creatives.LESSONS || []).forEach((r) => { const l = KC.LESSONS[r[0].id]; l.studies.forEach((s) => ["give", "vary", "setup"].forEach((k) => heavy(s, k))); ["good", "rows"].forEach((k) => heavy(l.check, k)); });
  (ix.spaces.creatives.UNITS || []).forEach((r) => heavy(KC.UNITS[r[0]].project, "brief"));
  eq(leaks, [], "long text in js/data/lazy-index.js");
  eq(ix.spaces.mind.LESSONS.map((r) => r[0].id), Object.keys(KM.LESSONS), "every Mind lesson has its row");
  eq(ix.spaces.mind.CONCEPTS.map((r) => r[0].id), Object.keys(KM.CONCEPTS), "every concept has its row");
  eq(ix.content.filter((r) => /^creatives:/.test(r[0])).map((r) => r[0].slice(10)), Object.keys(E.window.KOS_CONTENT).filter((k) => /^creatives:/.test(k)).map((k) => k.slice(10)), "every Creatives lesson's notes have theirs");
  console.log("       stand-ins: " + text.length + " bytes for " + (Object.keys(KM.LESSONS).length + Object.keys(KC.LESSONS).length) + " lessons");
});

/* ---------------- B ---------------- */
step("B · before the bundles every figure is the eager boot's, nothing fetched, nothing read early, the same saved state", async () => {
  L = await lazyBoot(fx, { longTimers: true });
  const E2 = await boot({ storage: fx.storage, indexedDB: fx.indexedDB, longTimers: true }); await settle(E2);
  eq(L.errors.concat(L.consoleErrors, E2.errors), [], "boot errors");
  eq([L.lazy.loaded, missList(L)], [[], []], "a quiet boot");
  eq(mainText(L), mainText(E2), "Home's words");
  first = await snap(L);
  eq(missList(L), [], "computing read nothing early");
  eq(L.lazy.loaded, [], "computing fetched nothing");
  same(first, await snap(E2), "lazy against eager");
  assert(first.mind.due[0][1].length && first.creatives.stats.due && first.today.length === 2 && first.season === false, "the figures are not empty: " + JSON.stringify(first.today));
  await settle(L); await settle(E2); await L.KOS.store.flush(); await E2.KOS.store.flush();
  const stateOf = (app) => { const d = dump(app.window), k = Object.keys(fx.storage).find((x) => { try { return !!JSON.parse(fx.storage[x]).srs; } catch (e) { return false; } }); const s = JSON.parse(d[k]); ((s.goals && s.goals.items) || []).forEach((g) => delete g.lastMeasuredAt); return s; };
  same(stateOf(L), stateOf(E2), "the saved state");
  E2.window.close();
});

step("B · the same in Exam Season", async () => {
  /* 45 days on: the exam is 15 days out */
  const o = { storage: fx.storage, indexedDB: fx.indexedDB, clock: "2026-11-08T10:00:00" };
  const a = await lazyBoot(fx, { clock: o.clock }), b = await boot(o); await settle(b);
  const sa = await snap(a);
  same(sa, await snap(b), "lazy against eager");
  assert(sa.season && sa.mind.due[0][4].exam && sa.creatives.plan[0].state === "paused", "the season is on: Mind reviews only, the Daily Creative rests");
  eq([a.lazy.loaded, missList(a)], [[], []], "nothing fetched, nothing read early");
  a.window.close(); b.window.close();
});

step("B · the parts a stand-in owes are named: a direct read is a miss, never undefined text in silence", async () => {
  const app = await lazyBoot(fx), W = app.window, z = app.KOS.lazy;
  const l = W.KOS_MIND.LESSONS["F1.1"];
  assert(z.isStub(l) && z.isStub(l.pages[0]) && z.isStub(l.prompt) && z.isStub(W.KOS_MIND.CONCEPTS.argument.keyPoints), "stand-ins all the way down");
  for (const read of [() => l.pages[0].blocks, () => l.check[0].q, () => l.prompt.q, () => W.KOS_MIND.CONCEPTS.argument.cards[0][1], () => W.KOS_MIND.CONCEPTS.argument.keyPoints[0], () => app.KOS.mind.positions()[0].q]) {
    const n = app.lazy.misses.length; read(); assert(app.lazy.misses.length === n + 1, "a miss: " + read);
  }
});

/* ---------------- C ---------------- */
step("C · the real lessons take the stand-ins' places, once each and in order, and move no figure", async () => {
  const W = L.window, z = L.KOS.lazy;
  await z.need(BUNDLES);
  await settle(L);
  const left = [];
  (function walk(o, p, d) { if (!o || typeof o !== "object" || d > 6) return; if (z.isStub(o)) { left.push(p); return; } Object.keys(o).forEach((k) => walk(o[k], p + "." + k, d + 1)); })({ m: W.KOS_MIND, c: W.KOS_CR }, "", 0);
  Object.keys(W.KOS_CONTENT).filter((k) => /^(creatives|mind):/.test(k) && z.isStub(W.KOS_CONTENT[k])).forEach((k) => left.push(k));
  eq(left, [], "stand-ins left");
  const all = (w) => [w.KOS_MIND.LESSONS, w.KOS_MIND.CONCEPTS, w.KOS_MIND.CHECKPOINTS, w.KOS_MIND.TENSIONS, w.KOS_CR.LESSONS, w.KOS_CR.UNITS];
  eq(JSON.stringify(all(W)) === JSON.stringify(all(E.window)), true, "the registries are the eager boot's, in its order");
  Object.values(W.KOS_CR.UNITS).forEach((u) => eq(u.lessons.length, new Set(u.lessons).size, u.id + " lists each lesson once"));
  same(await snap(L), first, "after the bundles");
  /* a tension pair registered again (its stand-in first, then the real one) stays one, in its place */
  const T = W.KOS_MIND, n = T.TENSIONS.length;
  T.tension({ id: "t-a", a: {}, b: {} }); T.tension({ id: "t-b", a: {}, b: {} }); T.tension({ id: "t-a", a: {}, b: {}, q: "Both?" });
  eq(T.TENSIONS.slice(n).map((t) => [t.id, t.q]), [["t-a", "Both?"], ["t-b", undefined]], "a tension replaces its stand-in");
  T.TENSIONS.length = n;
  /* a search takes every subject's content in first (smoke142 K): then it finds what eager finds */
  await z.all(); await settle(L);
  ["argument", "the clear sentence", "two ideas", "validity"].forEach((q) => {
    const of = (app) => app.KOS.hub.search(q).map((r) => r.subject + ":" + r.ref);
    assert(of(E).length > 0, "eager finds " + q);
    eq(of(L), of(E), "search for " + q);
  });
  eq(L.errors.concat(L.consoleErrors), [], "no errors");
});

/* ---------------- D ---------------- */
/* a page's words, drawn by the eager boot and by a cold lazy one */
async function draw(app, view, arg) {
  app.KOS.show("focus"); await settle(app, 1);
  app.KOS.show(view, arg); await settle(app, 4);
  return mainText(app);
}
step("D · every page of both spaces opened cold on a lazy boot shows what the eager boot shows", async () => {
  const jobs = [
    ["subject", "mind"], ["mind", undefined], ["mind", { page: "journal" }], ["mind", { page: "positions" }], ["mind", { page: "cards" }], ["mind", { page: "daily" }], ["mind", { page: "daily", mode: "reviews" }],
    ["ref", { subject: "mind", ref: "F1.1" }], ["ref", { subject: "mind", ref: "F1.7" }], ["ref", { subject: "mind", ref: "F1.8" }],
    ["subject", "creatives"], ["creatives", undefined], ["creatives", { page: "write" }], ["creatives", { page: "drills" }], ["creatives", { page: "drills", id: "hierarchy@D1.1.a" }],
    ["creatives", { page: "sketch", id: "A1.1.a" }], ["creatives", { page: "refs" }], ["creatives", { page: "check", id: ids.unchecked }], ["creatives", { page: "log" }], ["creatives", { page: "log", id: ids.work }],
    ["creatives", { page: "portfolio" }], ["creatives", { page: "project", id: "W1" }], ["creatives", { page: "add", id: "D1.1.b" }], ["creatives", { page: "settings" }],
    ["ref", { subject: "creatives", ref: "W1.1" }], ["ref", { subject: "creatives", ref: "A1.1" }], ["ref", { subject: "creatives", ref: "D1.1" }],
    ["review", { tab: "due", run: "creatives:*" }], ["due", undefined]
  ];
  for (const [view, arg] of jobs) {
    const name = view + " " + (JSON.stringify(arg) || "");
    const app = await lazyBoot(fx);
    app.KOS.show(view, arg);
    assert(waiting(app), name + " waits");
    await settle(app, 4);
    assert(!waiting(app), name + " drew");
    eq(missList(app), [], name + " read nothing early");
    eq(app.errors.concat(app.consoleErrors), [], name + " errors");
    const space = arg && arg.subject || (/^(mind|creatives)$/.test(arg) ? arg : view === "mind" ? "mind" : "creatives");
    assert(app.KOS.lazy.ready("content-" + space), name + " has its lessons");
    const got = mainText(app), fresh = await boot({ storage: fx.storage, indexedDB: fx.indexedDB }); await settle(fresh);
    fresh.KOS.show(view, arg); await settle(fresh, 4);
    const want = mainText(fresh);
    assert(got.length > 60, name + " has a page: " + got.length);
    eq(got, want, name + "'s words");
    assert(!/\bundefined\b|\[object/.test(got), name + " prints no gap: " + (got.match(/.{30}(undefined|\[object).{20}/) || [])[0]);
    app.window.close(); fresh.window.close();
  }
});

/* ---------------- E ---------------- */
step("E · every lesson and every project of both spaces draws the eager boot's words", async () => {
  const app = await lazyBoot(fx), fresh = await boot({ storage: fx.storage, indexedDB: fx.indexedDB }); await settle(fresh);
  const jobs = [];
  ["mind", "creatives"].forEach((sid) => fresh.KOS.hub.LEAVES[sid].forEach((l) => jobs.push(["ref", { subject: sid, ref: l.ref }])));
  Object.values(fresh.window.KOS_CR.UNITS).filter((u) => u.project).forEach((u) => jobs.push(["creatives", { page: "project", id: u.id }]));
  for (const [view, arg] of jobs) eq(await draw(app, view, arg), await draw(fresh, view, arg), JSON.stringify(arg) + "'s words");
  eq(missList(app), [], "nothing read early");
  eq(app.errors.concat(app.consoleErrors), [], "no errors");
});

/* ---------------- F ---------------- */
step("F · Today starts a study with its text written, whichever bundle is already in", async () => {
  const draft = async (app) => {
    app.KOS.today.space("creatives").go(); await settle(app, 5);
    const docs = await new Promise((res) => app.KOS.crWrite.listDocs(res));
    return [app.window.location.hash.replace(/new-.*|draft.*|doc.*/, ""), docs.map((d) => [d.lesson, d.study, d.title, (d.text || "")])];
  };
  const next = async (fn) => { const f = await seedDraft(); const app = await fn(f); const out = await draft(app); eq(missList(app), [], "nothing read early"); eq(app.errors, [], "no errors"); app.window.close(); return out; };
  /* its own account each time: a draft is kept */
  const seedDraft = async () => { ids = {}; const f = await seed(); return f; };
  const eager = await next(async (f) => { const a = await boot({ storage: f.storage, indexedDB: f.indexedDB }); await settle(a); return a; });
  const cold = await next((f) => lazyBoot(f));
  const half = await next(async (f) => { const a = await lazyBoot(f); await a.KOS.lazy.need("page-creatives"); await settle(a); return a; });
  if (eager[1].length) assert(eager[1][0][3].length > 40, "the eager draft holds the given text: " + JSON.stringify(eager));
  eq(cold, eager, "from cold"); eq(half, eager, "with the pages in and the lessons not");
});

step("F · a piece opened from Reports has its critique; the Assistant's tools read the words", async () => {
  const f = await seed(), app = await lazyBoot(f);
  app.KOS.crOpenWork(ids.work); await settle(app);
  const dlg = app.document.querySelector("[data-ui='cr.dialog']");
  assert(dlg && dlg.querySelector("[data-ui='cr.critique-open']"), "the critique button is there");
  eq(missList(app), [], "nothing read early");
  const two = await lazyBoot(f);
  await two.KOS.ai.ready();
  const got = await new Promise((res) => { const seen = []; two.KOS.ai.orchestrator.runTool("mind_concept", { concept: "argument" }, { onToolResult: (r) => seen.push(r), onError: (e) => res({ error: e }), onDone: () => res({ seen }) }); });
  assert(got.seen && got.seen[0].ok, "the tool ran: " + JSON.stringify(got).slice(0, 300));
  const c = await new Promise((res) => two.KOS.ai.tools.execute("mind_concept", { concept: "argument" }, (err, r) => res(err || r)));
  assert(c.gist === E.window.KOS_MIND.CONCEPTS.argument.gist && c.keyPoints.length === 4 && c.keyPoints[0], "with its gist and key points");
  eq(missList(two), [], "nothing read early");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + (e && e.stack || e)); }
  }
  console.log(failed ? `\n${failed} of ${steps.length} step(s) failed` : `\nall ${steps.length} steps passed`);
  process.exit(failed ? 1 : 0);
})();
