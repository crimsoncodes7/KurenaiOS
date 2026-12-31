/* Kurenai OS — core/ja.js (KOS.ja)
   The Japanese model (roadmap 5.5, docs/japanese-plan.md §8–§11; design turn 28).

   WHAT IS STORED (state.japanese, synced; every part a keyed map so the cloud merge folds two
   devices per key, invariant 33):
     facets[item|skill]   the facet's memory (KOS.jaSrs: s, d, ivl, due, last, reps, lapses, firstAt)
     lessons[id]          { pages: {i: ts}, startAt, doneAt, paidAt }   evidence only
     checkpoints[id]      { scores: {R, W, L, S}, at, passAt, paidAt }
     (mined lines are NOT here: they stay on this device, KOS.jaMined, invariant 115, DI-25;
      a line's facet x:<id> is, and carries no text)
     input[YYYY-MM-DD]    { read, listen, raw, jpSub }  minutes — tallies, never text
     settings             { furigana, dailyMin, speech }
   Per device (state.ui.japanese): view choices and drafts.

   WHAT IS DERIVED, never stored: grades (from the check, invariant 113), the day's plan (from the
   date and the facets), skill figures, the timeline (a range, never a promise), every desk figure.
   A render writes nothing.

   WHAT PAYS: award(), type "ja", the one definition the Governor calls; the table is invariant
   116 (docs/invariants/spaces.md). Self-marked work pays nothing; immersion pays only through
   Focus (decision G). HP gates nothing (invariant 2).                                          */
(function () {
  "use strict";
  window.KOS = window.KOS || {};
  var store = KOS.store;

  var SID = "ja";
  var REVIEW_XP = 1, REVIEW_CAP = 30;
  var LESSON_PAY = { xp: 15, gold: 2, hp: 3 }, CHECK_PAY = { xp: 60, gold: 15, hp: 5 }, GATE_PAY = { xp: 150, gold: 40, hp: 10 };
  var PASS = 0.8;
  // a first try inside this time grades Easy (ms)
  var TARGET = { R: 4000, L: 6000, W: 12000, S: 15000, H: 15000 };
  var FURIGANA = ["all", "unknown", "none"];

  function J() { return window.KOS_JA || { STAGES: [], LESSONS: {}, ITEMS: {}, CHECKPOINTS: {} }; }
  function T() { return KOS.jaSrs; }
  function today() { return KOS.srs.todayISO(); }

  /* ---------------- the gate ---------------- */
  function obj(v) { return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }
  function settings(s) {
    s = obj(s);
    return {
      furigana: FURIGANA.indexOf(s.furigana) >= 0 ? s.furigana : "unknown",
      dailyMin: Math.min(120, Math.max(15, Math.round(+s.dailyMin) || 40)),
      speech: !!s.speech
    };
  }
  function normalise(j) {
    j = obj(j);
    var out = {
      v: 1,
      facets: obj(j.facets), lessons: obj(j.lessons), checkpoints: obj(j.checkpoints),
      input: obj(j.input), settings: settings(j.settings), fluency: obj(j.fluency)
    };
    /* mined lines moved to this device's store (KOS.jaMined, DI-25): an empty map is
       dropped; lines still here are kept for the repair "ja-mined-to-local" to move */
    if (Object.keys(obj(j.mined)).length) out.mined = obj(j.mined);
    return out;
  }
  function S() {
    var st = store.state;
    if (!st.japanese || st.japanese.v !== 1 || !st.japanese.facets) st.japanese = normalise(st.japanese);
    return st.japanese;
  }
  /* a read never writes: callers that only look use peek() */
  function peek() { var j = store.state.japanese; return j && j.v === 1 && j.facets ? j : normalise(j); }
  function U() {
    var ui = store.state.ui;
    if (!ui.japanese || typeof ui.japanese !== "object") ui.japanese = {};
    return ui.japanese;
  }

  /* ---------------- the curriculum, read ---------------- */
  /* an item past the kana loads with content-ja: asked for before that, it is a miss (the bundle
     starts loading), like any field a stand-in leaves out */
  function item(key) {
    var it = J().ITEMS[key];
    if (!it && /^[wjg]:/.test(key) && KOS.lazy && !KOS.lazy.ready("content-ja")) KOS.lazy.miss("content-ja", "KOS_JA.ITEMS." + key);
    return it || null;
  }
  function lesson(id) { return J().LESSONS[id] || null; }
  function lessons() {
    var out = [];
    (J().STAGES || []).forEach(function (st) { (st.units || []).forEach(function (u) { (u.lessons || []).forEach(function (id) { if (lesson(id)) out.push(lesson(id)); }); }); });
    return out;
  }
  var PRODUCE = null;
  function produces(key) {
    if (!PRODUCE) { PRODUCE = {}; Object.keys(J().LESSONS).forEach(function (id) { (J().LESSONS[id].produce || []).forEach(function (k) { PRODUCE[k] = 1; }); }); }
    return !!PRODUCE[key];
  }
  function opts(key) {
    /* speech: false until the Speech release (plan §17 step 4) brings an S exercise to answer */
    return { produces: produces, deep: function () { return false; }, speech: false, w: KOS.srs.weights(), retention: KOS.srs.retention(), seed: "ja:" + key + "|" + today() };
  }

  /* ---------------- learning and reviewing ---------------- */
  /* startLesson(id): the lesson's items get their first facets, due today; evidence only */
  function startLesson(id) {
    var l = lesson(id); if (!l) return [];
    var st = S(), before = Object.keys(st.facets).length, t = today();
    (l.items || []).forEach(function (k) { st.facets = T().introduce(st.facets, k, t, opts(k)); });
    var rec = st.lessons[id] = obj(st.lessons[id]);
    if (!rec.startAt) rec.startAt = Date.now();
    store.save();
    return Object.keys(st.facets).slice(before);
  }
  /* markPage(id, i): a page read (the page decides the dwell, as Code's) */
  function markPage(id, i) {
    var rec = S().lessons[id] = obj(S().lessons[id]);
    rec.pages = obj(rec.pages);
    if (!rec.pages[i]) { rec.pages[i] = Date.now(); store.save(); syncChecks(id); }
  }
  /* markHeard(id, key): an example line played (evidence for "Heard every example") */
  function markHeard(id, key) {
    var rec = S().lessons[id] = obj(S().lessons[id]);
    rec.heard = obj(rec.heard);
    if (!rec.heard[key]) { rec.heard[key] = Date.now(); store.save(); syncChecks(id); }
  }

  /* ---------------- evidence → the shared progress record ---------------- */
  var CHECKS = ["Read the notes", "Heard every example", "Passed the practice", "Held in reviews"];
  function content(id) { return (window.KOS_CONTENT || {})["ja:" + id] || null; }
  function pagesOf(id) { var c = content(id); return c && c.pages ? c.pages : []; }
  /* before content-ja is in (invariant 168) a lesson's stand-in knows how many pages it has and
     the lines it voices (`voiced`: what was heard is kept by a line's text), so the evidence is
     the same with and without the bundle */
  function pageCount(id) { var s = KOS.lazy ? KOS.lazy.summary(content(id)) : null; return s ? s.pages : pagesOf(id).length; }
  function linesOf(id) {
    var out = [], c = content(id);
    if (c && c.voiced) return c.voiced;
    /* every example line a lesson voices: its lines, its patterns' examples and its shadowing set */
    pagesOf(id).forEach(function (pg) { (pg.blocks || []).forEach(function (b) {
      if (b.line) out.push(b.line.ja);
      if (b.pattern) out.push(b.pattern.eg);
      if (b.shadow) b.shadow.forEach(function (ln) { out.push(ln.ja); });
    }); });
    return out;
  }
  /* evidence(id) → { checks[4], read, pages, heard, lines, practised, held, items } — a read */
  function evidence(id) {
    var l = lesson(id), j = peek(), rec = obj(j.lessons[id]);
    var pages = pageCount(id), read = Object.keys(obj(rec.pages)).filter(function (i) { return +i < pages; }).length;
    var lines = linesOf(id), heard = lines.filter(function (t) { return obj(rec.heard)[t]; }).length;
    var items = l ? l.items : [], rf = items.map(function (k) { return j.facets[k + "|R"] || j.facets[k + "|L"]; });
    var held = rf.filter(function (f) { return f && f.reps >= 2 && f.s >= T().HOLD; }).length;
    var checks = [pages > 0 && read >= pages, lines.length > 0 ? heard >= lines.length : read >= pages && pages > 0, !!rec.doneAt, items.length > 0 && held === items.length];
    return { checks: checks, read: read, pages: pages, heard: heard, lines: lines.length, practised: !!rec.doneAt, held: held, items: items.length };
  }
  /* syncChecks(id): the four checks written to the shared progress record, from evidence only
     (as Code's, invariant 107): the status follows them by itself */
  function syncChecks(id) {
    if (!lesson(id) || !store.setCheck) return;
    var ev = evidence(id), p = store.peekProgress ? store.peekProgress(SID, id) : null;
    var cur = p && p.check ? p.check : [false, false, false, false];
    ev.checks.forEach(function (on, i) { if (!!cur[i] !== on) store.setCheck(SID, id, i, on); });
  }
  /* JM-07: "Held in reviews" becomes true through REVIEWS, so a review
     syncs the lessons that teach the item it moved (it used to wait for a
     page read or a line heard, and a lesson never reached Completed);
     syncAll is the boot pass that repairs lessons already stuck */
  var ITEM_LESSONS = null;
  function lessonsOfItem(key) {
    if (!ITEM_LESSONS) {
      ITEM_LESSONS = {};
      lessons().forEach(function (l) { (l.items || []).forEach(function (k) { (ITEM_LESSONS[k] = ITEM_LESSONS[k] || []).push(l.id); }); });
    }
    return ITEM_LESSONS[key] || [];
  }
  function syncAll() { lessons().forEach(function (l) { syncChecks(l.id); }); }
  /* unitState(unit) → { state: done | current | later, done, total, next } */
  function unitState(uid) {
    var j = peek(), us = [];
    (J().STAGES || []).forEach(function (st) { st.units.forEach(function (u) { us.push(u); }); });
    var u = us.filter(function (x) { return x.id === uid; })[0];
    if (!u) return { state: "later", done: 0, total: 0, next: null };
    var done = u.lessons.filter(function (id) { return j.lessons[id] && j.lessons[id].doneAt; }).length;
    var next = u.lessons.filter(function (id) { return !(j.lessons[id] && j.lessons[id].doneAt); })[0] || null;
    var firstOpen = us.filter(function (x) { return x.lessons.some(function (id) { return !(j.lessons[id] && j.lessons[id].doneAt); }); })[0];
    var state = done === u.lessons.length ? "done" : firstOpen && firstOpen.id === uid ? "current" : "later";
    return { state: state, done: done, total: u.lessons.length, next: next ? lesson(next) : null };
  }
  /* checkpointState(id) → passed | next (its unit done) | later */
  function checkpointState(id) {
    var cp = (J().CHECKPOINTS || {})[id], rec = peek().checkpoints[id];
    if (rec && rec.passAt) return "passed";
    return cp && unitState(cp.unit).state === "done" ? "next" : "later";
  }
  /* lock(unit or checkpoint) → null | { after, need }: prerequisite locks, a pure read (invariant 116, smoke227) */
  var LOCKMISS = ["Read the notes", "Hear every example", "Pass the practice"];
  function unitsInOrder() { var us = []; (J().STAGES || []).forEach(function (st) { st.units.forEach(function (u) { us.push(u); }); }); return us; }
  function lessonsLeft(u) {
    return u.lessons.map(function (id) {
      var c = evidence(id).checks, miss = LOCKMISS.filter(function (_, i) { return !c[i]; }), l = lesson(id);
      return miss.length ? { label: id + " " + (l ? l.title : ""), sub: miss.join(" · "), go: function () { KOS.show("ref", { subject: SID, ref: id }); } } : null;
    }).filter(Boolean);
  }
  function begun(u, j) {
    return !!(u.checkpoint && j.checkpoints[u.checkpoint]) || u.lessons.some(function (x) {
      var r = j.lessons[x], p = store.peekProgress(SID, x);
      return !!(r && (r.startAt || r.doneAt || r.miss)) || !!(p && p.status && p.status !== "none") || evidence(x).checks.some(Boolean);
    });
  }
  function lock(id) {
    var j = peek(), us = unitsInOrder(), cp = (J().CHECKPOINTS || {})[id];
    if (cp) {
      var cu = us.filter(function (u) { return u.id === cp.unit; })[0];
      if (!cu || j.checkpoints[id]) return null;
      var pre = lock(cu.id), left = lessonsLeft(cu);
      var span = cu.lessons && cu.lessons.length > 1 ? cu.lessons[0] + " to " + cu.lessons[cu.lessons.length - 1] : (cu.lessons && cu.lessons[0]) || cu.name;
      return pre || left.length ? { after: span, need: (pre ? pre.need : []).concat(left) } : null;
    }
    var i = us.map(function (u) { return u.id; }).indexOf(id), far = -1;
    if (i <= 0) return null;
    us.forEach(function (u, k) { if (begun(u, j)) far = k; });
    if (i <= far) return null;
    var prev = us[i - 1], need = lessonsLeft(prev), pc = prev.checkpoint && (J().CHECKPOINTS || {})[prev.checkpoint];
    if (pc && !(j.checkpoints[pc.id] && j.checkpoints[pc.id].passAt)) need.push({ label: pc.title, sub: "80% in every skill it tests", go: function () { KOS.show("japanese", { page: "checkpoints" }); } });
    if (!need.length) return null;
    var up = lock(prev.id);
    return { after: prev.id.length > 1 ? prev.id + " " + prev.name : prev.name, need: (up ? up.need : []).concat(need) };
  }
  if (KOS.studyLock) KOS.studyLock.register(SID, function (ref) { var l = lesson(ref); return l ? lock(l.unit) : null; });

  /* stats() → the desk's figures, derived once (invariant 26d) */
  function stats() {
    var j = peek(), ls = lessons(), done = ls.filter(function (l) { return j.lessons[l.id] && j.lessons[l.id].doneAt; }).length;
    var cps = Object.keys(J().CHECKPOINTS || {}), passed = cps.filter(function (c) { return j.checkpoints[c] && j.checkpoints[c].passAt; }).length;
    var mastery = ls.length ? Math.round(ls.reduce(function (a, l) { return a + 25 * evidence(l.id).checks.filter(Boolean).length; }, 0) / ls.length) : 0;
    var sk = skills();
    return { lessons: ls.length, done: done, checkpoints: cps.length, passed: passed, mastery: mastery, due: due().length,
      kanaRead: sk.kanaRead, kanjiRead: sk.kanjiRead, wordsStable: sk.words.R, skills: sk };
  }

  /* record(facetKey, result) → { grade, facet, unlocked } — one answer, scheduled. result is the
     validator's: { verdict, hints, ms, selfMarked }. A self-marked result moves nothing. */
  var lastVerdict = {};   // facet → the verdict of its last answer on this page (memory only)
  function record(k, result) {
    if (result && !result.selfMarked) lastVerdict[k] = result.verdict;
    var st = S(), p = T().split(k), g = T().gradeOf(result, (item(p.item) && item(p.item).targetMs) || TARGET[p.skill]);
    if (g == null) return { grade: null, facet: st.facets[k] || null, unlocked: [] };
    var o = opts(k), before = st.facets[k] || {};
    /* JM-12: a brand-new facet's first answer is at most Good — one tap is not ten days' memory */
    if (g === 4 && !before.reps) g = 3;
    var f = T().review(before, g, today(), o);
    st.facets[k] = f;
    var keys = Object.keys(st.facets).length;
    st.facets = T().unlock(st.facets, p.item, today(), o);
    if (KOS.reviewLog && KOS.reviewLog.available()) {
      KOS.reviewLog.add({ key: "ja:" + k, ts: Date.now(), day: today(), g: g, el: before.last ? T().days(before.last, today()) : 0,
        s0: before.reps ? before.s : null, d0: before.reps ? before.d : null, s1: f.s, d1: f.d, ivl: f.ivl, src: "ja" });
    }
    store.save();
    lessonsOfItem(p.item).forEach(syncChecks);
    return { grade: g, facet: f, unlocked: Object.keys(st.facets).slice(keys) };
  }

  /* noteSpeed(kind, ms): a timed answer for the fluency figures (the kana drill's reading time);
     the last 30 kept, per kind */
  function noteSpeed(kind, ms) {
    if (!(ms > 0) || ms > 60000) return;
    var f = S().fluency = obj(S().fluency), list = Array.isArray(f[kind]) ? f[kind].slice(-29) : [];
    list.push(Math.round(ms)); f[kind] = list; store.save();
  }
  function median(list) { if (!list || !list.length) return null; var a = list.slice().sort(function (x, y) { return x - y; }); return a[a.length >> 1]; }
  /* fluency() → { kanaMs, kanaN } — derived from timed answers, never self-reported */
  function fluency() { var f = obj(peek().fluency); return { kanaMs: median(f.kana), kanaN: (f.kana || []).length }; }
  /* rework() → facets that keep slipping: 4+ lapses, or 3 in Speaking (28c) */
  function rework() {
    var j = peek();
    return Object.keys(j.facets).filter(function (k) { var f = j.facets[k], s = T().split(k).skill; return f.lapses >= (s === "S" ? 3 : 4); })
      .map(function (k) { var p = T().split(k); return { key: k, item: item(p.item), skill: p.skill, lapses: j.facets[k].lapses }; })
      .filter(function (r) { return r.item; }).sort(function (a, b) { return b.lapses - a.lapses; });
  }

  /* paidToday() → review XP already paid today, from today's ledger */
  function paidToday() {
    var t = today();
    return KOS.sessions.all().reduce(function (n, e) {
      return n + (e.date === t && e.type === "ja" && e.metrics && e.metrics.kind === "session" ? (e.metrics.paid || 0) : 0);
    }, 0);
  }
  /* passedVerdict(v): a correct or accepted answer; a near or a wrong is not a pass */
  function passedVerdict(v) { return v === "correct" || v === "accepted"; }
  /* passedResult(r): r.verdict when the caller kept it, else the verdict record() saw, else the
     grade (Good or better) */
  function passedResult(r) {
    var v = r.verdict || lastVerdict[r.key];
    return v ? passedVerdict(v) : r.grade >= 3;
  }
  /* finishSession(results) — ONE ledger entry for a session (invariant 5).
     results: [{ key, grade, verdict? }] as record() returned them. → { passed, paid, capped } */
  function finishSession(results, o) {
    o = o || {};
    var graded = (results || []).filter(function (r) { return r && r.grade; });
    if (!graded.length) return { passed: 0, paid: 0, capped: false };
    var passed = graded.filter(passedResult).length;
    var room = Math.max(0, REVIEW_CAP - paidToday()), paid = Math.min(room, passed * REVIEW_XP);
    var skills = {};
    graded.forEach(function (r) { var s = T().split(r.key).skill; skills[s] = (skills[s] || 0) + 1; });
    KOS.sessions.log({ type: "ja", subject: SID, ref: o.lesson || null,
      metrics: { kind: "session", n: graded.length, passed: passed, paid: paid, capped: paid < passed * REVIEW_XP, skills: skills, lesson: o.lesson || null } });
    return { passed: passed, paid: paid, capped: paid < passed * REVIEW_XP };
  }

  /* syncSession(sid, results, {lesson, done}) — W2 (§A6; JM-08, SY-09, JM-22): the session's ONE
     ledger entry, kept up to date as each answer is given (KOS.sessions.upsert), so leaving the
     page, a redraw or a reload loses nothing and the same session picked up again never pays
     twice. The day's cap counts what the day's OTHER sessions were paid; a figure once paid is
     never lowered. → { passed, paid, capped } for the session so far */
  function syncSession(sid, results, o) {
    o = o || {};
    var graded = (results || []).filter(function (r) { return r && r.grade; });
    if (!graded.length || !sid) return { passed: 0, paid: 0, capped: false };
    var passed = graded.filter(passedResult).length;
    var e = KOS.sessions.bySid(sid), own = e && e.metrics ? e.metrics.paid || 0 : 0;
    var others = paidToday() - (e && e.date === today() ? own : 0);
    var paid = Math.max(own, Math.min(Math.max(0, REVIEW_CAP - others), passed * REVIEW_XP));
    var skills = {};
    graded.forEach(function (r) { var s = T().split(r.key).skill; skills[s] = (skills[s] || 0) + 1; });
    KOS.sessions.upsert(sid, { type: "ja", subject: SID, ref: o.lesson || null,
      metrics: { kind: "session", n: graded.length, passed: passed, paid: paid, capped: paid < passed * REVIEW_XP, skills: skills,
        lesson: o.lesson || null, done: !!o.done } });
    return { passed: passed, paid: paid, capped: paid < passed * REVIEW_XP };
  }

  /* lessonPass(answers) → { pass, asked, right, misses } — a pure read of a learn session's
     answers [{ key, verdict, selfMarked }], first tries and re-asks alike: it passes when every
     facet asked was answered right (correct or accepted) at least once */
  function lessonPass(answers) {
    var asked = [], right = {};
    (answers || []).forEach(function (a) {
      if (!a || !a.key || a.selfMarked) return;
      if (asked.indexOf(a.key) < 0) asked.push(a.key);
      if (passedVerdict(a.verdict)) right[a.key] = 1;
    });
    var misses = asked.filter(function (k) { return !right[k]; });
    return { pass: asked.length > 0 && !misses.length, asked: asked.length, right: asked.length - misses.length, misses: misses };
  }
  /* finishLesson(id, answers): the lesson's learn session is done. Only a PASS (lessonPass)
     finishes it (doneAt, the check) and pays, once; anything else writes nothing */
  /* a lesson's misses ACROSS sittings (RC21 review): a facet missed in one sitting is due
     tomorrow and is not asked again today, so a later sitting could pass without it. The
     lesson keeps them, keyed (it merges per key): a miss is added, a right answer clears it,
     and the lesson passes only when none is left. */
  function lessonMisses(id) { var rec = peek().lessons[id]; return Object.keys((rec && rec.miss) || {}); }
  function finishLesson(id, answers) {
    var l = lesson(id); if (!l) return null;
    var p = lessonPass(answers);
    var rec0 = S().lessons[id] = obj(S().lessons[id]);
    var miss = rec0.miss = obj(rec0.miss), now = Date.now();
    (answers || []).forEach(function (a) { if (a && a.key && !a.selfMarked && passedVerdict(a.verdict)) delete miss[a.key]; });
    p.misses.forEach(function (k) { miss[k] = now; });
    var left = Object.keys(miss);
    if (!left.length) delete rec0.miss;
    if (!p.pass || left.length) {
      store.save();
      return { paid: false, passed: false, why: "not passed", misses: left, asked: p.asked + left.filter(function (k) { return p.misses.indexOf(k) < 0; }).length, right: p.right };
    }
    var rec = rec0;
    if (!rec.doneAt) rec.doneAt = Date.now();
    if (rec.paidAt) { store.save(); return { paid: false, passed: true, why: "already finished", at: rec.paidAt }; }
    rec.paidAt = Date.now();
    KOS.sessions.log({ type: "ja", subject: SID, ref: id, metrics: { kind: "lesson", id: id, first: true } });
    syncChecks(id);
    return { paid: true, passed: true, pay: LESSON_PAY };
  }

  /* recordCheckpoint(id, scores) — scores { R, W, L, S } as fractions; passes at 80% in every skill
     the checkpoint tests; pays once; retaken freely */
  function recordCheckpoint(id, scores) {
    if (KOS.achievements) KOS.achievements.touch("ja");   // the Badge Wall (roadmap 5.16)
    var cp = (J().CHECKPOINTS || {})[id]; if (!cp) return null;
    var rec = S().checkpoints[id] = obj(S().checkpoints[id]);
    var skills = cp.skills || ["R", "W", "L", "S"], sc = {};
    skills.forEach(function (s) { sc[s] = Math.max(0, Math.min(1, +(scores || {})[s] || 0)); });
    var pass = skills.every(function (s) { return sc[s] >= PASS; });
    /* JM-27: `scores` are the attempt the card stands on — once passed, only another pass
       replaces them, so a weaker retake never draws "✗ Not yet" under "Passed"; every
       attempt is still kept as `last` */
    if (pass || !rec.passAt) rec.scores = sc;
    rec.last = sc; rec.at = Date.now();
    var out = { pass: pass, weak: skills.filter(function (s) { return sc[s] < PASS; }), paid: false };
    if (pass && !rec.passAt) rec.passAt = Date.now();
    if (pass && !rec.paidAt) {
      rec.paidAt = Date.now();
      KOS.sessions.log({ type: "ja", subject: SID, ref: id, metrics: { kind: cp.gate ? "gate" : "checkpoint", id: id, first: true } });
      out.paid = true; out.pay = cp.gate ? GATE_PAY : CHECK_PAY;
    } else store.save();
    return out;
  }

  /* award(metrics) — what a ledger entry pays (the Governor's one call) */
  function award(m) {
    m = m || {};
    if (m.kind === "session") return { xp: Math.max(0, Math.min(REVIEW_CAP, m.paid || 0)), gold: 0, hp: 0 };
    if (m.kind === "lesson" && m.first && lesson(m.id)) return Object.assign({}, LESSON_PAY);
    if (m.kind === "checkpoint" && m.first) return Object.assign({}, CHECK_PAY);
    if (m.kind === "gate" && m.first) return Object.assign({}, GATE_PAY);
    return { xp: 0, gold: 0, hp: 0 };
  }

  /* ---------------- mining and input ---------------- */
  function hash(s) { var x = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; }
  /* mine(line) — keep a line to study; it becomes a reading facet (and listening with audio) */
  function mine(line) {
    if (KOS.achievements) KOS.achievements.touch("ja");   // the Badge Wall (roadmap 5.16)
    var text = String((line && line.text) || "").trim(); if (!text) return null;
    var id = "m" + hash(text).toString(36), st = S();
    /* the line itself stays on this device (KOS.jaMined, invariant 115); only its facet,
       which carries no text, is in the synced state */
    var k = "x:" + id;
    function introduce() {
      var now = S();                                              /* the live record: a pull may have replaced it */
      var next = T().introduce(now.facets, k, today(), opts(k));   /* fills only what is missing */
      if (Object.keys(next).length !== Object.keys(now.facets).length) { now.facets = next; store.save(); }
    }
    /* the facet only once the line is stored: a write the browser refused
       (storage full, a private window) used to leave a synced facet whose
       line existed on no device */
    if (KOS.jaMined && !KOS.jaMined.has(id)) {
      var saved;
      try { saved = KOS.jaMined.put({ id: id, text: text, reading: line.reading || null, en: line.en || null, src: obj(line.src), at: Date.now() }); }
      catch (e) { saved = Promise.reject(e); }
      Promise.resolve(saved).then(introduce, function () {
        if (KOS.ui && KOS.ui.toast) KOS.ui.toast("That line could not be saved on this device, so it was not added to your reviews.", true);
      });
    } else introduce();
    return id;
  }
  /* addInput(kind, minutes, day) — read · listen · raw · jpSub; tallies only */
  function addInput(kind, mins, day) {
    if (["read", "listen", "raw", "jpSub"].indexOf(kind) < 0 || !(mins > 0)) return;
    var d = day || today(), rec = S().input[d] = obj(S().input[d]);
    rec[kind] = Math.round(((rec[kind] || 0) + mins) * 10) / 10;
    store.save();
  }
  function setSettings(patch) { var st = S(); st.settings = settings(Object.assign({}, st.settings, patch)); store.save(); return st.settings; }

  /* ---------------- derived reads (a render writes nothing) ---------------- */
  /* started() — has Japanese been begun on this account? (Home lists its desk only then) */
  function started() { var j = peek(); return Object.keys(j.facets).length > 0 || Object.keys(j.lessons).length > 0; }
  function due(t) { var j = peek(); return T().queue(j.facets, t || today(), KOS.srs.weights()); }

  /* nextLesson() → the first lesson not yet finished, in path order, in an open unit */
  function nextLesson() {
    var j = peek();
    return lessons().filter(function (l) { return !(j.lessons[l.id] && j.lessons[l.id].doneAt) && !lock(l.unit); })[0] || null;
  }

  /* input(from, to) → immersion minutes by kind (JM-48): the old tally and Focus's immersion sessions */
  function inputMins(from, to) {
    var j = peek(), out = { watch: 0, read: 0, listen: 0, raw: 0, jpSub: 0 }, k;
    Object.keys(j.input).forEach(function (d) { if (d >= from && d <= to) for (k in out) out[k] += +j.input[d][k] || 0; });
    KOS.sessions.all().forEach(function (e) {
      var m = e && e.type === "focus" && e.date >= from && e.date <= to && e.metrics && e.metrics.immersion;
      if (m && out[m] != null && !KOS.sessions.undone(e)) out[m] += Math.max(0, Math.round(KOS.sessions.secsFor(e, "ja") / 60));
    });
    out.total = out.watch + out.read + out.listen + out.raw + out.jpSub;
    return out;
  }
  /* planDay(t) → the day's four blocks (§2), computed, never stored. Input is never cut; when
     reviews run long, new material shrinks. */
  function planDay(t) {
    t = t || today();
    var j = peek(), daily = j.settings.dailyMin;
    var input = daily >= 40 ? 8 : 5, output = daily >= 40 ? 7 : 5;
    var b = T().newBudget(j.facets, t, { dailyMin: daily, inputMin: input, outputMin: output });
    var queue = T().queue(j.facets, t, KOS.srs.weights());
    var next = nextLesson(), newMin = next ? Math.max(0, Math.round(daily - input - output - b.reviewMin)) : 0;
    /* JM-38: input and output keep their room in the budget. Output has no exercise yet
       (`inApp: false`, out of the total and the Today bar); input runs through Focus (JM-48),
       `done` its minutes logged on the day */
    var inp = inputMins(t, t).total;
    return {
      day: t, dailyMin: daily,
      reviews: { n: queue.length, min: Math.round(b.reviewMin) },
      learn: next ? { lesson: next.id, title: next.title, min: newMin, items: b.newItems, heavy: b.newItems < 6 } : null,
      input: { min: input, inApp: true, done: inp }, output: { min: output, inApp: false },
      total: Math.round(b.reviewMin + (next ? newMin : 0) + Math.max(0, input - inp))
    };
  }

  // the 92 basic kana: 46 hiragana and 46 katakana, without small, voiced or combined ones
  var BASIC = /^[あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんアイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン]$/;

  /* skills() → per skill { started, stable }, plus kana and kanji read — derived once (26d) */
  function skills() {
    var j = peek(), sk = T().skills(j.facets), kana = 0, kanji = 0, words = { R: 0, L: 0, W: 0, S: 0 };
    Object.keys(j.facets).forEach(function (k) {
      var f = j.facets[k], p = T().split(k); if (!f.reps) return;
      if (p.kind === "k" && p.skill === "R" && BASIC.test(p.item.slice(2)) && f.s >= T().STABLE) kana++;
      if (p.kind === "j" && p.skill === "R" && f.s >= T().STABLE) kanji++;
      if (p.kind === "w" && f.s >= T().STABLE) words[p.skill]++;
    });
    return { skills: sk, kanaRead: kana, kanjiRead: kanji, words: words };
  }

  /* ---------------- the timeline (§10.2): a range, never a promise ---------------- */
  var MILESTONES = [
    { id: "kana", title: "Read all kana fluently", kana: 92 },
    { id: "reader1", title: "Graded reader Level 1", words: 300 },
    { id: "yotsuba", title: "Yotsuba&! with a dictionary", words: 1200 },
    { id: "jpsubs", title: "Slice-of-life anime with Japanese subtitles", words: 2500 },
    { id: "shounen", title: "Shounen manga (furigana)", words: 4000 },
    { id: "vn", title: "A visual novel with lookup", words: 4000 },
    { id: "raw", title: "Easy anime, raw", words: 5000 },
    { id: "ln", title: "A light novel", words: 8000 }
  ];
  var MIN_WORDS = 20, CAP_DAYS = 3653;   // JM-19: the evidence a rate needs; ten years
  /* timeline(t) → { calibrating, perWeek: {lo, mid, hi}, milestones: [{ id, title, need, have, done,
     from, to }] }. Rates are words met (R facets started) a week over the last four complete weeks;
     the range is the mean ± one standard deviation (at least ±15%). Under two weeks of history it
     says "calibrating" and projects nothing (invariant 117). */
  function timeline(t) {
    t = t || today();
    var j = peek(), firsts = [], kanaHeld = 0, first = null;
    Object.keys(j.facets).forEach(function (k) {
      var f = j.facets[k], p = T().split(k);
      if (!f.reps || p.skill !== "R") return;
      if (!first || f.firstAt < first) first = f.firstAt;
      if (p.kind === "w") firsts.push(f.firstAt);
      // a basic kana (not combined, not small) whose reading holds a week (JM-19: the same
      // test as the Writing unlock, KOS.jaSrs.holds, so "held a week" means one thing)
      if (p.kind === "k" && BASIC.test(p.item.slice(2)) && T().holds(f)) kanaHeld++;
    });
    var span = first ? T().days(first, t) : 0, have = firsts.length;
    var weeks = [0, 0, 0, 0];
    firsts.forEach(function (d) { var ago = T().days(d, t); if (ago >= 0 && ago < 28) weeks[Math.floor(ago / 7)]++; });
    var full = Math.max(1, Math.min(4, Math.floor(span / 7)));
    var sample = weeks.slice(0, full), mean = sample.reduce(function (a, b) { return a + b; }, 0) / full;
    var sd = Math.sqrt(sample.reduce(function (a, b) { return a + (b - mean) * (b - mean); }, 0) / full);
    sd = Math.max(sd, mean * 0.15);
    /* JM-19: two weeks of history is not a rate. It also takes words met in at least two
       of the weeks sampled and MIN_WORDS met in all, or one word ten days ago projected
       "2032 – 2084"; and an end past CAP_DAYS reads "beyond ten years at this pace" (`beyond`,
       `to` null) instead of a date centuries out */
    var weeksWith = sample.filter(function (n) { return n > 0; }).length;
    var calibrating = span < 14 || mean <= 0 || have < MIN_WORDS || weeksWith < 2;
    var lo = Math.max(0.1, mean - sd), hi = mean + sd;
    return {
      calibrating: calibrating, since: first, perWeek: calibrating ? null : { lo: Math.round(lo), mid: Math.round(mean), hi: Math.round(hi) },
      milestones: MILESTONES.map(function (m) {
        var need = m.words || m.kana, got = m.kana ? kanaHeld : have, done = got >= need;
        var out = { id: m.id, title: m.title, need: need, have: got, unit: m.kana ? "kana" : "words", done: done, from: null, to: null };
        if (!done && !calibrating && !m.kana) {
          var dFrom = Math.ceil((need - got) / hi * 7), dTo = Math.ceil((need - got) / lo * 7);
          if (dTo > CAP_DAYS) out.beyond = true;
          out.from = dFrom > CAP_DAYS ? null : T().addDays(t, dFrom);
          out.to = dTo > CAP_DAYS ? null : T().addDays(t, dTo);
        }
        return out;
      })
    };
  }

  /* knows(text) → whether furigana can fade over a written form (§6): the word itself reads
     reliably, or every kanji in it does. A read. */
  function knows(text) {
    var j = peek(), firm = function (f) { return !!(f && f.reps && f.s >= 3); };
    if (firm(j.facets["w:" + text + "|R"])) return true;
    var ks = String(text).match(/[\u4e00-\u9fff]/g);
    return !!ks && ks.every(function (c) { return firm(j.facets["j:" + c + "|R"]); });
  }

  KOS.ja = {
    SID: SID, knows: knows, normalise: normalise, item: item, lesson: lesson, lessons: lessons, produces: produces, syncAll: syncAll,
    startLesson: startLesson, markPage: markPage, markHeard: markHeard, evidence: evidence, linesOf: linesOf, syncChecks: syncChecks,
    unitState: unitState, checkpointState: checkpointState, lock: lock, stats: stats, content: content, CHECKS: CHECKS, record: record, finishSession: finishSession, syncSession: syncSession, finishLesson: finishLesson, lessonPass: lessonPass, lessonMisses: lessonMisses,
    recordCheckpoint: recordCheckpoint, award: award, paidToday: paidToday,
    mine: mine, addInput: addInput, setSettings: setSettings,
    noteSpeed: noteSpeed, fluency: fluency, rework: rework,
    started: started, due: due, nextLesson: nextLesson, planDay: planDay, input: inputMins, skills: skills, timeline: timeline,
    peek: peek, ui: U,
    PAY: { review: REVIEW_XP, reviewCap: REVIEW_CAP, lesson: LESSON_PAY, checkpoint: CHECK_PAY, gate: GATE_PAY }, PASS: PASS, MILESTONES: MILESTONES, MIN_WORDS: MIN_WORDS
  };
})();
