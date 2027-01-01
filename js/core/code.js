/* Kurenai OS — core/code.js
   The Code model (roadmap 5.3, docs/code-plan.md §5, frames 26a–26i).

   WHAT IS STORED (state.code, synced; every part a keyed map so the cloud
   merge folds two devices per key, invariant 33):
     tasks[id]    { tries, hints, seen, passAt, paid, phonePaid, lastAt }
                  passAt is the first PROVEN pass (no answer opened);
                  paid/phonePaid say what was paid, so nothing pays twice
     lessons[ref] { pages: {i: ts}, listings: {id: ts} }   evidence only
     proven[c]    { at, by, id, grade, ret }   the last proof of a concept;
                  ret is its FIRST proof in retrieval, kept through later
                  proofs by a task or kata (12 December 2026)
     cards[id]    { due, ivl, s, d, fl, reps, lapses, last, n, grade }   retrieval (FSRS;
                  ef only on a card from before the switch, read to convert)
     practice[k]  ts   a Practice item answered right (proves, never pays)
     later[id]    { kind, ref, at }   "Save for the computer"
   Per device (state.ui.code): the task panel collapsed, phone choices and
   unsaved drafts.

   DERIVED, never stored: a lesson's four checks (written to the progress
   record only from evidence, invariant 107), the day's plan (108),
   retrieval grades, the skill map's bands and every desk figure.

   WHAT PAYS (award(), the one definition the Governor calls):
     a task's first proven pass   warm-up 12 XP 1 gold · core 18/2 ·
                                  stretch 26/3, and +3 HP. On a phone,
                                  half the XP and gold and +1 HP; passing
                                  it later on a computer pays the rest.
     a retrieval proven           +4 XP, at most 10 a day; past the cap it
                                  still counts on the schedule.
   A re-run, a pass after "See the answer", a failed card and lesson
   practice pay nothing. HP gates nothing (invariant 2).                   */
(function () {
  "use strict";
  window.KOS = window.KOS || {};
  var store = KOS.store;

  var SID = "code";
  var PAY = { "warm-up": { xp: 12, gold: 1 }, core: { xp: 18, gold: 2 }, stretch: { xp: 26, gold: 3 } };
  var TASK_HP = 3, PHONE_HP = 1, CARD_XP = 4, CARD_CAP = 10;
  var CHECKS = ["Read the notes", "Ran the listings", "Passed a task", "Proven in retrieval"];
  var DAY = 864e5;

  function K() { return window.KOS_CODE || { CONCEPTS: {}, TASKS: {}, CARDS: {}, STAGES: [], ERRORS: {} }; }
  function today() { return KOS.srs.todayISO(); }
  function addDays(iso, n) { return KOS.srs.addDays(iso, n); }
  function isoOf(ts) { var d = new Date(ts); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function daysBetween(aIso, bIso) { return Math.round((Date.parse(bIso + "T12:00:00") - Date.parse(aIso + "T12:00:00")) / DAY); }

  /* ---------------- the gate ---------------- */
  function obj(v) { return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }
  /* CO-17: three lessons shared the concept id "validation" and the last
     loaded (Bridge B's) won. Unit 3 keeps it; a proof whose latest source
     was Bridge B or T2.17 moves to that lesson's own concept. Pure and
     idempotent, so every device lands the same way. */
  function splitValidation(p) {
    var v = p.validation, src = v && v.id ? String(v.id) : "";
    if (!v) return p;
    var to = /^ub-|bridge|^B\.\d/.test(src) ? "validation-reports" : /^t2e-|T2\.1[67]/.test(src) ? "form-validation" : null;
    if (!to) return p;
    if (!p[to]) p[to] = v;
    delete p.validation;
    return p;
  }
  function normalise(c) {
    c = obj(c);
    return {
      v: 1,
      tasks: obj(c.tasks), lessons: obj(c.lessons), proven: splitValidation(obj(c.proven)),
      cards: obj(c.cards), practice: obj(c.practice), later: obj(c.later), capstones: obj(c.capstones),
      projects: obj(c.projects), katas: obj(c.katas), weekend: obj(c.weekend), github: obj(c.github)
    };
  }
  function S() {
    var st = store.state;
    if (!st.code || st.code.v !== 1 || !st.code.tasks) st.code = normalise(st.code);
    if (!st.code.capstones) st.code.capstones = {};
    if (!st.code.projects) st.code.projects = {};
    if (!st.code.katas) st.code.katas = {};
    if (!st.code.weekend) st.code.weekend = {};
    return st.code;
  }
  function U() {
    var ui = store.state.ui;
    if (!ui.code || typeof ui.code !== "object") ui.code = {};
    if (!ui.code.drafts || typeof ui.code.drafts !== "object") ui.code.drafts = {};
    return ui.code;
  }

  /* ---------------- the curriculum, read ---------------- */
  var LESSONS = null, BY = null;
  function index() {
    if (LESSONS) return;
    LESSONS = []; BY = {};
    var data = window.KOS_DATA && window.KOS_DATA.code;
    ((data && data.sections) || []).forEach(function (sec, ui) {
      (sec.children || []).forEach(function (l) {
        var row = { ref: l.ref, title: l.title, aim: (l.content || [])[0] || "", unit: sec.ref, unitIdx: ui,
          unitTitle: sec.title, stage: sec.stage, strands: sec.strands || [], where: sec.where, track: sec.track || null, db: sec.db || null, idx: LESSONS.length };
        LESSONS.push(row); BY[l.ref] = row;
      });
    });
  }
  function lessons() { index(); return LESSONS; }
  /* the core path only (units 1–12 and Bridge B): what the desk's units,
     the stage path and the lesson counts read; a track's parts are in the
     spine too (docs/code-plan.md §3.3), read by the Study spine, search,
     retrieval and the Daily 20 once covered */
  function coreLessons() { return lessons().filter(function (l) { return !l.track; }); }
  function lesson(ref) { index(); return BY[ref] || null; }
  /* which runner a lesson's code needs: the full .NET runtime for the
     "sandbox" units (7–9, 11, 12; decision A, and unit 12 since its lists, trees and graphs are classes), the in-app interpreter otherwise */
  function runnerFor(ref) {
    var l = lesson(ref) || (K().CAPSTONES[ref] ? { where: K().CAPSTONES[ref].where } : null);
    return l && l.where === "sandbox" ? "wasm" : l && l.where === "sql" ? "sql" : l && l.where === "python" ? "py" : "interp";
  }
  /* an SQL lesson's dataset: the item's own db, else its part's */
  function datasetFor(ref, db) {
    var D = K().DATASETS || {}, l = lesson(ref);
    var name = db || (l && l.db) || null;
    return name && D[name] != null ? D[name] : "";
  }
  /* the file a learner's code is written in: query.sql for an SQL lesson */
  function fileFor(ref) { var r = runnerFor(ref); return r === "sql" ? "query.sql" : r === "py" ? "main.py" : "Program.cs"; }
  /* its language, as the highlighter and the editor name it */
  function langFor(ref) { var r = runnerFor(ref); return r === "sql" ? "sql" : r === "py" ? "python" : null; }
  /* a unit's or part's name in words: Unit 7 · Bridge B · T1 Databases */
  function unitName(ref) {
    var u = unit(ref);
    if (ref === "B") return "Bridge B";
    if (u && u.track) return u.track + " " + u.title;
    return "Unit " + String(ref).slice(1);
  }
  /* the track (T1, PY) or deepening module (D1) an id, a part (T1A) or a
     lesson (D1.3) belongs to, or null; and its name: "Track T1", "Module D1" */
  function branch(ref) {
    ref = String(ref || "");
    return (K().TRACKS || []).concat(K().DEEPENING || []).filter(function (t) { return ref.indexOf(t.id) === 0; })[0] || null;
  }
  function branchName(ref) { var t = branch(ref); return t ? ((K().DEEPENING || []).indexOf(t) >= 0 ? "Module " : "Track ") + t.id : ""; }
  function units() { return ((window.KOS_DATA && window.KOS_DATA.code && window.KOS_DATA.code.sections) || []); }
  function coreUnits() { return units().filter(function (u) { return !u.track; }); }
  function unit(ref) { return units().filter(function (u) { return u.ref === ref; })[0] || null; }
  function content(ref) { return KOS.content.get(SID, ref); }
  /* while Code's content has not loaded (js/core/lazy.js) a lesson is a
     stand-in that knows its STRUCTURE: how many pages, which listings,
     which practice items. The evidence below reads that, so a check never
     waits for the words and never changes when they arrive. */
  function lazySum(c) { return c && KOS.lazy ? KOS.lazy.summary(c) : null; }
  function hasLesson(ref) {
    var c = content(ref), sum = lazySum(c);
    if (sum && !Object.prototype.hasOwnProperty.call(c, "notes")) return sum.pages > 0;
    return !!(c && c.notes && c.notes.length);
  }
  function tasksOf(ref) {
    var T = K().TASKS;
    return Object.keys(T).map(function (id) { return T[id]; }).filter(function (t) { return t.lesson === ref && !t.bank; });
  }
  function task(id) { return K().TASKS[id] || null; }
  function card(id) { return K().CARDS[id] || null; }
  function concept(id) { return K().CONCEPTS[id] || null; }
  function conceptsOf(ref) {
    var C = K().CONCEPTS;
    return Object.keys(C).map(function (id) { return C[id]; }).filter(function (c) { return c.lesson === ref; });
  }
  /* a lesson's own tasks; the banks (Daily 20, katas, weekend steps) apart */
  function allTasks() { var T = K().TASKS; return Object.keys(T).map(function (id) { return T[id]; }).filter(function (t) { return !t.bank; }); }
  function bankTasks(b) { var T = K().TASKS; return Object.keys(T).map(function (id) { return T[id]; }).filter(function (t) { return t.bank === b; }); }
  function allCards() { var C = K().CARDS; return Object.keys(C).map(function (id) { return C[id]; }); }
  function practiceOf(ref) {
    var sum = lazySum(shipped(ref));
    if (sum) {
      var ids = sum.practice || {};
      var rows = function (k) { return (ids[k] || []).map(function (id) { return { id: id }; }); };
      return { predict: rows("predict"), fill: rows("fill"), bug: rows("bug") };
    }
    var c = content(ref) || {};
    var p = c.practice || {};
    return { predict: p.predict || [], fill: p.fill || [], bug: p.bug || [] };
  }
  /* every runnable listing in a lesson's notes */
  function listingsOf(ref) {
    var c = shipped(ref);
    var sum = lazySum(c);
    if (sum) return (sum.runs || []).map(function (id) { return { id: id }; });
    var out = [];
    (function walk(blocks) {
      (blocks || []).forEach(function (b) {
        if (!b || typeof b !== "object") return;
        if (b.run) out.push(b.run);
        if (b.callout && Array.isArray(b.callout.body)) walk(b.callout.body);
      });
    })(c && c.notes);
    return out;
  }

  /* ---------------- evidence → the four checks ---------------- */
  /* when a concept was first proven in retrieval: ret, or a record
     written before ret existed whose last proof was a retrieval */
  function retOf(p) { return p ? (p.ret || (p.by === "retrieval" ? p.at : null)) : null; }
  /* ret lost to a later task or kata comes back from the ledger's passed
     retrievals or a card's last pass. Idempotent; adds ret only where
     missing. Runs in afterContent, as it reads the cards */
  function restoreRetrieval() {
    var st = S();
    if (!Object.keys(K().CARDS).length) return 0;
    var when = {};
    var note = function (c, at) { if (concept(c) && st.proven[c] && (!when[c] || at < when[c])) when[c] = at; };
    KOS.sessions.all().forEach(function (e) {
      var m = e && e.metrics;
      if (!m || e.type !== "code" || m.kind !== "retrieval" || m.grade === "again") return;
      var cs = m.proved && m.proved.length ? m.proved : (card(m.id) || {}).concepts || [];
      cs.forEach(function (c) { note(c, e.ts || Date.parse(e.date) || Date.now()); });
    });
    Object.keys(st.cards).forEach(function (id) {
      var s = st.cards[id], cd = card(id);
      if (!cd || !s || !s.last || !s.grade || s.grade === "again") return;
      (cd.concepts || []).forEach(function (c) { note(c, Date.parse(s.last) || Date.now()); });
    });
    var refs = {}, n = 0;
    Object.keys(when).forEach(function (c) {
      if (retOf(st.proven[c])) return;
      st.proven[c].ret = when[c]; n++;
      refs[concept(c).lesson] = true;
    });
    if (!n) return 0;
    store.save();
    Object.keys(refs).forEach(syncChecks);
    return n;
  }
  function lessonEv(ref) {
    var L = S().lessons;
    var e = L[ref] = obj(L[ref]);
    e.pages = obj(e.pages); e.listings = obj(e.listings);
    return e;
  }
  function peekEv(ref) { var e = S().lessons[ref]; return { pages: obj(e && e.pages), listings: obj(e && e.listings) }; }
  /* the SHIPPED lesson's pages: a quick note files a "Your notes" page into
     the user's fork, and that must never move the reading target (it made
     "8 of 10" become "8 of 11" and took a tick away) */
  function shipped(ref) { return (window.KOS_CONTENT || {})["code:" + ref] || null; }
  function pageCount(ref) {
    var c = shipped(ref);
    var sum = lazySum(c);
    if (sum) return sum.pages;
    return c && c.notes ? KOS.content.splitPages(c.notes).length : 0;
  }
  function provenPass(t) { var s = S().tasks[t.id]; return !!(s && s.passAt); }
  function evidence(ref) {
    var ev = peekEv(ref);
    var pages = pageCount(ref), read = Object.keys(ev.pages).filter(function (i) { return +i < pages; }).length;
    var lst = listingsOf(ref), ran = lst.filter(function (l) { return ev.listings[l.id]; }).length;
    var ts = tasksOf(ref), passed = ts.filter(provenPass).length;
    /* a Rider lesson's work is a project milestone, proven by a report */
    var pm = projectMilestonesOf(ref), pmPassed = pm.filter(function (x) { return peekProj(x.project).passed[x.id]; }).length;
    passed += pmPassed;
    var cs = conceptsOf(ref);
    var byRetrieval = cs.filter(function (c) { return !!retOf(S().proven[c.id]); }).length;
    /* a tick means DONE: every page read, every listing run */
    var readOk = pages > 0 && read >= pages;
    var checks = [
      readOk,
      lst.length ? ran >= lst.length : readOk,
      passed > 0,
      byRetrieval > 0
    ];
    var pr = practiceOf(ref), pIds = pr.predict.concat(pr.fill, pr.bug).map(function (it) { return ref + ":" + it.id; });
    return { pages: pages, read: read, listings: lst.length, ran: ran, tasks: ts.length + pm.length, passed: passed,
      practice: pIds.length, practised: pIds.filter(function (k) { return S().practice[k]; }).length,
      concepts: cs.length, proven: cs.filter(function (c) { return S().proven[c.id]; }).length, checks: checks };
  }
  /* write the derived checks into the shared progress record, only when
     they changed — every Study surface (spine bars, rail %, the ring)
     then reads the same numbers (invariant 26d) */
  function syncChecks(ref) {
    lockMemo = null; /* evidence moved: the next lock read starts afresh */
    if (!lesson(ref)) return;
    var want = evidence(ref).checks;
    var p = store.peekProgress(SID, ref);
    var have = p ? p.check : [false, false, false, false];
    for (var i = 0; i < 4; i++) if (!!have[i] !== !!want[i]) store.setCheck(SID, ref, i, want[i]);
    /* a lesson is under way once it has earned a check or a task has been
       tried — opening a page to look is not progress (16 October 2026) */
    var q = store.peekProgress(SID, ref);
    if ((!q || q.status === "none") && (want.some(Boolean) || tried(ref))) store.setStatus(SID, ref, "started");
  }
  function markPage(ref, i) {
    if (!lesson(ref)) return;
    var e = lessonEv(ref);
    if (e.pages[i]) return;
    e.pages[i] = Date.now();
    store.save();
    syncChecks(ref);
  }
  function markListing(ref, id) {
    if (!lesson(ref) || !id) return;
    var e = lessonEv(ref);
    if (e.listings[id]) return;
    e.listings[id] = Date.now();
    store.save();
    syncChecks(ref);
  }

  /* ---------------- concepts and the skill map ---------------- */
  function prove(ids, by, id, grade) {
    var now = Date.now(), st = S();
    (ids || []).forEach(function (c) {
      if (!concept(c)) return;
      var prev = st.proven[c], first = !prev;
      /* the lesson's fourth check reads ret, so a later proof by a task,
         a kata or practice never takes a retrieval's tick away (it did:
         a Daily 20 overwrote "by" and a finished lesson went back to
         Started, 12 December 2026) */
      var ret = by === "retrieval" ? (retOf(prev) || now) : retOf(prev);
      st.proven[c] = { at: now, by: by, id: id || null, grade: grade || null };
      if (ret) st.proven[c].ret = ret;
      /* a skill's retrieval schedule starts at its first proof: the next
         day in stage 1, two days after it elsewhere */
      if (first) allCards().forEach(function (cd) {
        if ((cd.concepts || []).indexOf(c) === -1 || st.cards[cd.id]) return;
        var d0 = stageOfCard(cd) === 1 ? 1 : 2;
        st.cards[cd.id] = { due: addDays(today(), d0), ivl: d0, ef: 2.5, reps: 0, lapses: 0, last: null, n: 1, grade: null };
      });
    });
  }
  /* COVERED: the lesson's first two checks are earned (every page read,
     every listing run) or its work has passed. Only a covered lesson feeds
     the Daily 20, the frontier and the skill map's "not proven" — a page
     glanced at is not study (16 October 2026) */
  function studied(ref) {
    var ev = evidence(ref);
    return (ev.checks[0] && ev.checks[1]) || ev.passed > 0;
  }
  function tried(ref) {
    return tasksOf(ref).some(function (t) { var r = S().tasks[t.id]; return r && (r.tries || r.passAt); });
  }
  /* one pass per device: the rule above used to call any evidence "Started",
     so a lesson only looked at was marked under way. Put back the ones
     that earned no check and tried no task. */
  function repairStarted() {
    var ui = U();
    if (ui.startedRepair) return 0;
    var n = 0;
    lessons().forEach(function (l) {
      var p = store.peekProgress(SID, l.ref);
      if (!p || p.status !== "started") return;
      if (evidence(l.ref).checks.some(Boolean) || tried(l.ref)) return;
      store.setStatus(SID, l.ref, "none"); n++;
    });
    ui.startedRepair = Date.now();
    store.save();
    return n;
  }
  /* a concept's age band (frame 26·kit): ≤7 · 8–21 · 22–40 · 41+ ·
     studied but not proven · later (its lesson not started) */
  function band(days) { return days == null ? null : days <= 7 ? "b0" : days <= 21 ? "b1" : days <= 40 ? "b2" : "b3"; }
  function skill(id, memo) {
    var c = concept(id);
    if (!c) return null;
    var p = S().proven[id];
    var days = p ? Math.max(0, daysBetween(isoOf(p.at), today())) : null;
    return { id: id, name: c.name, lesson: c.lesson, unit: lesson(c.lesson) ? lesson(c.lesson).unit : null,
      strands: c.strands || (lesson(c.lesson) ? lesson(c.lesson).strands : []),
      proven: p || null, days: days,
      band: p ? band(days) : (memo ? (c.lesson in memo ? memo[c.lesson] : (memo[c.lesson] = studied(c.lesson))) : studied(c.lesson)) ? "np" : "later" };
  }
  function skills() {
    var C = K().CONCEPTS;
    var order = {};
    lessons().forEach(function (l, i) { order[l.ref] = i; });
    var memo = {};
    return Object.keys(C).map(function (id) { return skill(id, memo); }).filter(Boolean).sort(function (a, b) {
      return (order[a.lesson] || 0) - (order[b.lesson] || 0);
    });
  }
  /* what last proved a concept, newest first, from the session ledger */
  function proofsOf(id, n) {
    return KOS.sessions.all().filter(function (e) {
      return e.type === "code" && e.metrics && e.metrics.proved && e.metrics.proved.indexOf(id) !== -1;
    }).sort(function (a, b) { return b.ts - a.ts; }).slice(0, n || 3);
  }

  /* ---------------- tasks ---------------- */
  /* when a task was FINISHED: its first clean pass, else its first pass after
     the answer was opened (`seenPass`; `practisedAt` in an older record),
     which pays and proves nothing but is done all the same (1 January 2027) */
  function finAt(s) { return s ? s.passAt || (s.seenPass > 1 ? s.seenPass : 0) || s.practisedAt || null : null; }
  function taskState(id) {
    var s = S().tasks[id];
    return s ? { tries: s.tries || 0, hints: s.hints || 0, seen: s.seen || null, passAt: s.passAt || null,
      paid: !!s.paid, phonePaid: !!s.phonePaid, lastAt: s.lastAt || null, practisedAt: s.practisedAt || null,
      seenPass: !!(s.seenPass || (s.practisedAt && !s.passAt)), doneAt: finAt(s) }
      : { tries: 0, hints: 0, seen: null, passAt: null, paid: false, phonePaid: false, lastAt: null, practisedAt: null, seenPass: false, doneAt: null };
  }
  function taskRec(id) { var T = S().tasks; return T[id] = obj(T[id]); }
  function openHint(id) {
    var r = taskRec(id), t = task(id), max = t && t.hints ? t.hints.length : 3;
    r.hints = Math.min(max, (r.hints || 0) + 1);
    store.save();
    return r.hints;
  }
  function seeAnswer(id) {
    var r = taskRec(id);
    /* opened AFTER a pass it costs nothing, so nothing is recorded (U5) */
    if (r.passAt || r.seen) return;
    r.seen = Date.now();
    store.save();
  }
  /* the pay a task's pass is worth on this device now, before it happens:
     { pay: {xp, gold, hp}|null, why } — the same rule onSession pays by */
  function quote(id, phone) {
    var t = task(id), s = taskState(id);
    if (!t) return { pay: null, why: "not a task" };
    if (t.bank === "kata" || t.bank === "weekend") return { pay: null, why: t.bank };
    var full = PAY[t.tier] || PAY.core;
    if (s.paid) return { pay: null, why: "already passed", at: s.passAt };
    if (s.seen && !s.passAt) return { pay: null, why: "answer opened", at: s.seen };
    if (phone) {
      if (s.phonePaid) return { pay: null, why: "already passed on a phone", at: s.passAt };
      return { pay: { xp: Math.floor(full.xp / 2), gold: Math.floor(full.gold / 2), hp: PHONE_HP }, phone: true };
    }
    if (s.phonePaid) return { pay: { xp: full.xp - Math.floor(full.xp / 2), gold: full.gold - Math.floor(full.gold / 2), hp: TASK_HP - PHONE_HP }, topup: true };
    return { pay: { xp: full.xp, gold: full.gold, hp: TASK_HP } };
  }
  /* a Check finished: record it, prove, pay once. → { passed, paid, pay, why, at } */
  function recordCheck(id, result, opts) {
    opts = opts || {};
    var t = task(id);
    if (!t) return null;
    var r = taskRec(id);
    r.tries = (r.tries || 0) + 1;
    r.lastAt = Date.now();
    var out = { passed: !!result.passed, paid: false, pay: null, why: null, at: null };
    if (!result.passed) { store.save(); return out; }
    var q = quote(id, !!opts.phone);
    if (q.pay) {
      if (!r.passAt) r.passAt = Date.now();
      if (q.phone) r.phonePaid = true; else r.paid = true;
      prove(t.concepts, "task", id);
      KOS.sessions.log({ type: "code", subject: SID, ref: t.lesson, refs: [SID + ":" + t.lesson],
        metrics: { kind: "task", id: id, tier: t.tier, phone: !!q.phone, topup: !!q.topup, proved: (t.concepts || []).slice() } });
      out.paid = true; out.pay = q.pay; out.phone = !!q.phone;
      syncChecks(t.lesson);
      return out;
    }
    out.why = q.why; out.at = q.at;
    /* a kata or a weekend step proves its skills on its first pass without
       the answer opened and pays nothing; the weekend project pays once,
       when its last step passes (KOS.code.award) */
    /* a weekend step whose answer was opened still COUNTS as passed (12
       December 2026), so the project can go on and finish; it proves no
       skills (they read "studied, not proven"). Before, its pass recorded
       nothing and the project could never finish */
    var seenStep = q.why === "weekend" && !r.passAt && !!r.seen;
    if ((q.why === "kata" || q.why === "weekend") && !r.passAt && (!r.seen || seenStep)) {
      r.passAt = Date.now();
      if (seenStep) r.seenPass = true; else prove(t.concepts, q.why, id);
      var wp = t.wp && K().WEEKEND[t.wp], done = wp && wp.steps.every(function (s) { var x = S().tasks[s]; return x && x.passAt; });
      KOS.sessions.log({ type: "code", subject: SID, ref: t.lesson, metrics: { kind: q.why, id: id, proved: seenStep ? [] : (t.concepts || []).slice() } });
      if (done && !obj(S().weekend[wp.id]).done) {
        S().weekend[wp.id] = Object.assign(obj(S().weekend[wp.id]), { done: Date.now() });
        KOS.sessions.log({ type: "code", subject: SID, ref: t.lesson, metrics: { kind: "weekend", id: wp.id, first: true } });
        out.weekendDone = wp.id;
      }
      syncChecks(t.lesson);
      store.save();
      out.proved = !seenStep; out.seen = seenStep;
      return out;
    }
    /* a pass with the answer opened is practice: logged once a day as
       activity, the skills read "studied, not proven" (frame 26f2 ⑨) */
    if (r.seen && !r.passAt) { out.seen = true; /* an older record keeps its own day */
      if (!r.seenPass) r.seenPass = r.practisedAt || Date.now(); }
    if (out.seen && (!r.practisedAt || isoOf(r.practisedAt) !== today())) {
      r.practisedAt = Date.now();
      KOS.sessions.log({ type: "code", subject: SID, ref: t.lesson, metrics: { kind: "task", id: id, seen: true } });
    }
    store.save();
    return out;
  }
  /* award(metrics) — what a ledger entry pays (the Governor's one call) */
  function award(m) {
    m = m || {};
    if (m.kind === "task" && !m.seen && task(m.id)) {
      var full = PAY[task(m.id).tier] || PAY.core;
      if (m.phone) return { xp: Math.floor(full.xp / 2), gold: Math.floor(full.gold / 2), hp: PHONE_HP };
      if (m.topup) return { xp: full.xp - Math.floor(full.xp / 2), gold: full.gold - Math.floor(full.gold / 2), hp: TASK_HP - PHONE_HP };
      return { xp: full.xp, gold: full.gold, hp: TASK_HP };
    }
    if (m.kind === "retrieval" && m.paid) return { xp: CARD_XP, gold: 0, hp: 0 };
    if (m.kind === "project" && m.first && project(m.id) && project(m.id).reward) {
      var pw = project(m.id).reward;
      return { xp: pw.xp || 0, gold: pw.gold || 0, hp: pw.hp || 0 };
    }
    if (m.kind === "weekend" && m.first && K().WEEKEND[m.id] && K().WEEKEND[m.id].reward) {
      var wr = K().WEEKEND[m.id].reward;
      return { xp: wr.xp || 0, gold: wr.gold || 0, hp: wr.hp || 0 };
    }
    if (m.kind === "capstone" && m.first && capstone(m.id) && capstone(m.id).reward) {
      var rw = capstone(m.id).reward;
      return { xp: rw.xp || 0, gold: rw.gold || 0, hp: rw.hp || 0 };
    }
    return { xp: 0, gold: 0, hp: 0 };
  }

  /* ---------------- capstones (frame 26l) ----------------
     Six steps, all open: quiz · brief & build · rubric · review ·
     write-up · result. The record (synced, keyed by capstone id) holds
     facts only — the quiz's answers, each milestone's last run, the
     self-marked rubric, the review, the write-up and the pass. The build's
     source is a per-device draft like a task's ("cap:<id>"). */
  /* the brief lives inside the build's workspace (review: no turning back
     and forth), so 26l's seven steps are six here */
  var CAP_STEPS = [["quiz", "Closed-book quiz"], ["build", "Brief & build"], ["rubric", "Rubric"],
    ["review", "Kurenai review"], ["writeup", "Write-up"], ["result", "Result"]];
  /* a written capstone: acceptance cases in the app (C1–C3), or a Rider
     project whose validator milestones are its build (C4, `project`) */
  function capstone(id) { var c = K().CAPSTONES[id]; return c && (c.milestones || (c.project && project(c.project))) ? c : null; }
  function capRec(id) { var C = S().capstones; return C[id] = obj(C[id]); }
  function peekCap(id) { return obj(S().capstones[id]); }
  function words(t) { return (String(t || "").match(/[A-Za-z0-9\u00C0-\u024F'’-]+/g) || []).length; }
  function capCases(id) { var c = capstone(id); return c && c.milestones ? c.milestones.reduce(function (a, m) { return a + m.cases.length; }, 0) : 0; }
  /* the quiz: answered once at a time (it can be retaken); under 3 of 5
     recommends the lessons of the first two misses and still opens */
  function answerQuiz(id, answers) {
    var c = capstone(id); if (!c) return null;
    var score = 0, missed = [];
    c.quiz.forEach(function (q, i) { if (answers[i] === q.ans) score++; else missed.push(i); });
    var r = capRec(id);
    r.quiz = { answers: answers.slice(0, c.quiz.length), score: score, at: Date.now() };
    store.save();
    return quizView(id);
  }
  function quizView(id) {
    var c = capstone(id), q = peekCap(id).quiz;
    if (!c || !q) return null;
    var missed = c.quiz.map(function (x, i) { return q.answers[i] === x.ans ? null : i; }).filter(function (i) { return i !== null; });
    var recommend = q.score < 3 ? missed.slice(0, 2).map(function (i) { return c.quiz[i].lesson; }) : [];
    return { score: q.score, total: c.quiz.length, answers: q.answers, missed: missed, recommend: recommend, at: q.at };
  }
  /* one milestone's acceptance run: its pass count, kept with the time */
  function recordMilestone(id, mid, pass, total) {
    var r = capRec(id);
    r.build = obj(r.build);
    r.build[mid] = { pass: pass, total: total, at: Date.now() };
    store.save();
  }
  function buildView(id) {
    var c = capstone(id), b = obj(peekCap(id).build);
    if (!c) return null;
    var pass = 0, total = 0, done = 0;
    if (c.project) {
      /* a Rider capstone: each validator milestone counts once, passed by an
         accepted report (recordReport), never by a click */
      var pv = projectView(c.project);
      var pms = pv.milestones.map(function (m) {
        if (m.passedAt) done++;
        return { id: m.id, title: m.title, pass: m.passedAt ? 1 : 0, total: 1, run: !!(m.passedAt || m.last), done: !!m.passedAt, at: m.passedAt, state: m.state };
      });
      return { milestones: pms, pass: done, total: pms.length, done: done, all: pms.length > 0 && done === pms.length, project: c.project };
    }
    var ms = c.milestones.map(function (m) {
      var x = b[m.id], t = m.cases.length, p = x && x.total === t ? x.pass : 0;
      pass += p; total += t; if (x && p === t) done++;
      return { id: m.id, title: m.title, pass: p, total: t, run: !!x, done: !!x && p === t, at: x ? x.at : null };
    });
    return { milestones: ms, pass: pass, total: total, done: done, all: done === ms.length };
  }
  function setRubric(id, row, n) {
    var c = capstone(id); if (!c) return;
    var rw = c.rubric.filter(function (x) { return x.id === row && !x.auto; })[0]; if (!rw) return;
    var r = capRec(id); r.rubric = obj(r.rubric);
    r.rubric[row] = Math.max(0, Math.min(rw.max, Math.round(n)));
    store.save();
  }
  function rubricView(id) {
    var c = capstone(id), b = buildView(id), marks = obj(peekCap(id).rubric);
    if (!c) return null;
    var total = 0, max = 0, marked = true;
    var rows = c.rubric.map(function (rw) {
      var v = rw.auto ? Math.round(rw.max * (b.total ? b.pass / b.total : 0)) : typeof marks[rw.id] === "number" ? marks[rw.id] : null;
      if (v === null) marked = false; else total += v;
      max += rw.max;
      return { id: rw.id, title: rw.title, auto: !!rw.auto, max: rw.max, value: v, guide: rw.guide || null };
    });
    return { rows: rows, total: total, max: max, marked: marked };
  }
  function setWriteup(id, text) {
    var r = capRec(id);
    r.writeup = { text: String(text || "").slice(0, 8000), at: Date.now() };
    store.save();
  }
  /* the review: not asked · received · skipped (sending is transient) */
  function setReview(id, o) {
    var r = capRec(id);
    r.review = { state: o.state === "received" ? "received" : "skipped", text: o.state === "received" ? String(o.text || "").slice(0, 6000) : "",
      sent: o.sent || null, at: Date.now() };
    store.save();
  }
  /* where a capstone stands, step by step; ready = the pass conditions */
  function capView(id) {
    var c = capstone(id); if (!c) return null;
    var rec = peekCap(id), b = buildView(id), rb = rubricView(id), q = quizView(id);
    var wu = rec.writeup ? rec.writeup.text : "", wn = words(wu);
    var done = {
      quiz: !!q, build: b.all, rubric: rb.marked && b.all,
      review: !!(rec.review && rec.review.state), writeup: wn >= (c.writeupMin || 40), result: !!rec.passAt
    };
    var missing = [];
    if (!b.all) missing.push({ step: "build", text: (b.milestones.length - b.done) + " of " + b.milestones.length + " milestones " + (c.project ? "still to pass in a validation report" : "still failing their acceptance tests") });
    if (!rb.marked) missing.push({ step: "rubric", text: "the rubric's self-marked rows" });
    if (wn < (c.writeupMin || 40)) missing.push({ step: "writeup", text: "a write-up of at least " + (c.writeupMin || 40) + " words (" + wn + " so far)" });
    return { id: id, spec: c, steps: CAP_STEPS.map(function (s) { return { id: s[0], title: s[1], done: done[s[0]] }; }),
      quiz: q, build: b, rubric: rb, review: rec.review || null, writeup: { text: wu, words: wn, at: rec.writeup ? rec.writeup.at : null },
      ready: !missing.length, missing: missing, passAt: rec.passAt || null, paid: !!rec.paid };
  }
  /* submit at the Result step: passes once the conditions hold, and pays
     once ever (a later resubmission records nothing new) */
  function submitCapstone(id) {
    var v = capView(id); if (!v) return null;
    if (v.passAt) return { passed: true, paid: false, why: "already passed", at: v.passAt };
    if (!v.ready) return { passed: false, missing: v.missing };
    var r = capRec(id);
    r.passAt = Date.now();
    var first = !r.paid;
    r.paid = true;
    var c = v.spec, refs = [];
    lessons().forEach(function (l) { if (c.track ? l.track === c.track : !l.track && l.stage === c.stage) refs.push(SID + ":" + l.ref); });
    KOS.sessions.log({ type: "code", subject: SID, ref: refs.length ? refs[refs.length - 1].slice(SID.length + 1) : null,
      metrics: { kind: "capstone", id: id, first: first, rubric: v.rubric.total, max: v.rubric.max } });
    return { passed: true, paid: first, pay: first ? award({ kind: "capstone", id: id, first: true }) : null, at: r.passAt };
  }
  /* a stage's capstone on the path: passed · next (its stage is where you
     are, or done) · later */
  function capStage(id) {
    var c = K().CAPSTONES[id], rec = peekCap(id);
    if (rec.passAt) return "passed";
    var stg = (K().STAGES || []).filter(function (x) { return x.capstone === id; })[0];
    if (!stg || !capstone(id)) return "later";
    /* lit only once every lesson of its stage's units is finished — read,
       run and a task passed (12 December 2026: it lit as soon as the
       stage began). The fourth check, a retrieval, comes days later and
       never holds a capstone back; a capstone is still never locked */
    var ls = lessons().filter(function (l) { return stg.units.indexOf(l.unit) !== -1; });
    var finished = ls.length > 0 && ls.every(function (l) { var c = evidence(l.ref).checks; return c[0] && c[1] && c[2]; });
    return finished ? "next" : "later";
  }

  /* ---------------- Rider projects (docs/code-plan.md §9, frames 26m–26n) ----------------
     The record (synced, keyed by project id) holds facts only: when this
     device first exported it, every imported report's EVIDENCE (keyed by the
     report file's SHA-256, so the same report twice changes nothing), and
     each milestone's first pass. A report never writes progress directly:
     recordReport() is the one gate (normaliseEvidence), a practice-only
     report (shipped tests changed) marks nothing, a passed milestone stays
     passed, and the project pays its reward once, when every milestone has
     passed at any evidence level. */
  function project(id) { return (K().PROJECTS || {})[id] || null; }
  function projects() { var P = K().PROJECTS || {}; return Object.keys(P).map(function (k) { return P[k]; }); }
  function projRec(id) { var P = S().projects; var r = P[id] = obj(P[id]); r.reports = obj(r.reports); r.passed = obj(r.passed); return r; }
  function peekProj(id) { var r = obj(S().projects[id]); return { exportedAt: r.exportedAt || null, reports: obj(r.reports), passed: obj(r.passed), payAt: r.payAt || null }; }
  function projectMilestonesOf(ref) {
    var out = [];
    projects().forEach(function (p) { (p.milestones || []).forEach(function (m) { if ((m.lessons || []).indexOf(ref) >= 0) out.push({ project: p.id, id: m.id }); }); });
    return out;
  }
  function noteExport(id) { var r = projRec(id); if (!r.exportedAt) { r.exportedAt = Date.now(); store.save(); } return r.exportedAt; }
  var cap = function (s, n) { s = s == null ? "" : String(s); return s.length > n ? s.slice(0, n) + "…" : s; };
  /* a checked report (KOS.codeProject.check) → the evidence record stored */
  function normaliseEvidence(rep, o) {
    o = o || {};
    var st = function (id) { return (rep.steps || []).filter(function (x) { return x && x.id === id; })[0] || null; };
    var b = st("build"), t = st("test");
    return {
      sha: String(o.sha || ""), importedAt: o.at || Date.now(), finishedAt: Date.parse(rep.finishedAt) || null,
      level: o.level === "ci" ? "ci" : "self", practice: !!o.practice, mismatched: (o.mismatched || []).slice(0, 20).map(function (x) { return cap(x, 200); }),
      sdk: cap(rep.env && rep.env.sdk, 40), os: cap(rep.env && rep.env.os, 80), arch: cap(rep.env && rep.env.arch, 20),
      validator: cap(rep.validator && rep.validator.version, 20), scaffold: (rep.project && rep.project.scaffoldVersion) | 0,
      commit: rep.source && rep.source.gitCommit ? cap(rep.source.gitCommit, 64) : null, dirty: !!(rep.source && rep.source.dirty), tree: cap(rep.source && rep.source.treeSha256, 64),
      build: b ? { ran: !!b.ran, exit: b.exit == null ? null : b.exit | 0, errors: b.errors | 0, warnings: b.warnings | 0 } : null,
      tests: t ? { ran: !!t.ran, passed: t.passed | 0, failed: t.failed | 0 } : null,
      milestones: (rep.milestones || []).map(function (m) { return { id: cap(m.id, 20), ok: !!m.ok, checks: (m.checks || []).slice(0, 12).map(function (c) { return { type: cap(c.type, 20), ok: !!c.ok, note: cap(c.note, 200) }; }) }; }),
      failures: (rep.failures || []).slice(0, 10).map(function (f) { return { what: cap(f.test || f.build || f.run || "", 200), message: cap(f.message, 300) }; })
    };
  }
  function recordReport(id, rep, o) {
    var p = project(id);
    if (!p) return { ok: false, why: "unknown project" };
    var ev = normaliseEvidence(rep, o), r = projRec(id);
    if (!ev.sha || r.reports[ev.sha]) return { ok: false, duplicate: true, at: r.reports[ev.sha] && r.reports[ev.sha].importedAt };
    r.reports[ev.sha] = ev;
    /* the newest 30 reports are kept; passes are never taken back */
    var keys = Object.keys(r.reports);
    if (keys.length > 30) keys.sort(function (a, b) { return r.reports[a].importedAt - r.reports[b].importedAt; }).slice(0, keys.length - 30).forEach(function (k) { delete r.reports[k]; });
    var newly = [];
    if (!ev.practice) ev.milestones.forEach(function (m) {
      if (m.ok && !r.passed[m.id] && p.milestones.some(function (x) { return x.id === m.id; })) { r.passed[m.id] = ev.importedAt; newly.push(m.id); }
    });
    /* a milestone passed proves its lessons' concepts, which starts their
       retrieval schedules, as a task's pass does */
    newly.forEach(function (mid) {
      var m = p.milestones.filter(function (x) { return x.id === mid; })[0];
      (m.lessons || []).forEach(function (l) { prove(conceptsOf(l).map(function (c) { return c.id; }), "project", id + ":" + mid); });
    });
    store.save();
    var refs = [];
    p.milestones.forEach(function (m) { (m.lessons || []).forEach(function (l) { if (refs.indexOf(l) < 0) refs.push(l); }); });
    refs.forEach(syncChecks);
    var all = p.milestones.every(function (m) { return r.passed[m.id]; }), pay = null;
    /* a capstone's project pays nothing of its own: the capstone pays */
    if (all && !r.payAt && p.reward) {
      r.payAt = Date.now();
      store.save();
      KOS.sessions.log({ type: "code", subject: SID, ref: refs[refs.length - 1] || null, refs: refs.map(function (l) { return SID + ":" + l; }),
        metrics: { kind: "project", id: id, first: true, level: ev.level } });
      pay = award({ kind: "project", id: id, first: true });
    }
    return { ok: true, newly: newly, all: all, pay: pay, practice: ev.practice, evidence: ev };
  }
  /* the hub's facts: each milestone's state and the level that passed it */
  function projectView(id) {
    var p = project(id);
    if (!p) return null;
    var r = peekProj(id);
    var reps = Object.keys(r.reports).map(function (k) { return r.reports[k]; }).sort(function (a, b) { return b.importedAt - a.importedAt; });
    var last = reps[0] || null;
    var ms = p.milestones.map(function (m) {
      /* the strongest evidence that passed it: a CI run beats a self-run */
      var passing = r.passed[m.id] ? reps.filter(function (e) { return !e.practice && e.milestones.some(function (x) { return x.id === m.id && x.ok; }); }) : [];
      var by = passing.filter(function (e) { return e.level === "ci"; }).pop() || passing.pop() || null;
      var cur = last ? (last.milestones.filter(function (x) { return x.id === m.id; })[0] || null) : null;
      return { id: m.id, title: m.title, passedAt: r.passed[m.id] || null, level: by ? by.level : null, last: cur, state: r.passed[m.id] ? "passed" : cur ? (cur.ok ? "passed-practice" : "failing") : "open" };
    });
    return { spec: p, exportedAt: r.exportedAt, reports: reps, last: last, milestones: ms,
      done: ms.filter(function (m) { return m.passedAt; }).length, total: ms.length, payAt: r.payAt };
  }

  /* ---------------- drafts (per device) ---------------- */
  function draft(key) { var d = U().drafts[key]; return d && typeof d.src === "string" ? d.src : null; }
  function setDraft(key, src) {
    var d = U().drafts;
    if (src == null) delete d[key];
    else d[key] = { src: String(src).slice(0, 20000), at: Date.now() };
    /* the newest 80 drafts are kept */
    var keys = Object.keys(d);
    if (keys.length > 80) keys.sort(function (a, b) { return d[a].at - d[b].at; }).slice(0, keys.length - 80).forEach(function (k) { delete d[k]; });
    store.save();
  }

  /* ---------------- retrieval ---------------- */
  /* the stage of a card's lesson (1, 2, "B", 3 or 4) */
  function stageOfCard(cd) { var l = cd && lesson(cd.lesson); return l ? l.stage : null; }
  /* EARLY STAGES COME BACK SOONER (12 December 2026). Stage 1's and 2's
     lessons are short, so a first-try pass grades Easy and FSRS sent the
     card away for weeks while the skill was still new. Their interval is
     capped by how many times in a row the card has passed. The cap only
     ever shortens (as the exam cap does, invariant 111a); the memory
     itself is FSRS's */
  var EARLY_CAP = { 1: [2, 4, 7, 14, 21], 2: [3, 6, 12, 21, 30] };
  function earlyCap(cd, reps) {
    var L = EARLY_CAP[stageOfCard(cd)];
    return L ? L[Math.min(L.length, Math.max(1, reps || 0)) - 1] : null;
  }
  /* at boot: a card scheduled before the cap comes forward to it (only
     ever earlier; a card never answered keeps its first date) */
  /* a card added after its skill was proven (the 11 December cards) was
     never scheduled, so its lesson never got the fourth check: schedule it
     as a first proof would have. Idempotent; never re-dates a card */
  function scheduleMissed() {
    var st = S(), n = 0;
    Object.keys(K().CARDS).forEach(function (id) {
      var cd = card(id);
      if (st.cards[id]) return;
      var at = (cd.concepts || []).map(function (c) { return st.proven[c] && st.proven[c].at; }).filter(Boolean).sort()[0];
      if (!at) return;
      var d0 = stageOfCard(cd) === 1 ? 1 : 2;
      st.cards[id] = { due: addDays(isoOf(at), d0), ivl: d0, ef: 2.5, reps: 0, lapses: 0, last: null, n: 1, grade: null };
      n++;
    });
    if (n) store.save();
    return n;
  }
  function capEarly() {
    var cards = S().cards || {}, n = 0;
    Object.keys(cards).forEach(function (id) {
      var s = cards[id], cap = s && s.last ? earlyCap(card(id), s.reps) : null;
      if (!cap || !s.due || s.due <= addDays(s.last, cap)) return;
      s.due = addDays(s.last, cap); s.ivl = cap; n++;
    });
    if (n) store.save();
    return n;
  }
  /* the two passes above read the cards and concepts: at boot from the
     boot index's stubs (their lesson and concepts are all they need), and
     once more when the Code content bundle loads. Both are idempotent */
  function afterContent() {
    var run = function () { restoreRetrieval(); scheduleMissed(); capEarly(); };
    run();
    if (KOS.lazy && KOS.lazy.on && !(KOS.lazy.ready && KOS.lazy.ready("content-code"))) KOS.lazy.on(function (name) { if (name === "content-code") run(); });
  }
  function hash(s) { var x = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; }
  function rng(seed) { var st = seed || 1; return function (k) { st ^= st << 13; st >>>= 0; st ^= st >>> 17; st ^= st << 5; st >>>= 0; return k ? st % k : st / 4294967296; }; }
  function variation(cardId, n) {
    var cd = card(cardId);
    if (!cd || typeof cd.vary !== "function") return null;
    var v = cd.vary(rng(hash(cardId + ":" + n) || 7), n);
    return Object.assign({ n: n, label: cd.title }, v);
  }
  function cardRow(id) {
    var cd = card(id), s = S().cards[id];
    if (!cd || !s) return null;
    var p = (cd.concepts || []).map(function (c) { return S().proven[c]; }).filter(Boolean)
      .sort(function (a, b) { return b.at - a.at; })[0];
    var days = p ? Math.max(0, daysBetween(isoOf(p.at), today())) : null;
    return { id: id, title: cd.title, unit: lesson(cd.lesson) ? lesson(cd.lesson).unit : null, lesson: cd.lesson,
      due: s.due, overdue: daysBetween(s.due, today()), days: days, lapses: s.lapses || 0, grade: s.grade,
      n: s.n || 1, ivl: s.ivl || 0, reps: s.reps || 0, kind: cd.kind || "write" };
  }
  /* due today, oldest proof first, then the ones you found hard */
  function dueCards(at) {
    var t = at || today();
    return Object.keys(S().cards).map(cardRow).filter(function (r) { return r && r.due <= t; })
      .sort(function (a, b) {
        var sa = (a.days || 0) * (1 + 0.5 * a.lapses) + (a.grade === "hard" ? 5 : 0);
        var sb = (b.days || 0) * (1 + 0.5 * b.lapses) + (b.grade === "hard" ? 5 : 0);
        return sb - sa || (a.id < b.id ? -1 : 1);
      });
  }
  function nextDue() {
    var t = today();
    return Object.keys(S().cards).map(function (id) { return S().cards[id].due; })
      .filter(function (d) { return d > t; }).sort()[0] || null;
  }
  function rewardsToday() {
    var t = today();
    return KOS.sessions.all().filter(function (e) {
      return e.date === t && e.type === "code" && e.metrics && e.metrics.kind === "retrieval" && e.metrics.paid;
    }).length;
  }
  /* derived, never self-reported (frame 26h): a hint grades it Hard;
     a first-try pass with no hint is Easy inside 3 minutes, Good after */
  function grade(o) {
    if (!o.passed) return "again";
    if (o.hint || o.tries >= 3) return "hard";
    if (o.tries === 1 && (o.secs || 0) <= 180) return "easy";
    return "good";
  }
  /* the schedule is FSRS (roadmap 5.6): the same core as the flashcards,
     the derived grade as its 1–4. An Again waits the forget interval
     rather than staying due today, because no session requeues a Code
     card. A card from before the switch converts from its ease and
     interval (KOS.fsrs.recordMemory), so its due date never moved. */
  var GRADE_NUM = { again: 1, hard: 2, good: 3, easy: 4 };
  function r4(v) { return Math.round(v * 1e4) / 1e4; }
  function schedule(s, g, id) {
    var t = today();
    var before = KOS.fsrs.recordMemory(s, KOS.srs.weights());
    var el = s.last ? Math.max(0, daysBetween(s.last, t)) : 0;
    var nx = KOS.fsrs.schedule(before, GRADE_NUM[g], el, { retention: KOS.srs.retention(), seed: "code:" + id + "|" + t, w: KOS.srs.weights() });
    if (g === "again") { s.lapses = (s.lapses || 0) + 1; s.reps = 0; }
    else s.reps = (s.reps || 0) + 1;
    var ivl = nx.ivl, cap = g === "again" ? null : earlyCap(card(id), s.reps);
    if (cap && ivl > cap) ivl = cap;
    s.s = r4(nx.s); s.d = r4(nx.d); s.ivl = ivl;
    s.last = t; s.fl = t; s.due = addDays(t, ivl); s.grade = g;
    s.n = (s.n || 1) + 1;
    if (KOS.reviewLog && KOS.reviewLog.available()) {
      KOS.reviewLog.add({ key: "code:" + id, ts: Date.now(), day: t, g: GRADE_NUM[g], el: el,
        s0: before ? before.s : null, d0: before ? before.d : null, s1: s.s, d1: s.d, ivl: s.ivl, src: "code" });
    }
    return s;
  }
  /* the switch, persisted at boot like the flashcards' (KOS.srs.migrate) */
  function migrateCards() {
    var cards = S().cards || {}, n = 0;
    Object.keys(cards).forEach(function (id) {
      var c = cards[id];
      if (!c || !c.last || (c.s > 0 && c.d > 0 && c.fl === c.last)) return;
      var mem = KOS.fsrs.recordMemory(c, KOS.srs.weights());
      if (!mem) return;
      c.s = r4(mem.s); c.d = r4(mem.d); c.fl = c.last;
      n++;
    });
    if (n) store.save();
    return n;
  }
  /* a card answered: o = { passed, tries, hint, secs } → outcome */
  function recordCard(id, o) {
    var cd = card(id), st = S();
    if (!cd) return null;
    var s = st.cards[id] = obj(st.cards[id]);
    if (!s.due) Object.assign(s, { due: today(), ivl: 2, ef: 2.5, reps: 0, lapses: 0, n: 1 });
    var g = grade(o);
    schedule(s, g, id);
    var paid = false, capped = false;
    if (g !== "again") {
      if (rewardsToday() < CARD_CAP) paid = true; else capped = true;
      prove(cd.concepts, "retrieval", id, g);
    }
    KOS.sessions.log({ type: "code", subject: SID, ref: cd.lesson, metrics: { kind: "retrieval", id: id, grade: g,
      paid: paid, proved: g !== "again" ? (cd.concepts || []).slice() : [] } });
    (cd.concepts || []).forEach(function (c) { var c0 = concept(c); if (c0) syncChecks(c0.lesson); });
    store.save();
    return { grade: g, next: s.due, ivl: s.ivl, paid: paid, capped: capped, pay: paid ? { xp: CARD_XP, gold: 0, hp: 0 } : null,
      today: rewardsToday(), cap: CARD_CAP };
  }

  /* ---------------- lesson practice (proves, never pays) ---------------- */
  function recordPractice(ref, key, concepts) {
    var st = S();
    var k = ref + ":" + key;
    var first = !st.practice[k];
    st.practice[k] = Date.now();
    prove(concepts && concepts.length ? concepts : conceptsOf(ref).map(function (c) { return c.id; }).slice(0, 2), "practice", k);
    if (first) KOS.sessions.log({ type: "code", subject: SID, ref: ref, metrics: { kind: "practice", id: k, proved: (concepts || []).slice() } });
    store.save();
    syncChecks(ref);
    if (typeof window.CustomEvent === "function") document.dispatchEvent(new window.CustomEvent("kos:code-evidence", { detail: { ref: ref } }));
  }

  /* ---------------- katas: five quick questions against the clock ----------------
     Drawn from the practice (predict, fill the gap, find the bug) of the
     lessons already COVERED, mixed across lessons and kinds, seeded by the
     date and how many were run today so each run differs. A kata proves
     what its questions prove (lesson practice) and pays nothing. */
  var KATA_N = 5;
  function kataPool() {
    var out = [];
    lessons().forEach(function (l) {
      if (!studied(l.ref)) return;
      var p = practiceOf(l.ref);
      ["predict", "fill", "bug"].forEach(function (k) { p[k].forEach(function (it) { if (it && it.id) out.push({ ref: l.ref, kind: k, item: it }); }); });
    });
    return out;
  }
  function katasOn(day) { var K2 = S().katas; return Object.keys(K2).filter(function (k) { return isoOf(K2[k].at) === day; }).length; }
  function kataDraw(day) {
    day = day || today();
    var pool = kataPool();
    if (!pool.length) return [];
    var r = rng(hash("kata:" + day + ":" + katasOn(day)) || 7);
    /* shuffle, then take one per lesson first so a run mixes lessons */
    for (var i = pool.length - 1; i > 0; i--) { var j = r(i + 1), t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
    var pick = [], seen = {};
    pool.forEach(function (x) { if (pick.length < KATA_N && !seen[x.ref]) { seen[x.ref] = 1; pick.push(x); } });
    pool.forEach(function (x) { if (pick.length < KATA_N && pick.indexOf(x) < 0) pick.push(x); });
    return pick;
  }
  function recordKata(res) {
    var id = "k" + Date.now().toString(36);
    S().katas[id] = { at: Date.now(), right: res.right | 0, total: res.total | 0, secs: Math.max(0, res.secs | 0), refs: (res.refs || []).slice(0, KATA_N) };
    KOS.sessions.log({ type: "code", subject: SID, ref: (res.refs || [])[0], dur: Math.max(0, res.secs | 0),
      metrics: { kind: "kata", id: id, right: res.right | 0, total: res.total | 0 } });
    store.save();
    return id;
  }
  function katas() {
    var K2 = S().katas;
    return Object.keys(K2).map(function (k) { return Object.assign({ id: k }, K2[k]); }).sort(function (a, b) { return b.at - a.at; });
  }

  /* ---------------- For the computer ---------------- */
  function saveLater(kind, id, ref) {
    S().later[kind + ":" + id] = { kind: kind, id: id, ref: ref || null, at: Date.now() };
    store.save();
  }
  function dropLater(key) { delete S().later[key]; store.save(); }
  function laterList() {
    var L = S().later;
    return Object.keys(L).map(function (k) { return Object.assign({ key: k }, L[k]); })
      .sort(function (a, b) { return b.at - a.at; });
  }
  function isLater(kind, id) { return !!S().later[kind + ":" + id]; }

  /* ---------------- the day's plan (computed, never stored) ---------------- */
  /* frontier = concepts of studied lessons not yet proven. A task is
     eligible when it was not passed BEFORE today (so the pick holds all
     day, and reads Done once passed), its lesson has content, and it
     practises something; it scores 3 per frontier concept, +2 for the
     wanted tier, +2 when it mixes an earlier unit. Ties break by a hash of
     the date, so the plan is the same on every device. */
  /* o.another (12 December 2026): once the day's task is passed, "Do
     another Daily 20" asks for the next best one — the same ranking with
     every passed task out. Computed like the day's pick, never stored */
  function planDay(at, o) {
    var day = at || today();
    var st = S();
    var another = !!(o && o.another);
    var fin = function (t) { return finAt(st.tasks[t.id]); }, finOn = function (t) { var a = fin(t); return !!a && isoOf(a) === day; };
    var passedBefore = function (t) { var a = fin(t); return !!(a && (another || isoOf(a) < day)); };
    var frontier = {};
    lessons().forEach(function (l) {
      if (!studied(l.ref)) return;
      conceptsOf(l.ref).forEach(function (c) { if (!st.proven[c.id] || isoOf(st.proven[c.id].at) >= day) frontier[c.id] = true; });
    });
    var recent = allTasks().filter(function (t) { var s = st.tasks[t.id]; return s && s.passAt; })
      .sort(function (a, b) { return st.tasks[b.id].passAt - st.tasks[a.id].passAt; }).slice(0, 3);
    var tierWant = recent.length >= 3 && recent.every(function (t) { return !st.tasks[t.id].hints; }) ? "stretch"
      : recent.length ? "core" : "warm-up";
    var order = {};
    lessons().forEach(function (l, i) { order[l.ref] = i; });
    /* the Daily 20 bank first (11 December 2026): its own tasks, apart from
       the lessons', whose skills all come from covered lessons; newest and
       rustiest skills first. Lesson tasks only once the bank's are passed */
    var known = {};
    lessons().forEach(function (l) { if (studied(l.ref)) conceptsOf(l.ref).forEach(function (c) { known[c.id] = true; }); });
    var bank = bankTasks("daily").filter(function (t) {
      return (t.concepts || []).length && (t.concepts || []).concat(t.requires || []).every(function (c) { return known[c]; });
    });
    /* the day's pick, once passed, holds all day: the FIRST bank task passed
       today, so an extra one ("Do another Daily 20") never takes its place */
    var bt = another ? null : bank.filter(finOn).sort(function (a, b) { return fin(a) - fin(b); })[0];
    if (!bt) {
      var bp = bank.filter(function (t) { return !passedBefore(t); });
      var rusty = function (c) { var p = st.proven[c]; return p && (Date.parse(day) - p.at) / DAY > 14 ? 1 : 0; };
      bt = bp.map(function (t) {
        var fr = t.concepts.filter(function (c) { return frontier[c]; }).length, ru = t.concepts.filter(rusty).length;
        return { t: t, s: 3 * fr + 2 * ru + (t.tier === tierWant ? 2 : 0), tie: hash(hash(day) + ":" + t.id) };
      }).sort(function (a, b) { return b.s - a.s || a.tie - b.tie; }).map(function (x) { return x.t; })[0];
    }
    if (bt) {
      var bc = bt.concepts.map(concept).filter(Boolean)[0];
      var newSkill = bt.concepts.some(function (c) { return frontier[c]; });
      return { task: bt, bank: true, another: another, tier: bt.tier, minutes: bt.minutes || 20, review: reviewWeek(day),
        done: finOn(bt),
        why: newSkill ? "Practice for " + (bc ? bc.name : "a new skill") + ", from what you've studied." : "Keeps " + (bc ? bc.name : "a skill") + " fresh, from what you've studied." };
    }
    var cands = allTasks().filter(function (t) { return lesson(t.lesson) && !passedBefore(t) && !t.retrievalOnly; });
    /* only what has been covered: a lesson read and run through, never one
       ahead of where the learner is */
    var pool = cands.filter(function (t) { return studied(t.lesson); });
    /* caughtUp: every task for what is covered is passed, bank first */
    var caught = Object.keys(known).length > 0;
    if (!pool.length) {
      /* the desk's own current lesson, so the two never name different ones (304) */
      var cl = stats().current;
      var next = cl && hasLesson(cl.ref) && !studied(cl.ref) ? cl : lessons().filter(function (l) { return !studied(l.ref) && hasLesson(l.ref); })[0] || null;
      return { task: null, lesson: next, done: false, review: false, caughtUp: caught,
        why: caught ? "You've passed every task for what you've covered." + (next ? " Cover " + next.ref + " next for more." : "")
          : next ? "The Daily 20 practises lessons you've covered. Read every page of " + next.ref + " and run its listings to unlock it." : "" };
    }
    var seed = hash(day);
    var best = pool.map(function (t) {
      var fr = (t.concepts || []).filter(function (c) { return frontier[c]; }).length;
      var unitIdx = lesson(t.lesson).unitIdx;
      var mixes = (t.requires || []).some(function (c) { var cc = concept(c); return cc && lesson(cc.lesson) && lesson(cc.lesson).unitIdx < unitIdx; });
      var score = 3 * fr + (t.tier === tierWant ? 2 : 0) + (mixes ? 2 : 0) - order[t.lesson] * 0.01;
      return { t: t, score: score, fr: fr, tie: hash(seed + ":" + t.id) };
    }).sort(function (a, b) { return b.score - a.score || a.tie - b.tie; })[0];
    var t = best.t;
    var why;
    var c0 = (t.concepts || []).map(concept).filter(Boolean)[0];
    if (best.fr) why = "You studied " + t.lesson + " and haven't proven " + (c0 ? c0.name : "it") + " in code yet.";
    else why = "Practice for " + t.lesson + ", the newest lesson you studied.";
    if (bank.length) why = "Every Daily 20 task you can do is passed, so today is one of " + t.lesson + "'s own tasks.";
    return { task: t, why: why, another: another, caughtUp: bank.length > 0, done: finOn(t), tier: t.tier,
      minutes: t.minutes || 20, review: reviewWeek(day) };
  }
  /* ---------------- weekend projects (11 December 2026) ----------------
     1–2 hours in the app, one for each stretch of the core path: a brief,
     steps that are tasks (bank "weekend"), hints and a reflection. Open
     once every lesson of its unit is covered; done when every step passed */
  function weekend(id) { return K().WEEKEND[id] || null; }
  function weekendList() { var W = K().WEEKEND; return Object.keys(W).map(function (id) { return W[id]; }); }
  /* SKILL-GATED (12 December 2026): a project opens once its own lesson
     (`lesson`, where it sits in its unit — mid-unit or the unit's end) and
     the lesson of every skill its steps use or require are covered, so
     there is one ready part-way through a unit, not only at its end.
     opensAfter names the furthest lesson still to cover */
  function lessonOrder() { var o = {}; lessons().forEach(function (l, i) { o[l.ref] = i; }); return o; }
  function weekendView(id, order) {
    var w = weekend(id); if (!w) return null;
    var st = S(), rec = obj(st.weekend[id]), o = order || lessonOrder();
    var refs = {};
    refs[w.lesson] = true;
    w.steps.forEach(function (sid) {
      var t = task(sid);
      ((t && t.concepts) || []).concat((t && t.requires) || []).forEach(function (c) { var cc = concept(c); if (cc) refs[cc.lesson] = true; });
    });
    var all = Object.keys(refs).sort(function (a, b) { return (o[a] || 0) - (o[b] || 0); });
    var missing = all.filter(function (r) { return !studied(r); });
    return { id: id, title: w.title, unit: w.unit, lesson: w.lesson, rank: o[w.lesson] || 0,
      newest: o[all[all.length - 1]] || 0, open: !missing.length, missing: missing, opensAfter: missing[missing.length - 1] || null,
      passed: w.steps.filter(function (s) { var x = st.tasks[s]; return x && x.passAt; }).length, total: w.steps.length,
      done: rec.done || null, note: rec.note || "" };
  }
  /* every project in course order (by its own lesson) */
  function weekendViews() {
    var o = lessonOrder();
    return weekendList().map(function (w) { return weekendView(w.id, o); }).sort(function (a, b) { return a.rank - b.rank || (a.id < b.id ? -1 : 1); });
  }
  /* the weekend's pick, computed, never stored: one under way first, then
     the ready one that uses the newest skills, else the next to open */
  function weekendNext() {
    var v = weekendViews();
    var live = v.filter(function (x) { return x.open && !x.done; });
    var going = live.filter(function (x) { return x.passed > 0; }).sort(function (a, b) { return b.newest - a.newest; });
    var ready = live.filter(function (x) { return !x.passed; }).sort(function (a, b) { return b.newest - a.newest || a.rank - b.rank; });
    return going[0] || ready[0] || v.filter(function (x) { return !x.open; })[0] || null;
  }
  function weekendReady() { return weekendViews().filter(function (x) { return x.open && !x.done; }).length; }
  function weekendNote(id, text) {
    var W = S().weekend;
    W[id] = Object.assign(obj(W[id]), { note: String(text || "").slice(0, 4000), noteAt: Date.now() });
    store.save();
  }
  /* every fourth week draws from earlier units — once there are units to
     review (three started) */
  function reviewWeek(day) {
    var started = {};
    lessons().forEach(function (l) { if (studied(l.ref)) started[l.unit] = true; });
    if (Object.keys(started).length < 3) return false;
    var d = new Date(day + "T12:00:00");
    var wk = Math.floor((d - new Date(d.getFullYear(), 0, 1)) / (7 * DAY));
    return wk % 4 === 3;
  }

  /* ---------------- the desk's figures ---------------- */
  function stats() {
    var ls = coreLessons();
    var done = 0, touched = 0;
    var strand = { L: [0, 0], E: [0, 0], S: [0, 0] };
    ls.forEach(function (l) {
      var p = store.peekProgress(SID, l.ref);
      var pct = !p ? 0 : p.status === "done" ? 100 : p.check.filter(Boolean).length * 25;
      if (p && p.status === "done") done++;
      if (p && p.status && p.status !== "none") touched++;
      (l.strands || []).forEach(function (k) { if (strand[k]) { strand[k][0] += pct; strand[k][1]++; } });
    });
    var st = S();
    var attempted = Object.keys(st.tasks).filter(function (id) { return task(id) && (st.tasks[id].tries || 0) > 0; });
    var passed = attempted.filter(function (id) { return st.tasks[id].passAt; });
    /* CO-06: where to continue is COVERAGE, not completion — the fourth check (a retrieval)
       comes days later and waits on the Retrieval card, so the first released lesson not yet
       studied (KOS.code.studied); then the first not done; then the last */
    var notDone = function (l) { var p = store.peekProgress(SID, l.ref); return !p || p.status !== "done"; };
    /* never a lesson in a locked unit (invariant 2): then the first open
       lesson still to finish, which is what unlocks it */
    var current = ls.filter(function (l) { return notDone(l) && hasLesson(l.ref) && !studied(l.ref) && !isLocked(l.ref); })[0] ||
      ls.filter(function (l) { return hasLesson(l.ref) && !isLocked(l.ref) && lessonMissing(l.ref).length; })[0] ||
      ls.filter(notDone)[0] || ls[ls.length - 1];
    /* CO-32: tasks passed OF the tasks there are in the released core lessons, as its neighbours */
    var coreTasks = [];
    ls.forEach(function (l) { if (hasLesson(l.ref)) tasksOf(l.ref).forEach(function (t) { coreTasks.push(t.id); }); });
    var corePassed = coreTasks.filter(function (id) { var r = st.tasks[id]; return r && r.passAt; }).length;
    return {
      lessons: ls.length, done: done, touched: touched,
      strands: { L: strand.L[1] ? Math.round(strand.L[0] / strand.L[1]) : 0,
                 E: strand.E[1] ? Math.round(strand.E[0] / strand.E[1]) : 0,
                 S: strand.S[1] ? Math.round(strand.S[0] / strand.S[1]) : 0 },
      tasksPassed: passed.length, tasksTried: attempted.length, coreTasks: coreTasks.length, coreTasksPassed: corePassed,
      skillsProven: Object.keys(st.proven).filter(function (c) { return concept(c); }).length,
      due: dueCards().length,
      current: current || null,
      capstones: Object.keys(K().CAPSTONES || {}).filter(function (id) { return obj(st.capstones)[id] && st.capstones[id].passAt; }).length,
      capstonesTotal: Object.keys(K().CAPSTONES || {}).length
    };
  }
  /* a unit's stage-path state: done · current · later (dashed) */
  /* a unit is RELEASED once its lessons ship; the units after it are on
     the path but not written yet, and say so ("Coming later") */
  function released(ref) { return lessons().some(function (l) { return l.unit === ref && hasLesson(l.ref); }); }
  function unitState(ref) {
    var ls = lessons().filter(function (l) { return l.unit === ref; });
    if (!ls.length) return { state: "later", done: 0, total: 0, released: false };
    var done = ls.filter(function (l) { var p = store.peekProgress(SID, l.ref); return p && p.status === "done"; }).length;
    var any = ls.some(function (l) { return studied(l.ref); });
    var cur = stats().current;
    /* one "current lesson" everywhere (304): the desk's Continue, when it is
       in this unit; else the first still to read, run or pass; `learned`
       counts those three checks, `done` waits for the retrieval too */
    var left = ls.filter(function (l) { return lessonMissing(l.ref).length; });
    return { learned: ls.length - left.length, released: released(ref), state: done === ls.length ? "done" : cur && cur.unit === ref ? "current" : any ? "started" : "later",
      done: done, total: ls.length, next: cur && cur.unit === ref ? cur : left[0] || ls.filter(function (l) { var p = store.peekProgress(SID, l.ref); return !p || p.status !== "done"; })[0] || null };
  }
  /* ---------------- prerequisite locks (12 December 2026, invariant 2) ----------------
     The core path opens unit by unit (U1 … U6, Bridge B, U7 … U12): a unit
     is open once every lesson of the unit before it is FINISHED — notes
     read, listings run and a task passed. The fourth check, a retrieval,
     comes days later and never holds a unit back. A track or deepening
     module opens once every unit it names is finished. Anything already
     begun stays open, and so does every core unit before the furthest one
     begun. A capstone is never locked (its diamond lights when its stage
     is finished, capStage). Pure reads: drawn by KOS.studyLock, and the
     shared lesson page asks through KOS.studyLock.lockFor("code", ref).
     One render's many asks share one snapshot (cleared after the task). */
  var lockMemo = null;
  function memo() {
    if (!lockMemo) {
      lockMemo = { fin: {}, begun: {} };
      var drop = function () { lockMemo = null; };
      if (typeof Promise === "function") Promise.resolve().then(drop); else setTimeout(drop, 0);
    }
    return lockMemo;
  }
  function lessonMissing(ref) {
    var c = evidence(ref).checks, out = [];
    if (!c[0]) out.push("read the notes");
    if (!c[1]) out.push("run the listings");
    if (!c[2]) out.push("pass a task");
    return out;
  }
  function unitFinished(u) {
    var m = memo();
    if (u in m.fin) return m.fin[u];
    var ls = lessons().filter(function (l) { return l.unit === u; });
    return (m.fin[u] = ls.length > 0 && ls.every(function (l) { return !lessonMissing(l.ref).length; }));
  }
  function unitBegun(u) {
    var m = memo();
    if (u in m.begun) return m.begun[u];
    return (m.begun[u] = lessons().some(function (l) {
      if (l.unit !== u) return false;
      var p = store.peekProgress(SID, l.ref);
      return (p && p.status && p.status !== "none") || evidence(l.ref).checks.some(Boolean) || tried(l.ref);
    }));
  }
  function shortName(u) { var x = unit(u); return u === "B" ? "Bridge B" : x && x.track ? x.ref : u; }
  /* what is left: the unfinished lessons of these units, in course order */
  function needOf(us) {
    return lessons().filter(function (l) { return us.indexOf(l.unit) !== -1 && lessonMissing(l.ref).length; }).map(function (l) {
      return { label: l.ref + " " + l.title, sub: shortName(l.unit) + " · " + lessonMissing(l.ref).join(", "),
        go: function () { KOS.show("ref", { subject: SID, ref: l.ref }); } };
    });
  }
  /* cheap: only whether it is locked, without the list of what is left */
  function isLocked(ref) {
    var m = memo(), L = lesson(ref);
    var k = L ? L.track || L.unit : ref, u = unit(k);
    if (u && u.track) k = u.track;
    m.locked = m.locked || {};
    if (k in m.locked) return m.locked[k];
    return (m.locked[k] = !!lock(k, true));
  }
  function lock(ref, cheap) {
    var L = lesson(ref);
    if (L) return lock(L.track || L.unit, cheap);
    var u = unit(ref);
    if (u && u.track) return lock(u.track, cheap);
    /* a track or a deepening module */
    var br = branch(ref);
    if (br && br.id === ref) {
      var parts = units().filter(function (x) { return x.track === br.id; }).map(function (x) { return x.ref; });
      if (parts.some(unitBegun)) return null;
      var left = (br.needs || []).filter(function (n) { return !unitFinished(n); });
      if (!left.length) return null;
      if (cheap) return true;
      return { after: (br.needs || []).map(shortName).join(left.length > 2 ? ", " : " and ").replace(/, ([^,]*)$/, " and $1"), need: needOf(left) };
    }
    var core = coreUnits().map(function (x) { return x.ref; }), i = core.indexOf(ref);
    if (i <= 0) return null;
    if (core.slice(i).some(unitBegun)) return null;
    var prev = core[i - 1];
    if (unitFinished(prev)) return null;
    if (cheap) return true;
    /* everything unfinished from the first unfinished unit up to the one before */
    var first = core.slice(0, i).filter(function (x) { return !unitFinished(x); })[0];
    return { after: shortName(prev), need: needOf(core.slice(core.indexOf(first), i)) };
  }
  if (KOS.studyLock && KOS.studyLock.register) KOS.studyLock.register(SID, lock);

  function firstVisit() {
    var st = S();
    return !Object.keys(st.lessons).length && !Object.keys(st.tasks).length && !Object.keys(st.proven).length;
  }

  /* phone: a phone-sized task in units 1–3 is a "phone task" at a reduced
     reward; anything else waits for a computer (docs/code-plan.md §8) */
  function isPhone() {
    return typeof window.matchMedia === "function" && window.matchMedia("(max-width: 700px)").matches;
  }
  function phoneFit(t) {
    var l = t && lesson(t.lesson);
    return !!(t && t.phone !== false && l && typeof l.stage === "number" && l.stage === 1 && U().phoneTasks !== false);
  }

  /* a COMMAND card (Bridge B): the typed answer, spaces collapsed, against
     the card's anchored patterns — checked, never self-marked */
  function commandMatches(v, text) {
    var t = String(text == null ? "" : text).replace(/\s+/g, " ").trim();
    if (!t || !v || !v.accept) return false;
    return v.accept.some(function (a) { try { return new RegExp(a, v.ci ? "i" : "").test(t); } catch (e) { return false; } });
  }
  KOS.code = {
    runnerFor: runnerFor, fileFor: fileFor, langFor: langFor, datasetFor: datasetFor, unitName: unitName, commandMatches: commandMatches,
    project: project, projects: projects, projectView: projectView, recordReport: recordReport,
    normaliseEvidence: normaliseEvidence, noteExport: noteExport, projectMilestonesOf: projectMilestonesOf,
    SID: SID, CHECKS: CHECKS, PAY: PAY, CARD_CAP: CARD_CAP,
    normalise: normalise, state: S, ui: U,
    branch: branch, branchName: branchName, lessons: lessons, coreLessons: coreLessons, lesson: lesson, units: units, coreUnits: coreUnits, unit: unit, unitState: unitState, released: released,
    content: content, hasLesson: hasLesson, tasksOf: tasksOf, task: task, card: card, concept: concept,
    conceptsOf: conceptsOf, allTasks: allTasks, allCards: allCards, practiceOf: practiceOf, listingsOf: listingsOf,
    evidence: evidence, syncChecks: syncChecks, markPage: markPage, markListing: markListing, studied: studied, tried: tried, repairStarted: repairStarted, lock: lock, isLocked: isLocked, unitFinished: unitFinished, unitBegun: unitBegun, restoreRetrieval: restoreRetrieval, scheduleMissed: scheduleMissed, capEarly: capEarly, afterContent: afterContent, earlyCap: earlyCap,
    prove: prove, skill: skill, skills: skills, proofsOf: proofsOf, band: band,
    taskState: taskState, openHint: openHint, seeAnswer: seeAnswer, quote: quote, recordCheck: recordCheck, award: award,
    draft: draft, setDraft: setDraft,
    variation: variation, cardRow: cardRow, dueCards: dueCards, nextDue: nextDue, rewardsToday: rewardsToday,
    grade: grade, recordCard: recordCard, migrateCards: migrateCards, recordPractice: recordPractice,
    saveLater: saveLater, dropLater: dropLater, laterList: laterList, isLater: isLater,
    kataPool: kataPool, kataDraw: kataDraw, recordKata: recordKata, katas: katas, KATA_N: KATA_N,
    planDay: planDay, reviewWeek: reviewWeek, bankTasks: bankTasks,
    weekend: weekend, weekendList: weekendList, weekendView: weekendView, weekendViews: weekendViews, weekendReady: weekendReady, weekendNext: weekendNext, weekendNote: weekendNote, stats: stats, firstVisit: firstVisit,
    isPhone: isPhone, phoneFit: phoneFit,
    CAP_STEPS: CAP_STEPS, capstone: capstone, capView: capView, capStage: capStage, answerQuiz: answerQuiz, quizView: quizView,
    recordMilestone: recordMilestone, buildView: buildView, setRubric: setRubric, rubricView: rubricView,
    setWriteup: setWriteup, setReview: setReview, submitCapstone: submitCapstone, words: words, capCases: capCases, hash: hash, rng: rng, isoOf: isoOf, daysBetween: daysBetween
  };
})();
