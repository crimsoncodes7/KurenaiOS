/* Kurenai OS — core/aitools-spaces.js
   The assistant's tools for the study spaces: Creatives, Code and Mind (read only).
   Shared helpers: aitoolkit.js; the contract every tool keeps: aitools.js. */
(function () {
  "use strict";
  var KOS = window.KOS, T = KOS.ai._kit;
  var def = T.def;

  /* ======================================================================
     CREATIVES (three spaces: art, graphic design and writing; read only — evidence is
     made in the app, never written by a tool, and the Practice Log is read
     only when asked: invariants 154–156)
     ====================================================================== */
  function crReady(cb) { if (!KOS.creatives || !KOS.creatives.lessons) { cb({ error: "Creatives is not loaded." }); return false; } return true; }
  def("creatives_overview", {
    desc: "Creatives, three spaces with a desk each (Art, Graphic design, Writing): where each space is, lessons done, today's Daily Creative in the space the user is in (whether it is done, or why it rests or is paused), theory cards due, checks passed, projects and the Portfolio's size. Never the Practice Log's contents.",
    category: "study", tier: "read", read: true, params: {},
    run: function (args, cb) {
      if (!crReady(cb)) return;
      var CR = KOS.creatives, st = CR.stats(), p = CR.planDay();
      cb(null, {
        lessonsDone: st.done, lessonsReleased: st.lessons, checksPassed: st.checks, cardsDue: st.due, portfolio: st.portfolio, minutesThisWeek: st.week,
        projects: st.projectsDone + "/" + st.projects,
        spaces: CR.spaces().map(function (t) { var pl = CR.trackPlace(t.id), x = CR.stats(t.id); return { space: t.name, page: t.slug, lessonsDone: x.done + "/" + x.lessons, unit: pl ? pl.index + 1 : null, lesson: pl ? pl.lesson : null, cardsDue: x.due }; }),
        today: { space: (CR.space(p.space) || {}).name || null, state: p.state, study: p.study ? p.study.lesson + "·" + p.study.study + " " + p.study.t : null, cards: p.cards, minutes: p.total || 0, backAfter: p.back || null,
          done: !!(KOS.today.space("creatives") || {}).done }
      });
    }
  });
  def("creatives_portfolio", {
    desc: "The Creatives Portfolio: only the pieces the user chose to promote (title, track, made from, date). Add includeLog: true ONLY when the user explicitly asks about their Practice Log; it then lists titles and check results, never the work itself.",
    category: "study", tier: "read", read: true,
    params: { includeLog: { type: "boolean" } },
    run: function (args, cb) {
      if (!crReady(cb)) return;
      var CR = KOS.creatives, row = function (w) { return { title: w.title, track: (CR.track(w.track) || {}).name || null, lesson: w.lesson, madeFrom: w.madeFrom || null, date: new Date(w.portfolio || w.at).toISOString().slice(0, 10) }; };
      var out = { portfolio: CR.portfolio().map(row) };
      if (args.includeLog) out.practiceLog = CR.works().slice(0, 40).map(function (w) { return Object.assign(row(w), { check: w.check ? (w.check.pass ? "passed" : "not yet") : "not checked", inPortfolio: !!w.portfolio }); });
      cb(null, out);
    }
  });

  /* ======================================================================
     CODE (the C# study space; read only — evidence is earned in the app,
     never written by a tool: invariants 106–110)
     ====================================================================== */
  function codeReady(cb) { if (!KOS.code || !KOS.code.lessons) { cb({ error: "Code is not loaded." }); return false; } return true; }
  def("code_overview", {
    desc: "Code (the C# study space): progress so far — lessons done, the current lesson, today's Daily 20, retrieval due, skills proven, tasks passed, katas, capstones, the Rider project, and which units are written.",
    category: "study", tier: "read", read: true, params: {},
    run: function (args, cb) {
      if (!codeReady(cb)) return;
      var C = KOS.code, st = C.stats(), plan = C.planDay();
      var units = C.units().map(function (u) {
        var us = C.unitState(u.ref);
        return { unit: u.ref, title: u.title, written: us.released !== false, state: us.state, done: us.done, total: us.total };
      });
      var proj = C.projects().map(function (p) { var v = C.projectView(p.id); return { id: p.id, title: p.title, milestonesPassed: v.done, milestones: v.total, complete: !!v.payAt }; });
      cb(null, {
        lessonsDone: st.done, lessons: st.lessons, currentLesson: st.current ? { ref: st.current.ref, title: st.current.title } : null,
        daily20: plan ? (plan.task ? { task: plan.task.id, title: plan.task.title, lesson: plan.task.lesson, done: plan.done, why: plan.why }
          : { task: null, finishFirst: plan.lesson ? plan.lesson.ref : null, why: plan.why }) : null,
        retrievalDue: st.due, skillsProven: st.skillsProven, tasksPassed: st.tasksPassed, tasksTried: st.tasksTried,
        katas: C.katas ? C.katas().length : 0, capstonesPassed: st.capstones, capstones: st.capstonesTotal,
        projects: proj, units: units
      });
    }
  });
  def("code_lesson", {
    desc: "One Code lesson by ref (e.g. \"4.3\" or \"B.2\"): its four evidence checks (notes read, listings run, a task passed, a retrieval passed), whether it is covered, its concepts and its tasks with your state on each.",
    category: "study", tier: "read", read: true,
    params: { ref: { type: "string", required: true, maxLen: 12 } },
    run: function (args, cb) {
      if (!codeReady(cb)) return;
      var C = KOS.code, L = C.lesson(args.ref);
      if (!L) { cb({ error: "No Code lesson " + args.ref + "." }); return; }
      var ev = C.evidence(args.ref), p = KOS.store.peekProgress("code", args.ref);
      cb(null, {
        ref: L.ref, title: L.title, unit: L.unit, written: C.hasLesson(L.ref), status: (p && p.status) || "none", covered: C.studied(L.ref),
        checks: { notesRead: ev.checks[0], listingsRun: ev.checks[1], taskPassed: ev.checks[2], retrievalPassed: ev.checks[3] },
        pages: ev.read + "/" + ev.pages, listings: ev.ran + "/" + ev.listings, practice: ev.practised + "/" + ev.practice,
        concepts: C.conceptsOf(L.ref).map(function (c) { var sk = C.skill(c.id); return { id: c.id, name: c.name, proven: !!sk.proven, daysSinceProven: sk.days }; }),
        tasks: C.tasksOf(L.ref).map(function (t) { var s = C.taskState(t.id); return { id: t.id, title: t.title, tier: t.tier, passed: !!s.passAt, tries: s.tries, hints: s.hints, answerSeen: !!s.seen }; })
      });
    }
  });
  def("code_skills", {
    desc: "Code's skill map: concepts by days since last proven (≤7, 8–21, 22–40, 41+), covered-but-not-proven, and later. Optional unit filter (e.g. \"U4\"). Lists the rustiest first.",
    category: "study", tier: "read", read: true,
    params: { unit: { type: "string", maxLen: 4 } },
    run: function (args, cb) {
      if (!codeReady(cb)) return;
      var all = KOS.code.skills().filter(function (s) { return !args.unit || s.unit === args.unit; });
      var n = { b0: 0, b1: 0, b2: 0, b3: 0, np: 0, later: 0 };
      all.forEach(function (s) { n[s.band]++; });
      var rusty = all.filter(function (s) { return s.proven; }).sort(function (a, b) { return b.days - a.days; }).slice(0, 10)
        .map(function (s) { return { name: s.name, lesson: s.lesson, days: s.days, by: s.proven.by }; });
      var notProven = all.filter(function (s) { return s.band === "np"; }).slice(0, 15).map(function (s) { return { name: s.name, lesson: s.lesson }; });
      cb(null, { counts: { upTo7Days: n.b0, days8to21: n.b1, days22to40: n.b2, over40Days: n.b3, coveredNotProven: n.np, later: n.later },
        rustiest: rusty, coveredNotProven: notProven });
    }
  });

  /* ======================================================================
     MIND (psychology and philosophy; read only, like Code's — evidence is earned in the app.
     The Journal and a position's reasons are private: counts only, never their text)
     ====================================================================== */
  function mindReady(cb) { if (!KOS.mind || !KOS.mind.lessons) { cb({ error: "Mind is not loaded." }); return false; } return true; }
  def("mind_overview", {
    desc: "Mind (psychology and philosophy): progress so far — mastery, lessons done, the current lesson, today's Daily 15 (reviews, a sitting, a question), cards due, how many concepts reach each rung (Recall, Explain, Apply, Evaluate), checkpoints, positions, changed minds and Journal counts.",
    category: "study", tier: "read", read: true, params: {},
    run: function (args, cb) {
      if (!mindReady(cb)) return;
      var M = KOS.mind, st = M.stats(), p = M.planDay(), n = M.nextLesson();
      cb(null, {
        mastery: st.mastery, lessonsDone: st.done, lessonsReleased: st.lessons, lessonsPlanned: st.planned,
        currentLesson: n ? { ref: n.id, title: n.title } : null,
        daily15: { examSeason: p.exam, reviews: p.reviews.n, sitting: p.sitting ? { lesson: p.sitting.lesson, title: p.sitting.title } : null, question: p.question ? p.question.q.kind : null },
        cardsDue: st.due, conceptsMet: st.concepts, rungs: { recall: st.rungs[0], explain: st.rungs[1], apply: st.rungs[2], evaluate: st.rungs[3] },
        checkpointsPassed: st.passed, checkpoints: st.checkpoints, positions: st.positions, changedMinds: st.changed,
        revisitsDue: M.revisitsDue().length, journalEntries: KOS.mindJournal && KOS.mindJournal.loaded() ? KOS.mindJournal.counts().all : null
      });
    }
  });
  def("mind_concept", {
    desc: "One Mind concept by id or name (e.g. \"steelman\", \"Hidden premise\"): its gist, key points, and which rungs of its ladder hold and why.",
    category: "study", tier: "read", read: true,
    params: { concept: { type: "string", required: true, maxLen: 40 } },
    run: function (args, cb) {
      if (!mindReady(cb)) return;
      var M = KOS.mind, q = String(args.concept || "").toLowerCase().trim();
      var c = M.concept(q) || M.concepts().filter(function (x) { return x.name.toLowerCase() === q; })[0];
      if (!c) { cb({ error: "No Mind concept " + args.concept + "." }); return; }
      var l = M.ladder(c.id);
      cb(null, { id: c.id, name: c.name, gist: c.gist, keyPoints: c.keyPoints || [],
        rungs: M.RUNGS.map(function (r, i) { return { rung: r, holds: !!l.rungs[i] }; }),
        cards: M.cardKeys(c.id).length });
    }
  });

  /* JAPANESE: read only, like Code's (invariants 112–117) */
  function jaReady(cb) { if (!KOS.ja || !KOS.ja.lessons || !KOS.ja.lessons().length) { cb({ error: "Japanese is not loaded." }); return false; } return true; }
  var JA_SK = { R: "reading", L: "listening", W: "writing", S: "speaking", H: "handwriting" };
  def("ja_overview", {
    desc: "Japanese: lessons done, mastery, checkpoints, kana and kanji read, words stable per skill, reviews due by skill, today's plan (reviews, the next lesson), and the timeline to each reading milestone as a range (or calibrating).",
    category: "study", tier: "read", read: true, params: {},
    run: function (args, cb) {
      if (!jaReady(cb)) return;
      var J = KOS.ja, st = J.stats(), p = J.planDay(), n = J.nextLesson(), tl = J.timeline(), by = {};
      J.due().forEach(function (k) { var sk = JA_SK[KOS.jaSrs.split(k).skill]; if (sk) by[sk] = (by[sk] || 0) + 1; });
      cb(null, {
        started: J.started(), lessonsDone: st.done, lessons: st.lessons, mastery: st.mastery, checkpointsPassed: st.passed, checkpoints: st.checkpoints,
        kanaRead: st.kanaRead, kanjiRead: st.kanjiRead, wordsStable: st.skills.words, reviewsDue: st.due, dueBySkill: by,
        today: { reviews: p.reviews.n, reviewMinutes: p.reviews.min, learn: p.learn ? { lesson: p.learn.lesson, title: p.learn.title, minutes: p.learn.min } : null, minutes: p.total },
        nextLesson: n ? { id: n.id, title: n.title } : null,
        timeline: { calibrating: tl.calibrating, wordsPerWeek: tl.perWeek, milestones: tl.milestones.map(function (m) {
          return { title: m.title, have: m.have, need: m.need, unit: m.unit, done: m.done, from: m.from || undefined, to: m.to || undefined, beyondTenYears: m.beyond || undefined }; }) }
      });
    }
  });
  def("ja_lesson", {
    desc: "One Japanese lesson by id (e.g. \"H4\"): its four evidence checks (pages read, lines heard, practised, items held in reviews) and each item with whether it is held and when it is next due.",
    category: "study", tier: "read", read: true,
    params: { id: { type: "string", required: true, maxLen: 12 } },
    run: function (args, cb) {
      if (!jaReady(cb)) return;
      var J = KOS.ja, L = J.lesson(args.id), F = J.peek().facets;
      if (!L) { cb({ error: "No Japanese lesson " + args.id + "." }); return; }
      /* the items' words load with content-ja (invariant 168) */
      if (KOS.lazy && !KOS.lazy.ready("content-ja")) {
        KOS.lazy.need("content-ja").then(function () { answer(); }, function () { cb({ error: "Japanese could not load. Check the connection and try again." }); });
        return;
      }
      answer();
      function answer() {
      var ev = J.evidence(L.id);
      cb(null, { id: L.id, title: L.title, unit: L.unit,
        checks: { pagesRead: ev.checks[0], linesHeard: ev.checks[1], practised: ev.checks[2], held: ev.checks[3] },
        pages: ev.read + "/" + ev.pages, lines: ev.heard + "/" + ev.lines, itemsHeld: ev.held + "/" + ev.items,
        items: (L.items || []).slice(0, 40).map(function (k) {
          var it = J.item(k) || {}, f = F[k + "|R"] || F[k + "|L"];
          return { item: it.w || k, reading: it.r || undefined, meaning: it.en ? [].concat(it.en).join(", ") : undefined, held: !!(f && f.reps >= 2 && f.s >= KOS.jaSrs.HOLD), due: f ? f.due : null };
        }) });
      }
    }
  });
})();
