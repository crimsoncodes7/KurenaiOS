/* Kurenai OS — core/aitools-planner.js
   The assistant's tools for the calendar, tasks, Wishlist, Goals, Money and Exams.
   Shared helpers: aitoolkit.js; the contract every tool keeps: aitools.js. */
(function () {
  "use strict";
  var KOS = window.KOS, T = KOS.ai._kit;
  var SUBJECTS = T.SUBJECTS, def = T.def, fail = T.fail, requireRef = T.requireRef, clampText = T.clampText, TIME_RE = T.TIME_RE, validDate = T.validDate;

  /* ======================================================================
     PLANNER — calendar · tasks/habits · wishlist (invariant #5a: the
     wishlist tools call ONLY KOS.wishlist; no governor, no network) · goals
     ====================================================================== */
  def("calendar_list_events", {
    desc: "List calendar events, optionally windowed by date or type.",
    category: "planner", tier: "read", read: true,
    params: {
      from: { type: "string", maxLen: 10 }, to: { type: "string", maxLen: 10 },
      type: { type: "string", enum: ["exam", "deadline", "study", "lesson", "personal"] }
    },
    run: function (args, cb) {
      if (args.from && !validDate(args.from)) { cb(fail("from must be YYYY-MM-DD.")); return; }
      if (args.to && !validDate(args.to)) { cb(fail("to must be YYYY-MM-DD.")); return; }
      var rows = KOS.store.state.calendar.events.filter(function (e) {
        if (args.type && e.type !== args.type) return false;
        if (args.from && e.date < args.from) return false;
        if (args.to && e.date > args.to) return false;
        return true;
      });
      cb(null, { total: rows.length, events: rows.slice(0, 100).map(function (e) {
        return { id: e.id, title: e.title, date: e.date, time: e.time, type: e.type,
          subject: e.subject, ref: e.ref, recur: e.recur };
      }), upcomingDeadlines: KOS.calendar.deadlines().slice(0, 10).map(function (d) {
        /* deadlines() returns {ev, date, days} — reading id/title straight
           off the wrapper handed the model ten nulls */
        return { id: d.ev.id, title: d.ev.title, date: d.date, type: d.ev.type, days: d.days };
      }) });
    }
  });

  def("calendar_add_event", {
    desc: "Add a calendar event (exam/deadline/study/lesson/personal; weekly recurrence supported).",
    category: "planner", tier: "reversible", read: false,
    params: {
      title: { type: "string", required: true, minLen: 1, maxLen: 200 },
      date: { type: "string", required: true, maxLen: 10 },
      time: { type: "string", maxLen: 5, pattern: /^\d{2}:\d{2}$/ },
      type: { type: "string", enum: ["exam", "deadline", "study", "lesson", "personal"], required: true },
      subject: { type: "string", enum: SUBJECTS },
      ref: { type: "string", maxLen: 40 },
      recur: { type: "string", enum: ["none", "weekly"] }
    },
    run: function (args, cb) {
      if (!validDate(args.date)) { cb(fail("date must be a real YYYY-MM-DD date.")); return; }
      if (args.subject && args.ref) {
        var bad = requireRef(args.subject, args.ref);
        if (bad) { cb(bad); return; }
      }
      var ev = KOS.calendar.addEvent({ title: args.title, date: args.date, time: args.time || null,
        type: args.type, subject: args.subject || null, ref: args.ref || null, recur: args.recur || "none" });
      cb(null, { id: ev.id, title: ev.title, date: ev.date },
        { label: "remove the event", run: function (ucb) { KOS.calendar.deleteEvent(ev.id); ucb(null); } });
    }
  });

  def("calendar_update_event", {
    desc: "Update a calendar event's fields.",
    category: "planner", tier: "reversible", read: false,
    params: {
      id: { type: "recordId", required: true },
      changes: { type: "object", required: true, props: {
        title: { type: "string", minLen: 1, maxLen: 200 },
        date: { type: "string", maxLen: 10 },
        time: { type: "string", maxLen: 5, pattern: /^\d{2}:\d{2}$/ },
        type: { type: "string", enum: ["exam", "deadline", "study", "lesson", "personal"] },
        recur: { type: "string", enum: ["none", "weekly"] }
      } }
    },
    run: function (args, cb) {
      if (args.changes.date && !validDate(args.changes.date)) { cb(fail("date must be a real YYYY-MM-DD date.")); return; }
      var prev = KOS.store.state.calendar.events.find(function (e) { return e.id === args.id; });
      if (!prev) { cb(fail("No event with id " + args.id + ".")); return; }
      var snapshot = JSON.parse(JSON.stringify(prev));
      KOS.calendar.updateEvent(args.id, args.changes);
      cb(null, { id: args.id, updated: Object.keys(args.changes) },
        { label: "restore previous event", run: function (ucb) {
          KOS.calendar.updateEvent(args.id, snapshot); ucb(null);
        } });
    }
  });

  def("calendar_delete_event", {
    desc: "Delete a calendar event. Permanent.",
    category: "planner", tier: "consequential", read: false,
    params: { id: { type: "recordId", required: true } },
    run: function (args, cb) {
      var prev = KOS.store.state.calendar.events.find(function (e) { return e.id === args.id; });
      if (!prev) { cb(fail("No event with id " + args.id + ".")); return; }
      KOS.calendar.deleteEvent(args.id);
      cb(null, { id: args.id, deleted: true, title: prev.title });
    }
  });

  def("todo_list", {
    desc: "Today's auto-generated items, reminders (with their lists and tags), and habits with streaks.",
    category: "planner", tier: "read", read: true, params: {},
    run: function (args, cb) {
      cb(null, {
        auto: KOS.todo.autoItems().map(function (a) { return { key: a.key, text: a.text, done: !!a.done }; }),
        /* Build 6.2: reminders live in their own store — lists are
           containers, tags are cross-list labels, and both are reported */
        reminders: KOS.reminders.query({ section: "all", sort: "due" }).slice(0, 80).map(function (m) {
          return { id: m.id, title: m.title, done: m.done, due: m.due || null, dueTime: m.dueTime || null,
            priority: m.priority, list: KOS.reminders.listName(m.listId), tags: m.tags || [],
            overdue: KOS.reminders.isOverdue(m), subs: (m.subs || []).length };
        }),
        lists: KOS.reminders.lists().map(function (l) { return { id: l.id, name: l.name }; }),
        tags: KOS.reminders.tags().map(function (t) { return t.tag; }),
        habits: KOS.todo.habits().map(function (h) {
          return { id: h.id, text: h.text, streak: KOS.todo.habitStreak(h),
            doneToday: !!h.days[KOS.srs.todayISO()] };
        })
      });
    }
  });

  def("todo_add_task", {
    desc: "Add a reminder. `list` is a container (one per reminder); `tags` are cross-list labels (many).",
    category: "planner", tier: "reversible", read: false,
    params: {
      text: { type: "string", required: true, minLen: 1, maxLen: 500 },
      date: { type: "string", maxLen: 10 },
      time: { type: "string", maxLen: 5 },
      priority: { type: "integer", min: 0, max: 3 },
      list: { type: "string", maxLen: 40 },
      tags: { type: "array", items: { type: "string", maxLen: 30 } },
      notes: { type: "string", maxLen: 2000 }
    },
    run: function (args, cb) {
      if (args.date && !validDate(args.date)) { cb(fail("date must be a real YYYY-MM-DD date.")); return; }
      if (args.time && !TIME_RE.test(args.time)) { cb(fail("time must be HH:MM.")); return; }
      var listId = null;
      if (args.list) { var l = KOS.reminders.addList(args.list); listId = l ? l.id : null; }
      var t = KOS.reminders.add({ title: args.text, due: args.date || null, dueTime: args.time || null,
        priority: args.priority || 0, listId: listId, tags: args.tags || [], notes: args.notes || "" });
      if (!t) { cb(fail("A reminder needs some text.")); return; }
      cb(null, { id: t.id, title: t.title, due: t.due, list: KOS.reminders.listName(t.listId), tags: t.tags },
        { label: "remove the reminder", run: function (ucb) { KOS.reminders.remove(t.id); ucb(null); } });
    }
  });

  def("todo_toggle_task", {
    desc: "Complete or un-complete a reminder. Completing logs the normal todo session, subject to the daily reward cap; a repeating reminder rolls forward instead of closing.",
    category: "planner", tier: "reversible", read: false,
    params: {
      id: { type: "recordId", required: true },
      done: { type: "boolean", required: true }
    },
    run: function (args, cb) {
      var t = KOS.reminders.get(args.id);
      if (!t) { cb(fail("No reminder with id " + args.id + ".")); return; }
      if (t.done === args.done) { cb(null, { id: t.id, done: t.done, unchanged: true }); return; }
      /* whether this pays is decided by the store's daily cap, not by us */
      var paid = args.done ? KOS.reminders.rewardState(t).pays : false;
      var after = KOS.reminders.complete(args.id, args.done);
      cb(null, { id: t.id, done: !!after.done, due: after.due, rewarded: paid,
        repeated: !!(t.recur && args.done) });
    }
  });

  /* the Error Log (CARBON-1-4, invariant 71a): read, add and resolve, with
     Undo; it moves no XP, gold or HP (KOS.errorLog) */
  var EL_SUBJ = ["compsci", "maths", "it", "code", "ja", "mind", "creatives", "general"];
  function elRow(x) {
    return { id: x.id, title: x.title, subject: x.subject, topic: x.topicTitle || x.topicRef || null, status: x.status,
      types: x.mistakeTypes, wrong: x.wrongNote || null, rule: x.ruleNote || null, reviews: x.reviewCount };
  }
  def("errorlog_list", {
    desc: "The Error Log: logged mistakes, newest first, with their reasons and the rule to remember. Open ones by default.",
    category: "study", tier: "read", read: true,
    params: { subject: { type: "string", enum: EL_SUBJ }, status: { type: "string", enum: ["open", "resolved", "all"] } },
    run: function (args, cb) {
      var st = args.status || "open", s = KOS.store.state.errorLog;
      var items = ((s && s.items) || []).filter(function (x) {
        return (!args.subject || x.subject === args.subject) && (st === "all" || (st === "resolved") === (x.status === "resolved"));
      }).sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
      cb(null, { open: KOS.errorLog.openCount(), shown: Math.min(items.length, 60), items: items.slice(0, 60).map(elRow) });
    }
  });
  def("errorlog_add", {
    desc: "Log a mistake in the Error Log: what went wrong and the rule to remember.",
    category: "study", tier: "reversible", read: false,
    params: {
      title: { type: "string", required: true, minLen: 1, maxLen: 220 },
      subject: { type: "string", enum: EL_SUBJ },
      wrongNote: { type: "string", maxLen: 600 },
      ruleNote: { type: "string", maxLen: 600 },
      mistakeTypes: { type: "array", maxLen: 7, items: { type: "string", enum: KOS.errorLog.MISTAKE_TYPES.map(function (t) { return t.id; }) } }
    },
    run: function (args, cb) {
      var r = KOS.errorLog.add({ title: args.title, subject: args.subject, wrongNote: args.wrongNote, ruleNote: args.ruleNote,
        mistakeTypes: args.mistakeTypes, source: "manual" });
      cb(null, elRow(r), { label: "remove the mistake", run: function (ucb) { KOS.errorLog.remove(r.id); ucb(null); } });
    }
  });
  def("errorlog_resolve", {
    desc: "Mark a logged mistake resolved (or reopen it).",
    category: "study", tier: "reversible", read: false,
    params: { id: { type: "string", required: true, minLen: 1, maxLen: 48 }, resolved: { type: "boolean", required: true } },
    run: function (args, cb) {
      function go() {
        var L = KOS.errorLog, cur = L.get(args.id);
        if (!cur) { cb(fail("No logged mistake with id " + args.id + ".")); return; }
        if (!L.setStatus) { cb(fail("The Error Log could not load.")); return; }
        var prev = cur.status, r = L.setStatus(cur.id, args.resolved ? "resolved" : "open");
        cb(null, elRow(r), { label: "put its status back", run: function (ucb) { L.setStatus(cur.id, prev); ucb(null); } });
      }
      if (KOS.errorLog.setStatus || !(KOS.lazy && KOS.lazy.need)) { go(); return; }
      KOS.lazy.need("page-errorlog").then(go, go);
    }
  });

  def("todo_delete_task", {
    desc: "Delete a reminder. Permanent.",
    category: "planner", tier: "consequential", read: false,
    params: { id: { type: "recordId", required: true } },
    run: function (args, cb) {
      var t = KOS.reminders.get(args.id);
      if (!t) { cb(fail("No reminder with id " + args.id + ".")); return; }
      KOS.reminders.remove(args.id);
      cb(null, { id: args.id, deleted: true, text: t.title });
    }
  });

  def("todo_add_habit", {
    desc: "Add a daily habit.",
    category: "planner", tier: "reversible", read: false,
    params: { text: { type: "string", required: true, minLen: 1, maxLen: 200 } },
    run: function (args, cb) {
      KOS.todo.addHabit(args.text);
      var hs = KOS.todo.habits();
      var h = hs[hs.length - 1];
      cb(null, { id: h.id, text: h.text });
    }
  });

  def("todo_tick_habit", {
    desc: "Tick (or untick) a habit for today.",
    category: "planner", tier: "reversible", read: false,
    params: {
      id: { type: "recordId", required: true },
      done: { type: "boolean", required: true }
    },
    run: function (args, cb) {
      var h = KOS.todo.habits().find(function (x) { return String(x.id) === String(args.id); });
      if (!h) { cb(fail("No habit with id " + args.id + ".")); return; }
      KOS.todo.tickHabit(args.id, args.done);
      h = KOS.todo.habits().find(function (x) { return String(x.id) === String(args.id); }) || h;
      cb(null, { id: args.id, doneToday: args.done, streak: KOS.todo.habitStreak(h) });
    }
  });

  def("wishlist_list", {
    desc: "The Purchase/Budget Planner: items by status plus the month's budget ledger. (This module is pure logistics — no rewards, no network.)",
    category: "planner", tier: "read", read: true,
    params: { status: { type: "string", enum: ["wantToBuy", "waitingForRelease", "purchased", "cancelled"] } },
    run: function (args, cb) {
      var items = args.status ? KOS.wishlist.byStatus(args.status) : KOS.wishlist.items();
      var b = KOS.wishlist.budget();
      cb(null, {
        budget: { monthlyLimit: b.monthlyLimit, currency: b.currency,
          spentThisMonth: KOS.wishlist.currentMonthSpend() },
        total: items.length,
        items: items.slice(0, 100).map(function (it) {
          return { id: it.id, module: it.module, title: it.title, price: it.price,
            currency: it.currency, status: it.status, priority: it.priority,
            releaseDate: it.releaseDate, retailer: it.retailer || null,
            linkedEntryId: it.linkedEntryId, notes: clampText(it.notes, 300) };
        })
      });
    }
  });

  def("wishlist_add_item", {
    desc: "Add an item to the wishlist (planning only — nothing is spent until it's marked purchased).",
    category: "planner", tier: "reversible", read: false,
    params: {
      module: { type: "string", enum: ["books", "vn", "game"], required: true },
      title: { type: "string", required: true, minLen: 1, maxLen: 300 },
      price: { type: "number", min: 0, max: 100000 },
      retailer: { type: "string", maxLen: 120 },
      releaseDate: { type: "string", maxLen: 10 },
      notes: { type: "string", maxLen: 2000 },
      linkedEntryId: { type: "integer", min: 1 },
      physicalVolumeNumber: { type: "integer", min: 1, max: 2000 }
    },
    run: function (args, cb) {
      if (args.releaseDate && !validDate(args.releaseDate)) { cb(fail("releaseDate must be a real YYYY-MM-DD date (release dates are manual by design).")); return; }
      function doAdd() {
        var it = KOS.wishlist.add({ module: args.module, title: args.title, price: args.price,
          retailer: args.retailer, releaseDate: args.releaseDate || null,
          status: args.releaseDate ? "waitingForRelease" : "wantToBuy",
          notes: args.notes, linkedEntryId: args.linkedEntryId != null ? args.linkedEntryId : null,
          physicalVolumeNumber: args.physicalVolumeNumber });
        cb(null, { id: it.id, title: it.title, status: it.status },
          { label: "remove the wishlist item", run: function (ucb) { KOS.wishlist.remove(it.id); ucb(null); } });
      }
      if (args.linkedEntryId != null) {
        KOS.mediadb.get(args.linkedEntryId, function (err, entry) {
          if (err || !entry) { cb(fail("linkedEntryId " + args.linkedEntryId + " doesn't exist in the vault.")); return; }
          doAdd();
        });
      } else doAdd();
    }
  });

  def("wishlist_update_item", {
    desc: "Edit a wishlist item's planning fields.",
    category: "planner", tier: "reversible", read: false,
    params: {
      id: { type: "integer", required: true, min: 1 },
      changes: { type: "object", required: true, props: {
        title: { type: "string", minLen: 1, maxLen: 300 },
        price: { type: "number", min: 0, max: 100000 },
        retailer: { type: "string", maxLen: 120 },
        releaseDate: { type: "string", maxLen: 10 },
        notes: { type: "string", maxLen: 2000 },
        physicalVolumeNumber: { type: "integer", min: 1, max: 2000 }
      } }
    },
    run: function (args, cb) {
      if (args.changes.releaseDate && !validDate(args.changes.releaseDate)) { cb(fail("releaseDate must be YYYY-MM-DD.")); return; }
      var prev = KOS.wishlist.get(args.id);
      if (!prev) { cb(fail("No wishlist item with id " + args.id + ".")); return; }
      var snapshot = JSON.parse(JSON.stringify(prev));
      KOS.wishlist.update(args.id, args.changes);
      cb(null, { id: args.id, updated: Object.keys(args.changes) },
        { label: "restore previous values", run: function (ucb) {
          KOS.wishlist.update(args.id, snapshot); ucb(null);
        } });
    }
  });

  def("wishlist_set_status", {
    desc: "Move a wishlist item between want-to-buy / waiting-for-release / cancelled. Purchasing is a separate, confirmed action (wishlist_mark_purchased).",
    category: "planner", tier: "reversible", read: false,
    params: {
      id: { type: "integer", required: true, min: 1 },
      status: { type: "string", enum: ["wantToBuy", "waitingForRelease", "cancelled"], required: true }
    },
    run: function (args, cb) {
      var it = KOS.wishlist.get(args.id);
      if (!it) { cb(fail("No wishlist item with id " + args.id + ".")); return; }
      if (it.status === "purchased") { cb(fail("“" + it.title + "” is already purchased — reverting a purchase is done in the Planner UI.")); return; }
      var prev = it.status;
      KOS.wishlist.setStatus(args.id, args.status);
      cb(null, { id: args.id, status: args.status },
        { label: "restore status " + prev, run: function (ucb) { KOS.wishlist.setStatus(args.id, prev); ucb(null); } });
    }
  });

  def("wishlist_mark_purchased", {
    desc: "Record a REAL purchase: commits the price to this month's budget history and hands the item off to the Collection (the existing local handoff — no network, no rewards).",
    category: "planner", tier: "consequential", read: false,
    params: { id: { type: "integer", required: true, min: 1 } },
    run: function (args, cb) {
      var it = KOS.wishlist.get(args.id);
      if (!it) { cb(fail("No wishlist item with id " + args.id + ".")); return; }
      if (it.status === "purchased") { cb(null, { id: args.id, alreadyPurchased: true }); return; }
      KOS.wishlist.markPurchased(args.id);
      KOS.wishlist.handoffPurchased(args.id, function (err, entry, detail) {
        cb(null, { id: args.id, purchased: true, spentThisMonth: KOS.wishlist.currentMonthSpend(),
          collectionHandoff: err ? { failed: true, reason: err.message, retryable: true }
            : { applied: !!entry || !!(detail && detail.alreadyApplied), entryId: entry ? entry.id : null } });
      });
    }
  });

  def("wishlist_remove_item", {
    desc: "Remove a wishlist item. Permanent (an already-created Collection entry is never deleted by this).",
    category: "planner", tier: "consequential", read: false,
    params: { id: { type: "integer", required: true, min: 1 } },
    run: function (args, cb) {
      var it = KOS.wishlist.get(args.id);
      if (!it) { cb(fail("No wishlist item with id " + args.id + ".")); return; }
      KOS.wishlist.remove(args.id);
      cb(null, { id: args.id, deleted: true, title: it.title });
    }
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
    params: { domain: { type: "string", enum: ["study", "productivity", "money", "code", "collection", "governor"] } },
    run: function (args, cb) {
      KOS.goals.compute(function (err, rows) {
        if (err) { cb(err); return; }
        cb(null, { goals: rows.filter(function (g) { return !args.domain || g._domain === args.domain; }).map(function (g) {
          var o = { id: g.id, title: g.title, type: g.type, domain: g._domain, kind: g.kind,
            target: g._target, current: g._current, unit: g._unit || undefined, pct: g._pct,
            status: g._status, deadline: g.deadline || undefined, pace: g._pace || undefined,
            projectedFinish: g._projected || undefined, archived: g.archived || undefined,
            displayOnly: g._displayOnly || undefined, note: g._meta || undefined };
          if (g.repeat) {
            var keys = Object.keys(g.outcomes || {}).sort().slice(-12);
            o.repeat = g.repeat; o.period = g._period; o.runMet = g._run;
            o.recent = keys.map(function (k) { return { period: k, met: g.outcomes[k].met, value: g.outcomes[k].value }; });
          }
          return o;
        }) });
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

  def("goals_add", {
    desc: "Add a goal. Give `type` (see goals_types) — or, for older callers, kind manual/auto with a Collection metric. A repeating goal (repeat week|month) has no deadline. Links: subject (study/focus types), category (money spend/income), pot (money-save), capstone (code-capstone).",
    category: "planner", tier: "reversible", read: false,
    params: {
      title: { type: "string", required: true, minLen: 1, maxLen: 200 },
      detail: { type: "string", maxLen: 1000 },
      type: { type: "string", maxLen: 40 },
      deadline: { type: "string", maxLen: 10 },
      startDate: { type: "string", maxLen: 10 },
      repeat: { type: "string", enum: ["week", "month"] },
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
      if (args.deadline && !validDate(args.deadline)) { cb(fail("deadline must be YYYY-MM-DD.")); return; }
      if (args.startDate && !validDate(args.startDate)) { cb(fail("startDate must be YYYY-MM-DD.")); return; }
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
      if (fields.repeat && !def.repeat) { cb(fail("“" + def.label + "” measures the present state, so it cannot repeat.")); return; }
      if (fields.repeat && fields.deadline) { cb(fail("A repeating goal has no deadline; each week or month is judged on its own.")); return; }
      if (def.fields.pot && !(args.pot && KOS.money && KOS.money.pot(args.pot))) { cb(fail("money-save needs a pot id — money_overview lists the pots.")); return; }
      if (args.category && KOS.money && !KOS.money.category(args.category)) { cb(fail("No money category " + args.category + ".")); return; }
      if (args.genre && !fields.filterValue) { fields.filterKind = "genre"; fields.filterValue = args.genre; }
      fields.links = { subject: args.subject, category: args.category, pot: args.pot, capstone: args.capstone };
      ["subject", "category", "pot", "capstone", "kind", "metric", "genre"].forEach(function (k) { delete fields[k]; });
      var g = KOS.goals.add(fields);
      cb(null, { id: g.id, title: g.title, type: g.type, domain: g.domain, repeat: g.repeat || undefined },
        { label: "remove the goal", run: function (ucb) { KOS.goals.remove(g.id); ucb(null); } });
    }
  });

  def("goals_update", {
    desc: "Update a goal's fields or manual progress.",
    category: "planner", tier: "reversible", read: false,
    params: {
      id: { type: "integer", required: true, min: 1 },
      changes: { type: "object", required: true, props: {
        title: { type: "string", minLen: 1, maxLen: 200 },
        detail: { type: "string", maxLen: 1000 },
        deadline: { type: "string", maxLen: 10 },
        target: { type: "number", min: 0, max: 1000000 },
        current: { type: "integer", min: 0, max: 100000 },
        archived: { type: "boolean" }
      } }
    },
    run: function (args, cb) {
      if (args.changes.deadline && !validDate(args.changes.deadline)) { cb(fail("deadline must be YYYY-MM-DD.")); return; }
      var prev = KOS.goals.get(args.id);
      if (!prev) { cb(fail("No goal with id " + args.id + ".")); return; }
      if (args.changes.current !== undefined && prev.kind !== "manual") {
        cb(fail("“" + prev.title + "” is an auto goal — its progress is computed, not set.")); return;
      }
      var snapshot = JSON.parse(JSON.stringify(prev));
      KOS.goals.update(args.id, args.changes);
      cb(null, { id: args.id, updated: Object.keys(args.changes) },
        { label: "restore previous values", run: function (ucb) { KOS.goals.update(args.id, snapshot); ucb(null); } });
    }
  });

  def("goals_delete", {
    desc: "Delete a goal. Permanent.",
    category: "planner", tier: "consequential", read: false,
    params: { id: { type: "integer", required: true, min: 1 } },
    run: function (args, cb) {
      var prev = KOS.goals.get(args.id);
      if (!prev) { cb(fail("No goal with id " + args.id + ".")); return; }
      KOS.goals.remove(args.id);
      cb(null, { id: args.id, deleted: true, title: prev.title });
    }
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
     EXAMS (the Exams & Deadlines hub, roadmap 5.8; read only — an attempt
     is logged in the app, and no tool edits a scope: plan §15)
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
    desc: "The Exams hub: every assessment still ahead (real exams, mocks, topic tests, retrieval quizzes, deadlines) with its date, days left, start-by date and readiness band (Ready, On track, At risk with the signal holding it down, or not enough evidence), plus whether Exam Season is on.",
    category: "study", tier: "read", read: true, params: {},
    run: function (args, cb) {
      if (!examsReady(cb)) return;
      var sn = KOS.exams.season();
      cb(null, { season: { on: !!sn.on, until: sn.last ? sn.last.date : null }, upcoming: KOS.exams.upcoming().slice(0, 30).map(examBrief) });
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
  def("money_transactions", {
    desc: "Single transactions (date, amount, kind, category, payee) — only when the user asks to see entries. At most 60, newest first.",
    category: "planner", tier: "read", read: true,
    params: {
      from: { type: "string", maxLen: 10 }, to: { type: "string", maxLen: 10 },
      category: { type: "string", maxLen: 60 }, search: { type: "string", maxLen: 80 },
      limit: { type: "integer", min: 1, max: 60 }
    },
    run: function (args, cb) {
      if (!needMoney(cb)) return;
      KOS.money.list({ from: args.from, to: args.to, cat: catId(args.category) || undefined, search: args.search, limit: args.limit || 30 }, function (err, rows) {
        if (err) { cb(err); return; }
        cb(null, { transactions: rows.map(function (t) {
          return { id: t.syncId, date: t.date, amount: major(t.minor), kind: t.kind, category: t.cat ? catName(t.cat) : undefined,
            payee: t.payee || undefined, from: t.src === "wishlist" ? "Budget Planner" : t.src === "rule" ? "recurring" : undefined };
        }) });
      });
    }
  });
  def("money_add_transaction", {
    desc: "Record money in or out (kind out | in | refund). Category by id or name.",
    category: "planner", tier: "reversible", read: false,
    params: {
      date: { type: "string", required: true, maxLen: 10 },
      amount: { type: "number", required: true, min: 0.01, max: 1000000 },
      kind: { type: "string", enum: ["out", "in", "refund"], required: true },
      category: { type: "string", maxLen: 60 },
      payee: { type: "string", maxLen: 80 }, note: { type: "string", maxLen: 500 }
    },
    run: function (args, cb) {
      if (!needMoney(cb)) return;
      if (!validDate(args.date)) { cb(fail("date must be YYYY-MM-DD.")); return; }
      var cat = args.category ? catId(args.category) : null;
      if (args.category && !cat) { cb(fail("No category " + args.category + ".")); return; }
      KOS.money.addTx({ date: args.date, amount: args.amount, kind: args.kind, cat: cat, payee: args.payee, note: args.note }, function (err, t) {
        if (err) { cb(err); return; }
        cb(null, { id: t.syncId, date: t.date, amount: major(t.minor), category: catName(t.cat) },
          { label: "remove the transaction", run: function (ucb) { KOS.money.deleteTx(t.syncId, function (e) { ucb(e || null); }); } });
      });
    }
  });
  def("money_delete_transaction", {
    desc: "Delete one transaction by id. A Budget Planner purchase is removed in the Planner instead.",
    category: "planner", tier: "consequential", read: false,
    params: { id: { type: "string", required: true, maxLen: 80 } },
    run: function (args, cb) {
      if (!needMoney(cb)) return;
      KOS.money.deleteTx(args.id, function (err) { if (err) cb(err); else cb(null, { id: args.id, deleted: true }); });
    }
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
  def("money_add_rule", {
    desc: "Add a recurring payment or income (a subscription when subscription is true): every N days/weeks/months/years from start. It is computed, never copied; each occurrence is then confirmed or skipped.",
    category: "planner", tier: "reversible", read: false,
    params: {
      name: { type: "string", required: true, minLen: 1, maxLen: 80 },
      amount: { type: "number", required: true, min: 0.01, max: 1000000 },
      start: { type: "string", required: true, maxLen: 10 },
      every: { type: "integer", min: 1, max: 365 },
      unit: { type: "string", enum: ["day", "week", "month", "year"] },
      end: { type: "string", maxLen: 10 },
      kind: { type: "string", enum: ["out", "in"] },
      category: { type: "string", maxLen: 60 },
      subscription: { type: "boolean" },
      trialEnd: { type: "string", maxLen: 10 }
    },
    run: function (args, cb) {
      if (!validDate(args.start) || (args.end && !validDate(args.end)) || (args.trialEnd && !validDate(args.trialEnd))) { cb(fail("Dates must be YYYY-MM-DD.")); return; }
      var cat = args.category ? catId(args.category) : (args.subscription ? "subscriptions" : null);
      if (args.category && !cat) { cb(fail("No category " + args.category + ".")); return; }
      var r = KOS.money.addRule({ name: args.name, amount: args.amount, start: args.start, end: args.end || null,
        every: { n: args.every || 1, unit: args.unit || "month" }, kind: args.kind || "out", cat: cat,
        sub: !!args.subscription, trialEnd: args.trialEnd || null });
      if (!r) { cb(fail("That rule could not be made.")); return; }
      cb(null, { id: r.id, name: r.name, perMonth: major(KOS.money.perMonth(r)), next: KOS.money.occurrences(r, KOS.goals.todayISO(), "9999-12-31").slice(0, 3) },
        { label: "remove the rule", run: function (ucb) { KOS.money.removeRule(r.id); ucb(null); } });
    }
  });
  def("money_confirm_bill", {
    desc: "Confirm one occurrence of a recurring rule as paid (or received), optionally at a different amount. It becomes one transaction.",
    category: "planner", tier: "reversible", read: false,
    params: { rule: { type: "string", required: true, maxLen: 40 }, date: { type: "string", required: true, maxLen: 10 }, amount: { type: "number", min: 0.01, max: 1000000 } },
    run: function (args, cb) {
      if (!KOS.money.rule(args.rule)) { cb(fail("No rule " + args.rule + ".")); return; }
      KOS.money.confirm(args.rule, args.date, { amount: args.amount }, function (err, t) {
        if (err) { cb(err); return; }
        cb(null, { rule: args.rule, date: args.date, amount: major(t.minor), confirmed: true },
          { label: "leave it unconfirmed", run: function (ucb) { KOS.money.unmark(args.rule, args.date, function (e) { ucb(e || null); }); } });
      });
    }
  });
  def("money_skip_bill", {
    desc: "Skip one occurrence of a recurring rule (it did not happen this time).",
    category: "planner", tier: "reversible", read: false,
    params: { rule: { type: "string", required: true, maxLen: 40 }, date: { type: "string", required: true, maxLen: 10 } },
    run: function (args, cb) {
      var r = KOS.money.rule(args.rule);
      if (!r || KOS.money.occurrences(r, args.date, args.date)[0] !== args.date) { cb(fail("That is not an occurrence of this rule.")); return; }
      KOS.money.skip(args.rule, args.date, function (err) {
        if (err) { cb(err); return; }
        cb(null, { rule: args.rule, date: args.date, skipped: true },
          { label: "leave it unconfirmed", run: function (ucb) { KOS.money.unmark(args.rule, args.date, function (e) { ucb(e || null); }); } });
      });
    }
  });
  def("money_add_pot", {
    desc: "Make a savings pot (a target and a date are optional).",
    category: "planner", tier: "reversible", read: false,
    params: { name: { type: "string", required: true, minLen: 1, maxLen: 60 }, target: { type: "number", min: 0, max: 10000000 }, by: { type: "string", maxLen: 10 } },
    run: function (args, cb) {
      if (args.by && !validDate(args.by)) { cb(fail("by must be YYYY-MM-DD.")); return; }
      var p = KOS.money.addPot({ name: args.name, targetAmount: args.target, by: args.by });
      cb(null, { id: p.id, name: p.name },
        { label: "archive the pot", run: function (ucb) { KOS.money.updatePot(p.id, { archived: true }); ucb(null); } });
    }
  });
  def("money_transfer", {
    desc: "Move money into a pot (direction in) or out of it (direction out). A transfer is never spending.",
    category: "planner", tier: "reversible", read: false,
    params: { pot: { type: "string", required: true, maxLen: 40 }, amount: { type: "number", required: true, min: 0.01, max: 10000000 },
      direction: { type: "string", enum: ["in", "out"] }, date: { type: "string", maxLen: 10 } },
    run: function (args, cb) {
      if (!needMoney(cb)) return;
      if (args.date && !validDate(args.date)) { cb(fail("date must be YYYY-MM-DD.")); return; }
      KOS.money.addTx({ kind: "transfer", pot: args.pot, dir: args.direction || "in", amount: args.amount, date: args.date || KOS.goals.todayISO() }, function (err, t) {
        if (err) { cb(err); return; }
        cb(null, { id: t.syncId, pot: args.pot, amount: major(t.minor), direction: t.dir },
          { label: "undo the transfer", run: function (ucb) { KOS.money.deleteTx(t.syncId, function (e) { ucb(e || null); }); } });
      });
    }
  });
})();
