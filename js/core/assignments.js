/* Kurenai OS — core/assignments.js
   The Assignment Tracker's canonical model (Build 6.4).

   ONE RECORD, MANY SURFACES. This store is the single source of truth for an
   assignment. Study, Calendar, Countdown, Home and the Focus Timer all
   DERIVE their view of it from here — none of them keeps a copy, and none of
   them writes a shadow record. Two consequences that are deliberate:

     · a deadline is NOT a calendar event. The calendar grid asks
       forDate() what is due that day, so an assignment can never leave an
       orphaned event behind. Deleting the assignment deletes every derived
       surface with it, because there was never anything else to delete.
     · countdown visibility is a FIELD, not a side effect. Ordinary work
       stays out of the Countdown rail; only assignments explicitly marked
       major appear there (mirroring the reminders rule in invariant terms:
       routine items never become major countdowns).

   ATTACHMENTS ride the existing attachment store under a deterministic
   topic ref ("assignment:<id>"), so backup, restore and cloud sync already
   cover them and there is no second binary store to keep in step.

   GOVERNOR BOUNDARY. Handing an assignment in pays the same sanctioned
   trickle every tick pays, through KOS.sessions.log({type:"todo"}) — never
   by touching HP/XP/gold directly (invariant #1). It pays ONCE per
   assignment, the first time it is finished ("submitted" or "complete",
   #333): marking it complete later, or reopening and finishing again,
   earns nothing further, so the status field cannot be farmed.             */
(function () {
  "use strict";
  window.KOS = window.KOS || {};
  var store = KOS.store;

  var STATUSES = [
    { v: "notStarted", label: "Not started", tone: "idle" },
    { v: "inProgress", label: "In progress", tone: "live" },
    { v: "blocked", label: "Blocked", tone: "bad" },
    { v: "submitted", label: "Submitted", tone: "done" },
    { v: "complete", label: "Complete", tone: "done" }
  ];
  var OPEN_STATUSES = ["notStarted", "inProgress", "blocked"];
  var TYPES = [
    { v: "homework", label: "Homework" },
    { v: "essay", label: "Essay" },
    { v: "coursework", label: "Coursework / NEA" },
    { v: "practical", label: "Practical" },
    { v: "revision", label: "Revision task" },
    { v: "project", label: "Project" },
    { v: "other", label: "Other" }
  ];
  var PRIORITIES = [
    { v: 0, label: "None", short: "" },
    { v: 1, label: "Low", short: "!" },
    { v: 2, label: "Medium", short: "!!" },
    { v: 3, label: "High", short: "!!!" }
  ];
  var ALERTS = [
    { v: 0, label: "At the deadline" },
    { v: 60, label: "1 hour before" },
    { v: 1440, label: "1 day before" },
    { v: 4320, label: "3 days before" },
    { v: 10080, label: "1 week before" }
  ];
  /* what a NEW assignment starts with (#738): a day before, and at the
     deadline. Applied in add() and the form only, like a new exam's
     (invariant 42); a stored record is never given alerts it did not have. */
  var NEW_ALERTS = [0, 1440];
  /* an assignment is "urgent" for Home at or inside this many days */
  var URGENT_DAYS = 3;

  function A() {
    var s = store.state.assignments;
    if (!s) { s = store.state.assignments = { v: 1, nextId: 1, items: [] }; }
    if (!Array.isArray(s.items)) s.items = [];
    if (typeof s.nextId !== "number") s.nextId = 1;
    return s;
  }
  function today() { return KOS.srs.todayISO(); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function nowHM() { var d = new Date(); return pad(d.getHours()) + ":" + pad(d.getMinutes()); }
  function isDate(s) { return !!s && /^\d{4}-\d{2}-\d{2}$/.test(s); }

  /* the topic links a record carries, whichever shape it is stored in */
  function refsOf(rec) {
    if (!rec) return [];
    if (Array.isArray(rec.refs)) return KOS.spec.normaliseRefs(rec.refs, { max: 20 });
    return KOS.spec.normaliseRefs(rec.topics || [], { max: 20 });
  }
  /* the pair form older screens draw: [{subject, ref}] */
  function topicsOf(rec) { return KOS.spec.pairs(refsOf(rec)); }

  /* ---------------- the single schema gate ----------------
     Every write goes through normalise(), so a field not listed here cannot
     enter the store and a field added here reaches every record. */
  function normalise(patch, base) {
    var b = base || {};
    var status = patch.status !== undefined ? patch.status : b.status;
    if (!STATUSES.some(function (s) { return s.v === status; })) status = "notStarted";

    var due = patch.due !== undefined ? patch.due : b.due;
    due = isDate(due) ? due : null;
    var dueTime = patch.dueTime !== undefined ? patch.dueTime : b.dueTime;
    dueTime = due && dueTime && /^\d{2}:\d{2}$/.test(dueTime) ? dueTime : null;
    var assigned = patch.assigned !== undefined ? patch.assigned : b.assigned;
    assigned = isDate(assigned) ? assigned : null;

    var prog = patch.progress != null ? patch.progress : b.progress;
    prog = Math.max(0, Math.min(100, Math.round(Number(prog) || 0)));
    /* the two terminal statuses ARE 100% by definition — a "complete"
       assignment sitting at 40% would make every derived surface lie */
    if (status === "complete" || status === "submitted") prog = 100;

    /* roadmap 1.1: topic links are "sid:ref" strings (KOS.spec), a unit or
       parent pick kept as picked. A pre-1.1 record's `topics` pairs are
       read through refsOf() and rewritten here on its next write. */
    var refs = patch.refs != null ? KOS.spec.normaliseRefs(patch.refs, { max: 20 })
      : patch.topics != null ? KOS.spec.normaliseRefs(patch.topics, { max: 20 })
      : refsOf(b);

    var alerts = (patch.alerts != null ? patch.alerts : b.alerts) || [];
    if (!Array.isArray(alerts)) alerts = [];
    alerts = alerts.map(function (x) { return parseInt(x, 10); })
      .filter(function (x) { return !isNaN(x) && x >= 0; })
      .filter(function (x, i, arr) { return arr.indexOf(x) === i; })
      .sort(function (x, y) { return x - y; }).slice(0, 4);

    var subs = (patch.subtasks != null ? patch.subtasks : b.subtasks) || [];
    if (!Array.isArray(subs)) subs = [];
    /* ST-40: ONE owner of progress — with subtasks it is derived from them (the editor shows it
       read-only); without, it is the figure typed */
    if (subs.length && status !== "complete" && status !== "submitted") {
      prog = Math.round(100 * subs.filter(function (x) { return x && x.done; }).length / subs.length);
    }

    var pr = patch.priority != null ? patch.priority : b.priority;
    pr = Math.max(0, Math.min(3, parseInt(pr, 10) || 0));

    function mins(v, fallback) {
      var n = v != null ? Math.round(Number(v)) : fallback;
      return isNaN(n) || n < 0 ? 0 : Math.min(n, 100000);
    }

    /* work-on days (roadmap 5.10, plan §10.1): the days you mean to work
       on it, set from a review's triage — its deadline is not yours to
       move. Kept only while it has some. */
    var workOn = (patch.workOn !== undefined ? patch.workOn : b.workOn) || [];
    workOn = (Array.isArray(workOn) ? workOn : []).filter(isDate)
      .filter(function (d, i, arr) { return arr.indexOf(d) === i; }).sort().slice(-14);

    var rec = {
      id: b.id,
      title: String(patch.title != null ? patch.title : b.title || "").trim(),
      subject: (patch.subject !== undefined ? patch.subject : b.subject) || null,
      type: TYPES.some(function (t) { return t.v === (patch.type !== undefined ? patch.type : b.type); })
        ? (patch.type !== undefined ? patch.type : b.type) : "homework",
      description: String(patch.description != null ? patch.description : b.description || ""),
      assigned: assigned,
      due: due,
      dueTime: dueTime,
      status: status,
      progress: prog,
      priority: pr,
      estimateMins: mins(patch.estimateMins, b.estimateMins || 0),
      actualMins: mins(patch.actualMins, b.actualMins || 0),
      subtasks: subs,
      notes: String(patch.notes != null ? patch.notes : b.notes || ""),
      refs: refs,
      alerts: alerts,
      alerted: b.alerted || {},
      showInCalendar: patch.showInCalendar !== undefined ? !!patch.showInCalendar
        : (b.showInCalendar !== undefined ? !!b.showInCalendar : true),
      showInCountdown: patch.showInCountdown !== undefined ? !!patch.showInCountdown
        : (b.showInCountdown !== undefined ? !!b.showInCountdown : false),
      rewarded: !!b.rewarded,
      created: b.created || Date.now(),
      updatedAt: Date.now(),
      submittedAt: patch.submittedAt !== undefined ? patch.submittedAt : (b.submittedAt || null),
      completedAt: patch.completedAt !== undefined ? patch.completedAt : (b.completedAt || null)
    };
    if (workOn.length) rec.workOn = workOn;
    /* the countdown, derived (roadmap 5.10, invariant 147): "pin" or
       "hide" only when you said so on the assignment itself */
    var cd = patch.countdown !== undefined ? patch.countdown : b.countdown;
    if (cd === "pin" || cd === "hide") rec.countdown = cd;
    return rec;
  }

  /* ---------------- CRUD ---------------- */
  function all() { return A().items; }
  function get(id) { return A().items.find(function (x) { return x.id === id; }) || null; }
  function add(patch, opts) {
    var s = A();
    patch = patch || {};
    var fresh = patch.alerts == null;
    var rec = normalise(fresh ? Object.assign({}, patch, { alerts: NEW_ALERTS }) : patch);
    if (!rec.title) return null;
    rec.id = store.newId("a");
    /* an alert whose moment passed before the record existed is not news */
    if (rec.due && (fresh || (opts && opts.quietPast))) {
      var moment = dueMoment(rec);
      rec.alerted = {};
      rec.alerts.forEach(function (m) { if (moment - m * 60000 <= Date.now()) rec.alerted[alertKey(rec, m)] = true; });
    }
    if (!rec.assigned) rec.assigned = today();
    s.items.push(rec);
    store.save();
    return rec;
  }
  function update(id, patch) {
    var s = A(), rec = get(id);
    if (!rec) return null;
    var next = normalise(patch || {}, rec);
    next.id = rec.id;
    s.items[s.items.indexOf(rec)] = next;
    store.save();
    return next;
  }
  /* Deleting is a one-liner precisely BECAUSE nothing was duplicated: the
     calendar chip, the countdown row and the Home card were all derived, so
     they disappear with the record and leave nothing behind. Attachments
     linked ONLY to this assignment go with it; a file linked anywhere else
     just loses this link (ST-25). */
  function remove(id, cb) {
    var s = A(), i = s.items.findIndex(function (x) { return x.id === id; });
    if (i === -1) { cb && cb(null, false); return false; }
    s.items.splice(i, 1);
    store.save();
    removeAttachments(id, function () { cb && cb(null, true); });
    return true;
  }

  /* ---------------- attachments (no second binary store) ----------------
     Files live in the existing attachment store under a deterministic ref,
     so backup/restore and cloud sync already carry them. */
  function attachRef(rec) { return "assignment:" + (rec && rec.id != null ? rec.id : rec); }
  function attachmentsFor(rec, cb) {
    if (!KOS.attach || !KOS.attach.available || !KOS.attach.available()) { cb(null, []); return; }
    KOS.attach.list(rec.subject || "_", attachRef(rec), cb);
  }
  /* every file linked to this assignment, once each (any subject's list) */
  function linkedFiles(id, cb) {
    if (!KOS.attach || !KOS.attach.available || !KOS.attach.available()) { cb(null, []); return; }
    var pending = 0, seen = {}, out = [], finished = false;
    function end() { if (!finished) { finished = true; cb(null, out); } }
    KOS.subjects.ids().concat(["_"]).forEach(function (sid) {
      pending++;
      KOS.attach.list(sid, attachRef(id), function (err, rows) {
        (rows || []).forEach(function (r) { if (!seen[r.id]) { seen[r.id] = true; out.push(r); } });
        if (!--pending) end();
      });
    });
    if (!pending) end();
  }
  /* the files deleting this assignment would DELETE: those nothing else
     links (the confirm names them) */
  function soleFiles(id, cb) {
    var me = { kind: "assignment", id: String(id) };
    linkedFiles(id, function (err, rows) {
      cb(null, rows.filter(function (r) {
        return !KOS.attach.linksOf(r).some(function (l) { return !(l.kind === me.kind && l.id === me.id); });
      }));
    });
  }
  /* ST-25 (quality W1): the Files detach rule (invariant 150). A file
     linked anywhere else — a topic, an exam, another assignment — loses
     only this link and stays; only a file nothing else links is deleted.
     It used to delete (and tombstone in the cloud) every linked file. */
  function removeAttachments(id, cb) {
    var me = { kind: "assignment", id: String(id) };
    linkedFiles(id, function (err, rows) {
      var pending = rows.length;
      if (!pending) { cb && cb(null); return; }
      rows.forEach(function (r) {
        var others = KOS.attach.linksOf(r).filter(function (l) { return !(l.kind === me.kind && l.id === me.id); });
        var next = function () { if (!--pending) cb && cb(null); };
        if (others.length && r.fileId) KOS.attach.removeLink(r.fileId, me, next);
        else KOS.attach.remove(r.id, next);
      });
    });
  }

  /* ---------------- status transitions ---------------- */
  function setStatus(id, status, opts) {
    /* the Badge Wall re-reads this domain shortly after (roadmap 5.16) */
    if (KOS.achievements) KOS.achievements.touch("organise");
    var rec = get(id);
    if (!rec) return null;
    if (!STATUSES.some(function (s) { return s.v === status; })) return rec;
    var was = rec.status;
    rec.status = status;
    if (status === "submitted") {
      rec.submittedAt = rec.submittedAt || Date.now();
      rec.progress = 100;
    } else if (status === "complete") {
      rec.completedAt = Date.now();
      rec.submittedAt = rec.submittedAt || Date.now();
      rec.progress = 100;
    } else {
      /* reopening clears the terminal stamps so the record stops claiming to
         be finished, and drops progress back off 100 unless subtasks say
         otherwise — a reopened assignment showing 100% helps nobody */
      rec.completedAt = null;
      if (status !== "submitted") rec.submittedAt = null;
      if (was === "complete" || was === "submitted") {
        rec.progress = subtaskProgress(rec);
      }
    }
    rec.updatedAt = Date.now();

    /* the ONE governor path, and only ever once per assignment */
    if ((status === "complete" || status === "submitted") && !rec.rewarded && !(opts && opts.silent)) {
      rec.rewarded = true;
      store.save();
      var paid = KOS.sessions.log({ type: "todo", subject: rec.subject || null,
        metrics: { item: "Assignment complete: " + rec.title, source: "assignment", assignmentId: rec.id } });
      if (opts && opts.onPaid) opts.onPaid(paid);
    } else {
      store.save();
    }
    return rec;
  }
  /* Hand in (#333): finishes it, and hands back the entry it paid (or null)
     and an Undo that puts back exactly what this press changed — while the
     record still shows it — and takes the pay back through one correction,
     as a reminder's tick does (HR-21). */
  function finish(id, status) {
    var rec = get(id);
    if (!rec) return null;
    status = status || (isOpen(rec) ? "submitted" : rec.status);
    var was = { status: rec.status, progress: rec.progress, submittedAt: rec.submittedAt || null, completedAt: rec.completedAt || null, rewarded: !!rec.rewarded };
    var entry = null, used = false;
    setStatus(id, status, { onPaid: function (e) { entry = e; } });
    return { rec: get(id), entry: entry, undo: function () {
      var cur = get(id);
      if (!cur || used) return null;
      used = true;
      if (cur.status === status) {
        ["status", "progress", "submittedAt", "completedAt"].forEach(function (k) { cur[k] = was[k]; });
        cur.updatedAt = Date.now();
      }
      if (entry) {
        cur.rewarded = was.rewarded;
        KOS.sessions.undo(entry.id, cur.title + " · undone", entry.ts);
      }
      store.save();
      return cur;
    } };
  }
  /* what to turn to next: the open one due soonest */
  function nextDue(notId) { return query({ openOnly: true }).filter(function (a) { return a.id !== notId && a.due; })[0] || null; }
  /* every subtask ticked and still open (#334) */
  function readyToHandIn(rec) {
    var subs = (rec && rec.subtasks) || [];
    return !!rec && isOpen(rec) && subs.length > 0 && subs.every(function (s) { return s.done; });
  }
  function subtaskProgress(rec) {
    var subs = rec.subtasks || [];
    if (!subs.length) return Math.min(rec.progress, 90);
    return Math.round(100 * subs.filter(function (s) { return s.done; }).length / subs.length);
  }

  /* ---------------- subtasks ---------------- */
  function subAdd(id, text) {
    var rec = get(id);
    if (!rec || !String(text).trim()) return null;
    var s = A();
    rec.subtasks = rec.subtasks || [];
    rec.subtasks.push({ id: store.newId("s"), text: String(text).trim(), done: false });
    syncProgress(rec);
    return rec;
  }
  function subToggle(id, subId, val) {
    var rec = get(id);
    if (!rec) return null;
    var sub = (rec.subtasks || []).find(function (x) { return x.id === subId; });
    if (!sub) return null;
    sub.done = !!val;
    syncProgress(rec);
    return rec;
  }
  function subRemove(id, subId) {
    var rec = get(id);
    if (!rec) return null;
    var i = (rec.subtasks || []).findIndex(function (x) { return x.id === subId; });
    if (i !== -1) { rec.subtasks.splice(i, 1); syncProgress(rec); }
    return rec;
  }
  /* subtask ticks move progress, but never override a terminal status */
  function syncProgress(rec) {
    if (rec.status !== "complete" && rec.status !== "submitted") {
      rec.progress = subtaskProgress(rec);
      if (rec.progress > 0 && rec.status === "notStarted") rec.status = "inProgress";
    }
    rec.updatedAt = Date.now();
    store.save();
  }
  function nextSubtask(rec) {
    return (rec.subtasks || []).find(function (s) { return !s.done; }) || null;
  }

  /* ---------------- effort ----------------
     The Focus Timer calls this when a session linked to an assignment ends.
     Effort accumulates; it is never overwritten by a later session. */
  function addEffort(id, mins) {
    var rec = get(id);
    if (!rec) return null;
    var m = Math.max(0, Math.round(Number(mins) || 0));
    if (!m) return rec;
    rec.actualMins = (rec.actualMins || 0) + m;
    rec.updatedAt = Date.now();
    if (rec.status === "notStarted") rec.status = "inProgress";
    store.save();
    return rec;
  }

  /* ---------------- derived state ---------------- */
  function isOpen(rec) { return OPEN_STATUSES.indexOf(rec.status) !== -1; }
  function isOverdue(rec) {
    if (!isOpen(rec) || !rec.due) return false;
    var t = today();
    if (rec.due < t) return true;
    if (rec.due > t) return false;
    return !!(rec.dueTime && rec.dueTime < nowHM());
  }
  function daysLeft(rec) {
    if (!rec.due) return null;
    return KOS.srs.daysBetween(today(), rec.due);
  }
  function statusLabel(v) {
    var s = STATUSES.find(function (x) { return x.v === v; });
    return s ? s.label : v;
  }
  function typeLabel(v) {
    var t = TYPES.find(function (x) { return x.v === v; });
    return t ? t.label : v;
  }

  /* ---------------- query: filters + sorting ---------------- */
  var DUE_FILTERS = [
    { v: "", label: "Any deadline" },
    { v: "overdue", label: "Overdue" },
    { v: "today", label: "Due today" },
    { v: "week", label: "Next 7 days" },
    { v: "nodate", label: "No deadline" }
  ];
  var SORTS = [
    { v: "due", label: "Deadline" },
    { v: "priority", label: "Priority" },
    { v: "progress", label: "Progress" },
    { v: "title", label: "Title" }
  ];
  function dueKey(a) { return a.due ? a.due + "T" + (a.dueTime || "99:99") : "9999-99-99"; }
  function query(opts) {
    opts = opts || {};
    var rows = all().slice();
    if (opts.subject) rows = rows.filter(function (a) { return a.subject === opts.subject; });
    if (opts.status) rows = rows.filter(function (a) { return a.status === opts.status; });
    if (opts.openOnly) rows = rows.filter(isOpen);
    var t = today();
    if (opts.due === "overdue") rows = rows.filter(isOverdue);
    else if (opts.due === "today") rows = rows.filter(function (a) { return a.due === t; });
    else if (opts.due === "week") {
      var end = KOS.srs.addDays(t, 7);
      rows = rows.filter(function (a) { return a.due && a.due >= t && a.due <= end; });
    } else if (opts.due === "nodate") rows = rows.filter(function (a) { return !a.due; });
    var q = String(opts.search || "").trim().toLowerCase();
    if (q) {
      rows = rows.filter(function (a) {
        return a.title.toLowerCase().indexOf(q) !== -1 ||
          (a.description || "").toLowerCase().indexOf(q) !== -1 ||
          (a.notes || "").toLowerCase().indexOf(q) !== -1 ||
          (a.subtasks || []).some(function (s) { return s.text.toLowerCase().indexOf(q) !== -1; });
      });
    }
    var sort = opts.sort || "due";
    rows.sort(function (a, b) {
      if (sort === "priority") { if (b.priority !== a.priority) return b.priority - a.priority; }
      else if (sort === "progress") { if (a.progress !== b.progress) return a.progress - b.progress; }
      else if (sort === "title") return a.title.localeCompare(b.title);
      var ka = dueKey(a), kb = dueKey(b);
      if (ka !== kb) return ka < kb ? -1 : 1;
      return b.priority - a.priority;
    });
    return rows;
  }
  function counts(subject) {
    var rows = subject ? all().filter(function (a) { return a.subject === subject; }) : all();
    var out = { total: rows.length, overdue: rows.filter(isOverdue).length, open: rows.filter(isOpen).length };
    STATUSES.forEach(function (s) {
      out[s.v] = rows.filter(function (a) { return a.status === s.v; }).length;
    });
    return out;
  }

  /* ---------------- the derived surfaces ----------------
     Each of these is a READ over the same array. No surface stores anything,
     which is why deleting an assignment cleans all of them up at once. */

  /* Calendar grid: what is due on this day. */
  /* every assignment with a date shows on its day (invariant 147) */
  function forDate(dateISO) {
    return all().filter(function (a) {
      return a.due === dateISO && a.status !== "complete";
    });
  }
  /* Countdown rail: the major ones, by the rule or a pin (isMajor). */
  function countdownItems(subject) {
    var t = today();
    return all()
      .filter(function (a) {
        return isMajor(a) && isOpen(a) && a.due && a.due >= t &&
          (!subject || a.subject === subject || !a.subject);
      })
      .map(function (a) { return { assignment: a, days: KOS.srs.daysBetween(t, a.due) }; })
      .sort(function (x, y) { return x.days - y.days; });
  }
  /* WHERE IT SHOWS IS DERIVED (roadmap 5.10, docs/routines-plan.md §10.1,
     decision J). An open assignment with a date is on the Calendar, in
     Today and the reviews; it counts down when it is major — coursework,
     NEA or a project, High priority, an estimate of 3 h or more, or due
     within 3 days — unless you pinned or unpinned it. The derived readers
     take over from the two form checkboxes when the redesigned form
     ships; until then these are read by the day model only. */
  var MAJOR_TYPES = ["coursework", "project"], MAJOR_MINS = 180, MAJOR_DAYS = 3;
  function isMajor(a) {
    if (!a) return false;
    if (a.countdown === "pin") return true;
    if (a.countdown === "hide") return false;
    if (MAJOR_TYPES.indexOf(a.type) !== -1 || a.priority === 3 || (a.estimateMins || 0) >= MAJOR_MINS) return true;
    var d = a.due ? KOS.srs.daysBetween(today(), a.due) : null;
    return d != null && d >= 0 && d <= MAJOR_DAYS;
  }
  /* Pin to countdowns / Unpin: an action on the record, not a form field;
     back to the rule when it agrees with it */
  function pinCountdown(id, on) {
    var rec = get(id);
    if (!rec) return null;
    var rule = isMajor(Object.assign({}, rec, { countdown: null }));
    return update(id, { countdown: on === rule ? null : on ? "pin" : "hide" });
  }
  /* the one-time switch from the checkbox: what you marked major stays pinned */
  function migrateCountdown() {
    var n = 0;
    all().forEach(function (a) {
      if (a.showInCountdown && !a.countdown && !isMajor(a)) { a.countdown = "pin"; n++; }
    });
    if (n) store.save();
    return n;
  }
  /* Home: what actually needs attention now. */
  function urgent(limit) {
    var t = today();
    return all()
      .filter(function (a) {
        if (!isOpen(a)) return false;
        if (isOverdue(a)) return true;
        if (!a.due) return false;
        var d = KOS.srs.daysBetween(t, a.due);
        return d >= 0 && d <= URGENT_DAYS;
      })
      .sort(function (a, b) {
        var oa = isOverdue(a) ? 0 : 1, ob = isOverdue(b) ? 0 : 1;
        if (oa !== ob) return oa - ob;
        var ka = dueKey(a), kb = dueKey(b);
        if (ka !== kb) return ka < kb ? -1 : 1;
        return b.priority - a.priority;
      })
      .slice(0, limit || 4);
  }
  /* Focus Timer: what a session can be linked to. */
  function linkable(subject) {
    return all()
      .filter(function (a) { return isOpen(a) && (!subject || a.subject === subject); })
      .sort(function (a, b) { return dueKey(a) < dueKey(b) ? -1 : 1; });
  }

  /* ---------------- alerts (in-app, same honesty as elsewhere) ---------- */
  function dueMoment(rec) {
    if (!rec.due) return null;
    var p = rec.due.split("-"), hm = (rec.dueTime || "09:00").split(":");
    return new Date(+p[0], +p[1] - 1, +p[2], +hm[0], +hm[1], 0, 0).getTime();
  }
  function alertKey(rec, mins) { return rec.due + "|" + (rec.dueTime || "") + "|" + mins; }
  function checkAlerts() {
    var fired = [], now = Date.now();
    all().forEach(function (rec) {
      if (!isOpen(rec) || !rec.due || !(rec.alerts || []).length) return;
      var moment = dueMoment(rec);
      if (moment == null) return;
      rec.alerted = rec.alerted || {};
      rec.alerts.forEach(function (mins) {
        var at = moment - mins * 60000;
        if (now < at) return;
        if (now - at > 12 * 3600000) return;          // stale — don't shout on reopen
        var key = alertKey(rec, mins);
        if (rec.alerted[key]) return;
        rec.alerted[key] = true;
        fired.push({ assignment: rec, minutes: mins });
      });
    });
    if (fired.length) store.save();
    return fired;
  }

  /* the notification a fired alert raises (the ticker's and the outlook's
     one wording, under the ticker's own once-only id) */
  function notice(rec, mins) {
    var a = ALERTS.find(function (x) { return x.v === mins; });
    var when = mins === 0 ? "due now" : (a && a.label) || "due soon";
    return { id: "asg:" + rec.id + ":" + rec.due + ":" + (rec.dueTime || "") + ":" + mins,
      kind: "assignment", title: rec.title, body: "Assignment · " + when, view: "assignments" };
  }
  /* the alerts checkAlerts WOULD fire in [from, to) (ms), unfired. Pure. */
  function forecast(from, to) {
    var out = [];
    all().forEach(function (rec) {
      if (!isOpen(rec) || !rec.due || !(rec.alerts || []).length) return;
      var moment = dueMoment(rec);
      if (moment == null) return;
      rec.alerts.forEach(function (mins) {
        var at = moment - mins * 60000;
        if (at < from || at >= to) return;
        if (rec.alerted && rec.alerted[alertKey(rec, mins)]) return;
        out.push(Object.assign(notice(rec, mins), { at: at }));
      });
    });
    return out;
  }

  /* one-time pass (boot): pre-1.1 `topics` pairs become `refs`. Only the
     link field moves — a migration is not an edit, so updatedAt stays. */
  function migrate() {
    var changed = 0;
    A().items.forEach(function (rec) {
      if (Array.isArray(rec.refs) && rec.topics === undefined) return;
      rec.refs = refsOf(rec);
      delete rec.topics;
      changed++;
    });
    if (changed) store.save();
    return changed;
  }

  KOS.assignments = {
    refsOf: refsOf, topicsOf: topicsOf, migrate: migrate,
    all: all, get: get, add: add, update: update, remove: remove,
    finish: finish, nextDue: nextDue, readyToHandIn: readyToHandIn, NEW_ALERTS: NEW_ALERTS,
    setStatus: setStatus, addEffort: addEffort, notice: notice, forecast: forecast,
    subAdd: subAdd, subToggle: subToggle, subRemove: subRemove, nextSubtask: nextSubtask,
    query: query, counts: counts,
    isOpen: isOpen, isOverdue: isOverdue, daysLeft: daysLeft,
    statusLabel: statusLabel, typeLabel: typeLabel, subtaskProgress: subtaskProgress,
    forDate: forDate, countdownItems: countdownItems, urgent: urgent, linkable: linkable,
    isMajor: isMajor, pinCountdown: pinCountdown, migrateCountdown: migrateCountdown,
    attachRef: attachRef, attachmentsFor: attachmentsFor, soleFiles: soleFiles,
    checkAlerts: checkAlerts, dueMoment: dueMoment,
    normalise: normalise,
    STATUSES: STATUSES, OPEN_STATUSES: OPEN_STATUSES, TYPES: TYPES,
    PRIORITIES: PRIORITIES, ALERTS: ALERTS, DUE_FILTERS: DUE_FILTERS, SORTS: SORTS,
    URGENT_DAYS: URGENT_DAYS
  };
})();
