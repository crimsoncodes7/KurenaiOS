/* Kurenai OS — modules/todo.js
   Auto-generated daily to-do (FR-4.1), rule-based, regenerated every day:
     1. homework overdue or due within two days (#737)
     2. cards due today from the review queue, exams/deadlines/study blocks from the calendar in the next few days
     3. the user's own manual tasks (persist independently)
   The generated items are sealed by EVIDENCE only and pay nothing (HR-18);
   a hand tick (manual tasks, sub-tasks, the old habits) pays once a day per
   item through the session log — a receipt (`paidOn`) makes an untick and
   re-tick the same day pay nothing (RC21).                                  */
(function () {
  "use strict";
  var el = KOS.ui.el, store = KOS.store;

  function T() { return store.state.todo; }

  /* ---------- the directives tick from EVIDENCE (HR-18, decision B2) ----------
     A directive is sealed only by the work it names: the due cards
     cleared, the exam's revision time met, the deadline submitted or
     worked on, the study block's Focus done. There is no hand tick, and a
     directive pays NOTHING — the work behind it already paid (a review, a
     Focus session), so sealing it again would pay twice. */
  var PREP_MINS = 25;                        // a deadline: one block of work today
  function minsFor(ev, day) {
    day = day || KOS.srs.todayISO();
    var labels = ["Revise for " + ev.title, "Revise for: " + ev.title, "Prepare: " + ev.title];
    /* an assessment's topics are its RESOLVED scope (invariant 121: what
       it includes and what Pacing covered, less its exclusions), never the
       derived event's links, which carry the includes only, cut at 20 */
    var asmt = ev.assessmentId && KOS.exams && KOS.exams.get ? KOS.exams.get(ev.assessmentId) : null;
    var leaves = asmt ? KOS.exams.leaves(asmt)
      : KOS.spec && KOS.calendar.refsOf ? KOS.spec.resolve(KOS.calendar.refsOf(ev)) : [];
    var asg = ev.assignmentId != null ? ev.assignmentId : null;
    /* a deadline that names no topic and no assignment (an Exams-hub
       deadline, an NEA milestone) is worked on by time in its subject, or
       by a session whose objective names it (RC21) — else nothing could
       ever seal it */
    var bySubject = !leaves.length && asg == null && ev.type !== "exam" && ev.subject ? ev.subject : null;
    var title = String(ev.title || "").trim().toLowerCase();
    return Math.round((store.state.sessions || []).reduce(function (sum, x) {
      if (x.date !== day || x.type === "media" || x.type === "todo" || x.type === "correction" || !x.dur) return sum;
      /* HR-29: by the event's id; the label only for entries without one */
      var eid = x.metrics && x.metrics.eventId;
      if (eid != null) {
        if (String(eid) === String(ev.id)) return sum + x.dur;
      } else {
        var obj = x.metrics && x.metrics.objective;
        if (obj && labels.indexOf(obj) !== -1) return sum + x.dur;
        if (obj && title && !leaves.length && asg == null && String(obj).toLowerCase().indexOf(title) !== -1) return sum + x.dur;
      }
      /* by stretch: a switched session counts only its time on this */
      return sum + KOS.sessions.parts(x).reduce(function (n, p) {
        if (asg != null && p.assignmentId === asg) return n + p.secs;
        /* #735: time given to a named assignment or exam is that one's, not
           every deadline's in the subject */
        if (bySubject) return p.subject === bySubject && p.assignmentId == null && eid == null ? n + p.secs : n;
        if (!leaves.length) return n;
        var mine = KOS.spec.resolve(p.refs || []);
        return mine.some(function (k) { return leaves.indexOf(k) !== -1; }) ? n + p.secs : n;
      }, 0);
    }, 0) / 60);
  }
  function goalMinsFor(ev) {
    if (ev.type === "exam") return KOS.calendar.examLevel ? KOS.calendar.examLevel(ev).goalMins || 120 : 120;
    return PREP_MINS;
  }
  function hm(t) { var p = String(t || "").split(":"); return +p[0] * 60 + +p[1]; }
  /* HR-24: a deadlines() row for an exam today whose start has passed */
  function examSat(d, now) {
    if (!d || !d.ev || d.ev.type !== "exam" || d.days !== 0 || !/^\d{1,2}:\d{2}$/.test(d.ev.time || "")) return false;
    now = now || new Date();
    return now.getHours() * 60 + now.getMinutes() >= hm(d.ev.time);
  }
  /* is the evidence in for this directive today? (a pure read) */
  function evidence(it) {
    var today = KOS.srs.todayISO();
    if (it.kind === "due") return it.cleared;
    if (it.kind === "asg") return !KOS.assignments.isOpen(it.asg) || asgMins(it.asg.id, today) >= PREP_MINS;
    if (it.kind === "ev") {
      var ev = it.ev;
      if (ev.type === "deadline" && (ev.status === "complete" || ev.status === "submitted")) return true;
      if (ev.assignmentId != null && KOS.assignments && KOS.assignments.get) {
        var a = KOS.assignments.get(ev.assignmentId);
        if (a && (a.status === "complete" || a.status === "submitted")) return true;
      }
      return minsFor(ev, today) >= goalMinsFor(ev);
    }
    if (it.kind === "blk") {
      var e = it.ev;
      if (e.type === "lesson") {
        /* a lesson is sat in class: it is done once its time has passed */
        if (!e.time) return false;
        var now = new Date(), nowM = now.getHours() * 60 + now.getMinutes();
        return nowM >= (e.endTime ? hm(e.endTime) : hm(e.time) + (e.durationMins || 60));
      }
      /* Focus marks the block it was for (focus.js), or a Focus session
         today in its subject (and topic, when both name one) */
      if (T().autoChecked[today + "|blk" + e.id]) return true;
      return (store.state.sessions || []).some(function (x) {
        return x.date === today && x.type === "focus" && KOS.sessions.parts(x).some(function (p) {
          if (e.assignmentId != null && p.assignmentId === e.assignmentId) return true;
          if (p.assignmentId != null || (x.metrics && x.metrics.eventId != null && String(x.metrics.eventId) !== String(e.id))) return false;
          return (!e.subject || p.subject === e.subject) && (!e.ref || !p.ref || p.ref === e.ref);
        });
      });
    }
    return false;
  }

  /* Focus minutes on one assignment on a day */
  function asgMins(id, day) {
    return Math.round((store.state.sessions || []).reduce(function (sum, x) {
      if (x.date !== day || x.type !== "focus" || !x.dur) return sum;
      return sum + KOS.sessions.parts(x).reduce(function (n, p) { return p.assignmentId === id ? n + p.secs : n; }, 0);
    }, 0) / 60);
  }
  /* #737: the homework Home must never miss — open and overdue, or due
     within two days — and what of it was finished today, sealed */
  var SOON_DAYS = 2;
  function homework() {
    var A = KOS.assignments;
    if (!A) return [];
    var t = KOS.srs.todayISO();
    return A.query({ sort: "due" }).filter(function (a) {
      if (!a.due || A.daysLeft(a) > SOON_DAYS) return false;
      var at = a.submittedAt || a.completedAt;
      return A.isOpen(a) || (!!at && isoOf(at) === t);
    }).sort(function (a, b) { return A.isOpen(b) - A.isOpen(a); });   /* a stable sort: still by due date */
  }
  function isoOf(ms) { var d = new Date(ms); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function openAsg(id) {
    if (KOS.assignmentDetail) KOS.assignmentDetail(id, function () { KOS.rerender(); });
    else KOS.show("assignments", { id: id });
  }
  /* #467: the item itself — its assignment, its exam, or the event */
  function openEvent(ev, date) {
    if (ev.assignmentId != null && KOS.assignments && KOS.assignments.get(ev.assignmentId)) openAsg(ev.assignmentId);
    else if (ev.assessmentId) KOS.show("exams", ev.assessmentId);
    else if (KOS.calendar.eventDetail) KOS.calendar.eventDetail(ev, date, function () { KOS.rerender(); });
    else KOS.show("calendar");
  }

  /* the generated list for today — pure derivation, no storage; each item
     carries `done`, read from the evidence */
  function autoItems() {
    var out = [];
    var today = KOS.srs.todayISO();

    /* 1 — homework, before the cards */
    var hw = {};
    homework().forEach(function (a) {
      hw[a.id] = true;
      out.push({ key: "as" + a.id, kind: "asg", asg: a, title: a.title,
        label: a.title + " — " + (KOS.assignments.isOpen(a) ? KOS.relDue ? KOS.relDue(a.due, { time: a.dueTime, late: KOS.assignments.isOverdue(a) }).replace(/^Overdue/, "overdue").split(" · ")[0] : "due " + a.due : "handed in"),
        go: function () { openAsg(a.id); } });
    });

    /* 2 — the review due queue; once cleared today it stays, sealed */
    var due = KOS.catchup.todayCards();
    if (due.length) {
      var overdue = due.filter(function (c) { return c.overdue > 0; }).length;
      out.push({
        key: "due", kind: "due", label: "Clear " + due.length + " due flashcard" + (due.length === 1 ? "" : "s") +
          (overdue ? " (" + overdue + " overdue)" : ""),
        go: function () { KOS.show("due"); }
      });
    } else if ((store.state.sessions || []).some(function (x) { return x.date === today && (x.type === "due-review" || x.type === "flashcards"); })) {
      out.push({ key: "due", kind: "due", cleared: true, label: "Clear the due flashcards", go: function () { KOS.show("due"); } });
    }

    /* 3 — upcoming exams/deadlines (priority: nearest first), today's study blocks */
    KOS.calendar.deadlines().filter(function (d) { return d.days <= 5 && !examSat(d) && !(d.ev.assignmentId != null && hw[d.ev.assignmentId]); }).slice(0, 4).forEach(function (d) {
      out.push({
        key: "ev" + d.ev.id, kind: "ev", ev: d.ev,
        label: (d.ev.type === "exam" ? "Revise for: " : "Prepare: ") + d.ev.title +
          " — " + (d.days === 0 ? "today" : d.days + "d away"),
        go: function () { openEvent(d.ev, d.date); }
      });
    });
    KOS.calendar.eventsOn(today).filter(function (e) { return e.type === "study" || e.type === "lesson"; })
      .forEach(function (e) {
        out.push({
          key: "blk" + e.id, kind: "blk", ev: e,
          label: (e.time ? e.time + " · " : "") + e.title,
          go: e.subject && e.ref ? function () { KOS.show("ref", { subject: e.subject, ref: e.ref }); }
            : function () { openEvent(e, today); }
        });
      });
    out.forEach(function (it) { it.done = !!evidence(it); it.text = it.label; });
    return out;
  }

  /* `state.todo.autoChecked` ("YYYY-MM-DD|blk<id>", written by Focus when
     a study block is marked) is read only for today: keys older than 14
     days go (RC21). Called from write paths and at boot, never on render;
     returns how many went. */
  var AUTO_KEEP_DAYS = 14;
  function pruneAuto(save) {
    var t = T(), m = t && t.autoChecked, n = 0;
    if (!m || typeof m !== "object") return 0;
    var cut = KOS.srs.addDays(KOS.srs.todayISO(), -AUTO_KEEP_DAYS);
    Object.keys(m).forEach(function (k) {
      var d = k.slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || d < cut) { delete m[k]; n++; }
    });
    if (n && save) store.save();
    return n;
  }

  function isChecked(key) {
    var it = autoItems().filter(function (a) { return a.key === key; })[0];
    return !!(it && it.done);
  }

  /* manual tasks — CRUD, persist independently of the generated list.
     opts (Apple-Reminders style): { date, category } — both optional. */
  function addManual(text, opts) {
    opts = opts || {};
    var t = T();
    t.manual.push({ id: t.nextId++, text: text, done: false, created: KOS.srs.todayISO(),
      date: opts.date || null, category: opts.category || null });
    store.save();
  }
  function updateManual(id, patch) {
    var m = T().manual.find(function (x) { return x.id === id; });
    if (!m) return;
    Object.keys(patch).forEach(function (k) { m[k] = patch[k]; });
    store.save();
  }
  /* every distinct category the user has used — powers the picker */
  function categories() {
    var seen = {};
    T().manual.forEach(function (m) { if (m.category) seen[m.category] = true; });
    return Object.keys(seen);
  }
  function toggleManual(id, val, label) {
    var m = T().manual.find(function (x) { return x.id === id; });
    if (!m) return;
    pruneAuto();
    m.done = val;
    if (val && m.paidOn !== KOS.srs.todayISO()) { m.paidOn = KOS.srs.todayISO(); KOS.sessions.log({ type: "todo", metrics: { item: label } }); }
    else store.save();
  }
  function deleteManual(id) {
    var t = T();
    var i = t.manual.findIndex(function (x) { return x.id === id; });
    if (i !== -1) { t.manual.splice(i, 1); store.save(); }
  }

  /* ================= Tasks & Habits (the full page) =================
     Reminders with checkable sub-tasks, plus daily habit trackers.
     Rewards flow ONLY through the existing sessions.log "todo" path —
     the same sanctioned trickle every tick has always used. */
  /* once Habits has moved into Routines (roadmap 5.10, plan §5) these
     are shims over KOS.routines, so every older caller keeps working */
  function moved() { return !!(KOS.routines && KOS.routines.migrated()); }
  function habits() {
    if (moved()) return KOS.routines.habitsView();
    var t = T();
    t.habits = t.habits || [];
    return t.habits;
  }
  function addHabit(text) {
    if (moved()) { KOS.routines.addHabit(text); return; }
    var t = T();
    t.habits = t.habits || [];
    t.habits.push({ id: t.nextId++, text: text, days: {}, created: KOS.srs.todayISO() });
    store.save();
  }
  function deleteHabit(id) {
    if (moved()) { var r = KOS.routines.resolve(id); if (r) KOS.routines.remove(r.id); return; }
    var hs = habits();
    var i = hs.findIndex(function (h) { return h.id === id; });
    if (i !== -1) { hs.splice(i, 1); store.save(); }
  }
  function tickHabit(id, val) {
    if (moved()) {
      var r = KOS.routines.resolve(id);
      return r && r.steps[0] ? KOS.routines.tick(r.id, r.steps[0].id, !!val) : undefined;
    }
    var h = habits().find(function (x) { return x.id === id; });
    if (!h) return;
    var today = KOS.srs.todayISO();
    if (val) {
      h.days[today] = true;
      if (h.paidOn !== today) { h.paidOn = today; KOS.sessions.log({ type: "todo", metrics: { item: "Habit kept: " + h.text } }); }
      else store.save();
    } else {
      delete h.days[today];
      store.save();
    }
  }
  function habitStreak(h) {
    if (moved() && h && h.routine) return KOS.routines.streak(h.routine);
    var d = KOS.srs.todayISO(), n = 0;
    if (!h.days[d]) d = KOS.srs.addDays(d, -1);   // an unticked today doesn't break it yet
    while (h.days[d]) { n++; d = KOS.srs.addDays(d, -1); }
    return n;
  }

  /* sub-tasks on manual reminders (lazily added to existing items) */
  function addSub(item, text) {
    var t = T();
    item.subs = item.subs || [];
    item.subs.push({ id: t.nextId++, text: text, done: false });
    store.save();
  }
  function tickSub(item, subId, val) {
    var s = (item.subs || []).find(function (x) { return x.id === subId; });
    if (!s) return;
    s.done = val;
    if (val && s.paidOn !== KOS.srs.todayISO()) { s.paidOn = KOS.srs.todayISO(); KOS.sessions.log({ type: "todo", metrics: { item: s.text } }); }
    else store.save();
  }
  function deleteSub(item, subId) {
    var i = (item.subs || []).findIndex(function (x) { return x.id === subId; });
    if (i !== -1) { item.subs.splice(i, 1); store.save(); }
  }

  /* the longest run of kept days a habit has ever had */
  function habitBest(h) {
    if (moved() && h && h.routine) return KOS.routines.best(h.routine);
    var keys = Object.keys(h.days || {}).filter(function (k) { return h.days[k]; }).sort();
    var best = 0, run = 0, prev = null;
    keys.forEach(function (d) {
      run = prev && KOS.srs.addDays(prev, 1) === d ? run + 1 : 1;
      if (run > best) best = run;
      prev = d;
    });
    return best;
  }
  /* The Habits page (frame 10d) was replaced by Routines (roadmap 5.10,
     js/modules/routines.js), which also answers the old #/tasks route. */

  KOS.todo = {
    autoItems: autoItems,
    /* Home's "what next" reads the same tick state the panel renders, so the
       front page can never offer a directive the list already shows sealed */
    isChecked: isChecked,
    /* the time today that was FOR an exam or deadline (Home's Focus card
       reads the same figure) */
    minsFor: minsFor, examSat: examSat, homework: homework, openAsg: openAsg, openEvent: openEvent,
    goalMinsFor: goalMinsFor,
    pruneAuto: pruneAuto,
    addManual: addManual,
    toggleManual: toggleManual,
    deleteManual: deleteManual,
    habits: habits,
    addHabit: addHabit,
    tickHabit: tickHabit,
    habitStreak: habitStreak,
    addSub: addSub,
    tickSub: tickSub,
    habitBest: habitBest
  };
})();
