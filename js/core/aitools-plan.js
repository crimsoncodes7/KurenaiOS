/* Kurenai OS — core/aitools-plan.js
   The assistant's tools for Pacing, reminders, assignments, notifications,
   curriculum edits, IT units, the Shrine and the Collection's newer fields.
   Shared helpers: aitoolkit.js; the contract every tool keeps: aitools.js. */
(function () {
  "use strict";
  var KOS = window.KOS, T = KOS.ai._kit;
  var SUBJECTS = T.SUBJECTS, def = T.def, fail = T.fail, putAndSync = T.putAndSync, TIME_RE = T.TIME_RE, validDate = T.validDate, checkRefs = T.checkRefs;

  /* ======================================================================
     ROADMAP 1.8 — tools for everything built after Category 6
     Pacing, reminders (filtered read), assignments, notifications, the
     curriculum editor, the IT unit record, the Shrine's tie order, the
     spec tree, and the Collection's newer fields. Same contract as every
     tool above: validate, re-check the live target, go through the owning
     module, return a minimal result. None of them reads credentials, cloud
     sessions or audit logs (invariant 71).
     ====================================================================== */
  var SPEC_KEY = /^(compsci|maths|it):[A-Za-z0-9.]+$/;
  function refsLabel(refs) { return (refs || []).map(function (k) { return KOS.spec.label(k) || k; }); }

  /* ---------------- the spec tree (1.1) ---------------- */
  def("study_spec_tree", {
    desc: "Browse the specification tree: a subject's units, or the children and leaf count of one node (unit → parent → leaf). Returns \"subject:ref\" keys usable wherever a tool takes refs.",
    category: "study", tier: "read", read: true,
    params: {
      subject: { type: "string", enum: SUBJECTS, required: true },
      ref: { type: "string", maxLen: 40, desc: "a node to open; omit for the units" }
    },
    run: function (args, cb) {
      var nodes;
      if (args.ref) {
        var n = KOS.spec.node(args.subject, args.ref);
        if (!n) { cb(fail("“" + args.ref + "” is not in " + args.subject + ".")); return; }
        nodes = KOS.spec.children(args.subject, args.ref);
        cb(null, { node: { key: n.key, ref: n.ref, title: n.title, level: n.level, leafCount: n.leafCount, path: n.path },
          children: nodes.map(function (c) { return { key: c.key, ref: c.ref, title: c.title, level: c.level, leafCount: c.leafCount }; }) });
        return;
      }
      cb(null, { units: KOS.spec.units(args.subject).map(function (u) {
        return { key: u.key, ref: u.ref, title: u.title, leafCount: u.leafCount };
      }) });
    }
  });

  /* ---------------- IT units (1.2) ---------------- */
  def("it_units_get", {
    desc: "The IT unit record: each unit's status, raw and UMS marks and grade (a unit is graded Distinction/Merit/Pass; Distinction* is a qualification grade only), the qualification aggregate, and the marks still needed for a target grade. A UMS converted from a raw mark is flagged estimated.",
    category: "study", tier: "read", read: true,
    params: {
      target: { type: "string", enum: ["Distinction*", "Distinction", "Merit", "Pass"] },
      qualification: { type: "string", enum: ["H119", "H019"] }
    },
    run: function (args, cb) {
      var H = KOS.hub.it;
      cb(null, { units: H.units(), aggregate: H.aggregate(args.qualification),
        needed: H.needed(args.target || KOS.itUnits.target(), args.qualification),
        target: KOS.itUnits.target(), year1: KOS.itUnits.year1() });
    }
  });

  def("it_units_set", {
    desc: "Record an IT unit's result or status: raw mark (exam out of 60; NEA = criteria achieved, out of 24), UMS from the results slip (out of 60 — prefer it when known), status, series, exam date. A mark on a unit still being sat marks it done.",
    category: "study", tier: "reversible", read: false,
    params: {
      unit: { type: "string", enum: ["F200", "F201", "F202", "F204", "F206"], required: true },
      raw: { type: "integer", min: 0, max: 60 },
      ums: { type: "integer", min: 0, max: 60 },
      status: { type: "string", enum: ["done", "sitting", "not-taken"] },
      series: { type: "string", maxLen: 30 },
      date: { type: "string", maxLen: 10 },
      clearResult: { type: "boolean" }
    },
    run: function (args, cb) {
      if (args.date && !validDate(args.date)) { cb(fail("date must be a real YYYY-MM-DD date.")); return; }
      function exam() { return KOS.exams ? KOS.exams.all().filter(function (a) { return a.links.itUnit === args.unit; })[0] : null; }
      var before = JSON.parse(JSON.stringify(KOS.itUnits.get(args.unit))), had = exam(), hadDate = had && had.date;
      var sc = window.KOS_IT_GRADES.units[args.unit];
      if (args.raw != null && args.raw > sc.rawMax) { cb(fail(args.unit + " is marked out of " + sc.rawMax + " raw.")); return; }
      var patch = {};
      ["raw", "ums", "status", "series", "date"].forEach(function (k) { if (args[k] !== undefined) patch[k] = args[k]; });
      var after = args.clearResult ? KOS.itUnits.clearResult(args.unit) : KOS.itUnits.setUnit(args.unit, patch);
      if (args.clearResult && Object.keys(patch).length) after = KOS.itUnits.setUnit(args.unit, patch);
      var row = KOS.hub.it.units().filter(function (r) { return r.code === args.unit; })[0] || null;
      cb(null, { unit: args.unit, status: after.status, raw: after.raw, ums: row ? row.ums : after.ums,
        grade: row ? row.grade : null, series: after.series, date: after.date, updated: Object.keys(patch).concat(args.clearResult ? ["cleared"] : []) },
        { label: "restore " + args.unit, run: function (ucb) {
          /* the exam this date made, or moved, in the hub (KOS.exams.syncItUnit) */
          var a = exam();
          if (a && !had) KOS.exams.remove(a.id); else if (a && a.date !== hadDate) KOS.exams.update(a.id, { date: hadDate });
          KOS.itUnits.setUnit(args.unit, { status: before.status, raw: before.raw, ums: before.ums,
            series: before.series, date: before.date });
          ucb(null);
        } });
    }
  });

  def("it_units_set_target", {
    desc: "Set the IT grade the desk plans for (what \"marks needed\" is measured against).",
    category: "study", tier: "reversible", read: false,
    params: { target: { type: "string", enum: ["Distinction*", "Distinction", "Merit", "Pass"], required: true } },
    run: function (args, cb) {
      var was = KOS.itUnits.target();
      KOS.itUnits.setTarget(args.target);
      cb(null, { target: args.target, needed: KOS.hub.it.needed(args.target) },
        { label: "restore the target", run: function (ucb) { KOS.itUnits.setTarget(was); ucb(null); } });
    }
  });

  /* ---------------- curriculum edits (1.3, 1.4) ----------------
     Changing a topic's material is CONSEQUENTIAL: the orchestrator shows
     the approval card before anything runs. Every write is a fork through
     KOS.edits (invariant 86); undo puts the previous fork back (or removes
     the fork the tool created). */
  var EDIT_KINDS = ["notes", "spec", "flashcards"];
  function forkSnapshot(sid, ref, kind) {
    var t = KOS.edits.get(sid, ref);
    return t && t[kind] != null ? JSON.parse(JSON.stringify(t[kind])) : null;
  }
  /* the Undo of a change just made: only while the material is still as the change left it */
  function forkUndo(label, sid, ref, kind, snap) {
    var left = JSON.stringify(forkSnapshot(sid, ref, kind));
    return { label: label, run: function (ucb) {
      if (JSON.stringify(forkSnapshot(sid, ref, kind)) !== left) { ucb(fail("That topic has been edited since, so the Undo would lose the newer work. Nothing was changed.")); return; }
      if (snap == null) KOS.edits.reset(sid, ref, kind); else KOS.edits.set(sid, ref, kind, snap);
      ucb(null);
    } };
  }
  function requireLeaf(sid, ref) {
    return KOS.spec.level(sid, ref) === "leaf" ? null
      : fail("“" + ref + "” is not a topic page in " + sid + " — material lives on leaves (study_spec_tree).");
  }

  def("study_edit_append", {
    desc: "Add material to a topic: note blocks (Markdown), guidance blocks on the Spec tab, or flashcards. Forks the topic's material; the shipped curriculum is never written. Needs the user's approval.",
    category: "study", tier: "consequential", read: false,
    params: {
      subject: { type: "string", enum: SUBJECTS, required: true },
      ref: { type: "string", maxLen: 40, required: true },
      kind: { type: "string", enum: EDIT_KINDS, required: true },
      blocks: { type: "array", maxLen: 20, items: { type: "string", minLen: 1, maxLen: 6000 }, desc: "Markdown, one block each (notes / spec)" },
      cards: { type: "array", maxLen: 30, items: { type: "object", props: {
        q: { type: "string", required: true, minLen: 1, maxLen: 1000 },
        a: { type: "string", required: true, minLen: 1, maxLen: 2000 } } }, desc: "flashcards only" }
    },
    run: function (args, cb) {
      var bad = requireLeaf(args.subject, args.ref);
      if (bad) { cb(bad); return; }
      var cards = args.kind === "flashcards";
      if (cards ? !(args.cards && args.cards.length) : !(args.blocks && args.blocks.length)) {
        cb(fail(cards ? "Give the cards to add." : "Give the blocks to add.")); return;
      }
      var snap = forkSnapshot(args.subject, args.ref, args.kind);
      var mat = KOS.edits.material(args.subject, args.ref, args.kind);
      if (cards) args.cards.forEach(function (c) { mat.push({ q: c.q, a: c.a }); });
      else if (args.kind === "spec") args.blocks.forEach(function (md) { mat.info.push({ md: md }); });
      else args.blocks.forEach(function (md) { mat.push({ md: md }); });
      KOS.edits.set(args.subject, args.ref, args.kind, mat);
      cb(null, { subject: args.subject, ref: args.ref, kind: args.kind, added: cards ? args.cards.length : args.blocks.length },
        forkUndo("undo the edit", args.subject, args.ref, args.kind, snap));
    }
  });

  def("study_edit_row", {
    desc: "Rewrite or delete one row of a topic's material (a note or Spec block by id, or a flashcard by id — a reworded card keeps its review schedule). Needs the user's approval.",
    category: "study", tier: "consequential", read: false,
    params: {
      subject: { type: "string", enum: SUBJECTS, required: true },
      ref: { type: "string", maxLen: 40, required: true },
      kind: { type: "string", enum: EDIT_KINDS, required: true },
      rowId: { type: "string", required: true, maxLen: 60 },
      md: { type: "string", maxLen: 6000 },
      q: { type: "string", maxLen: 1000 },
      a: { type: "string", maxLen: 2000 },
      remove: { type: "boolean" }
    },
    run: function (args, cb) {
      var bad = requireLeaf(args.subject, args.ref);
      if (bad) { cb(bad); return; }
      var snap = forkSnapshot(args.subject, args.ref, args.kind);
      var mat = KOS.edits.material(args.subject, args.ref, args.kind);
      var lists = args.kind === "spec" ? [mat.content, mat.info] : [mat];
      var hit = null, list = null;
      lists.forEach(function (l) { l.forEach(function (r, i) { if (String(r.id) === args.rowId) { hit = i; list = l; } }); });
      if (hit === null) { cb(fail("No row “" + args.rowId + "” in that material — read the topic first.")); return; }
      if (args.remove) list.splice(hit, 1);
      else if (args.kind === "flashcards") {
        if (args.q == null && args.a == null) { cb(fail("Give q and/or a.")); return; }
        if (args.q != null) list[hit].q = args.q;
        if (args.a != null) list[hit].a = args.a;
      } else {
        if (args.md == null) { cb(fail("Give the block's new Markdown (md).")); return; }
        list[hit] = { id: list[hit].id, md: args.md };
      }
      KOS.edits.set(args.subject, args.ref, args.kind, mat);
      cb(null, { subject: args.subject, ref: args.ref, kind: args.kind, rowId: args.rowId, updated: args.remove ? ["removed"] : ["row"] },
        forkUndo("undo the edit", args.subject, args.ref, args.kind, snap));
    }
  });

  def("study_edit_move", {
    desc: "Move one row of a topic's material to a new position (Spec blocks may move between the content and guidance lists). Ids and flashcard schedules are kept. Needs the user's approval.",
    category: "study", tier: "consequential", read: false,
    params: {
      subject: { type: "string", enum: SUBJECTS, required: true },
      ref: { type: "string", maxLen: 40, required: true },
      kind: { type: "string", enum: EDIT_KINDS, required: true },
      rowId: { type: "string", required: true, maxLen: 60 },
      index: { type: "integer", required: true, min: 0, max: 10000 },
      list: { type: "string", enum: ["content", "info"] }
    },
    run: function (args, cb) {
      var bad = requireLeaf(args.subject, args.ref);
      if (bad) { cb(bad); return; }
      var snap = forkSnapshot(args.subject, args.ref, args.kind);
      var to = args.kind === "spec" ? { list: args.list, index: args.index } : args.index;
      var at = KOS.edits.move(args.subject, args.ref, args.kind, args.rowId, to);
      if (!at) { cb(fail("No row “" + args.rowId + "” in that material.")); return; }
      cb(null, { rowId: args.rowId, list: at.list, index: at.index, updated: ["order"] },
        forkUndo("undo the move", args.subject, args.ref, args.kind, snap));
    }
  });

  def("study_set_spec_break", {
    desc: "Set where the Spec tab's second column starts (a block id), or clear it (blockId omitted) so the columns balance themselves. Needs the user's approval.",
    category: "study", tier: "consequential", read: false,
    params: {
      subject: { type: "string", enum: SUBJECTS, required: true },
      ref: { type: "string", maxLen: 40, required: true },
      blockId: { type: "string", maxLen: 60 }
    },
    run: function (args, cb) {
      var bad = requireLeaf(args.subject, args.ref);
      if (bad) { cb(bad); return; }
      var snap = forkSnapshot(args.subject, args.ref, "spec");
      var r = KOS.edits.setSpecBreak(args.subject, args.ref, args.blockId == null ? null : args.blockId);
      if (r === false) { cb(fail("No Spec block “" + args.blockId + "” on that topic.")); return; }
      cb(null, { subject: args.subject, ref: args.ref, columnBreak: r, updated: ["columns"] },
        forkUndo("undo", args.subject, args.ref, "spec", snap));
    }
  });

  def("study_edit_reset", {
    desc: "Throw away the user's edits to one kind of a topic's material and return to the shipped curriculum. Needs the user's approval.",
    category: "study", tier: "consequential", read: false,
    params: {
      subject: { type: "string", enum: SUBJECTS, required: true },
      ref: { type: "string", maxLen: 40, required: true },
      kind: { type: "string", enum: ["notes", "spec", "flashcards", "quiz", "exam"], required: true }
    },
    run: function (args, cb) {
      var snap = forkSnapshot(args.subject, args.ref, args.kind);
      if (snap == null) { cb(null, { subject: args.subject, ref: args.ref, kind: args.kind, unchanged: true }); return; }
      KOS.edits.reset(args.subject, args.ref, args.kind);
      cb(null, { subject: args.subject, ref: args.ref, kind: args.kind, status: "curriculum" },
        forkUndo("restore the edits", args.subject, args.ref, args.kind, snap));
    }
  });

  def("study_quick_note", {
    desc: "File a dated note onto a topic's Spec tab (the inspector's quick note — append-only, one block). Needs the user's approval.",
    category: "study", tier: "consequential", read: false,
    params: {
      subject: { type: "string", enum: SUBJECTS, required: true },
      ref: { type: "string", maxLen: 40, required: true },
      text: { type: "string", required: true, minLen: 1, maxLen: 6000 }
    },
    run: function (args, cb) {
      var bad = requireLeaf(args.subject, args.ref);
      if (bad) { cb(bad); return; }
      var snap = forkSnapshot(args.subject, args.ref, "spec");
      var b = KOS.edits.appendSpec(args.subject, args.ref, args.text, { src: "assistant" });
      if (!b) { cb(fail("Nothing to file.")); return; }
      cb(null, { subject: args.subject, ref: args.ref, added: 1, blockId: b.id, date: b.date },
        forkUndo("remove the note", args.subject, args.ref, "spec", snap));
    }
  });

  /* ---------------- pacing ----------------
     Every write goes through KOS.pacing: zero Governor traffic (invariant
     82), a row always in a week that exists, carry-over a read. */
  function paceRow(e) {
    var lessons = KOS.pacing.lessonsOf(e);
    var cov = KOS.pacing.coverage(e);
    return { id: e.id, source: e.source, subject: e.subject, wb: e.wb, wk: e.wk, day: e.day ? WEEKDAYS[e.day - 1] : undefined, kind: e.kind, title: e.title,
      detail: e.detail || undefined, area: e.area || undefined, paper: e.paper || undefined, hidden: e.hidden || undefined,
      refs: e.refs.map(function (r) { return r.indexOf(":") > 0 ? r : e.subject + ":" + r; }), note: e.note || undefined, fromExam: e.tag ? e.tag.slice(5) : undefined,
      done: e.source === "personal" ? !!e.done : undefined,
      lessons: e.source === "school" && lessons.length ? lessons.map(function (l) { return { text: l.text, sat: KOS.pacing.lessonSat(e, l.text) }; }) : undefined,
      coverage: cov.refs ? { refs: cov.refs, done: cov.done, started: cov.started } : undefined };
  }
  var WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
  /* the rows a filter means: what pacing_list_rows shows and pacing_delete_rows takes */
  var ROW_FILTERS = {
    wb: { type: "string", maxLen: 10, desc: "one week, by its Monday" },
    from: { type: "string", maxLen: 10, desc: "weeks from this Monday" },
    to: { type: "string", maxLen: 10, desc: "weeks up to this Monday" },
    subject: { type: "string", enum: SUBJECTS },
    source: { type: "string", enum: ["personal", "school"], desc: "personal = my plan, school = class; omit for both" },
    done: { type: "boolean" },
    search: { type: "string", maxLen: 80 }
  };
  function rowsBy(args) {
    var q = (args.search || "").toLowerCase();
    return KOS.pacing.entries().filter(function (e) {
      return (!args.wb || e.wb === args.wb) && (!args.from || e.wb >= args.from) && (!args.to || e.wb <= args.to) &&
        (!args.subject || e.subject === args.subject) && (!args.source || e.source === args.source) &&
        (args.done === undefined || !!e.done === args.done) && (!q || (e.title + " " + e.detail).toLowerCase().indexOf(q) >= 0);
    }).sort(function (a, b) { return a.wb < b.wb ? -1 : a.wb > b.wb ? 1 : 0; });
  }
  function badWeeks(args) { return T.badDates(args, ["wb", "from", "to"]); }
  function noRow(id) { return fail("No plan row " + id + "."); }
  function weekOf(wb) {
    var w = wb ? KOS.pacing.weekAt(wb) : KOS.pacing.currentWeek();
    return w || null;
  }
  function weekOut(w) {
    return T.tidy({ wb: w.wb, label: w.label, note: w.note, current: (KOS.pacing.currentWeek() || {}).wb === w.wb, rows: KOS.pacing.entriesFor(w.wb).length });
  }

  def("pacing_get_week", {
    desc: "The integrated weekly plan for one week (default: this week): class and personal rows per subject with coverage, lesson ticks, what has carried over, and the class-vs-plan alignment verdict.",
    category: "planner", tier: "read", read: true,
    params: {
      wb: { type: "string", maxLen: 10, desc: "the week's Monday, YYYY-MM-DD" },
      subject: { type: "string", enum: SUBJECTS }
    },
    run: function (args, cb) {
      var w = weekOf(args.wb);
      if (!w) { cb(fail(args.wb ? "No plan week begins " + args.wb + " — list weeks with pacing_list_weeks." : "There is no plan yet.")); return; }
      var subs = args.subject ? [args.subject] : SUBJECTS;
      cb(null, { week: weekOut(w),
        subjects: subs.map(function (sid) {
          var a = KOS.pacing.alignment(w.wb, sid);
          return {
            subject: sid,
            class: KOS.pacing.entriesFor(w.wb, sid, "school").map(paceRow),
            mine: KOS.pacing.entriesFor(w.wb, sid, "personal").map(paceRow),
            carried: KOS.pacing.carriedInto(w.wb, sid).map(function (c) { return { id: c.entry.id, title: c.entry.title, fromWb: c.fromWb, weeksLate: c.weeksLate }; }),
            status: KOS.pacing.weekStatus(w.wb, sid),
            verdict: KOS.pacing.alignmentLine(a),
            alignment: a.evidence ? { ahead: a.ahead, aligned: a.aligned, behind: a.behind, unplanned: a.unplanned } : null
          };
        }) });
    }
  });

  def("pacing_list_rows", {
    desc: "Plan rows across any weeks in one read, my plan and class: by week, a range of weeks, subject, whose, done, or words. 150 at a time.",
    category: "planner", tier: "read", read: true, params: Object.assign({ offset: { type: "integer", min: 0 } }, ROW_FILTERS),
    run: function (args, cb) {
      var bad = badWeeks(args), rows = rowsBy(args), at = args.offset || 0;
      if (bad) { cb(bad); return; }
      cb(null, { total: rows.length, offset: at, rows: rows.slice(at, at + 150).map(paceRow) });
    }
  });

  def("pacing_list_weeks", {
    desc: "Every week of the plan (Monday date, label, note, how many rows), marking the current one.",
    category: "planner", tier: "read", read: true, params: {},
    run: function (args, cb) { cb(null, { weeks: KOS.pacing.weeks().map(weekOut) }); }
  });

  def("pacing_get_braid", {
    desc: "The whole-term alignment for one subject: every spec point class and your plan share (which week each reaches it, and by how many weeks you lead or trail), and what class teaches that your plan never schedules.",
    category: "planner", tier: "read", read: true,
    params: { subject: { type: "string", enum: SUBJECTS, required: true } },
    run: function (args, cb) {
      var lane = KOS.pacing.braid().lanes.filter(function (l) { return l.subject === args.subject; })[0];
      if (!lane) { cb(null, { subject: args.subject, links: [], unplanned: [] }); return; }
      cb(null, { subject: args.subject,
        links: lane.links.slice(0, 120).map(function (l) {
          return { mineWb: l.fromWb, classWb: l.toWb, lead: l.lead,
            verdict: l.lead > 0 ? "ahead" : l.lead === 0 ? "aligned" : "behind",
            refs: l.refs.map(function (r) { return r.ref + " " + r.title; }) };
        }),
        unplanned: lane.unplanned.slice(0, 120).map(function (u) { return { classWb: u.wb, ref: u.ref, title: u.title }; }) });
    }
  });

  def("pacing_tick_row", {
    desc: "Tick (or untick) MY plan rows as done, one or many. Class rows are ticked lesson by lesson (pacing_tick_lesson). No reward — the plan is logistics.",
    category: "planner", tier: "reversible", read: false, ids: "id",
    params: { id: { type: "string", required: true, maxLen: 20 }, done: { type: "boolean", required: true } },
    run: function (args, cb) {
      var e = KOS.pacing.entryById(args.id);
      if (!e) { cb(noRow(args.id)); return; }
      if (e.source !== "personal") { cb(fail("“" + e.title + "” is a class row — tick its lessons with pacing_tick_lesson.")); return; }
      var was = !!e.done;
      KOS.pacing.setDone(args.id, args.done);
      cb(null, Object.assign(paceRow(KOS.pacing.entryById(args.id)), { status: args.done ? "done" : "open" }),
        { label: "restore the tick", run: function (ucb) { KOS.pacing.setDone(args.id, was); ucb(null); } });
    }
  });

  def("pacing_tick_lesson", {
    desc: "Mark lessons of class rows as sat (or not), one or many; leave lesson out for every lesson of the row. A class row is done once every lesson is sat.",
    category: "planner", tier: "reversible", read: false, each: true, ids: "id",
    params: {
      id: { type: "string", required: true, maxLen: 20 },
      lesson: { type: "string", maxLen: 300, desc: "the lesson text exactly as pacing_get_week lists it" },
      sat: { type: "boolean", required: true }
    },
    run: function (args, cb) {
      var e = KOS.pacing.entryById(args.id);
      if (!e) { cb(noRow(args.id)); return; }
      var ls = KOS.pacing.lessonsOf(e).map(function (l) { return l.text; }).filter(function (t) { return args.lesson === undefined || t === args.lesson; });
      if (e.source !== "school" || !ls.length) { cb(fail(args.lesson ? "That row has no lesson “" + args.lesson + "” — read the week first." : "That row has no lessons.")); return; }
      var was = ls.map(function (t) { return KOS.pacing.lessonSat(e, t); });
      ls.forEach(function (t) { KOS.pacing.setLessonSat(args.id, t, args.sat); });
      var after = KOS.pacing.entryById(args.id);
      cb(null, Object.assign(paceRow(after), { lesson: args.lesson, sat: args.sat, rowDone: !!after.done }),
        { label: "restore the lessons", run: function (ucb) { ls.forEach(function (t, i) { KOS.pacing.setLessonSat(args.id, t, was[i]); }); ucb(null); } });
    }
  });

  def("pacing_move_row", {
    desc: "Move plan rows to another week, one or many — e.g. bring what carried over into this week (\"→ here\"). The week number follows the week.",
    category: "planner", tier: "reversible", read: false, each: true, ids: "id",
    params: {
      id: { type: "string", required: true, maxLen: 20 },
      wb: { type: "string", maxLen: 10, desc: "the target week's Monday; omit for this week" }
    },
    run: function (args, cb) {
      var e = KOS.pacing.entryById(args.id);
      if (!e) { cb(noRow(args.id)); return; }
      var w = weekOf(args.wb);
      if (!w) { cb(fail("No plan week begins " + args.wb + ".")); return; }
      var from = e.wb;
      if (from === w.wb) { cb(null, Object.assign(paceRow(e), { unchanged: true })); return; }
      KOS.pacing.updateEntry(args.id, { wb: w.wb });
      cb(null, Object.assign(paceRow(KOS.pacing.entryById(args.id)), { fromWb: from, updated: ["week"] }),
        { label: "move it back", run: function (ucb) { KOS.pacing.updateEntry(args.id, { wb: from }); ucb(null); } });
    }
  });

  var ROW = {
    title: { type: "string", minLen: 1, maxLen: 200 },
    detail: { type: "string", maxLen: 1000 },
    kind: { type: "string", maxLen: 40 },
    area: { type: "string", maxLen: 80 },
    paper: { type: "string", maxLen: 80 },
    note: { type: "string", maxLen: 2000 },
    day: { type: "string", enum: WEEKDAYS.concat(["none"]) },
    refs: { type: "array", maxLen: 20, items: { type: "string", maxLen: 60, pattern: SPEC_KEY }, desc: "\"subject:ref\" keys; a unit or parent expands to its leaves" }
  };
  function otherSubject(refs, subject) {
    var bad = (refs || []).filter(function (k) { return k.indexOf(subject + ":") !== 0; });
    return bad.length ? fail(bad.join(", ") + ": a " + subject + " row links " + subject + " topics only.") : null;
  }
  /* the plan stores leaves of the row's own subject (invariant 81) */
  function rowPatch(args, subject) {
    var p = {};
    Object.keys(ROW).forEach(function (k) { if (args[k] !== undefined) p[k] = args[k]; });
    if (p.day !== undefined) p.day = WEEKDAYS.indexOf(p.day) + 1 || null;
    if (p.refs) p.refs = KOS.spec.normaliseRefs(p.refs, { subject: subject, oneSubject: true, leavesOnly: true }).map(function (k) { return k.slice(k.indexOf(":") + 1); });
    return p;
  }
  def("pacing_add_row", {
    desc: "Add rows to the plan, one or many (whole terms in one call): MY plan or class, a subject, a week, a title and (optionally) the spec leaves each covers.",
    category: "planner", tier: "reversible", read: false, each: true,
    params: Object.assign({
      source: { type: "string", enum: ["personal", "school"], required: true },
      subject: { type: "string", enum: SUBJECTS, required: true },
      wb: { type: "string", maxLen: 10, desc: "the week's Monday; omit for this week" }
    }, ROW, { title: { type: "string", required: true, minLen: 1, maxLen: 200 } }),
    run: function (args, cb) {
      var w = weekOf(args.wb);
      if (!w) { cb(fail("No plan week begins " + args.wb + " — pacing_set_week adds one.")); return; }
      var badR = checkRefs(args.refs) || otherSubject(args.refs, args.subject);
      if (badR) { cb(badR); return; }
      var e = KOS.pacing.addEntry(Object.assign({ detail: "", kind: "Lessons", refs: [] }, rowPatch(args, args.subject), { source: args.source, subject: args.subject, wb: w.wb }));
      if (!e) { cb(fail("The plan refused that row.")); return; }
      cb(null, paceRow(e), { label: "remove the row", run: function (ucb) { KOS.pacing.removeEntry(e.id); ucb(null); } });
    }
  });
  def("pacing_update_row", {
    desc: "Change plan rows (title, detail, kind, area, paper, refs, note, weekday, week, subject, whose, hidden): the same changes to every id, or an item for each.",
    category: "planner", tier: "reversible", read: false, each: true, ids: "id",
    params: { id: { type: "string", required: true, maxLen: 20 }, changes: { type: "object", required: true, props: Object.assign({}, ROW, {
      subject: { type: "string", enum: SUBJECTS }, source: { type: "string", enum: ["personal", "school"] }, wb: { type: "string", maxLen: 10 },
      hidden: { type: "boolean", desc: "out of sight, not deleted" } }) } },
    run: function (args, cb) {
      var e = KOS.pacing.entryById(args.id), ch = args.changes, bad = checkRefs(ch.refs);
      if (!e) bad = noRow(args.id);
      else if (!bad && otherSubject(ch.refs, ch.subject || e.subject)) bad = otherSubject(ch.refs, ch.subject || e.subject);
      else if (ch.wb && !weekOf(ch.wb)) bad = fail("No plan week begins " + ch.wb + ".");
      if (bad) { cb(bad); return; }
      var snap = JSON.parse(JSON.stringify(e)), p = rowPatch(ch, ch.subject || e.subject);
      ["subject", "source", "wb", "hidden"].forEach(function (k) { if (ch[k] !== undefined) p[k] = ch[k]; });
      if (!KOS.pacing.updateEntry(args.id, p)) { cb(fail("The plan refused that change.")); return; }
      cb(null, Object.assign(paceRow(KOS.pacing.entryById(args.id)), { updated: Object.keys(ch) }),
        { label: "restore the row", run: function (ucb) { KOS.pacing.updateEntry(args.id, snap); ucb(null); } });
    }
  });
  T.remover("pacing_delete_rows", {
    desc: "Delete plan rows for good, class rows too: by ids, or every one a filter matches (a week, a range of weeks, a subject, mine or class, done, words), or all: true for the whole plan. The weeks stay (pacing_delete_weeks takes those).",
    category: "planner", noun: ["plan row", "plan rows"], idType: { type: "string", maxLen: 20 }, filters: Object.assign({ all: { type: "boolean", desc: "every row in every week" } }, ROW_FILTERS),
    match: function (args, cb) { cb(badWeeks(args), rowsBy(args)); },
    get: function (id, cb) { cb(KOS.pacing.entryById(id)); },
    name: function (e) { return e.title + " (" + (e.source === "school" ? "class, " : "") + "week of " + e.wb + ")"; },
    remove: function (e, cb) { KOS.pacing.removeEntry(e.id); cb(null); },
    list: function () { return KOS.pacing.entries(); }
  });
  def("pacing_set_week", {
    desc: "Add weeks to the plan, or change ones that are there (label, note, or a new Monday in moveTo; its rows go with it), one or many.",
    category: "planner", tier: "reversible", read: false, each: true,
    params: { wb: { type: "string", required: true, maxLen: 10, desc: "the week's Monday" }, label: { type: "string", maxLen: 60 }, note: { type: "string", maxLen: 1000 }, moveTo: { type: "string", maxLen: 10 } },
    run: function (args, cb) {
      if (!validDate(args.wb) || (args.moveTo && !validDate(args.moveTo))) { cb(fail("A week is the YYYY-MM-DD of its Monday.")); return; }
      var P = KOS.pacing, w = P.weekAt(args.wb), snap = w && JSON.parse(JSON.stringify(w)), p = T.tidy({ label: args.label, note: args.note });
      if (args.note === "") p.note = "";
      if (args.moveTo) p.wb = args.moveTo;
      w = w ? P.updateWeek(args.wb, p) : P.addWeek(Object.assign(p, { wb: args.wb }));
      if (!w) { cb(fail("The plan refused that week: another week already covers those days.")); return; }
      var now = w.wb;
      cb(null, Object.assign(weekOut(w), snap ? { updated: Object.keys(p) } : { added: 1 }),
        { label: snap ? "restore the week" : "remove the week", run: function (ucb) { if (snap) P.updateWeek(now, snap); else P.removeWeek(now); ucb(null); } });
    }
  });
  T.remover("pacing_delete_weeks", {
    desc: "Delete weeks from the plan AND every row in them, class rows too: by ids (each week's Monday), a range of weeks, or all: true.",
    category: "planner", noun: ["plan week", "plan weeks"], idType: { type: "string", maxLen: 10 },
    filters: { from: ROW_FILTERS.from, to: ROW_FILTERS.to, all: { type: "boolean" } },
    match: function (args, cb) { cb(badWeeks(args), KOS.pacing.weeks().filter(function (w) { return (!args.from || w.wb >= args.from) && (!args.to || w.wb <= args.to); })); },
    get: function (id, cb) { cb(KOS.pacing.weekAt(id)); },
    idOf: function (w) { return w.wb; },
    name: function (w) { var n = KOS.pacing.entries().filter(function (e) { return e.wb === w.wb; }).length; return w.label + (n ? " with " + KOS.ui.plural(n, "row") : ""); },
    snap: function (w) { return Object.assign({ rows: KOS.pacing.entries().filter(function (e) { return e.wb === w.wb; }) }, w); },
    remove: function (w, cb) { KOS.pacing.removeWeek(w.wb, { cascade: true }); cb(null); },
    /* into the week made again since, if there is one */
    back: function (recs, cb) {
      var lost = recs.filter(function (w) {
        var rows = w.rows, week = Object.assign({}, w); delete week.rows; delete week.title;
        if (!KOS.pacing.addWeek(week) && !KOS.pacing.weekAt(w.wb)) return true;
        T.putBack(KOS.pacing.entries(), rows);
      });
      cb(lost.length ? fail("Another week now covers those days: " + lost.map(function (w) { return w.wb; }).join(", ") + ". Its rows were not put back.") : null);
    }
  });

  /* ---------------- reminders (the filtered read) ----------------
     Adding, changing, completing and deleting are the todo_ tools. */
  def("reminders_list", {
    desc: "Reminders in full by smart section (today, scheduled, upcoming, overdue, completed, all open), optionally by list, tag or words, with their subtasks.",
    category: "planner", tier: "read", read: true, params: Object.assign({ offset: T.OFFSET }, T.REMINDER_FILTERS),
    run: function (args, cb) {
      var rows = T.remindersBy(args);
      if (rows instanceof Error) { cb(rows); return; }
      cb(null, T.paged("reminders", rows, args, 200, T.reminderOut));
    }
  });

  /* ---------------- assignments ---------------- */
  function asgOut(a) {
    return { id: a.id, title: a.title, subject: a.subject, type: a.type, status: a.status, progress: a.progress,
      priority: a.priority, assigned: a.assigned || undefined, due: a.due, dueTime: a.dueTime, overdue: KOS.assignments.isOverdue(a),
      description: a.description || undefined, notes: a.notes || undefined, alerts: a.alerts && a.alerts.length ? a.alerts : undefined,
      estimateMins: a.estimateMins || 0, actualMins: a.actualMins || 0,
      refs: KOS.assignments.refsOf(a), topics: refsLabel(KOS.assignments.refsOf(a)),
      subtasks: (a.subtasks || []).map(function (s) { return { id: s.id, text: s.text, done: !!s.done }; }),
      countdown: KOS.assignments.isMajor(a) ? (a.countdown === "pin" ? "pinned" : "derived") : (a.countdown === "hide" ? "unpinned" : "no"),
      workOn: a.workOn && a.workOn.length ? a.workOn.slice() : undefined };
  }
  var ASG_FIELDS = {
    title: { type: "string", minLen: 1, maxLen: 200 },
    subject: { type: "string", enum: SUBJECTS },
    type: { type: "string", enum: ["homework", "essay", "coursework", "practical", "revision", "project", "other"] },
    description: { type: "string", maxLen: 4000 },
    assigned: { type: "string", maxLen: 10, desc: "the day it was set" },
    due: { type: "string", maxLen: 10 },
    dueTime: { type: "string", maxLen: 5 },
    priority: { type: "integer", min: 0, max: 3 },
    progress: { type: "integer", min: 0, max: 100 },
    estimateMins: { type: "integer", min: 0, max: 100000 },
    notes: { type: "string", maxLen: 4000 },
    alerts: { type: "array", maxLen: 4, items: { type: "integer", min: 0, max: 40320 }, desc: "minutes before it is due" },
    refs: { type: "array", maxLen: 20, items: { type: "string", maxLen: 60, pattern: SPEC_KEY }, desc: "related topics as \"subject:ref\" (unit, parent or leaf)" },
    /* where it shows is derived (roadmap 5.10): "pin" or "hide" override the
       countdown rule (coursework/project, High, 3 h+ or due within 3 days);
       null returns it to the rule */
    countdown: { type: "string", enum: ["pin", "hide", "rule"], desc: "Countdowns: pin, hide, or back to the rule" },
    workOn: { type: "array", maxLen: 14, items: { type: "string", maxLen: 10 }, desc: "days you mean to work on it (YYYY-MM-DD); never moves the deadline" }
  };
  function checkAsgPatch(p, cur) {
    var due = p.due !== undefined ? p.due : cur && cur.due;
    if (p.dueTime && !due) return fail("dueTime needs a due date too. Nothing was saved.");
    if (p.progress !== undefined && cur && (cur.subtasks || []).length) return fail("Its progress follows its subtasks: tick those (assignments_subtask).");
    if (p.countdown === "rule") p.countdown = null;
    if (p.workOn && p.workOn.some(function (d) { return !validDate(d); })) return fail("workOn must be real YYYY-MM-DD dates.");
    if (p.assigned && !validDate(p.assigned)) return fail("assigned must be a real YYYY-MM-DD date.");
    if (p.due && !validDate(p.due)) return fail("due must be a real YYYY-MM-DD date.");
    if (p.dueTime && !TIME_RE.test(p.dueTime)) return fail("dueTime must be HH:MM.");
    return checkRefs(p.refs);
  }

  var ASG_FILTERS = {
    subject: { type: "string", enum: SUBJECTS },
    status: { type: "string", enum: ["notStarted", "inProgress", "blocked", "submitted", "complete"] },
    openOnly: { type: "boolean" },
    due: { type: "string", enum: ["overdue", "today", "week", "nodate"] },
    search: { type: "string", maxLen: 80 }
  };
  function asgBy(args) { return KOS.assignments.query(Object.assign({ sort: "due" }, args)); }
  var going = {};
  def("assignments_list", {
    desc: "Assignments (the canonical records) in full: filter by subject, status, open only, deadline window or words.",
    category: "planner", tier: "read", read: true, params: Object.assign({ offset: T.OFFSET }, ASG_FILTERS),
    run: function (args, cb) {
      cb(null, T.paged("assignments", asgBy(args), args, 100, asgOut));
    }
  });

  def("assignments_add", {
    desc: "Add assignments, one or many (optionally with subtasks and related topics). A deadline appears on the Calendar without becoming an event.",
    category: "planner", tier: "reversible", read: false, each: true,
    params: (function () {
      var p = { subtasks: { type: "array", maxLen: 30, items: { type: "string", minLen: 1, maxLen: 300 } } };
      Object.keys(ASG_FIELDS).forEach(function (k) { p[k] = ASG_FIELDS[k]; });
      p.title = { type: "string", required: true, minLen: 1, maxLen: 200 };
      return p;
    })(),
    run: function (args, cb) {
      var bad = checkAsgPatch(args);
      if (bad) { cb(bad); return; }
      var patch = {};
      Object.keys(ASG_FIELDS).forEach(function (k) { if (args[k] !== undefined) patch[k] = args[k]; });
      var a = KOS.assignments.add(patch);
      if (!a) { cb(fail("An assignment needs a title.")); return; }
      (args.subtasks || []).forEach(function (t) { KOS.assignments.subAdd(a.id, t); });
      cb(null, asgOut(KOS.assignments.get(a.id)),
        { label: "remove the assignment", run: function (ucb) { KOS.assignments.remove(a.id, function () { ucb(null); }); } });
    }
  });

  def("assignments_update", {
    desc: "Change assignments' fields or status: the same changes to every id, or an item for each. Completing pays the normal once-only reward through the session log; reopening never pays again.",
    category: "planner", tier: "reversible", read: false, each: true, ids: "id",
    params: {
      id: { type: "recordId", required: true },
      changes: { type: "object", props: ASG_FIELDS },
      status: { type: "string", enum: ["notStarted", "inProgress", "blocked", "submitted", "complete"] }
    },
    run: function (args, cb) {
      var a = KOS.assignments.get(args.id);
      if (!a) { cb(fail("No assignment with id " + args.id + ".")); return; }
      var ch = args.changes || {};
      if (!Object.keys(ch).length && !args.status) { cb(fail("Nothing to change.")); return; }
      var bad = checkAsgPatch(ch, a);
      if (bad) { cb(bad); return; }
      var snap = JSON.parse(JSON.stringify(a));
      if (Object.keys(ch).length) KOS.assignments.update(args.id, ch);
      if (args.status && args.status !== KOS.assignments.get(args.id).status) KOS.assignments.setStatus(args.id, args.status);
      var out = asgOut(KOS.assignments.get(args.id));
      out.updated = Object.keys(ch).concat(args.status ? ["status"] : []);
      cb(null, out, { label: "restore the assignment", run: function (ucb) {
        var fields = {};
        Object.keys(ASG_FIELDS).forEach(function (k) { if (k !== "refs") fields[k] = snap[k]; });
        fields.refs = KOS.assignments.refsOf(snap);
        KOS.assignments.update(args.id, fields);
        /* restoring a status never re-pays: the record is already rewarded */
        if (KOS.assignments.get(args.id).status !== snap.status) KOS.assignments.setStatus(args.id, snap.status, { silent: true });
        ucb(null);
      } });
    }
  });

  def("assignments_subtask", {
    desc: "Add, tick/untick or remove assignments' subtasks, one or many (toggle with no subtaskId ticks every one). Subtask ticks move the assignment's progress.",
    category: "planner", tier: "reversible", read: false, each: true,
    params: {
      id: { type: "recordId", required: true },
      action: { type: "string", enum: ["add", "toggle", "remove"], required: true },
      text: { type: "string", maxLen: 300 },
      subtaskId: { type: "recordId" },
      done: { type: "boolean" }
    },
    run: function (args, cb) {
      var a = KOS.assignments.get(args.id);
      if (!a) { cb(fail("No assignment with id " + args.id + ".")); return; }
      var snap = JSON.parse(JSON.stringify({ subtasks: a.subtasks || [], progress: a.progress, status: a.status }));
      if (args.action === "add") {
        if (!args.text || !args.text.trim()) { cb(fail("A subtask needs text.")); return; }
        KOS.assignments.subAdd(args.id, args.text);
      } else if (args.action === "toggle" && args.subtaskId === undefined) {
        (a.subtasks || []).map(function (s) { return s.id; }).forEach(function (x) { KOS.assignments.subToggle(args.id, x, args.done !== false); });
      } else {
        var sub = (a.subtasks || []).filter(function (s) { return s.id === args.subtaskId; })[0];
        if (!sub) { cb(fail("No subtask " + args.subtaskId + " on that assignment.")); return; }
        if (args.action === "toggle") KOS.assignments.subToggle(args.id, args.subtaskId, args.done != null ? args.done : !sub.done);
        else KOS.assignments.subRemove(args.id, args.subtaskId);
      }
      var out = asgOut(KOS.assignments.get(args.id));
      out.updated = ["subtasks"];
      cb(null, out, { label: "restore the subtasks", run: function (ucb) {
        var cur = KOS.assignments.get(args.id);
        if (cur) { cur.subtasks = snap.subtasks; cur.progress = snap.progress; cur.status = snap.status; cur.updatedAt = Date.now(); KOS.store.save(); }
        ucb(null);
      } });
    }
  });

  T.remover("assignments_delete", {
    desc: "Delete assignments, with the files attached to them: by ids, or every one a filter matches (subject, status, deadline window, words). For good.",
    category: "planner", noun: ["assignment", "assignments"], idType: { type: "recordId" }, filters: ASG_FILTERS,
    match: function (args, cb) { cb(null, asgBy(args)); },
    get: function (id, cb) { cb(KOS.assignments.get(id)); },
    /* the card names the files that go too: those nothing else links (invariant 150) */
    load: function (cb) {
      going = {};
      if (!KOS.attach || !KOS.attach.available()) { cb(null); return; }
      KOS.attach.listMeta(function (err, rows) {
        (rows || []).forEach(function (f) {
          var ls = KOS.attach.linksOf(f), id = ls[0] && ls[0].kind === "assignment" ? ls[0].id : null;
          if (id && ls.every(function (l) { return l.kind === "assignment" && l.id === id; })) (going[id] = going[id] || []).push(f.name);
        });
        cb(null);
      });
    },
    name: function (a) { var fs = going[String(a.id)]; return a.title + (fs ? " (and its " + (fs.length === 1 ? "file “" : "files “") + fs.join("”, “") + "”)" : ""); },
    remove: function (a, cb) { KOS.assignments.remove(a.id, function (e) { cb(e || null); }); }
  });

  /* ---------------- routines (the rest of their tools: routines.js) ---------------- */
  var CLOCK = /^([01]\d|2[0-3]):[0-5]\d$/;
  def("routine_update", {
    desc: "Change routines or habits, one or many: name, steps, days (0 = Sunday … 6; [] = every day), window, times, reminder, or put away (archived). steps replaces the list: keep a step's id to keep today's tick.",
    category: "planner", tier: "reversible", read: false, each: true, ids: "id",
    params: {
      id: { type: "string", required: true, maxLen: 40 },
      name: { type: "string", minLen: 1, maxLen: 80 },
      steps: { type: "array", minLen: 1, maxLen: 40, items: { type: "object", props: { id: { type: "string", maxLen: 40 }, text: { type: "string", required: true, minLen: 1, maxLen: 160 }, mins: { type: "integer", min: 0, max: 240 }, optional: { type: "boolean" } } } },
      days: { type: "array", maxLen: 7, items: { type: "integer", min: 0, max: 6 } },
      from: { type: "string", pattern: T.TIME_OR_NONE, desc: "window start HH:MM; empty with to = no window" },
      to: { type: "string", pattern: T.TIME_OR_NONE, desc: "window end HH:MM" },
      times: { type: "array", maxLen: 6, items: { type: "string", pattern: CLOCK }, desc: "a habit's times in the day; [] for once a day" },
      remind: { type: "boolean" },
      archived: { type: "boolean" }
    },
    run: function (args, cb) {
      var R = KOS.routines, r = R && R.resolve(args.id), p = {};
      if (!r) { cb(fail("No routine “" + args.id + "” — routines_list has them.")); return; }
      ["name", "days", "remind", "archived"].forEach(function (k) { if (args[k] !== undefined) p[k] = args[k]; });
      if ((args.from === undefined) !== (args.to === undefined)) { cb(fail("Give from and to together.")); return; }
      if (args.from !== undefined && (!args.from !== !args.to || (args.from && args.from === args.to))) { cb(fail("A window needs two different times, or both empty for none.")); return; }
      if (args.from !== undefined) p.window = args.from ? { from: args.from, to: args.to } : null;
      if (args.times !== undefined) { if (r.kind !== "habit") { cb(fail("Only a habit has times.")); return; } p.times = args.times; }
      if (args.steps) {
        if (r.times && !(args.times && !args.times.length)) { cb(fail("This habit has a step for each of its times: change times instead.")); return; }
        /* what the list doesn't say about a step it keeps, stays */
        p.steps = args.steps.map(function (s) { return Object.assign({}, r.steps.filter(function (x) { return x.id === s.id; })[0] || {}, s); });
        var bad = R.check(p.steps, r.id);
        if (bad) { cb(fail(bad + ".")); return; }
      }
      /* a habit's one step reads as its name */
      if (p.name && r.kind === "habit" && !p.steps && r.steps.length === 1 && r.steps[0].text === r.name) p.steps = [Object.assign({}, r.steps[0], { text: p.name })];
      if (!Object.keys(p).length) { cb(fail("Nothing to change.")); return; }
      var was = JSON.parse(JSON.stringify(r));
      var next = R.update(r.id, p);
      if (!next) { cb(fail("Those steps can't be saved.")); return; }
      cb(null, R.brief(next, R.routineDay()), { label: "restore the routine", run: function (ucb) {
        R.update(r.id, Object.assign({ window: null, times: null, auto: null, weekend: null, dayWindows: null, every: 0 }, was)); ucb(null);
      } });
    }
  });
  T.remover("routine_delete", {
    desc: "Delete routines or habits: by ids, or all: true for every one. The days already kept stay in the history. To stop one for a while, archive it with routine_update.",
    category: "planner", noun: ["routine", "routines"], idType: { type: "string", maxLen: 40 }, filters: { all: { type: "boolean" } },
    match: function (args, cb) { cb(null, KOS.routines ? KOS.routines.all({ archived: true }) : []); },
    get: function (id, cb) { cb(KOS.routines ? KOS.routines.resolve(id) : null); },
    name: function (r) { return r.name; },
    remove: function (r, cb) { KOS.routines.remove(r.id); cb(null); },
    list: function () { return KOS.store.state.routines.items; }
  });

  /* ---------------- notifications ---------------- */
  def("notifications_list", {
    desc: "The notification feed (calendar alerts, reminders, assignments, airing episodes, Planner releases, the plan's carry-over, Focus idle warnings), newest first.",
    category: "planner", tier: "read", read: true,
    params: { unreadOnly: { type: "boolean" }, limit: { type: "integer", min: 1, max: 200 } },
    run: function (args, cb) {
      var rows = KOS.notify.all().filter(function (it) { return !args.unreadOnly || !KOS.notify.isRead(it); });
      cb(null, { unread: KOS.notify.unread(), items: rows.slice(0, args.limit || 20).map(function (it) {
        return { id: it.id, kind: it.kind, title: it.title, body: it.body, ts: it.ts, read: KOS.notify.isRead(it) };
      }) });
    }
  });

  def("notifications_mark_read", {
    desc: "Mark notifications read (or unread) — by ids, or all of them.",
    category: "planner", tier: "reversible", read: false,
    params: {
      ids: { type: "array", maxLen: 200, items: { type: "string", maxLen: 200 } },
      all: { type: "boolean" },
      unread: { type: "boolean" }
    },
    run: function (args, cb) {
      if (!args.all && !(args.ids && args.ids.length)) { cb(fail("Give ids, or all:true.")); return; }
      var before = KOS.notify.unread();
      if (args.unread) {
        KOS.notify.markUnread(args.all ? KOS.notify.all().map(function (it) { return it.id; }) : args.ids);
        cb(null, { marked: KOS.notify.unread() - before, unread: KOS.notify.unread(), status: "unread" });
        return;
      }
      if (args.all) KOS.notify.markAllRead(); else KOS.notify.markRead(args.ids);
      cb(null, { marked: before - KOS.notify.unread(), unread: KOS.notify.unread(), status: "read" });
    }
  });

  def("notifications_clear", {
    desc: "Clear the notification feed for good (a muted kind's notices stay). What the notifications were about is not touched.",
    category: "planner", tier: "consequential", read: false, params: {}, noun: ["notification", "notifications"],
    target: function (args, cb) { cb(KOS.notify.all().map(function (it) { return { desc: it.title, fp: String(it.id) }; })); },
    run: function (args, cb) {
      var ids = KOS.notify.all().map(function (it) { return it.id; });
      KOS.notify.clear(ids);
      cb(null, { deleted: ids.length });
    }
  });

  /* ---------------- the Shrine's tie order (1.5) ---------------- */
  function favouritesRanked(cb) {
    KOS.mediadb.query({ favourite: true, sort: "score" }, function (err, rows) {
      if (err) { cb(err); return; }
      cb(null, KOS.media.shrineOrder.apply(rows || []));
    });
  }
  def("shrine_get_order", {
    desc: "The Shrine's tied tiers — every score two or more favourites share — in their current order.",
    category: "collection", tier: "read", read: true, params: {},
    run: function (args, cb) {
      favouritesRanked(function (err, rows) {
        if (err) { cb(err); return; }
        cb(null, { tiers: KOS.media.shrineOrder.tiers(rows).map(function (t) {
          return { score: t.score, entries: t.entries.map(function (e) { return { id: e.id, title: e.title, module: e.module }; }) };
        }) });
      });
    }
  });
  def("shrine_set_order", {
    desc: "Set the order of favourites that share a score (entry ids, best first). Titles of that score left out keep their place after the listed ones.",
    category: "collection", tier: "reversible", read: false,
    params: {
      score: { type: "number", required: true, min: 0.1, max: 10 },
      entryIds: { type: "array", required: true, minLen: 1, maxLen: 200, items: { type: "integer", min: 1 } }
    },
    run: function (args, cb) {
      favouritesRanked(function (err, rows) {
        if (err) { cb(err); return; }
        var key = KOS.media.shrineOrder.scoreKey(args.score);
        var tier = rows.filter(function (e) { return KOS.media.shrineOrder.scoreKey(e.score) === key; });
        var missing = args.entryIds.filter(function (id) { return !tier.some(function (e) { return e.id === id; }); });
        if (missing.length) { cb(fail("Not favourites scored " + key + ": " + missing.join(", ") + ".")); return; }
        var was = KOS.media.shrineOrder.get(key);
        var ids = args.entryIds.map(function (id) { return tier.filter(function (e) { return e.id === id; })[0]; });
        KOS.media.shrineOrder.set(key, ids);
        cb(null, { score: Number(key), order: ids.map(function (e) { return e.title; }), updated: ["order"] },
          { label: "restore the order", run: function (ucb) { KOS.media.shrineOrder.set(key, was); ucb(null); } });
      });
    }
  });

  /* ---------------- the Collection's newer fields ---------------- */
  def("collection_add_quote", {
    desc: "Log quotes on ANY Collection entry (anime, books, VN or game), one or many — the personal layer, never pushed to a provider.",
    category: "collection", tier: "reversible", read: false, each: true,
    params: {
      entryId: { type: "integer", required: true, min: 1 },
      text: { type: "string", required: true, minLen: 1, maxLen: 2000 },
      context: { type: "string", maxLen: 300, desc: "who said it, the episode, chapter or page" }
    },
    run: function (args, cb) {
      KOS.mediadb.get(args.entryId, function (err, entry) {
        if (err || !entry) { cb(fail("No collection entry with id " + args.entryId + ".")); return; }
        entry.quotes = entry.quotes || [];
        var stamp = Date.now();
        entry.quotes.push({ text: args.text, context: args.context || "", loggedAt: stamp });
        KOS.mediadb.put(entry, function (err2, rec) {
          if (err2) { cb(err2); return; }
          cb(null, { id: rec.id, title: rec.title, added: 1, text: args.text, context: args.context, quoteCount: rec.quotes.length },
            { label: "remove the quote", run: function (ucb) {
              KOS.mediadb.get(args.entryId, function (e3, cur) {
                if (!cur) { ucb(null); return; }
                cur.quotes = (cur.quotes || []).filter(function (q) { return !(q.text === args.text && q.loggedAt === stamp); });
                KOS.mediadb.put(cur, function () { ucb(null); });
              });
            } });
        });
      });
    }
  });

  function quoteId(q, i) { return i + "." + (q.loggedAt || 0); }
  def("collection_list_quotes", {
    desc: "The quotes saved on Collection entries: one entry's, or every one with words in it. Each has the id collection_delete_quotes takes.",
    category: "collection", tier: "read", read: true, params: { entryId: { type: "integer", min: 1 }, search: { type: "string", maxLen: 80 }, offset: T.OFFSET },
    run: function (args, cb) {
      var q = (args.search || "").toLowerCase(), out = [];
      function take(e) {
        (e.quotes || []).forEach(function (x, i) {
          if (!q || (x.text + " " + (x.context || "") + " " + e.title).toLowerCase().indexOf(q) >= 0) out.push(T.tidy({ entryId: e.id, title: e.title, quoteId: quoteId(x, i), text: x.text, context: x.context }));
        });
      }
      function done() { cb(null, T.paged("quotes", out, args, 100, function (x) { return x; })); }
      if (args.entryId) { KOS.mediadb.get(args.entryId, function (err, e) { if (err || !e) { cb(fail("No collection entry with id " + args.entryId + ".")); return; } take(e); done(); }); return; }
      KOS.mediadb.query({}, function (err, rows) { if (err) { cb(err); return; } (rows || []).forEach(take); done(); });
    }
  });
  def("collection_delete_quotes", {
    desc: "Delete quotes from one Collection entry, by the quote ids of collection_list_quotes.",
    category: "collection", tier: "consequential", read: false, noun: ["quote", "quotes"],
    params: { entryId: { type: "integer", required: true, min: 1 }, quoteIds: { type: "array", required: true, minLen: 1, maxLen: 200, items: { type: "string", maxLen: 40 } } },
    target: function (args, cb) {
      KOS.mediadb.get(args.entryId, function (err, e) {
        cb(((e && e.quotes) || []).filter(function (q, i) { return args.quoteIds.indexOf(quoteId(q, i)) >= 0; }).map(function (q) { return { desc: "“" + T.clampText(q.text, 80) + "” on " + e.title, fp: q.text }; }));
      });
    },
    run: function (args, cb) {
      KOS.mediadb.get(args.entryId, function (err, e) {
        if (err || !e) { cb(fail("No collection entry with id " + args.entryId + ".")); return; }
        var was = e.quotes || [], left = was.filter(function (q, i) { return args.quoteIds.indexOf(quoteId(q, i)) < 0; });
        if (left.length === was.length) { cb(fail("No such quote on “" + e.title + "” — collection_list_quotes lists them.")); return; }
        e.quotes = left;
        KOS.mediadb.put(e, function (e2, rec) {
          if (e2) { cb(e2); return; }
          cb(null, { entryId: rec.id, title: rec.title, deleted: was.length - left.length, quoteCount: left.length }, { label: "put the quotes back", run: function (ucb) {
            KOS.mediadb.get(args.entryId, function (e3, cur) { if (!cur) { ucb(null); return; } cur.quotes = T.giveBack(cur.quotes, was, left); KOS.mediadb.put(cur, function () { ucb(null); }); });
          } });
        });
      });
    }
  });

  def("vn_update_chapters", {
    desc: "Add, set the status of, or remove a VN's chapters; set how many chapters the work has; choose what counts as its progress (routes, chapters, time or percent).",
    category: "collection", tier: "reversible", read: false,
    params: {
      entryId: { type: "integer", required: true, min: 1 },
      add: { type: "array", maxLen: 40, items: { type: "string", minLen: 1, maxLen: 120 } },
      setStatus: { type: "array", maxLen: 40, items: { type: "object", props: {
        name: { type: "string", required: true, maxLen: 120 },
        status: { type: "string", required: true, enum: ["planned", "inProgress", "onHold", "completed", "dropped"] } } } },
      remove: { type: "array", maxLen: 40, items: { type: "string", minLen: 1, maxLen: 120 } },
      chaptersTotal: { type: "integer", min: 1, max: 999 },
      progressMode: { type: "string", enum: ["routes", "chapters", "time", "percent"] }
    },
    run: function (args, cb) {
      KOS.mediadb.get(args.entryId, function (err, entry) {
        if (err || !entry) { cb(fail("No collection entry with id " + args.entryId + ".")); return; }
        if (entry.module !== "vn") { cb(fail("“" + entry.title + "” isn't a visual novel.")); return; }
        var snap = JSON.parse(JSON.stringify({ chapters: entry.chapters || [], chaptersTotal: entry.chaptersTotal, progressMode: entry.progressMode }));
        var pushBefore = KOS.mediapush.snapshot(entry);
        entry.chapters = entry.chapters || [];
        (args.add || []).forEach(function (n) {
          if (!entry.chapters.some(function (c) { return c.name === n; })) entry.chapters.push({ name: n, status: "planned" });
        });
        var missing = [];
        (args.setStatus || []).forEach(function (op) {
          var c = entry.chapters.filter(function (x) { return x.name === op.name; })[0];
          if (!c) missing.push(op.name); else c.status = op.status;
        });
        if (missing.length) { cb(fail("No chapter named: " + missing.join(", ") + ". Nothing was changed.")); return; }
        (args.remove || []).forEach(function (n) { entry.chapters = entry.chapters.filter(function (c) { return c.name !== n; }); });
        if (args.chaptersTotal != null) entry.chaptersTotal = args.chaptersTotal;
        if (args.progressMode) entry.progressMode = args.progressMode;
        putAndSync(entry, pushBefore, null, function (err2, rec) {
          if (err2) { cb(err2); return; }
          cb(null, { id: rec.id, chapters: rec.chapters.map(function (c) { return { name: c.name, status: c.status }; }),
            chaptersTotal: rec.chaptersTotal, progress: rec.progress, updated: ["chapters"] },
            { label: "restore the chapters", run: function (ucb) {
              KOS.mediadb.get(args.entryId, function (e3, cur) {
                if (!cur) { ucb(null); return; }
                cur.chapters = snap.chapters; cur.chaptersTotal = snap.chaptersTotal; cur.progressMode = snap.progressMode;
                KOS.mediadb.put(cur, function () { ucb(null); });
              });
            } });
        });
      });
    }
  });

  def("books_update_volume", {
    desc: "Update owned physical volumes' reading records, one or many: status, chapters and pages read, its own 0–10 score, start and finish dates.",
    category: "collection", tier: "reversible", read: false, each: true, ids: "number",
    params: {
      entryId: { type: "integer", required: true, min: 1 },
      number: { type: "number", required: true, min: 0, max: 9999 },
      status: { type: "string", enum: ["planned", "inProgress", "onHold", "completed", "dropped"] },
      chaptersRead: { type: "integer", min: 0, max: 10000 },
      chaptersTotal: { type: "integer", min: 0, max: 10000 },
      pagesRead: { type: "integer", min: 0, max: 100000 },
      pagesTotal: { type: "integer", min: 0, max: 100000 },
      score: { type: "number", min: 0, max: 10 },
      started: { type: "string", maxLen: 10 },
      finished: { type: "string", maxLen: 10 }
    },
    run: function (args, cb) {
      if ((args.started && !validDate(args.started)) || (args.finished && !validDate(args.finished))) { cb(fail("Dates must be real YYYY-MM-DD dates.")); return; }
      KOS.mediadb.get(args.entryId, function (err, entry) {
        if (err || !entry) { cb(fail("No collection entry with id " + args.entryId + ".")); return; }
        if (entry.module !== "books") { cb(fail("“" + entry.title + "” isn't a book.")); return; }
        var vols = (entry.physical && entry.physical.volumes) || [];
        var v = vols.filter(function (x) { return x.number === args.number; })[0];
        if (!v) { cb(fail("“" + entry.title + "” has no owned volume " + args.number + " — books_add_physical_volume first.")); return; }
        var snap = JSON.parse(JSON.stringify(v));
        var changed = [];
        ["status", "chaptersRead", "chaptersTotal", "pagesRead", "pagesTotal", "started", "finished"].forEach(function (k) {
          if (args[k] !== undefined) { v[k] = args[k]; changed.push(k); }
        });
        if (args.score !== undefined) { v.score = Math.round(args.score * 10) / 10; changed.push("score"); }
        if (!changed.length) { cb(fail("Nothing to change.")); return; }
        KOS.mediadb.put(entry, function (err2, rec) {
          if (err2) { cb(err2); return; }
          cb(null, Object.assign(T.volumeOut(v), { id: rec.id, title: rec.title, volume: args.number, updated: changed }),
            { label: "restore the volume", run: function (ucb) {
              KOS.mediadb.get(args.entryId, function (e3, cur) {
                var cv = cur && cur.physical && cur.physical.volumes.filter(function (x) { return x.number === args.number; })[0];
                if (!cv) { ucb(null); return; }
                Object.keys(snap).forEach(function (k) { cv[k] = snap[k]; });
                KOS.mediadb.put(cur, function () { ucb(null); });
              });
            } });
        });
      });
    }
  });
})();
