/* Kurenai OS — core/sessions.js
   The study session log (FR-3.2) and streak derivation (FR-3.7).

   Every completed activity appends one entry here — this is the single data
   backbone that streaks, the Behavioural Governor (HP/XP/gold) and the future
   RAG flagging system read from. Entry shape:

     { id, ts, date:"YYYY-MM-DD",
       type: "flashcards" | "due-review" | "quiz" | "exam" | "todo" | "focus",
       subject: sid|null, ref: ref|null,
       dur: seconds|null,           // known once the Focus Timer lands (2b)
       metrics: {…} }               // per-type performance numbers

   Metrics conventions:
     flashcards/due-review: {cards, again, hard, good, easy}
     quiz:                  {correct, total, pct}
     exam:                  {marks, max}
     todo:                  {item}
     focus:                 {complete, mode, rule, secs, …, segments?}

   A Focus session switched mid-way keeps ONE entry, paid once, with
   `metrics.segments` = [{subject, ref, refs, assignmentId, secs}] in the
   order they ran; `subject`/`ref`/`refs` on the entry are the stretch that
   took the most time. Readers that split time by subject or topic read
   parts(), never the entry's own subject.                                  */
(function () {
  "use strict";
  window.KOS = window.KOS || {};
  var store = KOS.store;

  var CAP = 2000;   // keep the log bounded — oldest entries fall off
  /* resume past the highest persisted id — restarting at 1 every boot
     minted ids that collide with stored entries (max, not last+1, because
     pre-fix logs may already hold such collisions out of order) */
  function maxId(list) {
    return list.reduce(function (a, e) { return Math.max(a, e.id || 0); }, 0);
  }
  var nextId = 1 + maxId(store.state.sessions);

  function log(entry) {
    var list = store.state.sessions;
    /* a cloud pull or merge can land entries with ids past the counter
       this boot started from — re-seed from the ledger itself, every time,
       so a merged fleet never mints a duplicate */
    nextId = Math.max(nextId, 1 + maxId(list));
    var e = {
      id: nextId++,
      ts: Date.now(),
      date: KOS.srs.todayISO(),
      type: entry.type,
      subject: entry.subject || null,
      ref: entry.ref || null,
      dur: entry.dur != null ? entry.dur : null,
      metrics: entry.metrics || {}
    };
    /* roadmap 1.1: the topic links the activity was for ("sid:ref", a unit
       or parent pick kept as picked). `subject`/`ref` above stay the ONE
       subject and first leaf every older reader keys on (invariant 4a). */
    if (entry.refs && KOS.spec) {
      var refs = KOS.spec.normaliseRefs(entry.refs, { subject: e.subject || undefined });
      if (refs.length) e.refs = refs;
    }
    /* activity attribution (Build 2b): anything completed while a focus
       session is live carries that session's id, so the focus entry can
       summarise what was actually done during it (FR-3.2). The focus entry
       itself is logged after the session clears, so it never self-tags. */
    if (KOS.focus && KOS.focus.activeId && KOS.focus.activeId()) {
      e.focusId = KOS.focus.activeId();
    }
    list.push(e);
    /* the oldest entries are about to fall off: fold their months into the
       Badge Wall's rollup first, so a lifetime count never falls (5.16) */
    if (list.length > CAP && KOS.achievements) KOS.achievements.rollup(true);
    /* ... and are ARCHIVED, not lost (DI-10): kurenai-os-ledger, in the full backup */
    if (list.length > CAP) {
      if (KOS.ledgerArchive) KOS.ledgerArchive.archive(list.slice(0, list.length - CAP)).catch(function () { /* history only; the ledger itself is unchanged */ });
      list.splice(0, list.length - CAP);
    }
    store.save();
    /* the governor feeds on the same event — awards XP/gold/HP */
    if (KOS.governor) KOS.governor.onSession(e);
    if (KOS.refreshHUD) KOS.refreshHUD();
    /* an auto-tracked habit reads what was just logged (KOS.routines) */
    if (KOS.routines && KOS.routines.onSession) KOS.routines.onSession(e);
    /* the badges that read this kind of entry (core/achievements.js) */
    if (KOS.achievements) KOS.achievements.onSession(e);
    return e;
  }

  /* ---- W2: a session in progress (§A6; ST-04, SY-03, JM-08) ----
     A review batch, a Japanese session or a kana set is ONE ledger entry
     from its first answer, found again by its session id (`metrics.sid`).
     upsert(sid, entry) makes it, or brings its metrics up to date; the
     Governor then pays only the DIFFERENCE against the entry's receipt
     (`e.receipt`, what it has been paid so far), so an answer is paid when
     it is given, leaving the page loses nothing, and a retry, a restore or
     a resumed session never pays twice. `ts` and `date` stay the session's
     start; `at` is when it last moved. */
  function bySid(sid) {
    var list = store.state.sessions;
    for (var i = list.length - 1; i >= 0; i--) if (list[i].metrics && list[i].metrics.sid === sid) return list[i];
    return null;
  }
  function upsert(sid, entry, said) {
    var e = sid ? bySid(sid) : null;
    if (!e) {
      entry = Object.assign({}, entry);
      entry.metrics = Object.assign({}, entry.metrics, { sid: sid });
      return log(entry);
    }
    e.metrics = Object.assign({}, e.metrics, entry.metrics, { sid: sid });
    Object.keys(e.metrics).forEach(function (k) { if (e.metrics[k] === undefined) delete e.metrics[k]; });
    if (entry.dur != null) e.dur = entry.dur;
    e.at = Date.now();
    store.save();
    if (KOS.governor && KOS.governor.onUpsert) KOS.governor.onUpsert(e, said);
    if (KOS.refreshHUD) KOS.refreshHUD();
    if (KOS.routines && KOS.routines.onSession) KOS.routines.onSession(e);
    if (KOS.achievements) KOS.achievements.onSession(e);
    return e;
  }

  /* ---- W2: where a session in progress stands, per device ----
     state.ui.runs[key] = {day, ts, …the engine's own record}: the queue left
     of a flashcard batch, a quiz's picks, a Japanese session's place, typed
     exam answers. A record lasts its day (ttl: more days for typed drafts),
     so coming back — a redraw, another page and back, a reload — picks the
     session up where it stopped. get() is a pure read; a stale record is
     dropped by the next put(). */
  function today() { return KOS.srs.todayISO(); }
  function fresh(r, ttl) { return !!r && !!r.day && r.day >= KOS.srs.addDays(today(), -(ttl || 0)); }
  var run = {
    get: function (key, ttl) {
      var all = store.state.ui && store.state.ui.runs, r = all && all[key];
      return fresh(r, ttl != null ? ttl : r && r.ttl) ? r : null;
    },
    put: function (key, rec) {
      var ui = store.state.ui;
      if (!ui.runs || typeof ui.runs !== "object" || Array.isArray(ui.runs)) ui.runs = {};
      rec.day = rec.day || today();
      rec.ts = Date.now();
      ui.runs[key] = rec;
      var keys = Object.keys(ui.runs);
      keys.forEach(function (k) { if (!fresh(ui.runs[k], ui.runs[k] && ui.runs[k].ttl)) delete ui.runs[k]; });
      keys = Object.keys(ui.runs);
      if (keys.length > 24) keys.sort(function (a, b) { return (ui.runs[a].ts || 0) - (ui.runs[b].ts || 0); })
        .slice(0, keys.length - 24).forEach(function (k) { delete ui.runs[k]; });
      store.save();
      return rec;
    },
    drop: function (key) {
      var all = store.state.ui && store.state.ui.runs;
      if (all && all[key]) { delete all[key]; store.save(); }
    },
    newId: function () { return "s" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  };

  /* what an entry's time was for: a switched Focus session's stretches,
     and every other entry as one part, itself. Pure. */
  function parts(e) {
    var segs = e && e.type === "focus" && e.metrics && Array.isArray(e.metrics.segments) ? e.metrics.segments : null;
    if (segs && segs.length) {
      return segs.map(function (s) {
        return { subject: s.subject || null, ref: s.ref || null, refs: s.refs || [],
          assignmentId: s.assignmentId != null ? s.assignmentId : null, secs: s.secs || 0 };
      });
    }
    return [{ subject: e.subject || null, ref: e.ref || null,
      refs: e.refs && e.refs.length ? e.refs : e.subject && e.ref ? [e.subject + ":" + e.ref] : [],
      assignmentId: e.metrics && e.metrics.assignmentId != null ? e.metrics.assignmentId : null, secs: e.dur || 0 }];
  }
  /* a switched Focus session's stretches for display, in order: null
     when the entry is one part. Each {subject, ref, label, title, mins}:
     `label` the short form ("CS 4.1.1"), `title` the topic's name. */
  function stretches(e) {
    var segs = e && e.type === "focus" && e.metrics && Array.isArray(e.metrics.segments) ? e.metrics.segments : null;
    if (!segs || segs.length < 2) return null;
    return parts(e).map(function (p) {
      var S = KOS.subjects, short = p.subject && S && S.meta(p.subject) ? S.short(p.subject) : p.subject === "media" ? "Reading" : "General";
      var leaf = p.subject && p.ref && KOS.hub && KOS.hub.BYREF && KOS.hub.BYREF[p.subject] ? KOS.hub.BYREF[p.subject][p.ref] : null;
      return { subject: p.subject, ref: p.ref, label: short + (p.ref ? " " + p.ref : ""), title: leaf ? leaf.title : null,
        mins: Math.max(1, Math.round(p.secs / 60)) };
    });
  }
  function stretchText(e) {
    var st = stretches(e);
    return st ? st.map(function (x) { return x.label + " " + x.mins + "m"; }).join(" → ") : null;
  }
  /* the seconds of an entry spent on one subject (null: on any) */
  function secsFor(e, sid) {
    return parts(e).reduce(function (n, p) { return !sid || p.subject === sid ? n + p.secs : n; }, 0);
  }
  /* ST-30: a run across subjects (a mixed Due-today batch) names its topics in `refs`
     ("sid:ref"), so each subject it touched sees it */
  function hasSubject(e, sid) {
    return e.subject === sid || parts(e).some(function (p) {
      return p.subject === sid || (!p.subject && p.refs.some(function (r) { return String(r).indexOf(sid + ":") === 0; }));
    });
  }

  function forDate(dateISO, sid) {
    return store.state.sessions.filter(function (e) {
      return e.date === dateISO && (!sid || hasSubject(e, sid));
    });
  }
  /* Collection Matrix (Build 3a) contract: "media" entries are rest, not
     study. They must not keep the study streak alive AND must not count as
     activity for the HP day-drain — HP is never touched by that module in
     either direction. They feed only the rest streak below. */
  function hasActivity(dateISO, sid) {
    return store.state.sessions.some(function (e) {
      return e.date === dateISO && (!sid || hasSubject(e, sid)) && e.type !== "media" && e.type !== "correction" && !undone(e);
    });
  }
  /* RC21: an entry an Undo reversed is marked `metrics.undone` (the entry
     itself stays, invariant 1); it is no longer the day's activity, nor a
     paid completion counted against a daily cap */
  function undone(e) { return !!(e && e.metrics && e.metrics.undone); }
  /* RC21: Undo what one ledger entry paid — ONE correction entry for its
     XP, gold (its streak bonus left alone) and the HP it restored — and
     mark the entry undone. Once only: a second call finds it marked and
     returns null, so a double Undo never takes back more than was paid.
     A sync may give the entry another number while an Undo waits on screen
     (invariant 33a): a token holds the entry's `ts` too, and find() goes by it. */
  function find(entryId, ts) {
    var all = store.state.sessions || [];
    return all.filter(function (x) { return x.id === entryId && (ts == null || x.ts === ts); })[0] ||
      (ts == null ? null : all.filter(function (x) { return x.ts === ts; })[0]) || null;
  }
  function undo(entryId, title, ts) {
    var e = find(entryId, ts);
    if (!e || undone(e)) return null;
    e.metrics = e.metrics || {};
    e.metrics.undone = true;
    var a = e.award || {};
    var xp = Math.max(0, a.xp || 0), gold = Math.max(0, (a.gold || 0) - (a.ms || 0)), hp = Math.max(0, a.hp || 0);
    if (!xp && !gold && !hp) { store.save(); return null; }
    return log({ type: "correction", metrics: { xp: -xp, gold: -gold, hp: -hp, title: title, note: "Undo", reverses: e.id } });
  }
  /* streak integrity (2c): an early-stopped focus session stays in the log as
     evidence (and still counts as "activity" for the HP day-drain), but only
     COMPLETED sessions keep a streak alive. Non-timer activity types have no
     `complete` field and count as before.
     A "todo" tick (a reminder, a habit, a task, an assignment marked
     complete) is activity for the day-drain too, but it is not study: a
     day whose only entry was ticking a habit used to keep the STUDY streak
     alive (invariant 4 — the streak is a derivation of study, not of
     the ledger as a whole). Nor is an entry an Undo reversed. */
  function studyEntry(e, sid) {
    return !undone(e) && (!sid || hasSubject(e, sid)) && e.type !== "media" && e.type !== "todo" && e.type !== "correction" &&
      !(e.type === "focus" && e.metrics && e.metrics.complete === false);
  }
  function hasStreakActivity(dateISO, sid) {
    return store.state.sessions.some(function (e) {
      return e.date === dateISO && studyEntry(e, sid);
    });
  }
  function hasMediaActivity(dateISO) {
    return store.state.sessions.some(function (e) {
      return e.date === dateISO && e.type === "media";
    });
  }

  /* Consecutive-day streak ending today (or yesterday — an unbroken run
     doesn't read as zero before you've studied today; it resets only once
     a full day is actually missed). sid null → overall streak. */
  function streak(sid) {
    var today = KOS.srs.todayISO();
    var cursor = hasStreakActivity(today, sid) ? today : KOS.srs.addDays(today, -1);
    var n = 0;
    while (hasStreakActivity(cursor, sid)) {
      n++;
      cursor = KOS.srs.addDays(cursor, -1);
      if (n > 3650) break;   // sanity bound
    }
    return n;
  }
  /* the longest study run the ledger holds — the same day test as
     streak(), read over every distinct study date once (one pass, sorted) */
  function bestStreak(sid) {
    var days = {};
    store.state.sessions.forEach(function (e) {
      if (studyEntry(e, sid)) days[e.date] = true;
    });
    var best = 0, run = 0, prev = null;
    Object.keys(days).sort().forEach(function (d) {
      run = prev && KOS.srs.addDays(prev, 1) === d ? run + 1 : 1;
      if (run > best) best = run;
      prev = d;
    });
    return best;
  }
  /* `rest` rides along because every consumer (the Home profile band, the
     Governor cadence panel) reads both from this one call — leaving it out
     made both surfaces silently render 0 for the rest streak. */
  function streaks() {
    return {
      all: streak(null),
      compsci: streak("compsci"),
      maths: streak("maths"),
      it: streak("it"),
      code: streak("code"),
      ja: streak("ja"),
      rest: restStreak(),
      best: bestStreak(null)
    };
  }

  /* rest streak (Build 3a): consecutive days with at least one Collection
     Matrix log entry — same yesterday-grace as the study streak, fully
     independent of it. */
  function restStreak() {
    var today = KOS.srs.todayISO();
    var cursor = hasMediaActivity(today) ? today : KOS.srs.addDays(today, -1);
    var n = 0;
    while (hasMediaActivity(cursor)) {
      n++;
      cursor = KOS.srs.addDays(cursor, -1);
      if (n > 3650) break;
    }
    return n;
  }

  /* HR-05: STUDY TIME is Focus time — one definition for Home's Study hours,
     the Daily goal, Reports' "Studied" and Goals' study hours. Home used to
     add up every logged entry (a quiz, a page read, a tick), so its week
     read 12h 14m beside a report of 2h 32m for the same days. */
  function studySecs(e) { return e && e.type === "focus" ? (e.dur || 0) : 0; }

  /* AG-14: when the record begins — the earliest of `created`, the ledger
     and the badge rollup's months (what the ledger cut). Pure → ms | null */
  function since() {
    var st = store.state || {}, best = +st.created > 0 ? +st.created : Infinity;
    (st.sessions || []).forEach(function (e) {
      if (!e || e.type === "correction") return;
      var t = +e.ts > 0 ? +e.ts : e.date ? +new Date(e.date + "T12:00:00") : NaN;
      if (t > 0 && t < best) best = t;
    });
    var months = st.achievements && st.achievements.months;
    if (months && typeof months === "object") Object.keys(months).forEach(function (m) {
      if (!/^\d{4}-\d{2}$/.test(m)) return;
      var row = months[m] || {}, any = Object.keys(row).some(function (k) { return +row[k] > 0; });
      if (!any) return;
      var t = new Date(+m.slice(0, 4), +m.slice(5, 7) - 1, 1).getTime();
      if (best === Infinity || t < new Date(new Date(best).getFullYear(), new Date(best).getMonth(), 1).getTime()) best = t;
    });
    return best === Infinity ? null : best;
  }

  KOS.sessions = {
    studySecs: studySecs, since: since,
    log: log,
    upsert: upsert, bySid: bySid, run: run,
    all: function () { return store.state.sessions; },
    forDate: forDate,
    hasActivity: hasActivity,
    undo: undo, find: find, undone: undone,
    hasStreakActivity: hasStreakActivity,
    streak: streak,
    streaks: streaks,
    restStreak: restStreak,
    parts: parts, stretches: stretches, stretchText: stretchText,
    secsFor: secsFor,
    hasSubject: hasSubject
  };
})();
