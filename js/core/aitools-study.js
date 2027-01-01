/* Kurenai OS — core/aitools-study.js
   The assistant's tools for Study: topics, notes, cards and quizzes, labs, the tracker, and the generated set waiting to be saved.
   Shared helpers: aitoolkit.js; the contract every tool keeps: aitools.js. */
(function () {
  "use strict";
  var KOS = window.KOS, T = KOS.ai._kit;
  var SUBJECTS = T.SUBJECTS, TOPIC_STATUSES = T.TOPIC_STATUSES, validate = T.validate, def = T.def, fail = T.fail, refExists = T.refExists, requireRef = T.requireRef, clampText = T.clampText, validDate = T.validDate, blocksToText = T.blocksToText, checkRefs = T.checkRefs;

  /* ======================================================================
     STUDY
     ====================================================================== */
  def("study_list_subjects", {
    desc: "List the three subjects with topic counts, deep-content coverage and progress totals.",
    category: "study", tier: "read", read: true, params: {},
    run: function (args, cb) {
      var out = SUBJECTS.map(function (sid) {
        var leaves = KOS.hub.LEAVES[sid] || [];
        var counts = { none: 0, started: 0, paused: 0, done: 0 };
        leaves.forEach(function (l) {
          var p = KOS.store.peekProgress(sid, l.ref);
          counts[(p && p.status) || "none"]++;
        });
        return { subject: sid, name: window.KOS_DATA[sid].name, topicCount: leaves.length,
          withDeepContent: KOS.content.coverage(sid, leaves), progress: counts };
      });
      cb(null, { subjects: out });
    }
  });

  def("study_list_topics", {
    desc: "List spec topics for a subject with status. Filter by status; paged (60 per page).",
    category: "study", tier: "read", read: true,
    params: {
      subject: { type: "string", enum: SUBJECTS, required: true },
      status: { type: "string", enum: TOPIC_STATUSES },
      offset: { type: "integer", min: 0 }
    },
    run: function (args, cb) {
      var leaves = KOS.hub.LEAVES[args.subject] || [];
      var rows = leaves.map(function (l) {
        var p = KOS.store.peekProgress(args.subject, l.ref);
        return { ref: l.ref, title: l.title, section: l.section || null,
          status: (p && p.status) || "none", rag: (p && p.rag) || null,
          hasDeepContent: KOS.content.has(args.subject, l.ref) };
      });
      if (args.status) rows = rows.filter(function (r) { return r.status === args.status; });
      var off = args.offset || 0;
      cb(null, { total: rows.length, offset: off, topics: rows.slice(off, off + 60) });
    }
  });

  def("study_get_topic", {
    desc: "Topics in detail, one or many: spec lines, progress, checklist, note, and what content exists (notes/flashcards/quiz/exam).",
    category: "study", tier: "read", read: true, ids: "ref", idsMax: 20,
    params: {
      subject: { type: "string", enum: SUBJECTS, required: true },
      ref: { type: "string", required: true, maxLen: 40 }
    },
    run: function (args, cb) {
      var bad = requireRef(args.subject, args.ref);
      if (bad) { cb(bad); return; }
      var leaf = KOS.hub.BYREF[args.subject][args.ref];
      var p = KOS.store.peekProgress(args.subject, args.ref);
      var c = KOS.content.get(args.subject, args.ref);
      var quizCustom = KOS.srs.customQuizFor(args.subject, args.ref).length;
      cb(null, {
        subject: args.subject, ref: args.ref, title: leaf.title,
        path: leaf.path, specLines: leaf.content,
        status: (p && p.status) || "none",
        checklist: (p && p.check) || [false, false, false, false],
        note: (p && p.note) || "",
        content: {
          hasNotes: !!(c && c.notes && c.notes.length),
          flashcards: KOS.srs.cardsFor(args.subject, args.ref).length,
          quizQuestions: ((c && c.quiz) || []).length + quizCustom,
          examQuestions: ((c && c.exam) || []).length
        }
      });
    }
  });

  def("study_read_notes", {
    desc: "Read the CANONICAL revision notes for a topic as plain text (use this, not search snippets, before explaining or generating).",
    category: "study", tier: "read", read: true,
    params: {
      subject: { type: "string", enum: SUBJECTS, required: true },
      ref: { type: "string", required: true, maxLen: 40 },
      page: { type: "integer", min: 1, desc: "1-based notes page for long topics" }
    },
    run: function (args, cb) {
      var bad = requireRef(args.subject, args.ref);
      if (bad) { cb(bad); return; }
      var c = KOS.content.get(args.subject, args.ref);
      if (!c || !c.notes || !c.notes.length) { cb(null, { hasNotes: false, text: "", pages: 0 }); return; }
      var pages = KOS.content.splitPages(c.notes);
      if (pages.length > 1) {
        var i = Math.min((args.page || 1) - 1, pages.length - 1);
        cb(null, { hasNotes: true, pages: pages.length, page: i + 1,
          pageTitle: pages[i].title, text: blocksToText(pages[i].blocks) });
      } else {
        cb(null, { hasNotes: true, pages: 1, page: 1, text: blocksToText(c.notes) });
      }
    }
  });

  def("study_search_spec", {
    desc: "Search the specification index across all three subjects. Snippets are NOT full content — follow up with study_read_notes on a hit.",
    category: "study", tier: "read", read: true,
    params: { query: { type: "string", required: true, minLen: 2, maxLen: 120 } },
    run: function (args, cb) { cb(null, { results: KOS.hub.search(args.query) }); }
  });

  /* what a topic holds of the user's own, as saved */
  function topicOut(sid, ref) {
    var p = KOS.store.peekProgress(sid, ref) || {}, leaf = KOS.hub.BYREF[sid][ref];
    return { subject: sid, ref: ref, title: leaf.title, status: p.status || "none", checklist: (p.check || [false, false, false, false]).slice(), note: p.note ? clampText(p.note, 600) : undefined };
  }
  def("study_set_topic_status", {
    desc: "Set the completion status of topics, one or many.",
    category: "study", tier: "reversible", read: false, ids: "ref",
    params: {
      subject: { type: "string", enum: SUBJECTS, required: true },
      ref: { type: "string", required: true, maxLen: 40 },
      status: { type: "string", enum: TOPIC_STATUSES, required: true }
    },
    run: function (args, cb) {
      var bad = requireRef(args.subject, args.ref);
      if (bad) { cb(bad); return; }
      var prev = (KOS.store.peekProgress(args.subject, args.ref) || {}).status || "none";
      KOS.store.setStatus(args.subject, args.ref, args.status);
      cb(null, Object.assign(topicOut(args.subject, args.ref), { was: prev }),
        { label: "restore status " + prev, run: function (ucb) { KOS.store.setStatus(args.subject, args.ref, prev); ucb(null); } });
    }
  });

  def("study_set_topic_check", {
    desc: "Tick/untick checklist boxes of topics, one or many (0 content read, 1 self-notes, 2 questions, 3 understood). All four ticked auto-marks done.",
    category: "study", tier: "reversible", read: false, each: true, ids: "ref",
    params: {
      subject: { type: "string", enum: SUBJECTS, required: true },
      ref: { type: "string", required: true, maxLen: 40 },
      index: { type: "integer", min: 0, max: 3, required: true },
      value: { type: "boolean", required: true }
    },
    run: function (args, cb) {
      var bad = requireRef(args.subject, args.ref);
      if (bad) { cb(bad); return; }
      var p = KOS.store.getProgress(args.subject, args.ref);
      var prev = p.check[args.index], prevStatus = p.status;
      KOS.store.setCheck(args.subject, args.ref, args.index, args.value);
      cb(null, topicOut(args.subject, args.ref),
        { label: "restore checkbox", run: function (ucb) {
          KOS.store.setCheck(args.subject, args.ref, args.index, prev);
          KOS.store.setStatus(args.subject, args.ref, prevStatus);
          ucb(null);
        } });
    }
  });

  def("study_set_topic_note", {
    desc: "Replace the user's personal notes on topics, one or many (overwrites — read study_get_topic first if appending).",
    category: "study", tier: "reversible", read: false, each: true,
    params: {
      subject: { type: "string", enum: SUBJECTS, required: true },
      ref: { type: "string", required: true, maxLen: 40 },
      note: { type: "string", required: true, maxLen: 5000 }
    },
    run: function (args, cb) {
      var bad = requireRef(args.subject, args.ref);
      if (bad) { cb(bad); return; }
      var prev = (KOS.store.peekProgress(args.subject, args.ref) || {}).note || "";
      KOS.store.setNote(args.subject, args.ref, args.note);
      cb(null, Object.assign(topicOut(args.subject, args.ref), { noteLength: args.note.length, previousLength: prev.length }),
        { label: "restore previous note", run: function (ucb) { KOS.store.setNote(args.subject, args.ref, prev); ucb(null); } });
    }
  });

  def("study_list_flashcards", {
    desc: "List flashcards for a topic (or the personal bucket via subject 'personal').",
    category: "study", tier: "read", read: true,
    params: {
      subject: { type: "string", enum: SUBJECTS.concat(["personal"]), required: true },
      ref: { type: "string", maxLen: 60 },
      origin: { type: "string", enum: ["all", "curriculum", "custom"] }
    },
    run: function (args, cb) {
      var cards = KOS.srs.cardsFor(args.subject, args.ref || null);
      if (args.origin === "curriculum") cards = cards.filter(function (c) { return !c.custom; });
      if (args.origin === "custom") cards = cards.filter(function (c) { return c.custom; });
      cb(null, { total: cards.length, cards: cards.slice(0, 100).map(function (c) {
        var m = KOS.srs.peek(c.key), mem = KOS.srs.memory(c.key);
        return { key: c.key, id: c.id || null, q: clampText(c.q, 500), a: clampText(c.a, 500),
          custom: !!c.custom, ai: !!c.ai, due: m ? m.due : null,
          recallToday: mem ? Math.round(mem.now * 100) : null };
      }) });
    }
  });

  function cardOut(c) { return { id: c.id, key: "u" + c.id, subject: c.sid, ref: c.ref, q: clampText(c.q, 500), a: clampText(c.a, 500) }; }
  function customCard(id) { return KOS.store.state.custom.cards.filter(function (c) { return c.id === id; })[0] || null; }
  def("study_add_flashcard", {
    desc: "Add custom flashcards, one or many, to topics (subject 'personal' + free-form ref for non-curriculum cards).",
    category: "study", tier: "reversible", read: false, each: true,
    params: {
      subject: { type: "string", enum: SUBJECTS.concat(["personal"]), required: true },
      ref: { type: "string", required: true, minLen: 1, maxLen: 60 },
      q: { type: "string", required: true, minLen: 1, maxLen: 2000 },
      a: { type: "string", required: true, minLen: 1, maxLen: 2000 }
    },
    run: function (args, cb) {
      if (args.subject !== "personal") {
        var bad = requireRef(args.subject, args.ref);
        if (bad) { cb(bad); return; }
      }
      var dup = KOS.srs.cardsFor(args.subject, args.ref).some(function (c) {
        return c.q.trim().toLowerCase() === args.q.trim().toLowerCase();
      });
      if (dup) { cb(fail("A card with that exact question already exists on this topic — nothing added.")); return; }
      var card = KOS.srs.addCustom(args.subject, args.ref, args.q, args.a);
      cb(null, cardOut(card), { label: "delete the card", run: function (ucb) { KOS.srs.deleteCustom(card.id); ucb(null); } });
    }
  });

  def("study_update_flashcard", {
    desc: "Edit CUSTOM flashcards' questions/answers, one or many (curriculum cards are fixed).",
    category: "study", tier: "reversible", read: false, each: true,
    params: {
      id: { type: "integer", required: true, min: 1 },
      q: { type: "string", minLen: 1, maxLen: 2000 },
      a: { type: "string", minLen: 1, maxLen: 2000 }
    },
    run: function (args, cb) {
      var prev = customCard(args.id);
      if (!prev) { cb(fail("No custom card with id " + args.id + " — it may have been deleted.")); return; }
      if (args.q === undefined && args.a === undefined) { cb(fail("Give q and/or a.")); return; }
      var pq = prev.q, pa = prev.a;
      KOS.srs.updateCustom(args.id, args.q === undefined ? pq : args.q, args.a === undefined ? pa : args.a);
      cb(null, Object.assign(cardOut(customCard(args.id)), { updated: true }),
        { label: "restore previous wording", run: function (ucb) { KOS.srs.updateCustom(args.id, pq, pa); ucb(null); } });
    }
  });

  T.remover("study_delete_flashcard", {
    desc: "Delete CUSTOM flashcards and their review schedules for good: by ids, or every one of a subject or topic, or with words in it.",
    category: "study", noun: ["flashcard", "flashcards"], idType: { type: "integer", min: 1 },
    filters: { subject: { type: "string", enum: SUBJECTS.concat(["personal"]) }, ref: { type: "string", maxLen: 60 }, search: { type: "string", maxLen: 80 } },
    match: function (args, cb) {
      var q = (args.search || "").toLowerCase();
      cb(null, KOS.store.state.custom.cards.filter(function (c) {
        return (!args.subject || c.sid === args.subject) && (!args.ref || c.ref === args.ref) && (!q || (c.q + " " + c.a).toLowerCase().indexOf(q) >= 0);
      }));
    },
    get: function (id, cb) { cb(customCard(id)); },
    name: function (c) { return clampText(c.q, 120); },
    remove: function (c, cb) { KOS.srs.deleteCustom(c.id); cb(null); }
  });

  def("study_rate_flashcard", {
    desc: "Rate flashcards, one or many (0 Again, 1 Hard, 2 Good, 3 Easy) — updates each FSRS schedule exactly like an in-app review.",
    category: "study", tier: "reversible", read: false, each: true,
    params: {
      key: { type: "string", required: true, maxLen: 80 },
      rating: { type: "integer", min: 0, max: 3, required: true }
    },
    run: function (args, cb) {
      var exists = KOS.srs.allCards().some(function (c) { return c.key === args.key; });
      if (!exists) { cb(fail("No card with key “" + args.key + "” — list the topic's cards first.")); return; }
      var m = KOS.srs.rate(args.key, args.rating);
      cb(null, { key: args.key, rating: args.rating, nextDue: m.due, interval: m.ivl,
        stabilityDays: Math.round(m.s * 10) / 10, difficulty: Math.round(m.d * 10) / 10 });
    }
  });

  def("study_get_due_summary", {
    desc: "The flashcard due queue: total count, the most-loaded topics with each topic's recall today (FSRS), and how many cards sit in Rework (lapsed too often, out of the queue).",
    category: "study", tier: "read", read: true, params: {},
    run: function (args, cb) {
      var due = KOS.srs.dueCards();
      var by = {};
      due.forEach(function (c) { var k = c.sid + ":" + c.ref; by[k] = (by[k] || 0) + 1; });
      var topics = Object.keys(by).map(function (k) {
        var i = k.indexOf(":"), tm = KOS.srs.topicMemory(k.slice(0, i), k.slice(i + 1));
        return { topic: k, due: by[k], recallToday: tm.recall == null ? null : Math.round(tm.recall * 100) };
      }).sort(function (a, b) { return b.due - a.due; }).slice(0, 20);
      cb(null, { total: due.length, oldestOverdueDays: due.length ? due[0].overdue : 0, byTopic: topics,
        inRework: KOS.srs.leeches().length });
    }
  });

  def("study_get_study_stats", {
    desc: "Study statistics: streaks, per-topic flashcard/quiz tallies, session counts.",
    category: "study", tier: "read", read: true,
    params: {
      subject: { type: "string", enum: SUBJECTS },
      ref: { type: "string", maxLen: 40 }
    },
    run: function (args, cb) {
      var st = KOS.store.state.study || {};
      var out = { streaks: KOS.sessions.streaks(), restStreak: KOS.sessions.restStreak() };
      if (args.subject && args.ref) {
        var k = args.subject + ":" + args.ref;
        out.flashcards = (st.fc || {})[k] || null;
        out.quiz = (st.quiz || {})[k] || null;
      } else {
        var sessions = KOS.store.state.sessions.filter(function (e) {
          return e.type !== "correction" && (!args.subject || e.subject === args.subject);
        });
        out.sessionCount = sessions.length;
        out.last7days = sessions.filter(function (e) {
          return KOS.srs.daysBetween(e.date, KOS.srs.todayISO()) < 7;
        }).length;
      }
      cb(null, out);
    }
  });

  function resultOut(t) {
    return T.tidy({ id: t.id, kind: t.kind, subject: t.subject, ref: t.ref, refs: KOS.tracker.refsOf(t), topic: t.topic, paper: t.paper, marks: t.marks, max: t.max,
      pct: KOS.tracker.pct(t), grade: t.grade, date: t.date, reviewed: !!t.reviewed, assessmentId: t.assessmentId, role: t.role, timed: t.timed || null, mins: t.mins,
      well: t.well, badly: t.badly, notes: t.notes });
  }
  function resultsBy(args) {
    return KOS.store.state.tracker.entries.filter(function (t) {
      return (!args.subject || t.subject === args.subject) && (!args.kind || t.kind === args.kind) && (!args.assessmentId || t.assessmentId === args.assessmentId);
    });
  }
  var RESULT_FILTERS = { subject: { type: "string", enum: SUBJECTS }, kind: { type: "string", enum: ["exam", "paper"] }, assessmentId: { type: "string", maxLen: 24 } };
  def("study_log_exam_result", {
    desc: "Log completed exam-question sets or past papers into the tracker, one or many (each pays the normal study reward once). With assessmentId it counts for that exam; role result makes it that exam's result.",
    category: "study", tier: "reversible", read: false, each: true,
    params: {
      kind: { type: "string", enum: ["exam", "paper"], required: true },
      subject: { type: "string", enum: SUBJECTS },
      ref: { type: "string", maxLen: 40 },
      refs: { type: "array", maxLen: 20, items: { type: "string", maxLen: 60 }, desc: "topics as \"subject:ref\" — a unit or parent counts for every leaf in it" },
      topic: { type: "string", maxLen: 200 },
      paper: { type: "string", maxLen: 120 },
      marks: { type: "number", min: 0, max: 1000 },
      max: { type: "number", min: 0, max: 1000 },
      grade: { type: "string", maxLen: 8 },
      date: { type: "string", maxLen: 10 },
      well: { type: "string", maxLen: 2000 },
      badly: { type: "string", maxLen: 2000 },
      notes: { type: "string", maxLen: 2000 },
      assessmentId: { type: "string", maxLen: 24, desc: "an id from exams_overview" },
      role: { type: "string", enum: ["practice", "result"] },
      timed: { type: "boolean" },
      mins: { type: "integer", min: 0, max: 1000 }
    },
    run: function (args, cb) {
      if (args.subject && args.ref) {
        var bad = requireRef(args.subject, args.ref);
        if (bad) { cb(bad); return; }
      }
      if (args.marks != null && args.max != null && args.marks > args.max) {
        cb(fail("marks cannot exceed max.")); return;
      }
      if (args.date && !validDate(args.date)) { cb(fail("date must be a real YYYY-MM-DD date.")); return; }
      var badRefs = checkRefs(args.refs);
      if (badRefs) { cb(badRefs); return; }
      if (args.assessmentId && !(KOS.exams && KOS.exams.get(args.assessmentId))) { cb(fail("No assessment " + args.assessmentId + " — exams_overview lists them.")); return; }
      if (args.role === "result" && !args.assessmentId) { cb(fail("A result needs its assessmentId.")); return; }
      var e = KOS.tracker.add(args), all = KOS.store.state.sessions, paid = all[all.length - 1];
      cb(null, resultOut(e), { label: "remove the logged result", run: function (ucb) {
        KOS.tracker.remove(e.id);
        /* and what logging it paid */
        if (paid && paid.type === "tracker") KOS.sessions.undo(paid.id, (e.paper || e.topic || "Result") + " · undone", paid.ts);
        ucb(null);
      } });
    }
  });

  def("study_list_exam_results", {
    desc: "List logged exam/paper results in full, the last logged first, by subject, kind or the assessment they were for.",
    category: "study", tier: "read", read: true, params: Object.assign({ offset: T.OFFSET }, RESULT_FILTERS),
    run: function (args, cb) {
      cb(null, T.paged("results", resultsBy(args).reverse(), args, 100, resultOut));
    }
  });

  def("study_update_exam_result", {
    desc: "Correct logged exam/paper results: the same changes to every id, or an item for each.",
    category: "study", tier: "reversible", read: false, each: true, ids: "id",
    params: {
      id: { type: "integer", required: true, min: 1 },
      changes: { type: "object", required: true, props: {
        topic: { type: "string", maxLen: 200 }, paper: { type: "string", maxLen: 120 },
        marks: { type: "number", min: 0, max: 1000 }, max: { type: "number", min: 0, max: 1000 },
        grade: { type: "string", maxLen: 8 }, date: { type: "string", maxLen: 10 },
        well: { type: "string", maxLen: 2000 }, badly: { type: "string", maxLen: 2000 },
        notes: { type: "string", maxLen: 2000 }, reviewed: { type: "boolean" },
        refs: { type: "array", maxLen: 20, items: { type: "string", maxLen: 60 } }
      } }
    },
    run: function (args, cb) {
      var prev = KOS.store.state.tracker.entries.find(function (t) { return t.id === args.id; });
      if (!prev) { cb(fail("No tracker entry with id " + args.id + ".")); return; }
      if (args.changes.date && !validDate(args.changes.date)) { cb(fail("date must be a real YYYY-MM-DD date.")); return; }
      var both = Object.assign({ marks: prev.marks, max: prev.max }, args.changes);
      if (both.marks != null && both.max != null && both.marks > both.max) { cb(fail("marks cannot exceed max (" + both.max + ").")); return; }
      var badRefs = checkRefs(args.changes.refs);
      if (badRefs) { cb(badRefs); return; }
      var snapshot = JSON.parse(JSON.stringify(prev));
      cb(null, Object.assign(resultOut(KOS.tracker.update(args.id, args.changes) || prev), { updated: Object.keys(args.changes) }),
        { label: "restore previous values", run: function (ucb) {
          KOS.tracker.update(args.id, snapshot); ucb(null);
        } });
    }
  });

  T.remover("study_delete_exam_result", {
    desc: "Delete logged exam/paper results: by ids, or every one of a subject, kind or assessment.",
    category: "study", noun: ["result", "results"], idType: { type: "integer", min: 1 }, filters: RESULT_FILTERS,
    match: function (args, cb) { cb(null, resultsBy(args)); },
    get: function (id, cb) { cb(KOS.tracker.get(id)); },
    name: function (t) { var p = KOS.tracker.pct(t); return (t.paper || t.topic || t.kind) + " · " + t.date + (p != null ? " · " + p + "%" : ""); },
    /* its redo questions' review schedules come back with it */
    snap: function (t) {
      var held = {};
      (t.questions || []).forEach(function (q) { var k = "x:" + t.uid + ":" + q.q, c = q.redo && KOS.store.state.srs[k]; if (c) held[k] = c; });
      return Object.assign({ srs: held }, t);
    },
    list: function () { return KOS.store.state.tracker.entries; },
    remove: function (t, cb) { KOS.tracker.remove(t.id); cb(null); },
    back: function (recs, cb, was) {
      recs.slice().sort(function (a, b) { return was.indexOf(a.id) - was.indexOf(b.id); }).forEach(function (t) {
        var held = t.srs, r = Object.assign({}, t); delete r.srs;
        KOS.tracker.restore(r, T.placeOf(KOS.store.state.tracker.entries, was, was.indexOf(t.id)));
        Object.assign(KOS.store.state.srs, held);
      });
      KOS.store.save();
      cb(null);
    }
  });

  /* ---- generation (grounded, validated-before-save, atomic) ---- */
  var FC_GEN_SCHEMA = {
    type: "object",
    properties: {
      cards: { type: "array", items: {
        type: "object",
        properties: { q: { type: "string" }, a: { type: "string" } },
        required: ["q", "a"], additionalProperties: false
      } }
    },
    required: ["cards"], additionalProperties: false
  };
  function validateGeneratedCards(raw, count, existing) {
    if (!raw || typeof raw !== "object" || !Array.isArray(raw.cards)) return { error: "The model did not return a cards array." };
    if (!raw.cards.length) return { error: "The model returned zero cards." };
    if (raw.cards.length > count) raw.cards = raw.cards.slice(0, count);
    var seen = {};
    existing.forEach(function (c) { seen[c.q.trim().toLowerCase()] = true; });
    var clean = [];
    for (var i = 0; i < raw.cards.length; i++) {
      var c = raw.cards[i];
      if (!c || typeof c !== "object") return { error: "Card " + (i + 1) + " is not an object. Nothing was saved." };
      var extra = Object.keys(c).filter(function (k) { return k !== "q" && k !== "a"; });
      if (extra.length) return { error: "Card " + (i + 1) + " has unexpected fields (" + extra.join(", ") + "). Nothing was saved." };
      if (typeof c.q !== "string" || !c.q.trim() || c.q.length > 2000) return { error: "Card " + (i + 1) + " has a bad question. Nothing was saved." };
      if (typeof c.a !== "string" || !c.a.trim() || c.a.length > 2000) return { error: "Card " + (i + 1) + " has a bad answer. Nothing was saved." };
      var key = c.q.trim().toLowerCase();
      if (seen[key]) continue;   // near-duplicate of an existing/just-generated card — skip, don't fail
      seen[key] = true;
      clean.push({ q: c.q.trim(), a: c.a.trim() });
    }
    if (!clean.length) return { error: "Every generated card duplicated an existing one — nothing to add." };
    return { cards: clean };
  }

  /* ---- generate-and-validate helpers (shared by generate + propose) ---- */
  function genFlashcards(subject, ref, count, focus, cb) {
    var leaf = KOS.hub.BYREF[subject][ref];
    var c = KOS.content.get(subject, ref);
    var ground = c && c.notes && c.notes.length
      ? blocksToText(c.notes).slice(0, 24000)
      : "Specification wording only:\n" + leaf.content.join("\n");
    var existing = KOS.srs.cardsFor(subject, ref);
    var avoid = existing.slice(0, 60).map(function (x) { return "- " + clampText(x.q, 160); }).join("\n");
    KOS.ai.chat("generation", {
      system: "You write A-level revision flashcards. Ground every card ONLY in the provided topic content. Return JSON only.",
      messages: [{ role: "user", content:
        "Topic: " + leaf.title + " (" + ref + ", " + subject + ")\n" +
        (focus ? "Focus on: " + focus + "\n" : "") +
        "Write exactly " + count + " flashcards as {\"cards\":[{\"q\":…,\"a\":…}]}.\n" +
        (avoid ? "Do NOT duplicate these existing questions:\n" + avoid + "\n" : "") +
        "CONTENT:\n" + ground }],
      structured: { schema: FC_GEN_SCHEMA }
    }, function (err, res) {
      if (err) { cb(err); return; }
      var raw; try { raw = JSON.parse(res.text); } catch (e) { raw = null; }
      var v = validateGeneratedCards(raw, count, existing);
      if (v.error) { cb(fail(v.error + " You can ask me to try again.")); return; }
      cb(null, { cards: v.cards, provider: res.provider, model: res.model, usedFallback: !!res.usedFallback });
    });
  }

  /* ---- pending artifact: a generated-but-UNSAVED flashcard/quiz set kept
     in conversation state so a follow-up ("add it", "save that", "use the
     previous one") resolves to it. Cleared when the conversation, topic or
     target changes (the orchestrator clears on a conversation change; a
     propose for a different ref replaces it). Saving still runs through the
     normal registered srs write + the reversible tier. ---- */
  var pendingArtifact = null;
  function setPending(a) { pendingArtifact = a; }
  function getPending() { return pendingArtifact; }
  function clearPending() { pendingArtifact = null; }
  /* replace the items of the current proposal (the Edit action) — kept as a
     proposal (unsaved); study_save_proposed still runs the real validation */
  function updatePending(items) {
    if (!pendingArtifact || !Array.isArray(items) || !items.length) return false;
    pendingArtifact.items = items;
    return true;
  }

  def("study_generate_flashcards", {
    desc: "Generate flashcards for a topic from its REAL notes (grounded), validate them, and save as AI-marked custom cards. Fails cleanly with zero saves on malformed output.",
    category: "study", tier: "reversible", read: false,
    params: {
      subject: { type: "string", enum: SUBJECTS, required: true },
      ref: { type: "string", required: true, maxLen: 40 },
      count: { type: "integer", min: 1, max: 20, required: true },
      focus: { type: "string", maxLen: 300 }
    },
    run: function (args, cb) {
      var bad = requireRef(args.subject, args.ref);
      if (bad) { cb(bad); return; }
      genFlashcards(args.subject, args.ref, args.count, args.focus, function (err, gen) {
        if (err) { cb(err); return; }
        /* atomic: everything validated in the helper; only now do writes */
        var ids = gen.cards.map(function (card) {
          return KOS.srs.addCustom(args.subject, args.ref, card.q, card.a,
            { ai: true, src: { provider: gen.provider, model: gen.model } }).id;
        });
        clearPending();   // saved directly — no pending state left dangling
        cb(null, { added: ids.length, ids: ids, marked: "AI · Custom", usedFallback: gen.usedFallback },
          { label: "delete the generated cards", run: function (ucb) {
            ids.forEach(function (id) { KOS.srs.deleteCustom(id); }); ucb(null);
          } });
      });
    }
  });

  def("study_propose_flashcards", {
    desc: "Generate + validate flashcards for a topic but DO NOT save them yet — hold them as a proposal the user can approve. Use this when the user wants to review before saving; then study_save_proposed (or the user saying 'add them') saves them.",
    category: "study", tier: "read", read: true,
    params: {
      subject: { type: "string", enum: SUBJECTS, required: true },
      ref: { type: "string", required: true, maxLen: 40 },
      count: { type: "integer", min: 1, max: 20, required: true },
      focus: { type: "string", maxLen: 300 }
    },
    run: function (args, cb) {
      var bad = requireRef(args.subject, args.ref);
      if (bad) { cb(bad); return; }
      genFlashcards(args.subject, args.ref, args.count, args.focus, function (err, gen) {
        if (err) { cb(err); return; }
        var leaf = KOS.hub.BYREF[args.subject][args.ref];
        setPending({ kind: "flashcards", subject: args.subject, ref: args.ref,
          topicTitle: leaf.title, items: gen.cards, provider: gen.provider, model: gen.model });
        cb(null, { proposed: gen.cards.length, kind: "flashcards", topic: leaf.title,
          preview: gen.cards.slice(0, 3).map(function (c) { return { q: clampText(c.q, 120), a: clampText(c.a, 120) }; }),
          note: "Not saved yet. Call study_save_proposed (or the user can say 'add them') to save these to the deck." });
      });
    }
  });

  var QUIZ_GEN_SCHEMA = {
    type: "object",
    properties: {
      questions: { type: "array", items: {
        type: "object",
        properties: {
          q: { type: "string" },
          opts: { type: "array", items: { type: "string" } },
          ans: { type: "integer" },
          why: { type: "string" }
        },
        required: ["q", "opts", "ans", "why"], additionalProperties: false
      } }
    },
    required: ["questions"], additionalProperties: false
  };
  function genQuiz(subject, ref, count, focus, cb) {
    var leaf = KOS.hub.BYREF[subject][ref];
    var c = KOS.content.get(subject, ref);
    var ground = c && c.notes && c.notes.length
      ? blocksToText(c.notes).slice(0, 24000)
      : "Specification wording only:\n" + leaf.content.join("\n");
    KOS.ai.chat("generation", {
      system: "You write A-level multiple-choice questions. Ground every question ONLY in the provided topic content. 4 options each, exactly one correct, with a short why. Return JSON only.",
      messages: [{ role: "user", content:
        "Topic: " + leaf.title + " (" + ref + ", " + subject + ")\n" +
        (focus ? "Focus on: " + focus + "\n" : "") +
        "Write exactly " + count + " questions as {\"questions\":[{\"q\",\"opts\",\"ans\",\"why\"}]} where ans is the 0-based index of the correct option.\n" +
        "CONTENT:\n" + ground }],
      structured: { schema: QUIZ_GEN_SCHEMA }
    }, function (err, res) {
      if (err) { cb(err); return; }
      var raw; try { raw = JSON.parse(res.text); } catch (e) { raw = null; }
      if (!raw || !Array.isArray(raw.questions) || !raw.questions.length) {
        cb(fail("The model did not return usable questions — nothing was saved. You can ask me to try again."));
        return;
      }
      cb(null, { questions: raw.questions.slice(0, count), provider: res.provider, model: res.model, usedFallback: !!res.usedFallback });
    });
  }
  def("study_generate_quiz", {
    desc: "Generate multiple-choice quiz questions for a topic from its REAL notes, validate them (options, answer index, explanations), and save as a separate AI-marked custom quiz block. Zero saves on malformed output.",
    category: "study", tier: "reversible", read: false,
    params: {
      subject: { type: "string", enum: SUBJECTS, required: true },
      ref: { type: "string", required: true, maxLen: 40 },
      count: { type: "integer", min: 1, max: 15, required: true },
      focus: { type: "string", maxLen: 300 }
    },
    run: function (args, cb) {
      var bad = requireRef(args.subject, args.ref);
      if (bad) { cb(bad); return; }
      genQuiz(args.subject, args.ref, args.count, args.focus, function (err, gen) {
        if (err) { cb(err); return; }
        /* srs.addCustomQuiz is the atomic application-side gate: the whole
           batch validates against the real quiz schema before ANY write */
        var out = KOS.srs.addCustomQuiz(args.subject, args.ref, gen.questions,
          { ai: true, src: { provider: gen.provider, model: gen.model } });
        if (out.error) { cb(fail(out.error + " You can ask me to try again.")); return; }
        var ids = out.created.map(function (r) { return r.id; });
        clearPending();
        cb(null, { added: ids.length, ids: ids, marked: "AI · Custom", usedFallback: gen.usedFallback },
          { label: "delete the generated questions", run: function (ucb) {
            ids.forEach(function (id) { KOS.srs.deleteCustomQuiz(id); }); ucb(null);
          } });
      });
    }
  });

  def("study_propose_quiz", {
    desc: "Generate + validate quiz questions for a topic but DO NOT save them yet — hold them as a proposal. study_save_proposed (or the user saying 'add them') saves them.",
    category: "study", tier: "read", read: true,
    params: {
      subject: { type: "string", enum: SUBJECTS, required: true },
      ref: { type: "string", required: true, maxLen: 40 },
      count: { type: "integer", min: 1, max: 15, required: true },
      focus: { type: "string", maxLen: 300 }
    },
    run: function (args, cb) {
      var bad = requireRef(args.subject, args.ref);
      if (bad) { cb(bad); return; }
      genQuiz(args.subject, args.ref, args.count, args.focus, function (err, gen) {
        if (err) { cb(err); return; }
        var leaf = KOS.hub.BYREF[args.subject][args.ref];
        setPending({ kind: "quiz", subject: args.subject, ref: args.ref,
          topicTitle: leaf.title, items: gen.questions, provider: gen.provider, model: gen.model });
        cb(null, { proposed: gen.questions.length, kind: "quiz", topic: leaf.title,
          preview: gen.questions.slice(0, 2).map(function (q) { return { q: clampText(q.q, 120) }; }),
          note: "Not saved yet. Call study_save_proposed (or the user can say 'add them') to save these." });
      });
    }
  });

  def("study_save_proposed", {
    desc: "Save the currently proposed (generated-but-unsaved) flashcards or quiz to the deck. This is what 'add it', 'save that', 'yes add them', 'use the previous one' resolve to. Fails if nothing is proposed or if the topic no longer matches.",
    category: "study", tier: "reversible", read: false,
    params: {},
    run: function (args, cb) {
      var p = getPending();
      if (!p) { cb(fail("There's nothing proposed to save — generate or propose flashcards/quiz first.")); return; }
      if (!refExists(p.subject, p.ref)) { clearPending(); cb(fail("The proposed topic is no longer valid — please generate again.")); return; }
      if (p.kind === "flashcards") {
        var ids = p.items.map(function (card) {
          return KOS.srs.addCustom(p.subject, p.ref, card.q, card.a, { ai: true, src: { provider: p.provider, model: p.model } }).id;
        });
        clearPending();
        cb(null, { saved: ids.length, kind: "flashcards", topic: p.topicTitle, marked: "AI · Custom" },
          { label: "delete the saved cards", run: function (ucb) { ids.forEach(function (id) { KOS.srs.deleteCustom(id); }); ucb(null); } });
        return;
      }
      /* quiz */
      var out = KOS.srs.addCustomQuiz(p.subject, p.ref, p.items, { ai: true, src: { provider: p.provider, model: p.model } });
      if (out.error) { cb(fail(out.error)); return; }
      var qids = out.created.map(function (r) { return r.id; });
      clearPending();
      cb(null, { saved: qids.length, kind: "quiz", topic: p.topicTitle, marked: "AI · Custom" },
        { label: "delete the saved questions", run: function (ucb) { qids.forEach(function (id) { KOS.srs.deleteCustomQuiz(id); }); ucb(null); } });
    }
  });

  T.pending = { get: getPending, clear: clearPending, update: updatePending };
})();
