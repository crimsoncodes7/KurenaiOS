/* Kurenai OS — core/aitools-planner.js
   The assistant's tools for the calendar, tasks, Wishlist, Goals, Money and Exams.
   Shared helpers: aitoolkit.js; the contract every tool keeps: aitools.js. */
(function () {
  "use strict";
  var KOS = window.KOS, T = KOS.ai._kit;
  var SUBJECTS = T.SUBJECTS, def = T.def, fail = T.fail, requireRef = T.requireRef, TIME_RE = T.TIME_RE, validDate = T.validDate, tidy = T.tidy, badDates = T.badDates, OFFSET = T.OFFSET, paged = T.paged;

  /* ======================================================================
     PLANNER — calendar · tasks/habits · wishlist (invariant #5a: the
     wishlist tools call ONLY KOS.wishlist; no governor, no network) · goals
     ====================================================================== */
  var EVENT_TYPES = ["exam", "deadline", "study", "lesson", "personal"];
  var EVENT = {
    title: { type: "string", minLen: 1, maxLen: 200 },
    date: { type: "string", maxLen: 10, desc: "YYYY-MM-DD" },
    time: { type: "string", maxLen: 5, pattern: T.TIME_OR_NONE, desc: "start, HH:MM; none = all day" },
    endTime: { type: "string", maxLen: 5, pattern: T.TIME_OR_NONE },
    type: { type: "string", enum: EVENT_TYPES },
    subject: { type: "string", enum: SUBJECTS },
    ref: { type: "string", maxLen: 40 },
    refs: { type: "array", maxLen: 20, items: { type: "string", maxLen: 60 }, desc: "related topics as \"subject:ref\"" },
    description: { type: "string", maxLen: 2000 },
    location: { type: "string", maxLen: 200 },
    recur: { type: "string", enum: ["none", "daily", "weekly", "fortnightly", "monthly", "yearly"] },
    recurUntil: { type: "string", maxLen: 10, desc: "last day of the repeat" },
    alerts: { type: "array", maxLen: 4, items: { type: "integer", min: 0, max: 20160 }, desc: "minutes before" },
    priority: { type: "integer", min: 0, max: 3 },
    durationMins: { type: "integer", min: 1, max: 1440 }
  };
  function need(fields, names) {
    var p = {};
    Object.keys(fields).forEach(function (k) { p[k] = names.indexOf(k) >= 0 ? Object.assign({ required: true }, fields[k]) : fields[k]; });
    return p;
  }
  function eventOut(e) {
    var o = tidy({ id: e.id, title: e.title, date: e.date, time: e.time, endTime: e.endTime, allDay: e.allDay || null, type: e.type,
      subject: e.subject, ref: e.ref, refs: e.refs, recur: e.recur, recurUntil: e.recurUntil, description: e.description, location: e.location,
      alerts: e.alerts, priority: e.priority || null, durationMins: e.durationMins, paper: e.paper, room: e.room, assignmentId: e.assignmentId });
    return o;
  }
  function eventById(id) { return KOS.store.state.calendar.events.filter(function (e) { return e.id === id; })[0] || null; }
  function eventsBy(args) {
    var q = (args.search || "").toLowerCase();
    return KOS.store.state.calendar.events.filter(function (e) {
      return !e.migratedTo && (!args.type || e.type === args.type) && (!args.subject || e.subject === args.subject) &&
        (!args.from || e.date >= args.from) && (!args.to || e.date <= args.to) && (!q || e.title.toLowerCase().indexOf(q) >= 0);
    }).sort(function (a, b) { return (a.date + (a.time || "")) < (b.date + (b.time || "")) ? -1 : 1; });
  }
  var EVENT_FILTERS = { from: { type: "string", maxLen: 10 }, to: { type: "string", maxLen: 10 }, type: { type: "string", enum: EVENT_TYPES },
    subject: { type: "string", enum: SUBJECTS }, search: { type: "string", maxLen: 80 } };
  def("calendar_list_events", {
    desc: "List calendar events in full, by dates, type, subject or words in the title.",
    category: "planner", tier: "read", read: true, params: Object.assign({ offset: OFFSET }, EVENT_FILTERS),
    run: function (args, cb) {
      var bad = badDates(args, ["from", "to"]);
      if (bad) { cb(bad); return; }
      cb(null, Object.assign(paged("events", eventsBy(args), args, 200, eventOut), { upcomingDeadlines: KOS.calendar.deadlines().slice(0, 10).map(function (d) {
        return { id: d.ev && d.ev.id, title: d.ev && d.ev.title, date: d.date, days: d.days };
      }) }));
    }
  });

  def("calendar_add_event", {
    desc: "Add calendar events, one or many.",
    category: "planner", tier: "reversible", read: false, each: true,
    params: need(EVENT, ["title", "date", "type"]),
    run: function (args, cb) {
      var bad = badDates(args, ["date", "recurUntil"]) || (args.subject && args.ref ? requireRef(args.subject, args.ref) : null) || T.checkRefs(args.refs);
      if (bad) { cb(bad); return; }
      var ev = KOS.calendar.addEvent(args);
      cb(null, eventOut(ev), { label: "remove the event", run: function (ucb) { KOS.calendar.deleteEvent(ev.id); ucb(null); } });
    }
  });

  def("calendar_update_event", {
    desc: "Change calendar events: the same changes to every id, or an item for each. An empty string clears a field.",
    category: "planner", tier: "reversible", read: false, each: true, ids: "id",
    params: { id: { type: "recordId", required: true }, changes: { type: "object", required: true, props: Object.assign(need(EVENT, []), { subject: { type: "string", enum: SUBJECTS.concat([""]) } }) } },
    run: function (args, cb) {
      var bad = badDates(args.changes, ["date", "recurUntil"]) || (args.changes.date === "" ? fail("An event needs a date.") : null) || T.checkRefs(args.changes.refs), prev = eventById(args.id);
      if (bad) { cb(bad); return; }
      if (!prev) { cb(fail("No event with id " + args.id + ".")); return; }
      var snapshot = JSON.parse(JSON.stringify(prev)), ch = Object.assign({}, args.changes);
      if (ch.time && prev.allDay) ch.allDay = false;
      var ev = KOS.calendar.updateEvent(args.id, ch);
      cb(null, Object.assign(eventOut(ev), { updated: Object.keys(args.changes) }),
        { label: "restore previous event", run: function (ucb) { KOS.calendar.updateEvent(args.id, snapshot); ucb(null); } });
    }
  });

  T.remover("calendar_delete_event", {
    desc: "Delete calendar events: by ids, or every one a filter matches (dates, type, subject, title words).",
    category: "planner", noun: ["event", "events"], idType: { type: "recordId" }, filters: EVENT_FILTERS,
    match: function (args, cb) { cb(badDates(args, ["from", "to"]), eventsBy(args)); },
    get: function (id, cb) { cb(eventById(id)); },
    name: function (e) { return e.title + " (" + e.date + (e.time ? " " + e.time : "") + ")"; },
    remove: function (e, cb) { KOS.calendar.deleteEvent(e.id); cb(null); },
    list: function () { return KOS.store.state.calendar.events; },
    back: function (recs, cb, was) { T.putBack(KOS.store.state.calendar.events, recs.map(unlinked), was); if (KOS.ext) KOS.ext.noteLocal("calendar"); cb(null); }
  });
  /* back as it was; but the copy at Google or Todoist is on its way out, so a linked one
     comes back as a new record to them (invariant 158) */
  function unlinked(r) {
    var x = r.ext;
    if (x && ((x.g && x.g.id) || x.id)) { delete r.ext; r.uid = KOS.ext ? KOS.ext.newUid() : null; }
    return r;
  }

  /* what every reminder tool shows: the whole record */
  function reminderOut(m) {
    var o = tidy({ id: m.id, title: m.title, done: !!m.done, due: m.due, dueTime: m.dueTime, priority: m.priority || null, list: KOS.reminders.listName(m.listId),
      tags: m.tags, notes: m.notes, recur: m.recur, alerts: m.alerts, overdue: KOS.reminders.isOverdue(m) || null,
      subtasks: (m.subs || []).map(function (s) { return { id: s.id, text: s.text, done: !!s.done }; }) });
    return o;
  }
  T.reminderOut = reminderOut;
  function listCalled(name) {
    return KOS.reminders.lists().filter(function (x) { return x.name.toLowerCase() === String(name).toLowerCase(); })[0] || null;
  }
  /* the smart sections, a list, a tag or words: what reminders_list shows and a bulk delete removes */
  T.remindersBy = function (args) {
    var l = args.list ? listCalled(args.list) : null;
    if (args.list && !l) return fail("No reminder list called “" + args.list + "”.");
    return KOS.reminders.query({ section: args.section || "all", listId: l ? l.id : undefined, tag: args.tag, search: args.search, sort: "due" });
  };
  T.REMINDER_FILTERS = { section: { type: "string", enum: ["all", "today", "scheduled", "upcoming", "overdue", "completed"], desc: "all = every open one" },
    list: { type: "string", maxLen: 40 }, tag: { type: "string", maxLen: 30 }, search: { type: "string", maxLen: 80 } };
  var REMINDER = {
    text: { type: "string", minLen: 1, maxLen: 500 },
    date: { type: "string", maxLen: 10 },
    time: { type: "string", maxLen: 5, desc: "HH:MM; needs a date" },
    priority: { type: "integer", min: 0, max: 3 },
    list: { type: "string", maxLen: 40 },
    tags: { type: "array", maxLen: 12, items: { type: "string", maxLen: 30 } },
    notes: { type: "string", maxLen: 2000 },
    recur: { type: "string", enum: ["none", "daily", "weekly", "monthly", "yearly"], desc: "needs a date" },
    alerts: { type: "array", maxLen: 4, items: { type: "integer", min: 0, max: 20160 }, desc: "minutes before it is due" }
  };
  /* a tool's words → the record's fields; an Error when they can't be */
  function reminderPatch(a, cur) {
    if (a.date && !validDate(a.date)) return fail("date must be a real YYYY-MM-DD date.");
    if (a.time && !TIME_RE.test(a.time)) return fail("time must be HH:MM.");
    var due = a.date !== undefined ? a.date : cur && cur.due;
    if ((a.time || (a.recur && a.recur !== "none") || (a.alerts && a.alerts.length)) && !due) return fail("A time, a repeat or an alert needs a date too. Nothing was saved.");
    var p = {};
    if (a.text !== undefined) p.title = a.text;
    if (a.date !== undefined) p.due = a.date || null;
    if (a.time !== undefined) p.dueTime = a.time || null;
    if (a.recur !== undefined) p.recur = a.recur === "none" ? "" : a.recur;
    ["priority", "tags", "notes", "alerts"].forEach(function (k) { if (a[k] !== undefined) p[k] = a[k]; });
    if (a.list !== undefined) { var l = a.list ? KOS.reminders.addList(a.list) : null; p.listId = l ? l.id : null; }
    return p;
  }
  def("todo_list", {
    desc: "Today's auto-generated items, the first 80 open reminders (reminders_list has them all), their lists and tags, and habits with streaks.",
    category: "planner", tier: "read", read: true, params: {},
    run: function (args, cb) {
      var open = KOS.reminders.query({ section: "all", sort: "due" });
      cb(null, {
        auto: KOS.todo.autoItems().map(function (a) { return { key: a.key, text: a.text, done: !!a.done }; }),
        reminders: paged("rows", open, args, 80, reminderOut).rows, remindersTotal: open.length,
        lists: KOS.reminders.lists().map(function (l) { return { id: l.id, name: l.name }; }),
        tags: KOS.reminders.tags().map(function (t) { return t.tag; }),
        habits: KOS.todo.habits().map(habitOut)
      });
    }
  });

  function habitOut(h) { return { id: h.id, text: h.text, streak: KOS.todo.habitStreak(h), doneToday: !!h.days[KOS.srs.todayISO()] }; }
  function habitById(id) { return KOS.todo.habits().filter(function (x) { return String(x.id) === String(id); })[0] || null; }

  /* a list a call made goes with its Undo, if nothing else is in it */
  function dropList(id) { if (id && !KOS.reminders.all().some(function (m) { return m.listId === id; })) KOS.reminders.deleteList(id); }
  def("todo_add_task", {
    desc: "Add reminders (tasks), one or many. `list` is a container (one each, made if new); `tags` are labels (many).",
    category: "planner", tier: "reversible", read: false, each: true,
    params: Object.assign(need(REMINDER, ["text"]), { subtasks: { type: "array", maxLen: 30, items: { type: "string", minLen: 1, maxLen: 300 } } }),
    run: function (args, cb) {
      var isNew = args.list && !listCalled(args.list), p = reminderPatch(args);
      if (p instanceof Error) { cb(p); return; }
      var t = KOS.reminders.add(p);
      if (!t) { cb(fail("A reminder needs some text.")); return; }
      (args.subtasks || []).forEach(function (x) { KOS.reminders.subAdd(t.id, x); });
      cb(null, reminderOut(KOS.reminders.get(t.id)),
        { label: "remove the reminder", run: function (ucb) { KOS.reminders.remove(t.id); if (isNew) dropList(p.listId); ucb(null); } });
    }
  });

  def("todo_update_task", {
    desc: "Change reminders (text, date, time, repeat, list, tags, notes, priority, alerts, subtasks): the same changes to every id, or an item for each. An empty string clears a field.",
    category: "planner", tier: "reversible", read: false, each: true, ids: "id",
    params: { id: { type: "recordId", required: true }, changes: { type: "object", required: true, props: Object.assign(need(REMINDER, []), {
      addSubtasks: { type: "array", maxLen: 30, items: { type: "string", minLen: 1, maxLen: 300 } },
      tickSubtasks: { type: "array", maxLen: 30, items: { type: "recordId" } },
      untickSubtasks: { type: "array", maxLen: 30, items: { type: "recordId" } },
      removeSubtasks: { type: "array", maxLen: 30, items: { type: "recordId" } } }) } },
    run: function (args, cb) {
      var R = KOS.reminders, cur = R.get(args.id), ch = args.changes;
      if (!cur) { cb(fail("No reminder with id " + args.id + ".")); return; }
      var ids = (cur.subs || []).map(function (s) { return s.id; });
      var lost = [].concat(ch.tickSubtasks || [], ch.untickSubtasks || [], ch.removeSubtasks || []).filter(function (x) { return ids.indexOf(x) < 0; });
      if (lost.length) { cb(fail("No subtask " + lost.join(", ") + " on that reminder.")); return; }
      var isNew = ch.list && !listCalled(ch.list), p = reminderPatch(ch, cur), snap = JSON.parse(JSON.stringify(cur));
      if (p instanceof Error) { cb(p); return; }
      if (Object.keys(p).length) R.update(args.id, p);
      (ch.addSubtasks || []).forEach(function (x) { R.subAdd(args.id, x); });
      (ch.tickSubtasks || []).forEach(function (x) { R.subToggle(args.id, x, true); });
      (ch.untickSubtasks || []).forEach(function (x) { R.subToggle(args.id, x, false); });
      (ch.removeSubtasks || []).forEach(function (x) { R.subRemove(args.id, x); });
      cb(null, Object.assign(reminderOut(R.get(args.id)), { updated: Object.keys(ch) }),
        { label: "restore the reminder", run: function (ucb) {
          R.update(args.id, { title: snap.title, due: snap.due, dueTime: snap.dueTime, recur: snap.recur || "", priority: snap.priority, tags: snap.tags,
            notes: snap.notes, alerts: snap.alerts, listId: snap.listId, subs: snap.subs });
          if (isNew) dropList(p.listId);
          ucb(null);
        } });
    }
  });

  def("todo_toggle_task", {
    desc: "Complete or un-complete reminders, one or many. Completing logs the normal todo session, subject to the daily reward cap; a repeating reminder rolls forward instead of closing.",
    category: "planner", tier: "reversible", read: false, ids: "id",
    params: { id: { type: "recordId", required: true }, done: { type: "boolean", required: true } },
    run: function (args, cb) {
      var R = KOS.reminders, t = R.get(args.id);
      if (!t) { cb(fail("No reminder with id " + args.id + ".")); return; }
      if (t.done === args.done) { cb(null, Object.assign(reminderOut(t), { unchanged: true })); return; }
      /* whether this pays is decided by the store's daily cap, not by us */
      var paid = args.done ? R.rewardState(t).pays : false, repeats = !!(t.recur && args.done);
      var r = args.done ? R.completeUndoable(args.id) : null;
      if (!r) R.complete(args.id, args.done);
      cb(null, Object.assign(reminderOut(R.get(args.id)), { rewarded: paid, repeated: repeats }),
        r ? { label: "undo the tick", run: function (ucb) { r.undo(); ucb(null); } } : null);
    }
  });

  /* the Error Log (CARBON-1-4, invariant 71a): read, add and resolve, with
     Undo; it moves no XP, gold or HP (KOS.errorLog) */
  var EL_SUBJ = ["compsci", "maths", "it", "code", "ja", "mind", "creatives", "general"];
  function elRow(x) {
    return tidy({ id: x.id, title: x.title, subject: x.subject, topicRef: x.topicRef, topic: x.topicTitle || x.topicRef, status: x.status, context: x.context,
      types: x.mistakeTypes, wrong: x.wrongNote, rule: x.ruleNote, reviews: x.reviewCount });
  }
  var MISTAKE = {
    title: { type: "string", minLen: 1, maxLen: 220 },
    subject: { type: "string", enum: EL_SUBJ },
    topicRef: { type: "string", maxLen: 60 },
    context: { type: "string", maxLen: 400 },
    wrongNote: { type: "string", maxLen: 600 },
    ruleNote: { type: "string", maxLen: 600 },
    mistakeTypes: { type: "array", maxLen: 7, items: { type: "string", enum: KOS.errorLog.MISTAKE_TYPES.map(function (t) { return t.id; }) } }
  };
  function mistakesBy(args) {
    var st = args.status || "all", s = KOS.store.state.errorLog;
    return ((s && s.items) || []).filter(function (x) {
      return (!args.subject || x.subject === args.subject) && (st === "all" || (st === "resolved") === (x.status === "resolved"));
    }).sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
  }
  def("errorlog_list", {
    desc: "The Error Log: logged mistakes, newest first, with their reasons and the rule to remember. Open ones by default.",
    category: "study", tier: "read", read: true,
    params: { subject: { type: "string", enum: EL_SUBJ }, status: { type: "string", enum: ["open", "resolved", "all"] }, offset: OFFSET },
    run: function (args, cb) {
      var items = mistakesBy({ subject: args.subject, status: args.status || "open" }), res = paged("items", items, args, 100, elRow);
      cb(null, Object.assign({ open: KOS.errorLog.openCount(), shown: res.items.length }, res));
    }
  });
  /* a specification's topic has to be one of its own */
  function badTopic(sid, ref) { return ref && SUBJECTS.indexOf(sid) >= 0 ? requireRef(sid, ref) : null; }
  def("errorlog_add", {
    desc: "Log mistakes in the Error Log, one or many: what went wrong and the rule to remember.",
    category: "study", tier: "reversible", read: false, each: true,
    params: need(MISTAKE, ["title"]),
    run: function (args, cb) {
      var bad = badTopic(args.subject, args.topicRef);
      if (bad) { cb(bad); return; }
      var r = KOS.errorLog.add(Object.assign({}, args, { source: "manual" }));
      cb(null, elRow(r), { label: "remove the mistake", run: function (ucb) { KOS.errorLog.remove(r.id); ucb(null); } });
    }
  });

  /* the hub's writes load on first use */
  function withErrorLog(cb, go) {
    function on() { if (KOS.errorLog.update) go(KOS.errorLog); else cb(fail("The Error Log could not load.")); }
    if (KOS.errorLog.update || !(KOS.lazy && KOS.lazy.need)) on(); else KOS.lazy.need("page-errorlog").then(on, on);
  }
  def("errorlog_update", {
    desc: "Change logged mistakes: title, subject, topic, notes, rule or types.",
    category: "study", tier: "reversible", read: false, each: true, ids: "id",
    params: { id: { type: "string", required: true, minLen: 1, maxLen: 48 }, changes: { type: "object", required: true, props: need(MISTAKE, []) } },
    run: function (args, cb) {
      withErrorLog(cb, function (L) {
        var cur = L.get(args.id), snap = cur && JSON.parse(JSON.stringify(cur));
        var bad = cur ? badTopic(args.changes.subject || cur.subject, args.changes.topicRef) : fail("No logged mistake with id " + args.id + ".");
        if (bad) { cb(bad); return; }
        cb(null, Object.assign(elRow(L.update(args.id, args.changes)), { updated: Object.keys(args.changes) }),
          { label: "restore the mistake", run: function (ucb) { L.update(args.id, snap); ucb(null); } });
      });
    }
  });
  def("errorlog_resolve", {
    desc: "Mark logged mistakes resolved (or reopen them), one or many.",
    category: "study", tier: "reversible", read: false, ids: "id",
    params: { id: { type: "string", required: true, minLen: 1, maxLen: 48 }, resolved: { type: "boolean", required: true } },
    run: function (args, cb) {
      withErrorLog(cb, function (L) {
        var cur = L.get(args.id);
        if (!cur) { cb(fail("No logged mistake with id " + args.id + ".")); return; }
        var prev = cur.status, r = L.setStatus(cur.id, args.resolved ? "resolved" : "open");
        cb(null, elRow(r), { label: "put its status back", run: function (ucb) { L.setStatus(cur.id, prev); ucb(null); } });
      });
    }
  });

  T.remover("errorlog_delete", {
    desc: "Delete logged mistakes: by ids, or every one of a subject or status.",
    category: "study", noun: ["mistake", "mistakes"], idType: { type: "string", minLen: 1, maxLen: 48 },
    filters: { subject: { type: "string", enum: EL_SUBJ }, status: { type: "string", enum: ["open", "resolved", "all"] } },
    match: function (args, cb) { cb(null, mistakesBy(args)); },
    get: function (id, cb) { cb(KOS.errorLog.get(id)); },
    name: function (x) { return x.title; },
    remove: function (x, cb) { KOS.errorLog.remove(x.id); cb(null); },
    list: function () { return KOS.store.state.errorLog.items; }
  });

  T.remover("todo_delete_task", {
    desc: "Delete reminders: by ids, or every one a filter matches (a section such as completed or overdue, a list, a tag, words).",
    category: "planner", noun: ["reminder", "reminders"], idType: { type: "recordId" }, filters: T.REMINDER_FILTERS,
    match: function (args, cb) { var r = T.remindersBy(args); if (r instanceof Error) cb(r); else cb(null, r); },
    get: function (id, cb) { cb(KOS.reminders.get(id)); },
    name: function (m) { return m.title; },
    remove: function (m, cb) { KOS.reminders.remove(m.id); cb(null); },
    list: function () { return KOS.reminders.all(); },
    back: function (recs, cb, was) { T.putBack(KOS.reminders.all(), recs.map(unlinked), was); if (KOS.ext) KOS.ext.noteLocal("reminders"); cb(null); }
  });

  def("todo_edit_lists", {
    desc: "Add, rename or delete a reminder list or tag. Deleting one keeps its reminders (they go to no list, or lose the tag).",
    category: "planner", tier: "consequential", read: false, each: true,
    params: { what: { type: "string", enum: ["list", "tag"], required: true }, action: { type: "string", enum: ["add", "rename", "delete"], required: true },
      name: { type: "string", required: true, minLen: 1, maxLen: 40 }, newName: { type: "string", minLen: 1, maxLen: 40 } },
    target: function (a, cb) { cb([{ desc: a.action + " the " + a.what + " “" + a.name + "”", fp: a.name }]); },
    run: function (args, cb) {
      var R = KOS.reminders, tag = args.what === "tag", l = tag ? null : listCalled(args.name), has = tag ? R.tags().some(function (t) { return t.tag === args.name; }) : !!l;
      if (args.action === "add") {
        if (tag) { cb(fail("A tag exists once a reminder carries it: use todo_update_task.")); return; }
        cb(null, { list: R.addList(args.name).name, added: 1 });
        return;
      }
      if (!has) { cb(fail("No " + args.what + " called “" + args.name + "”.")); return; }
      if (args.action === "rename" && !args.newName) { cb(fail("Give newName.")); return; }
      if (args.action === "rename") { if (tag) R.renameTag(args.name, args.newName); else R.renameList(l.id, args.newName); } else if (tag) R.deleteTag(args.name); else R.deleteList(l.id);
      cb(null, args.action === "rename" ? { what: args.what, name: args.newName, was: args.name, updated: ["name"] } : { what: args.what, title: args.name, deleted: true });
    }
  });

  def("todo_add_habit", {
    desc: "Add daily habits, one or many (routine_add for one with steps, days or times).",
    category: "planner", tier: "reversible", read: false, each: true,
    params: { text: { type: "string", required: true, minLen: 1, maxLen: 200 } },
    run: function (args, cb) {
      KOS.todo.addHabit(args.text);
      var hs = KOS.todo.habits();
      cb(null, habitOut(hs[hs.length - 1]));
    }
  });

  def("todo_tick_habit", {
    desc: "Tick (or untick) habits for today, one or many.",
    category: "planner", tier: "reversible", read: false, ids: "id",
    params: { id: { type: "recordId", required: true }, done: { type: "boolean", required: true } },
    run: function (args, cb) {
      if (!habitById(args.id)) { cb(fail("No habit with id " + args.id + ".")); return; }
      if (habitOut(habitById(args.id)).doneToday === args.done) { cb(null, Object.assign(habitOut(habitById(args.id)), { unchanged: true })); return; }
      var t = KOS.todo.tickHabit(args.id, args.done);
      cb(null, Object.assign(habitOut(habitById(args.id)), { doneToday: args.done }),
        t && t.ok ? { label: "undo the tick", run: function (ucb) { KOS.routines.undoTick(t.undo); ucb(null); } } : null);
    }
  });

  function wishOut(it) {
    return tidy({ id: it.id, module: it.module, title: it.title, price: it.price, currency: it.currency, status: it.status, priority: it.priority,
      releaseDate: it.releaseDate, retailer: it.retailer, retailerUrl: it.retailerUrl, author: it.author, linkedEntryId: it.linkedEntryId,
      volume: it.module === "books" ? it.physicalVolumeNumber : null, notes: it.notes });
  }
  var WISH = {
    title: { type: "string", minLen: 1, maxLen: 300 },
    price: { type: "number", min: 0, max: 100000 },
    author: { type: "string", maxLen: 200 },
    retailer: { type: "string", maxLen: 120 },
    retailerUrl: { type: "string", maxLen: 500 },
    releaseDate: { type: "string", maxLen: 10 },
    notes: { type: "string", maxLen: 2000 },
    linkedEntryId: { type: "integer", min: 1 },
    physicalVolumeNumber: { type: "integer", min: 1, max: 2000 }
  };
  function wishBy(args) {
    var q = (args.search || "").toLowerCase();
    return (args.status ? KOS.wishlist.byStatus(args.status) : KOS.wishlist.items()).filter(function (it) {
      return (!args.module || it.module === args.module) && (!q || it.title.toLowerCase().indexOf(q) >= 0);
    });
  }
  var WISH_FILTERS = { status: { type: "string", enum: ["wantToBuy", "waitingForRelease", "purchased", "cancelled"] },
    module: { type: "string", enum: ["books", "vn", "game"] }, search: { type: "string", maxLen: 80 } };
  def("wishlist_list", {
    desc: "The Purchase/Budget Planner: items by status, module or title words, plus the month's budget ledger. (This module is pure logistics — no rewards, no network.)",
    category: "planner", tier: "read", read: true, params: Object.assign({ offset: OFFSET }, WISH_FILTERS),
    run: function (args, cb) {
      var b = KOS.wishlist.budget();
      cb(null, Object.assign({ budget: { monthlyLimit: b.monthlyLimit, currency: b.currency, spentThisMonth: KOS.wishlist.currentMonthSpend() } }, paged("items", wishBy(args), args, 200, wishOut)));
    }
  });

  /* what is linked has to be in the vault */
  function withEntry(id, cb, go) {
    if (id == null) { go(); return; }
    KOS.mediadb.get(id, function (err, entry) { if (err || !entry) cb(fail("linkedEntryId " + id + " doesn't exist in the vault.")); else go(); });
  }
  def("wishlist_add_item", {
    desc: "Add items to the wishlist, one or many (planning only — nothing is spent until it's marked purchased).",
    category: "planner", tier: "reversible", read: false, each: true,
    params: Object.assign({ module: { type: "string", enum: ["books", "vn", "game"], required: true } }, need(WISH, ["title"])),
    run: function (args, cb) {
      if (args.releaseDate && !validDate(args.releaseDate)) { cb(fail("releaseDate must be a real YYYY-MM-DD date (release dates are manual by design).")); return; }
      withEntry(args.linkedEntryId, cb, function () {
        var it = KOS.wishlist.add(Object.assign({}, args, { status: args.releaseDate ? "waitingForRelease" : "wantToBuy" }));
        cb(null, wishOut(it), { label: "remove the wishlist item", run: function (ucb) { KOS.wishlist.remove(it.id); ucb(null); } });
      });
    }
  });

  def("wishlist_update_item", {
    desc: "Edit wishlist items' planning fields: the same changes to every id, or an item for each.",
    category: "planner", tier: "reversible", read: false, each: true, ids: "id",
    params: { id: { type: "integer", required: true, min: 1 }, changes: { type: "object", required: true, props: need(WISH, []) } },
    run: function (args, cb) {
      if (args.changes.releaseDate && !validDate(args.changes.releaseDate)) { cb(fail("releaseDate must be YYYY-MM-DD.")); return; }
      var prev = KOS.wishlist.get(args.id);
      if (!prev) { cb(fail("No wishlist item with id " + args.id + ".")); return; }
      withEntry(args.changes.linkedEntryId, cb, function () {
        var snapshot = JSON.parse(JSON.stringify(KOS.wishlist.get(args.id)));
        cb(null, Object.assign(wishOut(KOS.wishlist.update(args.id, args.changes)), { updated: Object.keys(args.changes) }),
          { label: "restore previous values", run: function (ucb) { KOS.wishlist.update(args.id, snapshot); ucb(null); } });
      });
    }
  });

  def("wishlist_set_status", {
    desc: "Move wishlist items between want-to-buy / waiting-for-release / cancelled. Purchasing is a separate, confirmed action (wishlist_mark_purchased).",
    category: "planner", tier: "reversible", read: false, ids: "id",
    params: { id: { type: "integer", required: true, min: 1 }, status: { type: "string", enum: ["wantToBuy", "waitingForRelease", "cancelled"], required: true } },
    run: function (args, cb) {
      var it = KOS.wishlist.get(args.id);
      if (!it) { cb(fail("No wishlist item with id " + args.id + ".")); return; }
      if (it.status === "purchased") { cb(fail("“" + it.title + "” is already purchased — reverting a purchase is done on the Wishlist UI.")); return; }
      if (it.status === args.status) { cb(null, Object.assign(wishOut(it), { unchanged: true })); return; }
      var prev = it.status, place = it.priority;
      KOS.wishlist.setStatus(args.id, args.status);
      cb(null, wishOut(KOS.wishlist.get(args.id)),
        { label: "restore status " + prev, run: function (ucb) { var now = KOS.wishlist.setStatus(args.id, prev); if (now) { now.priority = place; KOS.store.save(); } ucb(null); } });
    }
  });

  def("wishlist_mark_purchased", {
    desc: "Record REAL purchases, one or many: commits each price to this month's budget history and hands the item off to the Collection (the existing local handoff — no network, no rewards).",
    category: "planner", tier: "consequential", read: false, ids: "id", noun: ["purchase", "purchases"],
    params: { id: { type: "integer", required: true, min: 1 } },
    target: function (args, cb) {
      var it = KOS.wishlist.get(args.id);
      cb(it ? [{ desc: it.title + (it.price ? " (" + it.currency + it.price + ")" : ""), fp: it.id + "|" + it.title + "|" + it.price + "|" + it.status }] : []);
    },
    run: function (args, cb) {
      var it = KOS.wishlist.get(args.id);
      if (!it) { cb(fail("No wishlist item with id " + args.id + ".")); return; }
      if (it.status === "purchased") { cb(null, { id: args.id, title: it.title, alreadyPurchased: true }); return; }
      KOS.wishlist.markPurchased(args.id);
      KOS.wishlist.handoffPurchased(args.id, function (err, entry, detail) {
        cb(null, Object.assign(wishOut(KOS.wishlist.get(args.id)), { purchased: true, spentThisMonth: KOS.wishlist.currentMonthSpend(),
          collectionHandoff: err ? { failed: true, reason: err.message, retryable: true }
            : { applied: !!entry || !!(detail && detail.alreadyApplied), entryId: entry ? entry.id : null } }));
      });
    }
  });

  T.remover("wishlist_remove_item", {
    desc: "Remove wishlist items: by ids, or every one a filter matches (status, module, title words). A Collection entry already made is never deleted by this.",
    category: "planner", noun: ["wishlist item", "wishlist items"], idType: { type: "integer", min: 1 }, filters: WISH_FILTERS,
    match: function (args, cb) { cb(null, wishBy(args)); },
    get: function (id, cb) { cb(KOS.wishlist.get(id)); },
    name: function (it) { return it.title; },
    remove: function (it, cb) { KOS.wishlist.remove(it.id); cb(null); },
    /* a purchase's place in the budget history is not put back by an Undo */
    canBack: function (it) { return it.status !== "purchased"; },
    list: function () { return KOS.store.state.wishlist.items; }
  });

  def("wishlist_set_budget", {
    desc: "Change the shared monthly budget limit (currency can only change while nothing priced/purchased exists — the domain rule).",
    category: "planner", tier: "consequential", read: false,
    params: {
      monthlyLimit: { type: "number", min: 0, max: 1000000 },
      currency: { type: "string", maxLen: 3, minLen: 1 }
    },
    run: function (args, cb) {
      if (args.monthlyLimit === undefined && args.currency === undefined) { cb(fail("Nothing to change.")); return; }
      var before = JSON.parse(JSON.stringify(KOS.wishlist.budget()));
      var b = KOS.wishlist.setBudget(args);
      var currencyRefused = args.currency !== undefined && b.currency !== args.currency;
      cb(null, { monthlyLimit: b.monthlyLimit, currency: b.currency,
        currencyChangeRefused: currencyRefused || undefined,
        was: { monthlyLimit: before.monthlyLimit, currency: before.currency } });
    }
  });

  def("goals_list", {
    desc: "Goals of every domain (study, productivity, money, code, collection, governor) with live progress, pace (ahead/on-track/behind) and, for a repeating goal, this period and the run of periods met.",
    category: "planner", tier: "read", read: true,
    params: { domain: { type: "string", enum: ["study", "productivity", "money", "code", "collection", "governor"] }, search: { type: "string", maxLen: 80 }, offset: OFFSET },
    run: function (args, cb) {
      var q = (args.search || "").toLowerCase();
      KOS.goals.compute(function (err, rows) {
        if (err) { cb(err); return; }
        rows = rows.filter(function (g) { return (!args.domain || g._domain === args.domain) && (!q || g.title.toLowerCase().indexOf(q) >= 0); });
        cb(null, paged("goals", rows, args, 100, function (g) {
          var o = Object.assign(goalOut(g), { domain: g._domain, target: g._target, current: g._current, unit: g._unit || undefined, pct: g._pct,
            status: g._status, pace: g._pace || undefined, projectedFinish: g._projected || undefined,
            displayOnly: g._displayOnly || undefined, note: g._meta || undefined });
          if (g.repeat) {
            var keys = Object.keys(g.outcomes || {}).sort().slice(-12);
            o.period = g._period; o.runMet = g._run;
            o.recent = keys.map(function (k) { return { period: k, met: g.outcomes[k].met, value: g.outcomes[k].value }; });
          }
          return o;
        }));
      });
    }
  });

  def("goals_types", {
    desc: "The goal types that can be created, by domain: what each measures, its unit, whether it can repeat weekly/monthly, and the links it takes (subject, category, pot, capstone).",
    category: "planner", tier: "read", read: true,
    params: { domain: { type: "string", enum: ["study", "productivity", "money", "code", "collection", "governor"] } },
    run: function (args, cb) {
      cb(null, { types: KOS.goals.types(args.domain ? { domain: args.domain } : null).map(function (d) {
        return { id: d.id, domain: d.domain, label: d.label, unit: d.unit || undefined,
          direction: d.direction, repeats: !!d.repeat || undefined, manual: !d.auto || undefined,
          displayOnly: d.displayOnly || undefined,
          links: Object.keys(d.fields || {}).filter(function (k) { return d.fields[k]; }) };
      }) });
    }
  });

  function goalOut(g) {
    var links = tidy(Object.assign({}, g.links));
    return tidy({ id: g.id, title: g.title, detail: g.detail, notes: g.notes, type: g.type, domain: g.domain, kind: g.kind, target: g.target,
      current: g.kind === "manual" ? g.current : null, status: g.status, startDate: g.startDate, deadline: g.deadline, repeat: g.repeat, milestones: g.milestones,
      module: g.module, genre: g.genre, links: Object.keys(links).length ? links : null, pinned: g.pinned || null, archived: g.archived || null });
  }

  def("goals_add", {
    desc: "Add goals, one or many. Give `type` (see goals_types) — or, for older callers, kind manual/auto with a Collection metric. A repeating goal (repeat week|month) has no deadline. Links: subject (study/focus types), category (money spend/income), pot (money-save), capstone (code-capstone).",
    category: "planner", tier: "reversible", read: false, each: true,
    params: {
      title: { type: "string", required: true, minLen: 1, maxLen: 200 },
      detail: { type: "string", maxLen: 1000 },
      notes: { type: "string", maxLen: 2000 },
      type: { type: "string", maxLen: 40 },
      deadline: { type: "string", maxLen: 10 },
      startDate: { type: "string", maxLen: 10 },
      repeat: { type: "string", enum: ["week", "month"] },
      milestones: { type: "array", maxLen: 8, items: { type: "number", min: 0 } },
      kind: { type: "string", enum: ["manual", "auto"] },
      metric: { type: "string", maxLen: 40 },
      genre: { type: "string", maxLen: 60 },
      subject: { type: "string", maxLen: 20 },
      category: { type: "string", maxLen: 40 },
      pot: { type: "string", maxLen: 40 },
      capstone: { type: "string", maxLen: 40 },
      target: { type: "number", required: true, min: 0, max: 1000000 },
      current: { type: "integer", min: 0, max: 100000 }
    },
    run: function (args, cb) {
      var badD = badDates(args, ["deadline", "startDate"]);
      if (badD) { cb(badD); return; }
      var fields = Object.assign({}, args);
      if (!fields.type) {
        if (args.kind === "manual") fields.type = "custom-manual";
        else if (args.kind === "auto") {
          var ids = KOS.goals.metrics().map(function (m) { return m.id; });
          if (!args.metric || ids.indexOf(args.metric) === -1) { cb(fail("auto goals need a metric — one of: " + ids.join(", "))); return; }
          fields.type = args.metric;
        } else { cb(fail("Give a goal type — goals_types lists them.")); return; }
      }
      var def = KOS.goals.types().filter(function (d) { return d.id === fields.type; })[0];
      if (!def) { cb(fail("Unknown goal type " + fields.type + " — goals_types lists them.")); return; }
      if (args.subject && KOS.subjects.ids().indexOf(args.subject) < 0) { cb(fail("No subject " + args.subject + ": one of " + KOS.subjects.ids().join(", ") + ".")); return; }
      if (args.current !== undefined && def.auto) { cb(fail("“" + def.label + "” is measured by the app: leave current out.")); return; }
      if (fields.repeat && !def.repeat) { cb(fail("“" + def.label + "” measures the present state, so it cannot repeat.")); return; }
      if (fields.repeat && fields.deadline) { cb(fail("A repeating goal has no deadline; each week or month is judged on its own.")); return; }
      if (def.fields.pot && !(args.pot && KOS.money && KOS.money.pot(args.pot))) { cb(fail("money-save needs a pot id — money_overview lists the pots.")); return; }
      if (args.category && KOS.money && !KOS.money.category(args.category)) { cb(fail("No money category " + args.category + ".")); return; }
      if (args.genre && !fields.filterValue) { fields.filterKind = "genre"; fields.filterValue = args.genre; }
      fields.links = { subject: args.subject, category: args.category, pot: args.pot, capstone: args.capstone };
      ["subject", "category", "pot", "capstone", "kind", "metric", "genre"].forEach(function (k) { delete fields[k]; });
      var g = KOS.goals.add(fields);
      cb(null, goalOut(g), { label: "remove the goal", run: function (ucb) { KOS.goals.remove(g.id); ucb(null); } });
    }
  });

  def("goals_update", {
    desc: "Change goals' fields, manual progress, pin or archive: the same changes to every id, or an item for each. An empty deadline clears it.",
    category: "planner", tier: "reversible", read: false, each: true, ids: "id",
    params: {
      id: { type: "integer", required: true, min: 1 },
      changes: { type: "object", required: true, props: {
        title: { type: "string", minLen: 1, maxLen: 200 },
        detail: { type: "string", maxLen: 1000 },
        notes: { type: "string", maxLen: 2000 },
        startDate: { type: "string", maxLen: 10 },
        deadline: { type: "string", maxLen: 10 },
        repeat: { type: "string", enum: ["none", "week", "month"] },
        milestones: { type: "array", maxLen: 8, items: { type: "number", min: 0 } },
        target: { type: "number", min: 0, max: 1000000 },
        current: { type: "integer", min: 0, max: 100000 },
        pinned: { type: "boolean", desc: "three at most" },
        archived: { type: "boolean" }
      } }
    },
    run: function (args, cb) {
      var ch = Object.assign({}, args.changes), bad = badDates(ch, ["deadline", "startDate"]), prev = KOS.goals.get(args.id);
      if (bad) { cb(bad); return; }
      if (!prev) { cb(fail("No goal with id " + args.id + ".")); return; }
      if (ch.current !== undefined && prev.kind !== "manual") { cb(fail("“" + prev.title + "” is an auto goal — its progress is computed, not set.")); return; }
      var type = KOS.goals.typeDef(prev.type), snapshot = JSON.parse(JSON.stringify(prev));
      if (ch.repeat === "none") ch.repeat = null;
      if (ch.repeat && type && !type.repeat) { cb(fail("“" + type.label + "” cannot repeat.")); return; }
      if (ch.deadline && (ch.repeat || (ch.repeat === undefined && prev.repeat))) { cb(fail("A repeating goal has no deadline.")); return; }
      if (ch.pinned !== undefined) { var p = KOS.goals.pin(args.id, ch.pinned); if (!p.ok) { cb(fail(p.why)); return; } delete ch.pinned; }
      if (Object.keys(ch).length) KOS.goals.update(args.id, ch);
      cb(null, Object.assign(goalOut(KOS.goals.get(args.id)), { updated: Object.keys(args.changes) }),
        { label: "restore previous values", run: function (ucb) { KOS.goals.update(args.id, Object.assign({ pinned: false }, snapshot)); ucb(null); } });
    }
  });

  T.remover("goals_delete", {
    desc: "Delete goals: by ids, or every one a filter matches (domain, status, archived, title words).",
    category: "planner", noun: ["goal", "goals"], idType: { type: "integer", min: 1 },
    filters: { domain: { type: "string", enum: ["study", "productivity", "money", "code", "collection", "governor"] },
      status: { type: "string", enum: ["active", "completed", "failed", "all"] }, archived: { type: "boolean" }, search: { type: "string", maxLen: 80 } },
    match: function (args, cb) {
      var q = (args.search || "").toLowerCase();
      cb(null, KOS.goals.all().filter(function (g) {
        return (!args.domain || g.domain === args.domain) && (!args.status || args.status === "all" || g.status === args.status) && (args.archived === undefined || !!g.archived === args.archived) && (!q || g.title.toLowerCase().indexOf(q) >= 0);
      }));
    },
    get: function (id, cb) { cb(KOS.goals.get(id)); },
    name: function (g) { return g.title; },
    remove: function (g, cb) { KOS.goals.remove(g.id); cb(null); },
    list: function () { return KOS.store.state.goals.items; }
  });

  /* ======================================================================
     MONEY (roadmap 5.4, decision C): totals by default, single entries
     only when asked; every write is undoable; nothing here touches the
     Governor. Amounts in and out are in the base currency's major unit.
     ====================================================================== */
  function major(minor) { return minor == null ? null : Math.round(minor) / 100; }
  function needMoney(cb) {
    if (!KOS.money || !KOS.money.available()) { cb(fail("Money needs IndexedDB, which this browser does not offer.")); return false; }
    return true;
  }
  function catName(id) { var c = KOS.money.category(id); return c ? c.name : id; }
  function catId(nameOrId) {
    if (!nameOrId) return null;
    var c = KOS.money.category(nameOrId);
    if (c) return c.id;
    var low = String(nameOrId).toLowerCase();
    var hit = KOS.money.categories({ archived: true }).filter(function (x) { return x.name.toLowerCase() === low; })[0];
    return hit ? hit.id : null;
  }
  /* ======================================================================
     EXAMS (the Exams & Deadlines hub, roadmap 5.8). What an assessment
     covers is changed only behind the approval card (plan §15).
     ====================================================================== */
  function examsReady(cb) { if (!KOS.exams || !KOS.exams.all) { cb({ error: "The Exams hub is not loaded." }); return false; } return true; }
  function examBrief(a) {
    var rd = KOS.exams.readiness(a), sb = KOS.exams.startBy(a);
    return { id: a.id, title: a.title, tier: a.tier, subject: a.subject || null, date: a.date || null, provisional: !!a.provisional,
      daysLeft: KOS.exams.daysTo(a), startBy: sb ? sb.date : null, band: rd && rd.band ? rd.band.band : null,
      limitingSignal: rd && rd.band ? rd.band.limitName || null : null, hasResult: !!a.result };
  }
  function sigOut(sig) {
    var out = {};
    Object.keys(sig || {}).forEach(function (k) {
      var x = sig[k];
      if (x.thin) { out[k] = { silent: true, why: x.why }; return; }
      if (k === "coverage") out[k] = { covered: Math.round(100 * x.value) + "%", leavesMet: x.met, of: x.of };
      else if (k === "rag") out[k] = { green: Math.round(100 * x.green) + "%", amber: Math.round(100 * x.amber) + "%", red: Math.round(100 * x.red) + "%", rated: x.rated };
      else if (k === "recall") out[k] = { recall: Math.round(100 * x.value) + "%", on: x.on, ratedCards: x.rated, weakest: (x.weakest || []).slice(0, 5).map(function (w) { return { ref: w.ref, title: w.title, recall: Math.round(100 * w.r) + "%" }; }) };
      else if (k === "practice") out[k] = { timedPapers: x.n, lastPct: x.last, targetPct: x.targetPct, predicted: x.predicted && x.predicted.lo ? { lo: x.predicted.lo, hi: x.predicted.hi } : null };
    });
    return out;
  }
  def("exams_overview", {
    desc: "The Exams hub: every assessment still ahead (real exams, mocks, topic tests, retrieval quizzes, deadlines) with its date, days left, start-by date and readiness band (Ready, On track, At risk with the signal holding it down, or not enough evidence), plus whether Exam Season is on. past: true for the ones behind, newest first.",
    category: "study", tier: "read", read: true,
    params: { subject: { type: "string", enum: SUBJECTS }, tier: { type: "string", enum: ["real_exam", "mock", "topic_test", "retrieval_test", "deadline"] }, past: { type: "boolean" }, offset: OFFSET },
    run: function (args, cb) {
      if (!examsReady(cb)) return;
      var sn = KOS.exams.season(), rows = (args.past ? KOS.exams.past() : KOS.exams.upcoming()).filter(function (a) { return (!args.subject || a.subject === args.subject) && (!args.tier || a.tier === args.tier); });
      cb(null, Object.assign({ season: { on: !!sn.on, until: sn.last ? sn.last.date : null } }, paged(args.past ? "past" : "upcoming", rows, args, 30, examBrief),
        { undated: KOS.exams.all().filter(function (a) { return !a.archived && !a.date; }).slice(0, 30).map(function (a) { return { id: a.id, title: a.title, tier: a.tier }; }) }));
    }
  });
  def("exam_detail", {
    desc: "One assessment by id (from exams_overview): its readiness as four separate signals (coverage, RAG, projected recall, timed practice; each silent below its evidence), its scope size, where the next ten marks come from, and its linked goals.",
    category: "study", tier: "read", read: true,
    params: { id: { type: "string", required: true, maxLen: 24 } },
    run: function (args, cb) {
      if (!examsReady(cb)) return;
      var a = KOS.exams.get(args.id);
      if (!a) { cb({ error: "No assessment " + args.id + " — exams_overview lists them." }); return; }
      var rd = KOS.exams.readiness(a), nm = KOS.exams.nextMarks ? KOS.exams.nextMarks(a) : null;
      var out = examBrief(a);
      out.scopeLeaves = KOS.exams.leaves(a).length;
      out.signals = rd ? sigOut(rd.signals) : {};
      out.nextTenMarks = nm && !nm.thin && nm.items ? nm.items.map(function (r) {
        return { topic: r.title, from: r.from, lostOf: r.avail ? r.lost + " of " + r.avail : undefined, recall: r.recall != null ? Math.round(100 * r.recall) + "%" : undefined, mostLostTo: r.top || undefined };
      }) : nm && nm.thin ? nm.why : null;
      out.goals = KOS.goals ? KOS.goals.byExam(a.id).map(function (g) { return { id: g.id, title: g.title, type: g.type, status: g.status }; }) : [];
      cb(null, out);
    }
  });
  def("exam_attempts", {
    desc: "The papers logged for one assessment (by id): date, marks and %, timed or not, practice or the result, and the marks lost by tag where questions were marked. Marks only — never notes.",
    category: "study", tier: "read", read: true,
    params: { id: { type: "string", required: true, maxLen: 24 } },
    run: function (args, cb) {
      if (!examsReady(cb)) return;
      var a = KOS.exams.get(args.id);
      if (!a) { cb({ error: "No assessment " + args.id + " — exams_overview lists them." }); return; }
      cb(null, { id: a.id, title: a.title, attempts: KOS.exams.attemptsFor(a).slice(-20).map(function (e) {
        var lost = {};
        (e.questions || []).forEach(function (q) { if (q.max != null && q.got != null && q.got < q.max) (q.tags && q.tags.length ? q.tags : ["untagged"]).forEach(function (t) { lost[t] = (lost[t] || 0) + (q.max - q.got) / (q.tags && q.tags.length ? q.tags.length : 1); }); });
        return { date: e.date, paper: e.paper || e.topic || null, marks: e.marks, max: e.max, pct: KOS.tracker.pct(e), timed: !!e.timed, role: e.role || "practice",
          lostByTag: Object.keys(lost).length ? lost : undefined };
      }) });
    }
  });

  function examOut(a) {
    var L = function (refs) { return (refs || []).map(function (k) { return k + " " + (KOS.spec.label(k) || ""); }).slice(0, 60); }, s = a.scope || {};
    return tidy({ id: a.id, title: a.title, tier: a.tier, subject: a.subject, date: a.date, time: a.time, durationMins: a.durationMins, board: a.board, paper: a.paper,
      location: a.location, seat: a.seat, provisional: a.provisional || null, marks: a.marks, calculator: a.calculator, extraTime: a.extraTime || null, startBy: a.startBy,
      planHours: a.planHours, alerts: a.alerts, target: a.target, notes: a.notes, capsReviews: a.cap || null, scope: L(s.include), scopeExcludes: L(s.exclude),
      scopeFromPacingUpTo: s.pacing ? s.pacing.upTo : null, checklist: (a.checklist || []).map(function (c) { return { text: c.text, done: !!c.done }; }),
      milestones: (a.milestones || []).map(function (m) { return tidy({ text: m.text, date: m.date, done: !!m.done }); }),
      result: a.result ? tidy({ marks: a.result.marks, max: a.result.max, grade: a.result.grade, on: a.result.at }) : null });
  }
  var EXAM = {
    title: { type: "string", minLen: 1, maxLen: 120 },
    tier: { type: "string", enum: ["real_exam", "mock", "topic_test", "retrieval_test", "deadline"] },
    subject: { type: "string", enum: SUBJECTS },
    date: { type: "string", maxLen: 10 },
    time: { type: "string", maxLen: 5, pattern: T.TIME_OR_NONE },
    durationMins: { type: "integer", min: 1, max: 600 },
    board: { type: "string", maxLen: 30 },
    paper: { type: "string", maxLen: 60 },
    location: { type: "string", maxLen: 80 },
    seat: { type: "string", maxLen: 20 },
    provisional: { type: "boolean" },
    marks: { type: "integer", min: 0, max: 1000 },
    calculator: { type: "string", enum: ["none", "allowed"] },
    extraTime: { type: "integer", min: 0, max: 100, desc: "percent" },
    startBy: { type: "string", maxLen: 10 },
    planHours: { type: "number", min: 0.5, max: 60 },
    target: { type: "string", maxLen: 12, desc: "grade aimed for" },
    alerts: { type: "array", maxLen: 4, items: { type: "integer", min: 0, max: 40320 }, desc: "minutes before" },
    notes: { type: "string", maxLen: 4000 }
  };
  function noExam(id) { return fail("No assessment " + id + " — exams_overview lists them."); }
  def("exam_add", {
    desc: "Add exams, mocks, tests or deadlines to the Exams hub, one or many. What it covers is set with exam_set_scope.",
    category: "study", tier: "reversible", read: false, each: true, params: need(EXAM, ["title", "tier"]),
    run: function (args, cb) {
      if (!examsReady(cb)) return;
      var bad = badDates(args, ["date", "startBy"]);
      if (bad) { cb(bad); return; }
      var a = KOS.exams.add(args);
      cb(null, examOut(a), { label: "remove the assessment", run: function (ucb) { KOS.exams.remove(a.id); ucb(null); } });
    }
  });

  def("exam_update", {
    desc: "Change assessments' details (date, time, place, marks, target, notes…): the same changes to every id, or an item for each. Not what it covers: exam_set_scope.",
    category: "study", tier: "reversible", read: false, each: true, ids: "id",
    params: { id: { type: "string", required: true, maxLen: 24 }, changes: { type: "object", required: true, props: need(EXAM, []) } },
    run: function (args, cb) {
      if (!examsReady(cb)) return;
      var cur = KOS.exams.get(args.id), bad = badDates(args.changes, ["date", "startBy"]);
      if (bad || !cur) { cb(bad || noExam(args.id)); return; }
      var snap = JSON.parse(JSON.stringify(cur));
      cb(null, Object.assign(examOut(KOS.exams.update(args.id, args.changes)), { updated: Object.keys(args.changes) }),
        { label: "restore the assessment", run: function (ucb) { KOS.exams.update(args.id, snap); ucb(null); } });
    }
  });

  def("exam_set_scope", {
    desc: "Set what assessments cover (and leave out), as \"subject:ref\" keys; a unit counts for every topic in it. Replaces the scope it had. Needs the user's approval.",
    category: "study", tier: "consequential", read: false, each: true, ids: "id", noun: ["assessment", "assessments"],
    params: { id: { type: "string", required: true, maxLen: 24 }, include: { type: "array", required: true, maxLen: 200, items: { type: "string", maxLen: 60 } },
      exclude: { type: "array", maxLen: 200, items: { type: "string", maxLen: 60 } } },
    target: function (args, cb) {
      var a = KOS.exams.get(args.id);
      cb(a ? [{ desc: "Scope of " + a.title + ": " + args.include.map(function (k) { return KOS.spec.label(k) || k; }).join(", "), fp: a.id + "|" + JSON.stringify(a.scope) }] : []);
    },
    run: function (args, cb) {
      if (!examsReady(cb)) return;
      var a = KOS.exams.get(args.id), bad = T.checkRefs(args.include) || T.checkRefs(args.exclude);
      if (bad || !a) { cb(bad || noExam(args.id)); return; }
      var was = JSON.parse(JSON.stringify(a.scope));
      a = KOS.exams.update(args.id, { scope: { include: args.include, exclude: args.exclude || [] } });
      cb(null, Object.assign(examOut(a), { scopeLeaves: KOS.exams.leaves(a).length }),
        { label: "put the scope back", run: function (ucb) { KOS.exams.update(args.id, { scope: was }); ucb(null); } });
    }
  });

  T.remover("exam_delete", {
    desc: "Delete assessments (exams, mocks, tests, deadlines): by ids, or every one of a subject or tier. Its goals are kept, unlinked, and so are the papers logged for it.",
    category: "study", noun: ["assessment", "assessments"], idType: { type: "string", maxLen: 24 },
    filters: { subject: EXAM.subject, tier: EXAM.tier },
    match: function (args, cb) { cb(null, KOS.exams.all().filter(function (a) { return (!args.subject || a.subject === args.subject) && (!args.tier || a.tier === args.tier); })); },
    get: function (id, cb) { cb(KOS.exams.get(id)); },
    name: function (a) { return a.title + (a.date ? " (" + a.date + ")" : ""); },
    remove: function (a, cb) { KOS.exams.remove(a.id); cb(null); }
  });
  def("money_overview", {
    desc: "Money for one month (default: this one): income, outgoings, left to spend, safe to spend today, each category against its budget, bills in the next 14 days, subscriptions per month and pot balances. Totals only — no payees or notes.",
    category: "planner", tier: "read", read: true,
    params: { month: { type: "string", maxLen: 7, desc: "YYYY-MM (the month's key; with a payday start it is the month the period starts in)" } },
    run: function (args, cb) {
      if (!needMoney(cb)) return;
      var M = KOS.money, today = KOS.goals.todayISO();
      var key = args.month && /^\d{4}-\d{2}$/.test(args.month) ? args.month : M.periodKey(today);
      M.summary(key, function (err, s) {
        if (err) { cb(err); return; }
        var ins = M.insights(s, today);
        M.potBalances(function (e2, bal) {
          var subs = M.subscriptions();
          cb(null, {
            month: key, from: s.from, to: s.to, currency: M.data().currency,
            income: major(s.income), outgoings: major(s.outgoings), toPots: major(s.toPots) || undefined,
            budgetTotal: major(s.budgetTotal), left: major(ins.left), safeToSpendToday: major(ins.safeToday),
            monthEndProjection: major(ins.projection), daysWithData: s.days,
            categories: Object.keys(s.byCat).map(function (id) {
              var c = s.byCat[id];
              return { id: id, name: catName(id), spent: major(c.net) || undefined, income: major(c.income) || undefined,
                budget: major(c.budget), left: c.left == null ? undefined : major(c.left), over: c.over || undefined };
            }),
            upcomingBills: M.upcoming(today, M.periodRange(key).to > today ? KOS.srs.addDays(today, 14) : today, today)
              .filter(function (o) { return o.state !== "done" && o.state !== "skip"; }).slice(0, 20)
              .map(function (o) { return { rule: o.rule, name: o.name, date: o.date, amount: major(o.minor), state: o.state }; }),
            subscriptions: { count: subs.items.length, perMonth: major(subs.perMonth), perYear: major(subs.perYear) },
            pots: M.pots().map(function (p) { return { id: p.id, name: p.name, balance: major((bal || {})[p.id] || 0), target: major(p.target), by: p.by || undefined }; })
          });
        });
      });
    }
  });
  function noCat(name) { return fail(name.trim() ? "No category " + name + "." : "A category can be changed, not cleared."); }
  function txOut(t) {
    return tidy({ id: t.syncId, date: t.date, amount: major(t.minor), kind: t.kind, category: t.cat ? catName(t.cat) : null, payee: t.payee, note: t.note, tags: t.tags,
      pot: t.pot, direction: t.dir, split: (t.splits || []).map(function (s) { return { category: catName(s.cat), amount: major(s.minor) }; }),
      from: t.src === "wishlist" ? "Budget Planner" : t.src === "rule" || t.rule ? "recurring" : t.src === "csv" ? "import" : null });
  }
  var TX = {
    date: { type: "string", maxLen: 10 },
    amount: { type: "number", min: 0.01, max: 1000000 },
    kind: { type: "string", enum: ["out", "in", "refund"] },
    category: { type: "string", maxLen: 60 },
    payee: { type: "string", maxLen: 80 },
    note: { type: "string", maxLen: 500 },
    tags: { type: "array", maxLen: 12, items: { type: "string", maxLen: 30 } }
  };
  var TX_FILTERS = { from: { type: "string", maxLen: 10 }, to: { type: "string", maxLen: 10 }, category: { type: "string", maxLen: 60 }, search: { type: "string", maxLen: 80 } };
  function txBy(args, limit, cb) {
    var cat = args.category ? catId(args.category) : null;
    var bad = args.category && !cat ? fail("No category " + args.category + ".") : badDates(args, ["from", "to"]);
    if (bad) { cb(bad); return; }
    KOS.money.list({ from: args.from, to: args.to, cat: cat || undefined, search: args.search, limit: limit, before: args.before }, cb);
  }
  def("money_transactions", {
    desc: "Single transactions in full (date, amount, kind, category, payee, note, tags) — only when the user asks to see entries. Newest first.",
    category: "planner", tier: "read", read: true,
    params: Object.assign({ limit: { type: "integer", min: 1, max: 200 }, before: { type: "string", maxLen: 100, desc: "older than this: nextBefore of the last answer" } }, TX_FILTERS),
    run: function (args, cb) {
      if (!needMoney(cb)) return;
      var at = args.before && args.before.split("|");
      txBy(Object.assign({}, args, { before: at ? { date: at[0], syncId: at[1] || "" } : null }), args.limit || 60, function (err, rows, more) {
        if (err) cb(err); else cb(null, Object.assign({ transactions: rows.map(txOut) }, more ? { nextBefore: more.date + "|" + more.syncId } : {}));
      });
    }
  });
  def("money_add_transaction", {
    desc: "Record money in or out (kind out | in | refund), one entry or many. Category by id or name.",
    category: "planner", tier: "reversible", read: false, each: true, params: need(TX, ["date", "amount", "kind"]),
    run: function (args, cb) {
      if (!needMoney(cb)) return;
      if (!validDate(args.date)) { cb(fail("date must be YYYY-MM-DD.")); return; }
      var cat = args.category ? catId(args.category) : null;
      if (args.category && !cat) { cb(fail("No category " + args.category + ".")); return; }
      KOS.money.addTx(Object.assign({}, args, { cat: cat }), function (err, t) {
        if (err) { cb(err); return; }
        cb(null, txOut(t), { label: "remove the transaction", run: function (ucb) { KOS.money.deleteTx(t.syncId, function (e) { ucb(e || null); }); } });
      });
    }
  });

  def("money_update_transaction", {
    desc: "Change transactions (date, amount, kind, category, payee, note, tags): the same changes to every id, or an item for each.",
    category: "planner", tier: "reversible", read: false, each: true, ids: "id",
    params: { id: { type: "string", required: true, maxLen: 80 }, changes: { type: "object", required: true, props: need(TX, []) } },
    run: function (args, cb) {
      if (!needMoney(cb)) return;
      var ch = Object.assign({}, args.changes), bad = badDates(ch, ["date"]);
      if (ch.category !== undefined) { ch.cat = catId(ch.category); if (!ch.cat) bad = noCat(ch.category); }
      if (bad) { cb(bad); return; }
      KOS.money.getTx(args.id, function (err, was) {
        if (err || !was) { cb(err || fail("No transaction with id " + args.id + ".")); return; }
        if (ch.amount != null) { ch.minor = KOS.money.toMinor(ch.amount); ch.splits = null; }
        if (ch.cat) ch.splits = null;
        KOS.money.updateTx(args.id, ch, function (e2, t) {
          if (e2) { cb(e2); return; }
          cb(null, Object.assign(txOut(t), { updated: Object.keys(args.changes) }),
            { label: "restore the transaction", run: function (ucb) { KOS.money.updateTx(args.id, was, function (e) { ucb(e || null); }); } });
        });
      });
    }
  });
  T.remover("money_delete_transaction", {
    desc: "Delete transactions: by ids, or every one a filter matches (dates, category, words). A Budget Planner purchase is removed in the Planner instead.",
    category: "planner", noun: ["transaction", "transactions"], idType: { type: "string", maxLen: 80 }, filters: TX_FILTERS,
    match: function (args, cb) {
      if (!needMoney(cb)) return;
      var all = [];
      (function page(before) {
        txBy(Object.assign({ before: before }, args), 200, function (err, rows, more) {
          if (err) { cb(err); return; }
          all = all.concat(rows);
          if (more) page(more); else cb(null, all);
        });
      })();
    },
    get: function (id, cb) { if (!KOS.money.available()) cb(null); else KOS.money.getTx(id, function (e, t) { cb(t || null); }); },
    idOf: function (t) { return t.syncId; },
    name: function (t) { return t.date + " " + KOS.money.format(t.minor) + (t.payee ? " " + t.payee : t.cat ? " " + catName(t.cat) : ""); },
    refuse: function (t) { return t.src === "wishlist" ? "This purchase belongs to the Budget Planner" : null; },
    remove: function (t, cb) { KOS.money.deleteTx(t.syncId, cb); }
  });

  function ruleOut(r) {
    var today = KOS.goals.todayISO(), later = (r.prices || []).filter(function (p) { return p.from > today; });
    return tidy({ id: r.id, name: r.name, amount: major(KOS.money.amountOn(r, today)), laterPrices: later.map(function (p) { return { from: p.from, amount: major(p.minor) }; }), kind: r.kind, category: r.cat ? catName(r.cat) : null, pot: r.pot, payee: r.payee, note: r.note,
      every: r.every.n + " " + r.every.unit, start: r.start, end: r.end, subscription: r.sub || null, trialEnd: r.trialEnd, archived: r.archived || null,
      perMonth: major(KOS.money.perMonth(r)), next: r.archived ? null : KOS.money.occurrences(r, today, "9999-12-31").slice(0, 3) });
  }
  def("money_rules", {
    desc: "Every recurring payment, income and subscription in full, with its next dates.",
    category: "planner", tier: "read", read: true, params: { subscriptionsOnly: { type: "boolean" }, archived: { type: "boolean", desc: "include archived ones" } },
    run: function (args, cb) { cb(null, { rules: KOS.money.rules({ archived: args.archived, sub: args.subscriptionsOnly ? true : null }).map(ruleOut) }); }
  });
  def("money_set_budget", {
    desc: "Set a category's monthly budget (amount), or clear it (amount omitted). The Collection category's budget is the Budget Planner's monthly limit.",
    category: "planner", tier: "reversible", read: false,
    params: { category: { type: "string", required: true, maxLen: 60 }, amount: { type: "number", min: 0, max: 1000000 } },
    run: function (args, cb) {
      var id = catId(args.category);
      if (!id) { cb(fail("No category " + args.category + ".")); return; }
      var c = KOS.money.category(id);
      if (c.kind === "in") { cb(fail("An income category has no budget.")); return; }
      var was = KOS.money.budgetOf(c);
      KOS.money.setBudget(id, args.amount == null ? null : args.amount);
      cb(null, { category: c.name, budget: args.amount == null ? null : args.amount, was: major(was) },
        { label: "restore the budget", run: function (ucb) { KOS.money.setBudget(id, was == null ? null : was / 100); ucb(null); } });
    }
  });
  var RULE = {
    name: { type: "string", minLen: 1, maxLen: 80 },
    amount: { type: "number", min: 0.01, max: 1000000 },
    start: { type: "string", maxLen: 10 },
    every: { type: "integer", min: 1, max: 365 },
    unit: { type: "string", enum: ["day", "week", "month", "year"] },
    end: { type: "string", maxLen: 10 },
    kind: { type: "string", enum: ["out", "in"] },
    category: { type: "string", maxLen: 60 },
    payee: { type: "string", maxLen: 80 },
    note: { type: "string", maxLen: 500 },
    subscription: { type: "boolean" },
    trialEnd: { type: "string", maxLen: 10 }
  };
  def("money_add_rule", {
    desc: "Add recurring payments or income, one or many (a subscription when subscription is true): every N days/weeks/months/years from start. It is computed, never copied; each occurrence is then confirmed or skipped.",
    category: "planner", tier: "reversible", read: false, each: true, params: need(RULE, ["name", "amount", "start"]),
    run: function (args, cb) {
      var bad = badDates(args, ["start", "end", "trialEnd"]);
      if (bad) { cb(bad); return; }
      var cat = args.category ? catId(args.category) : (args.subscription ? "subscriptions" : null);
      if (args.category && !cat) { cb(fail("No category " + args.category + ".")); return; }
      var r = KOS.money.addRule({ name: args.name, amount: args.amount, start: args.start, end: args.end || null, payee: args.payee, note: args.note,
        every: { n: args.every || 1, unit: args.unit || "month" }, kind: args.kind || "out", cat: cat,
        sub: !!args.subscription, trialEnd: args.trialEnd || null });
      if (!r) { cb(fail("That rule could not be made.")); return; }
      cb(null, ruleOut(r), { label: "remove the rule", run: function (ucb) { KOS.money.removeRule(r.id); ucb(null); } });
    }
  });

  def("money_update_rule", {
    desc: "Change recurring rules. A new amount counts from amountFrom (default today), so the past keeps its price. archived: true stops it and keeps its history.",
    category: "planner", tier: "reversible", read: false, each: true, ids: "id",
    params: { id: { type: "string", required: true, maxLen: 40 }, changes: { type: "object", required: true, props: Object.assign(need(RULE, []), { amountFrom: { type: "string", maxLen: 10 }, archived: { type: "boolean" } }) } },
    run: function (args, cb) {
      var M = KOS.money, r = M.rule(args.id), ch = Object.assign({}, args.changes), bad = badDates(ch, ["start", "end", "trialEnd", "amountFrom"]);
      if (ch.category !== undefined) { ch.cat = catId(ch.category); if (!ch.cat) bad = noCat(ch.category); }
      if (ch.amountFrom && ch.amount == null) bad = fail("amountFrom needs the new amount with it.");
      if (bad || !r) { cb(bad || fail("No rule " + args.id + ".")); return; }
      var snap = JSON.parse(JSON.stringify(r)), amount = ch.amount;
      if (ch.every || ch.unit) ch.every = { n: ch.every || r.every.n, unit: ch.unit || r.every.unit };
      if (ch.subscription !== undefined) ch.sub = ch.subscription;
      if (ch.start) ch.dom = null;
      ["amount", "category", "unit", "subscription", "amountFrom"].forEach(function (k) { delete ch[k]; });
      if (Object.keys(ch).length && !M.updateRule(args.id, ch)) { cb(fail("That rule could not be changed.")); return; }
      if (amount != null) { r = M.rule(args.id); M.setPrice(args.id, amount, args.changes.amountFrom && args.changes.amountFrom < r.start ? r.start : args.changes.amountFrom); }
      cb(null, Object.assign(ruleOut(M.rule(args.id)), { updated: Object.keys(args.changes) }), { label: "restore the rule", run: function (ucb) {
        var list = M.data().rules, i = list.findIndex(function (x) { return x.id === snap.id; });
        if (i >= 0) { snap.marks = list[i].marks; snap.updatedAt = Date.now(); list[i] = snap; KOS.store.save(); }
        ucb(null);
      } });
    }
  });

  T.remover("money_delete_rule", {
    desc: "Delete recurring payments, income or subscriptions by ids. Entries they already made stay.",
    category: "planner", noun: ["recurring rule", "recurring rules"], idType: { type: "string", maxLen: 40 },
    get: function (id, cb) { cb(KOS.money.rule(id)); },
    name: function (r) { return r.name; },
    remove: function (r, cb) { KOS.money.removeRule(r.id); cb(null); },
    list: function () { return KOS.money.data().rules; }
  });
  /* An occurrence already confirmed holds a real transaction, perhaps edited since: neither tool writes
     over it. Undo puts a skip back where there was one. */
  function taken(r, date) {
    var m = r.marks[date];
    return m && m.s === "done" ? fail("“" + r.name + "” on " + date + " is already confirmed: change its transaction (" + m.tx + ") with money_update_transaction, or delete it to clear it.") : null;
  }
  function unmark(r, date, was) {
    return { label: was ? "put the skip back" : "leave it unconfirmed", run: function (ucb) {
      KOS.money.unmark(r.id, date, function (e) { if (e || !was) ucb(e || null); else KOS.money.skip(r.id, date, function (e2) { ucb(e2 || null); }); });
    } };
  }
  def("money_confirm_bill", {
    desc: "Confirm occurrences of recurring rules as paid (or received), one or many, optionally at a different amount. Each becomes one transaction.",
    category: "planner", tier: "reversible", read: false, each: true,
    params: { rule: { type: "string", required: true, maxLen: 40 }, date: { type: "string", required: true, maxLen: 10 }, amount: { type: "number", min: 0.01, max: 1000000 } },
    run: function (args, cb) {
      var r = KOS.money.rule(args.rule);
      var no = r ? taken(r, args.date) : fail("No rule " + args.rule + "."), was = r && r.marks[args.date];
      if (no) { cb(no); return; }
      KOS.money.confirm(args.rule, args.date, { amount: args.amount }, function (err, t) {
        if (err) { cb(err); return; }
        cb(null, { rule: args.rule, name: r.name, date: args.date, amount: major(t.minor), transaction: t.syncId, confirmed: true }, unmark(r, args.date, was));
      });
    }
  });
  def("money_skip_bill", {
    desc: "Skip occurrences of recurring rules, one or many (it did not happen this time). undo: true clears a skip made by mistake (a confirmed one: money_delete_transaction).",
    category: "planner", tier: "reversible", read: false, each: true,
    params: { rule: { type: "string", required: true, maxLen: 40 }, date: { type: "string", required: true, maxLen: 10 }, undo: { type: "boolean" } },
    run: function (args, cb) {
      var r = KOS.money.rule(args.rule);
      if (!r || KOS.money.occurrences(r, args.date, args.date)[0] !== args.date) { cb(fail("That is not an occurrence of this rule.")); return; }
      var no = taken(r, args.date), was = r.marks[args.date];
      if (no) { cb(no); return; }
      if (!args.undo && was) { cb(null, { rule: args.rule, name: r.name, date: args.date, skipped: true, unchanged: true }); return; }
      if (args.undo) { KOS.money.unmark(args.rule, args.date, function (e) { if (e) cb(e); else cb(null, { rule: args.rule, name: r.name, date: args.date, status: "unconfirmed" }, was ? { label: "skip it again", run: function (ucb) { KOS.money.skip(args.rule, args.date, function (e2) { ucb(e2 || null); }); } } : null); }); return; }
      KOS.money.skip(args.rule, args.date, function (err) {
        if (err) { cb(err); return; }
        cb(null, { rule: args.rule, name: r.name, date: args.date, skipped: true }, unmark(r, args.date));
      });
    }
  });
  function potOut(p) { return tidy({ id: p.id, name: p.name, target: major(p.target), by: p.by, why: p.why, pinned: p.pinned || null, archived: p.archived || null }); }
  var POT = { name: { type: "string", minLen: 1, maxLen: 60 }, target: { type: "number", min: 0, max: 10000000 }, by: { type: "string", maxLen: 10 }, why: { type: "string", maxLen: 140 } };
  def("money_add_pot", {
    desc: "Make savings pots, one or many (a target and a date are optional).",
    category: "planner", tier: "reversible", read: false, each: true, params: need(POT, ["name"]),
    run: function (args, cb) {
      if (args.by && !validDate(args.by)) { cb(fail("by must be YYYY-MM-DD.")); return; }
      var p = KOS.money.addPot({ name: args.name, targetAmount: args.target, by: args.by, why: args.why });
      cb(null, potOut(p), { label: "archive the pot", run: function (ucb) { KOS.money.updatePot(p.id, { archived: true }); ucb(null); } });
    }
  });

  def("money_update_pot", {
    desc: "Change savings pots: name, target, date, reason, pinned, or archived (a pot is archived, not deleted, so its transfers stay true).",
    category: "planner", tier: "reversible", read: false, each: true, ids: "id",
    params: { id: { type: "string", required: true, maxLen: 40 }, changes: { type: "object", required: true, props: Object.assign({ pinned: { type: "boolean" }, archived: { type: "boolean" } }, POT) } },
    run: function (args, cb) {
      var p = KOS.money.pot(args.id), ch = Object.assign({}, args.changes), bad = badDates(ch, ["by"]);
      if (bad || !p) { cb(bad || fail("No pot " + args.id + ".")); return; }
      var snap = JSON.parse(JSON.stringify(p));
      if (ch.target != null) { ch.targetAmount = ch.target; delete ch.target; }
      cb(null, Object.assign(potOut(KOS.money.updatePot(args.id, ch)), { updated: Object.keys(args.changes) }),
        { label: "restore the pot", run: function (ucb) { KOS.money.updatePot(args.id, snap); ucb(null); } });
    }
  });

  def("money_edit_category", {
    desc: "Add money categories, or change one (give its id or name in category): name, budget, rollover, archived. A category is archived, not deleted, so its entries keep it.",
    category: "planner", tier: "reversible", read: false, each: true,
    params: { category: { type: "string", maxLen: 60, desc: "omit to add a new one" }, name: { type: "string", minLen: 1, maxLen: 60 }, kind: { type: "string", enum: ["out", "in"] },
      budget: { type: "number", min: 0, max: 1000000 }, rollover: { type: "boolean" }, archived: { type: "boolean" } },
    run: function (args, cb) {
      var M = KOS.money, id = args.category ? catId(args.category) : null, c = id && M.category(id), snap = c && JSON.parse(JSON.stringify(c)), p = {};
      if (args.category && !c) { cb(fail("No category " + args.category + ".")); return; }
      if (!c && !args.name) { cb(fail("A new category needs a name.")); return; }
      if (c && args.kind && args.kind !== c.kind) { cb(fail("A category keeps its kind (" + c.kind + "): add a new one instead.")); return; }
      if (args.budget !== undefined && (c ? c.kind : args.kind) === "in") { cb(fail("An income category has no budget.")); return; }
      ["name", "rollover", "archived"].concat(c ? [] : ["kind"]).forEach(function (k) { if (args[k] !== undefined) p[k] = args[k]; });
      c = c ? M.updateCategory(id, p) : M.addCategory(p);
      if (args.budget !== undefined && c.kind !== "in") { M.setBudget(c.id, args.budget); c = M.category(c.id); }
      cb(null, tidy({ id: c.id, name: c.name, kind: c.kind, budget: major(M.budgetOf(c)), rollover: c.rollover || null, archived: c.archived || null }),
        { label: snap ? "restore the category" : "archive the category", run: function (ucb) {
          if (snap && args.budget !== undefined && snap.budgetFrom) M.setBudget(c.id, null);
          M.updateCategory(c.id, snap || { archived: true });
          ucb(null);
        } });
    }
  });
  def("money_transfer", {
    desc: "Move money into pots (direction in) or out of them (direction out), one move or many. A transfer is never spending.",
    category: "planner", tier: "reversible", read: false, each: true,
    params: { pot: { type: "string", required: true, maxLen: 40 }, amount: { type: "number", required: true, min: 0.01, max: 10000000 },
      direction: { type: "string", enum: ["in", "out"] }, date: { type: "string", maxLen: 10 }, note: { type: "string", maxLen: 500 } },
    run: function (args, cb) {
      if (!needMoney(cb)) return;
      if (args.date && !validDate(args.date)) { cb(fail("date must be YYYY-MM-DD.")); return; }
      KOS.money.addTx({ kind: "transfer", pot: args.pot, dir: args.direction || "in", amount: args.amount, date: args.date || KOS.goals.todayISO(), note: args.note }, function (err, t) {
        if (err) { cb(err); return; }
        cb(null, txOut(t), { label: "undo the transfer", run: function (ucb) { KOS.money.deleteTx(t.syncId, function (e) { ucb(e || null); }); } });
      });
    }
  });
})();
