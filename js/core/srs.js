/* Kurenai OS — core/srs.js
   The flashcard schedule + unified card registry (FR-1.1/1.2/1.4/1.5).

   Every flashcard — curriculum (KOS_CONTENT) and user-created (store.custom) —
   carries a persistent schedule in store.state.srs, keyed:
     curriculum:  "sid:ref:i"   (index into the entry's flashcards array)
     custom:      "u<id>"       (stable across topic moves)

   The schedule is FSRS-6 (roadmap 5.6, docs/fsrs-plan.md): core/fsrs.js
   owns the model; this file turns dates into elapsed days, keeps the card
   record and logs each rating (core/reviewlog.js). Ratings are
   0 Again, 1 Hard, 2 Good, 3 Easy here and grades 1–4 in the core.
   An Again stays due today; the session engine requeues it at once
   (js/engines/flashcards.js), and that same-day answer takes FSRS's
   short-term rule.

   The switch from SM-2 (20 October 2026) converted each card's ease and
   interval the way Anki does (fsrs-rs memory_state_from_sm2, r = 0.9):
   stability = the interval, so no due date moved and the next on-time
   Good lands where SM-2 would have put it. `ef` stays on the record,
   frozen, so a card an older copy of the app rates converts again
   (KOS.fsrs.recordMemory: `fl` is the day FSRS last moved it). */
(function () {
  "use strict";
  window.KOS = window.KOS || {};
  var store = KOS.store;
  var F = KOS.fsrs;

  var RATINGS = [
    { id: 0, key: "again", label: "Again", hint: "blanked — retest now" },
    { id: 1, key: "hard",  label: "Hard",  hint: "got there, shakily" },
    { id: 2, key: "good",  label: "Good",  hint: "solid recall" },
    { id: 3, key: "easy",  label: "Easy",  hint: "instant" }
  ];

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function toISO(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function todayISO() { return toISO(new Date()); }
  function addDays(iso, n) {
    var p = iso.split("-");
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    d.setDate(d.getDate() + n);
    return toISO(d);
  }
  function daysBetween(a, b) { // b - a in whole days (ISO strings)
    var pa = a.split("-"), pb = b.split("-");
    var da = new Date(+pa[0], +pa[1] - 1, +pa[2]);
    var db = new Date(+pb[0], +pb[1] - 1, +pb[2]);
    return Math.round((db - da) / 864e5);
  }
  function r4(v) { return Math.round(v * 1e4) / 1e4; }

  function meta(key) {
    var srs = store.state.srs;
    return srs[key] = srs[key] || {
      ef: 2.5, ivl: 0, reps: 0,
      due: null, last: null,
      views: 0, lapses: 0, lastRating: null
    };
  }
  function peek(key) { return store.state.srs[key] || null; }

  /* the parameters in use (phase 3): this learner's fit when there is a
     valid one (state.srsCfg.fit, synced), else FSRS-6's defaults. A new
     set applies from each card's next review; no due date moves. */
  function weights() {
    var f = store.state.srsCfg && store.state.srsCfg.fit;
    return f && KOS.fsrsOpt && KOS.fsrsOpt.valid(f.w) ? f.w : F.W;
  }
  function fitted() {
    var f = store.state.srsCfg && store.state.srsCfg.fit;
    return f && KOS.fsrsOpt && KOS.fsrsOpt.valid(f.w) ? f : null;
  }
  /* keep an accepted fit (KOS.fsrsOpt result with ok) */
  function setFit(res) {
    if (!res || !res.ok || !KOS.fsrsOpt.valid(res.w)) return null;
    store.state.srsCfg = store.state.srsCfg || {};
    store.state.srsCfg.fit = { w: res.w.slice(), at: Date.now(), reviews: res.reviews, items: res.items,
      loss: [Math.round(res.before.loss * 1e4) / 1e4, Math.round(res.after.loss * 1e4) / 1e4] };
    store.save();
    examPass();
    return store.state.srsCfg.fit;
  }
  function resetFit() {
    if (!store.state.srsCfg || !store.state.srsCfg.fit) return;
    delete store.state.srsCfg.fit;
    store.save();
    examPass();
  }

  /* the recall the schedule aims for at each due date (decision A) */
  function retention() {
    var c = store.state.srsCfg;
    return F.clampRetention(c && c.retention);
  }
  function setRetention(r) {
    store.state.srsCfg = store.state.srsCfg || {};
    store.state.srsCfg.retention = F.clampRetention(r);
    store.save();
    return store.state.srsCfg.retention;
  }
  /* the recall to aim for on the day of a real exam (decision E as built):
     0 is off; otherwise 0.90–0.98, and only a value above the everyday
     target can bring a card forward (see KOS.fsrs.examCap) */
  var EXAM_TARGET = 0.95;
  function examTarget() {
    var c = store.state.srsCfg, v = c && c.examRetention;
    if (v === 0) return 0;
    v = +v;
    return isFinite(v) && v > 0 ? Math.min(0.98, Math.max(0.9, v)) : EXAM_TARGET;
  }
  function setExamTarget(v) {
    store.state.srsCfg = store.state.srsCfg || {};
    store.state.srsCfg.examRetention = +v === 0 ? 0 : Math.min(0.98, Math.max(0.9, +v || EXAM_TARGET));
    store.save();
    examPass();
    return examTarget();
  }
  function elapsedOf(m, today) { return m && m.last ? Math.max(0, daysBetween(m.last, today)) : 0; }

  /* one rating, worked out without writing: the next memory and interval.
     The fuzz seed is the card key and the day, so the preview on a rating
     button is exactly what pressing it schedules, on every device. */
  function plan(key, m, rating, today, idx) {
    var before = F.recordMemory(m, weights());
    var el = elapsedOf(m, today);
    var nx = F.schedule(before, rating + 1, el, { retention: retention(), seed: key + "|" + today, againToday: true, w: weights() });
    var cap = null;
    if (rating > 0) {
      var exam = examFor(key, today, idx);
      if (exam) {
        var c = F.examCap(nx.ivl, nx.s, daysBetween(today, exam), examTarget(), key + "|" + exam, weights());
        if (c.capped) { nx.ivl = c.ivl; cap = exam; }
        /* the run-up: no interval longer than a third of the days left */
        var ru = examTarget() ? F.runUp(nx.ivl, daysBetween(today, exam)) : null;
        if (ru && ru.capped) { nx.ivl = ru.ivl; cap = exam; }
      }
    }
    return { before: before, el: el, next: nx, cap: cap };
  }

  /* ---- the exam-aware cap (phase 2, decision E; by scope, roadmap 5.8) ----
     The assessments that may hold a card back (invariant 122): a REAL exam,
     or a mock with its cap on, still ahead, each with its resolved scope
     (KOS.exams.capList). A card is capped by the earliest whose scope holds
     its leaf — never by subject alone, so a Pure card is not capped by
     Paper 3. Exam subjects only (KOS.subjects.isExam; Code and the
     personal deck have none). A calendar exam not yet moved into the hub
     (one added since this boot; the boot pass moves it) still counts by its
     topic links, or its whole subject. Read live, never stored. */
  function examIndex(today) {
    var out = [];
    if (KOS.exams && KOS.exams.capList) {
      KOS.exams.capList(today).forEach(function (a) { out.push({ date: a.date, leaves: a.leaves, id: a.id }); });
    }
    var cal = KOS.calendar;
    if (cal && cal.deadlines) {
      cal.deadlines().forEach(function (d) {
        var ev = d.ev;
        if (ev.assessmentId || ev.type !== "exam" || cal.examLevel(ev).v !== "exam" || !(d.days >= 1)) return;
        var refs = cal.refsOf ? cal.refsOf(ev) : [];
        if (refs.length) out.push({ date: d.date, leaves: KOS.spec.resolve(refs) });
        else if (ev.subject) out.push({ date: d.date, sid: ev.subject });
      });
    }
    if (!KOS.exams) {
      var units = (store.state.itUnits && store.state.itUnits.units) || {};
      Object.keys(units).forEach(function (u) {
        var x = units[u];
        if (x && x.status === "sitting" && x.date && x.date > today) out.push({ date: x.date, sid: "it", unit: u });
      });
    }
    return out.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  }
  function topicOf(key) {
    /* a redo item names the leaf its question was tagged with (roadmap 5.8) */
    if (key.indexOf("x:") === 0) return KOS.tracker && KOS.tracker.redoTopic ? KOS.tracker.redoTopic(key) : null;
    /* a quiz or exam question (5.19 item 4, KOS.questions) */
    if (/^[qe]:/.test(key)) { var qp = KOS.questions && KOS.questions.parse(key); return qp ? { sid: qp.sid, ref: qp.ref } : null; }
    if (key.charAt(0) === "u") {
      var id = +key.slice(1);
      var c = (store.state.custom.cards || []).find(function (x) { return x.id === id; });
      return c ? { sid: c.sid, ref: c.ref } : null;
    }
    var i = key.indexOf(":"), j = key.lastIndexOf(":");
    return i > 0 && j > i ? { sid: key.slice(0, i), ref: key.slice(i + 1, j) } : null;
  }
  function examFor(key, today, idx) {
    var t = topicOf(key);
    if (!t || !KOS.subjects || !KOS.subjects.isExam(t.sid)) return null;
    var list = idx || examIndex(today);
    for (var n = 0; n < list.length; n++) {
      var e = list[n];
      if (e.leaves ? (e.set ? e.set[t.sid + ":" + t.ref] === 1 : e.leaves.indexOf(t.sid + ":" + t.ref) !== -1)
        : e.sid === t.sid && (!e.unit || t.ref === e.unit || t.ref.indexOf(e.unit + ".") === 0)) return e.date;
    }
    return null;
  }
  /* A card already scheduled past its exam — rated before the exam was
     added, or with a long interval — gets the same treatment without a
     rating: when its recall on the exam date (from its last review) would
     be under the exam-day target, its due date comes forward into the 7–14 day
     window, on the day the hash picks (the exam-day target, examTarget). It only ever brings a date forward,
     and a card it moved is due before the exam, so a second pass leaves it
     alone. Runs at boot and when an exam is saved; never from a render. */
  /* W8 (AP-18): the pass is idempotent — a card it moved is due before its
     exam and is left alone next time — so it runs again only when something
     it reads has changed (at boot: examPass({ifChanged: true})): the day, the exams and their scopes, the exam-day
     target, the weights, or the cards (their number and the last rating).
     The signature is kept per device; nothing else is stored. Each exam's
     leaves become a lookup once, not an array scanned per card. */
  function examPass(opts) {
    var r0 = examTarget();
    if (!r0) return 0;
    var today = todayISO(), idx = examIndex(today), srs = store.state.srs || {}, n = 0;
    if (!idx.length) return 0;
    var keys = Object.keys(srs), lastAt = "";
    for (var q = 0; q < keys.length; q++) { var mq = srs[keys[q]]; if (mq && mq.last && mq.last > lastAt) lastAt = mq.last; }
    var fit = store.state.srsCfg && store.state.srsCfg.fit;
    var sig = [today, r0, fit ? fit.at : 0, keys.length, lastAt, idx.map(function (e) { return e.date + ":" + (e.id || e.sid || "") + ":" + (e.leaves ? e.leaves.join(" ") : ""); }).join(",")].join("|");
    var ui = store.state.ui || {};
    /* only boot asks to skip an unchanged pass; a saved exam or a changed
       setting always runs it */
    if (opts && opts.ifChanged && ui.examPassSig === sig) return 0;
    idx.forEach(function (e) { if (e.leaves) { e.set = {}; e.leaves.forEach(function (k) { e.set[k] = 1; }); } });
    Object.keys(srs).forEach(function (k) {
      var m = srs[k];
      if (!m || !m.last || !m.due || m.leech || m.due <= today) return;
      var exam = examFor(k, today, idx);
      if (!exam) return;
      /* the run-up: a card due further out than the run-up allows comes in,
         spread over the allowed days by its key (never all on one day) */
      var max = F.runUpMax(daysBetween(today, exam));
      if (max != null && daysBetween(today, m.due) > max) {
        var near = addDays(today, 1 + Math.floor(F.unit(k + "|runup|" + exam) * max));
        if (near < m.due) { m.due = near; m.cap = exam; n++; }
        if (m.due < exam) return;
      }
      if (m.due < exam) return;
      var mem = F.recordMemory(m, weights());
      if (!mem || F.retrievability(daysBetween(m.last, exam), mem.s, weights()) >= r0) return;
      var d = F.examDay(daysBetween(today, exam), k + "|" + exam);
      if (d == null) return;
      var due = addDays(today, d);
      if (due >= m.due) return;
      m.due = due; m.cap = exam;
      n++;
    });
    if (store.state.ui) store.state.ui.examPassSig = sig;
    if (n) store.save();
    return n;
  }

  /* ---- leeches (phase 2, §7.3) ----
     A card that lapses LEECH times stops being drilled: it leaves the due
     queue for the Rework list (Review → Due today), which offers its
     topic's notes instead of the same card again. `leech` is the day it
     was set aside. Returned to the schedule, it may be set aside again
     after LEECH_AGAIN more lapses (`leechBase` remembers where it stood).
     Only a rating sets one — a card that lapsed often before this release
     is not set aside retroactively. */
  var LEECH = 8, LEECH_AGAIN = 4;
  function leechThreshold(m) { return m.leechBase != null ? m.leechBase + LEECH_AGAIN : LEECH; }
  function unleech(key) {
    var m = peek(key);
    if (!m || !m.leech) return false;
    m.leech = null;
    m.leechBase = m.lapses;
    store.save();
    return true;
  }
  function leeches() {
    return allCards().filter(function (c) { var m = peek(c.key); if (m && m.leech) { c.meta = m; return true; } return false; })
      .sort(function (a, b) { return (b.meta.leech || "") < (a.meta.leech || "") ? -1 : 1; });
  }

  /* ---- topic memory (phase 2, §7.1): a read, never stored ----
     How much of a topic's deck you would recall today: the mean predicted
     recall of its rated cards (leeches included — they are part of what
     you know), with the weakest card, the cards set aside and the ones
     held for an exam. recall is null with nothing rated. */
  /* A redo item is a whole exam question, so it weighs its marks in a
     topic's recall (roadmap 5.8, refinement 2): ten easy definition cards
     cannot hide a failed 10-mark question. Every other card weighs 1. */
  function weightOf(c) { return c && c.redo ? Math.max(1, c.marks || 1) : 1; }
  function topicMemory(sid, ref, today) {
    var t = today || todayISO();
    var out = { cards: 0, rated: 0, recall: null, weakest: null, leeches: 0, held: 0, redo: 0, redoLapsed: 0 };
    var sum = 0, wsum = 0;
    cardsFor(sid, ref).forEach(function (c) {
      out.cards++;
      var m = peek(c.key);
      if (c.redo) {
        out.redo++;
        /* a redo item last marked Again, or not yet passed, flags the leaf */
        if (!m || !m.last || m.lastRating === 0) out.redoLapsed++;
      }
      if (m && m.leech) out.leeches++;
      if (m && m.cap && m.due && m.due < m.cap && m.cap > t) out.held++;
      var mem = memory(c.key, t);
      if (!mem) return;
      out.rated++;
      var w = weightOf(c);
      sum += mem.now * w; wsum += w;
      if (!out.weakest || mem.now < out.weakest.now) out.weakest = { key: c.key, r: mem.r, now: mem.now };
    });
    if (wsum) out.recall = sum / wsum;
    return out;
  }

  /* the memory a card holds today, for the figures every surface shows:
     {s, d, r (recall today, 0..1), due}; null for a card never rated */
  function memory(key, today) {
    var m = peek(key);
    var mem = F.recordMemory(m, weights());
    if (!mem) return null;
    var t = today || todayISO();
    /* 755: FSRS puts recall (`r`) at 100% on the day of any review, so a card
       just missed read as known. `now` is the figure to show: a card missed
       today and not yet recalled is 0. `r` stays the model's, which orders
       the catch-up plan (a card missed today is asked again today). */
    var r = F.retrievability(elapsedOf(m, t), mem.s, weights());
    return { s: mem.s, d: mem.d, r: r, now: m.lastRating === 0 && m.last === t ? 0 : r, due: m.due };
  }

  /* ---- the last rating can be taken back (182) ----
     A rating made inside holding() moves the card's record at once, and its
     one review-log row waits here instead of being written. The next
     rating, leaving the page or hiding the app writes it (settle); until
     then undoRate puts back the exact record from before, and the row is
     never written, so the log needs no removal. A record something else
     changed since (another tab or device) is left alone. */
  var held = null, holdFor = null;
  function holding(fn, gone) {
    holdFor = { gone: gone };
    try { return fn(); } finally { holdFor = null; }
  }
  function settle() {
    if (!held) return;
    var h = held; held = null;
    if (h.row) KOS.reviewLog.add(h.row);
    if (typeof h.gone === "function") h.gone();
  }
  /* what a rating moved: another rating of the card since shows here (a
     question's due day is set after its rating, so the day is not in it) */
  function mark(m) { return m ? [m.views, m.last, m.lastRating, m.s, m.d].join("|") : ""; }
  function undoRate(key) {
    if (!held || held.key !== key || mark(peek(key)) !== held.after) return false;
    var h = held; held = null;
    if (h.before) store.state.srs[key] = JSON.parse(h.before); else delete store.state.srs[key];
    if (h.plan && !store.state.catchup) store.state.catchup = JSON.parse(h.plan);
    store.save();
    return true;
  }
  if (typeof document !== "undefined" && document.addEventListener) {
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") settle(); });
    window.addEventListener("pagehide", settle);
  }

  /* ---- the update. rating: 0..3. Returns the updated record. ---- */
  function rate(key, rating) {
    settle();
    var was = peek(key), before = was ? JSON.stringify(was) : null, cu0 = store.state.catchup ? JSON.stringify(store.state.catchup) : null;
    var m = meta(key);
    var today = todayISO();
    var p = plan(key, m, rating, today);
    /* a due card rated while a catch-up plan runs is counted by its day
       (core/catchup.js); the stamp goes with the record, so a merge and a
       restore carry it. It must have been in the queue BEFORE today: a new
       card missed and then known is not backlog. Questions have a cap. */
    if (KOS.catchup && KOS.catchup.active(today) && !/^[qe]:/.test(key) &&
        (m.cu === today || (m.due && (m.due < today || (m.due === today && m.last && m.last < today))))) m.cu = today;
    else if (m.cu) delete m.cu;
    m.cap = p.cap;
    m.views++;
    m.lastRating = rating;
    m.last = today;
    m.fl = today;
    m.s = r4(p.next.s);
    m.d = r4(p.next.d);
    m.ivl = p.next.ivl;
    if (rating === 0) {
      m.lapses++; m.reps = 0; m.due = today;
      if (!m.leech && m.lapses >= leechThreshold(m)) m.leech = today;
    }
    else { m.reps++; m.due = addDays(today, m.ivl); }
    if (m.cu === today) KOS.catchup.settle(today);      /* was that the last of the backlog? */
    store.save();
    var row = null;
    if (KOS.reviewLog && KOS.reviewLog.available()) {
      row = { key: key, ts: Date.now(), day: today, g: rating + 1, el: p.el,
        s0: p.before ? p.before.s : null, d0: p.before ? p.before.d : null,
        s1: m.s, d1: m.d, ivl: m.ivl, src: key.indexOf("x:") === 0 ? "redo" : /^[qe]:/.test(key) ? "question" : "flashcards" };
    }
    if (holdFor) held = { key: key, before: before, plan: cu0, after: mark(m), row: row, gone: holdFor.gone };
    else if (row) KOS.reviewLog.add(row);
    /* CR-25: a Creatives theory card ("creatives:<lesson>:<i>") is its
       lesson's fourth check, so rating one — here, in Review or Due —
       ticks it (nothing called the lesson's sync after a rating) */
    if (key.indexOf("creatives:") === 0 && KOS.creatives && KOS.creatives.syncChecks) {
      var lid = key.slice(10, key.lastIndexOf(":"));
      if (lid) KOS.creatives.syncChecks(lid);
    }
    return m;
  }
  /* the interval in days a rating would schedule — 0 is "again today" */
  function preview(key, rating) {
    return plan(key, peek(key), rating, todayISO()).next.ivl;
  }

  /* The switch, persisted (docs/fsrs-plan.md §3.3): every rated card gets
     its s, d and fl. Idempotent — a card FSRS already moved is left alone,
     and one an older copy of the app rated since converts again. Runs at
     boot (main.js), never from a render; writes once, only if anything
     moved. Returns how many cards it converted. */
  function migrate() {
    var srs = store.state.srs || {}, n = 0;
    Object.keys(srs).forEach(function (k) {
      var m = srs[k];
      if (!m || !m.last || (m.s > 0 && m.d > 0 && m.fl === m.last)) return;
      var mem = F.recordMemory(m, weights());
      if (!mem) return;
      m.s = r4(mem.s); m.d = r4(mem.d); m.fl = m.last;
      n++;
    });
    if (n) store.save();
    return n;
  }

  /* ---- redo items (roadmap 5.8, decision G) ----
     A missed exam question marked "redo" enters the schedule due tomorrow,
     unrated (its first rating is a first review); unmarked or deleted, its
     schedule goes with it. core/tracker.js calls these on save. */
  function seedRedo(key) {
    var srs = store.state.srs;
    if (srs[key]) return srs[key];
    var m = meta(key);
    m.due = addDays(todayISO(), 1);
    store.save();
    return m;
  }
  function dropRedo(key) {
    if (!store.state.srs[key]) return false;
    delete store.state.srs[key];
    store.save();
    return true;
  }
  function redoCards(sid, ref) {
    if (!KOS.tracker || !KOS.tracker.redoCards) return [];
    return KOS.tracker.redoCards().filter(function (c) { return (!sid || c.sid === sid) && (!ref || c.ref === ref); });
  }

  /* ---- unified card enumeration ---- */
  /* the effective deck: the user's fork of the topic when there is one
     (core/edits.js), else the shipped cards. A forked card keeps the schedule
     key it shipped with, so editing its wording never resets its schedule;
     `edited` marks a card whose topic carries a fork at all. */
  /* A shipped card's schedule key is "sid:ref:<position>". When cards are
     removed from a deck (duplicates, redundancies) the ones after them would
     slide up and inherit the wrong schedule, so a card whose position changed
     carries its original position as an optional third element, [q, a, 7]:
     the key stays "sid:ref:7" however the array is later edited. A string
     containing ":" is a whole key (a card moved here from another deck). */
  function shippedKey(sid, ref, c, i) {
    var k = c[2];
    if (k == null) return sid + ":" + ref + ":" + i;
    return typeof k === "string" && k.indexOf(":") >= 0 ? k : sid + ":" + ref + ":" + k;
  }
  function curriculumCards(sid, ref) {
    if (window.KOS.edits) {
      var forked = KOS.edits.has(sid, ref, "flashcards");
      return KOS.edits.material(sid, ref, "flashcards").map(function (c) {
        /* a card whose subject has not loaded yet is known by its key; its
           words are read only by a page that shows them (js/core/lazy.js) */
        if (c.pend) return KOS.lazy.pendingText({ key: c.k, id: c.id, sid: sid, ref: ref, custom: false, edited: forked }, c.pend, c.k);
        return { key: c.k, id: c.id, sid: sid, ref: ref, q: c.q, a: c.a, custom: false, edited: forked };
      });
    }
    var entry = window.KOS_CONTENT[sid + ":" + ref];
    var out = [];
    if (entry && entry.flashcards) {
      entry.flashcards.forEach(function (c, i) {
        out.push({ key: shippedKey(sid, ref, c, i), sid: sid, ref: ref, q: c[0], a: c[1], custom: false });
      });
    }
    return out;
  }
  function customCards(sid, ref) {
    return store.state.custom.cards
      .filter(function (c) { return (!sid || c.sid === sid) && (!ref || c.ref === ref); })
      .map(function (c) {
        /* `ai` marks assistant-generated cards (Category 6) so every surface
           can badge them; they are otherwise ordinary custom cards */
        return { key: "u" + c.id, id: c.id, sid: c.sid, ref: c.ref, q: c.q, a: c.a, custom: true, ai: !!c.ai };
      });
  }
  /* every card for a topic — curriculum first, user cards after */
  function cardsFor(sid, ref) {
    return curriculumCards(sid, ref).concat(customCards(sid, ref), redoCards(sid, ref));
  }
  /* every card in the OS (all subjects, both origins) */
  function allCards() {
    var out = [];
    var keys = Object.keys(window.KOS_CONTENT);
    if (window.KOS.edits) {
      KOS.edits.topics("flashcards").forEach(function (k) { if (keys.indexOf(k) === -1) keys.push(k); });
    }
    keys.forEach(function (k) {
      var i = k.indexOf(":");
      out = out.concat(curriculumCards(k.slice(0, i), k.slice(i + 1)));
    });
    return out.concat(customCards(null, null), redoCards(null, null));
  }

  /* ---- the due queue (FR-1.2): reviewed cards whose due date has arrived
     (a leech is in Rework instead).
     Unseen cards are "new" — they enter the schedule on their first rating
     during per-topic study, so the queue can never explode to every card
     in the curriculum at once. Sorted most-overdue first. ---- */
  function dueCards() {
    var today = todayISO();
    return allCards()
      .map(function (c) {
        var m = peek(c.key);
        if (!m || !m.due || m.due > today || m.leech) return null;
        c.meta = m;
        c.overdue = daysBetween(m.due, today);   // 0 = due today, >0 overdue
        return c;
      })
      .filter(Boolean)
      .sort(function (a, b) { return b.overdue - a.overdue; });
  }
  function dueCount() { return dueCards().length; }

  /* ---- custom flashcard CRUD (FR-1.1) ---- */
  /* Build 3c: `sid` is no longer necessarily a curriculum subject — the
     reserved sid "personal" (PERSONAL_SID) is a general bucket for cards
     with no A-level home (VN quotes use ref "vn"). Everything downstream
     (schedule keys "u<id>", the due queue, the session engine) already treats
     sid/ref as opaque strings, so the bucket needs no migration; `extra`
     is optional origin metadata (e.g. {src:{module,entryId,title}}). */
  var PERSONAL_SID = "personal";
  function addCustom(sid, ref, q, a, extra) {
    var cu = store.state.custom;
    var card = { id: cu.nextId++, sid: sid, ref: ref, q: q, a: a, created: todayISO() };
    if (extra) Object.keys(extra).forEach(function (k) { card[k] = extra[k]; });
    cu.cards.push(card);
    store.save();
    return card;
  }
  /* every distinct ref inside the personal bucket, with card counts —
     the Personal Deck view (due.js) builds itself from this */
  function personalRefs() {
    var by = {};
    store.state.custom.cards.forEach(function (c) {
      if (c.sid === PERSONAL_SID) by[c.ref] = (by[c.ref] || 0) + 1;
    });
    return Object.keys(by).sort().map(function (r) { return { ref: r, count: by[r] }; });
  }
  function updateCustom(id, q, a) {
    var card = store.state.custom.cards.find(function (c) { return c.id === id; });
    if (!card) return null;
    card.q = q; card.a = a;
    store.save();
    return card;
  }
  function deleteCustom(id) {
    var cu = store.state.custom;
    var i = cu.cards.findIndex(function (c) { return c.id === id; });
    if (i === -1) return false;
    cu.cards.splice(i, 1);
    delete store.state.srs["u" + id];   // drop its schedule with it
    store.save();
    return true;
  }

  /* ---- custom quiz items (Category 6) ----
     The curriculum quiz lives in KOS_CONTENT and is hand-authored; there was
     no store for user/AI quiz questions until the assistant needed one. Same
     custom-vs-curriculum split as flashcards: these live in
     state.custom.quizzes, share custom.nextId, ride the normal backup, and
     are rendered as a SEPARATE clearly-labelled block in the topic Quiz tab
     (hub.js) — never merged invisibly into curriculum questions.
     Item shape: {id, sid, ref, q, opts[2–6], ans, why, ai, created}.
     addCustomQuiz is ATOMIC: the whole batch validates before the first
     write; a malformed item means zero saves and a specific error.        */
  function customQuizzes() {
    var cu = store.state.custom;
    return cu.quizzes = cu.quizzes || [];
  }
  function validQuizItem(it) {
    if (!it || typeof it !== "object") return "not an object";
    if (typeof it.q !== "string" || !it.q.trim() || it.q.length > 2000) return "bad question text";
    if (!Array.isArray(it.opts) || it.opts.length < 2 || it.opts.length > 6) return "needs 2–6 options";
    for (var i = 0; i < it.opts.length; i++) {
      if (typeof it.opts[i] !== "string" || !it.opts[i].trim() || it.opts[i].length > 400) return "bad option " + (i + 1);
      if (it.opts.indexOf(it.opts[i]) !== i) return "duplicate option " + (i + 1);
    }
    if (typeof it.ans !== "number" || it.ans !== Math.floor(it.ans) ||
        it.ans < 0 || it.ans >= it.opts.length) return "answer index out of range";
    if (it.why != null && (typeof it.why !== "string" || it.why.length > 2000)) return "bad explanation";
    return null;
  }
  function addCustomQuiz(sid, ref, items, extra) {
    if (!Array.isArray(items) || !items.length) return { error: "No questions supplied." };
    for (var i = 0; i < items.length; i++) {
      var bad = validQuizItem(items[i]);
      if (bad) return { error: "Question " + (i + 1) + ": " + bad + ". Nothing was saved." };
    }
    var cu = store.state.custom;
    var created = items.map(function (it) {
      var row = { id: cu.nextId++, sid: sid, ref: ref, q: it.q.trim(),
        opts: it.opts.map(function (o) { return o.trim(); }),
        ans: it.ans, why: it.why != null ? String(it.why) : "", created: todayISO() };
      if (extra) Object.keys(extra).forEach(function (k) { row[k] = extra[k]; });
      customQuizzes().push(row);
      return row;
    });
    store.save();
    return { created: created };
  }
  function customQuizFor(sid, ref) {
    // a read: never materialise the array on a page that only looks
    var list = (store.state.custom && store.state.custom.quizzes) || [];
    return list.filter(function (c) {
      return (!sid || c.sid === sid) && (!ref || c.ref === ref);
    });
  }
  function updateCustomQuiz(id, patch) {
    var row = customQuizzes().find(function (c) { return c.id === id; });
    if (!row) return null;
    var probe = {
      q: patch.q != null ? patch.q : row.q,
      opts: patch.opts != null ? patch.opts : row.opts,
      ans: patch.ans != null ? patch.ans : row.ans,
      why: patch.why != null ? patch.why : row.why
    };
    var bad = validQuizItem(probe);
    if (bad) return { error: bad };
    row.q = probe.q.trim(); row.opts = probe.opts.slice(); row.ans = probe.ans; row.why = probe.why || "";
    store.save();
    return row;
  }
  function deleteCustomQuiz(id) {
    var list = customQuizzes();
    var i = list.findIndex(function (c) { return c.id === id; });
    if (i === -1) return false;
    list.splice(i, 1);
    store.save();
    return true;
  }

  KOS.srs = {
    RATINGS: RATINGS,
    todayISO: todayISO,
    addDays: addDays,
    daysBetween: daysBetween,
    meta: meta,
    peek: peek,
    memory: memory,
    retention: retention,
    setRetention: setRetention,
    weights: weights,
    fitted: fitted,
    setFit: setFit,
    resetFit: resetFit,
    examTarget: examTarget,
    setExamTarget: setExamTarget,
    migrate: migrate,
    examFor: examFor,
    examPass: examPass,
    unleech: unleech,
    leeches: leeches,
    LEECH: LEECH,
    topicMemory: topicMemory,
    weightOf: weightOf,
    seedRedo: seedRedo,
    dropRedo: dropRedo,
    examIndex: examIndex,
    rate: rate,
    holding: holding,
    settle: settle,
    undoRate: undoRate,
    preview: preview,
    cardsFor: cardsFor,
    allCards: allCards,
    dueCards: dueCards,
    dueCount: dueCount,
    PERSONAL_SID: PERSONAL_SID,
    personalRefs: personalRefs,
    addCustom: addCustom,
    updateCustom: updateCustom,
    deleteCustom: deleteCustom,
    addCustomQuiz: addCustomQuiz,
    customQuizFor: customQuizFor,
    updateCustomQuiz: updateCustomQuiz,
    deleteCustomQuiz: deleteCustomQuiz
  };
})();
