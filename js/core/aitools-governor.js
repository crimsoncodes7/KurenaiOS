/* Kurenai OS — core/aitools-governor.js
   The assistant's tools for the Governor and Focus.
   Shared helpers: aitoolkit.js; the contract every tool keeps: aitools.js. */
(function () {
  "use strict";
  var KOS = window.KOS, T = KOS.ai._kit;
  var SUBJECTS = T.SUBJECTS, def = T.def, fail = T.fail, requireRef = T.requireRef, TIME_RE = T.TIME_RE, checkRefs = T.checkRefs;

  /* ======================================================================
     GOVERNOR
     ====================================================================== */
  def("governor_get_status", {
    desc: "HP, gold, XP/level, streaks and due-queue pressure.",
    category: "governor", tier: "read", read: true, params: {},
    run: function (args, cb) {
      var g = KOS.store.state.governor;
      var li = KOS.governor.levelInfo(g.xp), cu = KOS.catchup.status();
      cb(null, { hp: g.hp, hpState: KOS.governor.hpState(), gold: g.gold, xp: g.xp,
        level: li.level, xpIntoLevel: li.into, xpForNext: li.need,
        streaks: KOS.sessions.streaks(), restStreak: KOS.sessions.restStreak(),
        dueCount: KOS.srs.dueCount(), backlogLimit: KOS.governor.BACKLOG_LIMIT, catchUp: cu ? { day: cu.day, days: cu.days, shareToday: cu.share, leftToday: cu.left } : null });
    }
  });

  def("governor_list_shop", {
    desc: "The gold-shop catalog with prices and owned state (HP never suspends the shop).",
    category: "governor", tier: "read", read: true, params: {},
    run: function (args, cb) {
      cb(null, { gold: KOS.store.state.governor.gold, hpState: KOS.governor.hpState(),
        items: KOS.governor.catalog().map(function (c) {
          return { id: c.id, kind: c.kind, name: c.name, price: c.price,
            desc: c.desc, owned: KOS.governor.owns(c.id) };
        }) });
    }
  });

  def("governor_buy_item", {
    desc: "Spend gold on a shop item (permanent unlock/cosmetic). The domain rules decide affordability and HP gating.",
    category: "governor", tier: "consequential", read: false,
    params: { itemId: { type: "string", required: true, maxLen: 60 } },
    run: function (args, cb) {
      var res = KOS.governor.buy(args.itemId);
      if (!res.ok) { cb(fail(res.msg)); return; }
      cb(null, { itemId: args.itemId, bought: true, msg: res.msg, goldLeft: KOS.store.state.governor.gold });
    }
  });

  def("governor_set_cosmetic", {
    desc: "Apply an OWNED cosmetic: theme, seal, shelf skin or shrine style.",
    category: "governor", tier: "reversible", read: false,
    params: {
      kind: { type: "string", enum: ["theme", "seal", "shelfskin", "shrinestyle"], required: true },
      id: { type: "string", required: true, maxLen: 60 }
    },
    run: function (args, cb) {
      var g = KOS.store.state.governor;
      var item = KOS.governor.item(args.id);
      var isDefault = args.id === "kurenai" || args.id === "default";
      if (!isDefault) {
        if (!item) { cb(fail("Unknown cosmetic id “" + args.id + "”.")); return; }
        if (!KOS.governor.owns(args.id)) { cb(fail("“" + item.name + "” isn't owned yet — it costs " + item.price + " gold in the shop.")); return; }
      }
      var prev;
      if (args.kind === "theme") {
        prev = g.theme;
        KOS.governor.setTheme(isDefault ? "kurenai" : item.theme || args.id);
      } else if (args.kind === "seal") {
        prev = g.seal;
        KOS.governor.setSeal(isDefault ? "kurenai" : args.id);
      } else if (args.kind === "shelfskin") {
        prev = g.shelfSkin;
        KOS.governor.setShelfSkin(isDefault ? null : args.id);
      } else {
        prev = g.shrineStyle;
        KOS.governor.setShrineStyle(isDefault ? null : args.id);
      }
      cb(null, { kind: args.kind, applied: args.id },
        { label: "restore previous " + args.kind, run: function (ucb) {
          if (args.kind === "theme") KOS.governor.setTheme(prev || "kurenai");
          else if (args.kind === "seal") KOS.governor.setSeal(prev || "kurenai");
          else if (args.kind === "shelfskin") KOS.governor.setShelfSkin(prev);
          else KOS.governor.setShrineStyle(prev);
          ucb(null);
        } });
    }
  });

  def("governor_get_session_log", {
    desc: "Recent session-log entries (study evidence), filterable.",
    category: "governor", tier: "read", read: true,
    params: {
      days: { type: "integer", min: 1, max: 90 },
      type: { type: "string", enum: ["flashcards", "due-review", "quiz", "exam", "todo", "focus", "media", "tracker"] },
      subject: { type: "string", enum: SUBJECTS }
    },
    run: function (args, cb) {
      var today = KOS.srs.todayISO();
      var rows = KOS.store.state.sessions.filter(function (e) {
        if (args.type && e.type !== args.type) return false;
        if (args.subject && e.subject !== args.subject) return false;
        if (args.days && KOS.srs.daysBetween(e.date, today) >= args.days) return false;
        return true;
      });
      cb(null, { total: rows.length, sessions: rows.slice(-80).map(function (e) {
        return { id: e.id, date: e.date, type: e.type, subject: e.subject, ref: e.ref,
          durMinutes: e.dur ? Math.round(e.dur / 60) : null, metrics: e.metrics };
      }) });
    }
  });

  def("focus_get_state", {
    desc: "The focus/reading timer's live state.",
    category: "governor", tier: "read", read: true, params: {},
    run: function (args, cb) {
      var s = KOS.focus.session();
      if (!s) { cb(null, { state: "idle" }); return; }
      var elig = KOS.focus.eligibility ? KOS.focus.eligibility() : null;
      cb(null, { state: KOS.focus.state(), kind: KOS.focus.kind(), phase: s.phase, mode: s.mode,
        until: s.until || undefined,
        workedSeconds: Math.round(KOS.focus.workSeconds()), subject: s.subject, ref: s.ref, refs: s.refs || [],
        blocksEarned: elig && elig.rule === "blocks" ? elig.blocks : undefined,
        nextAwardInSeconds: elig && elig.rule === "blocks" ? Math.round(elig.nextBlockIn) : undefined,
        objective: s.objective || null, assignmentId: s.assignmentId != null ? s.assignmentId : null,
        pauses: s.pauses, distractions: (s.distractions || []).length,
        notes: (s.notes || []).length,
        endingNowWouldPay: elig && !elig.forfeited && (elig.rule !== "blocks" || elig.blocks) ? { xp: elig.xp, gold: elig.gold, hp: elig.hp } : null,
        canComplete: KOS.focus.canComplete() });
    }
  });

  def("focus_start_session", {
    desc: "Start a focus (study) or reading session on the one timer. Modes: pomodoro (25/5 cycles), custom (workMin, optional breaks), stopwatch (counts up until stopped) and until (ends at a clock time, until: HH:MM). Custom, stopwatch and until pay for every full 10 minutes. Fails if a session is already running.",
    category: "governor", tier: "reversible", read: false,
    params: {
      kind: { type: "string", enum: ["study", "reading"] },
      mode: { type: "string", enum: ["pomodoro", "custom", "stopwatch", "until"] },
      workMin: { type: "integer", min: 5, max: 240, desc: "pomodoro/custom/reading only" },
      breakMin: { type: "integer", min: 0, max: 60 },
      until: { type: "string", maxLen: 5, desc: "HH:MM, for mode until" },
      subject: { type: "string", enum: SUBJECTS },
      ref: { type: "string", maxLen: 40 },
      refs: { type: "array", maxLen: 20, items: { type: "string", maxLen: 60 }, desc: "topics in ONE subject, as \"subject:ref\"" },
      /* Build 6.5 — the session's stated purpose. Optional, recorded on the
         session entry, and reported back by the completion review. */
      objective: { type: "string", maxLen: 200 },
      assignmentId: { type: "recordId" }
    },
    run: function (args, cb) {
      if (KOS.focus.state() !== "idle") { cb(fail("A session is already running — pause, resume or end it instead.")); return; }
      var fmode = args.kind === "reading" ? "custom" : (args.mode || "pomodoro");
      if (fmode === "custom" && args.workMin == null) { cb(fail("workMin is required for a custom or reading session.")); return; }
      if (fmode === "until" && (!args.until || !TIME_RE.test(args.until))) { cb(fail("mode until needs until: HH:MM.")); return; }
      if (fmode === "until" && !KOS.focus.untilTarget(args.until)) { cb(fail("Pick a time between a minute and 12 hours from now.")); return; }
      var badRefs = checkRefs(args.refs);
      if (badRefs) { cb(badRefs); return; }
      if (args.refs && args.refs.length && KOS.spec.subjectsOf(args.refs).length > 1) { cb(fail("A focus session links ONE subject — pick topics from one.")); return; }
      if (args.subject && args.ref) {
        var bad = requireRef(args.subject, args.ref);
        if (bad) { cb(bad); return; }
      }
      if (args.assignmentId != null) {
        if (!KOS.assignments || !KOS.assignments.get(args.assignmentId)) {
          cb(fail("No assignment with id " + args.assignmentId + " — list them first.")); return;
        }
      }
      KOS.focus.start({ kind: args.kind || "study", mode: fmode,
        workMin: fmode === "pomodoro" ? (args.workMin || 25) : args.workMin,
        breakMin: args.breakMin != null ? args.breakMin : (fmode === "pomodoro" ? 5 : 0),
        until: args.until, refs: args.refs,
        subject: args.subject || "", ref: args.ref || "",
        objective: args.objective || "",
        assignmentId: args.assignmentId != null ? args.assignmentId : null });
      var s = KOS.focus.session();
      cb(null, T.tidy({ started: true, kind: args.kind || "study", mode: fmode, workMin: fmode === "pomodoro" ? (args.workMin || 25) : args.workMin,
        breakMin: args.breakMin != null ? args.breakMin : (fmode === "pomodoro" ? 5 : 0), until: args.until, subject: s && s.subject, ref: s && s.ref, refs: s && s.refs,
        objective: args.objective, assignmentId: args.assignmentId }));
    }
  });

  def("focus_pause_resume", {
    desc: "Pause or resume the running session (extra pauses shave the award — the domain rule).",
    category: "governor", tier: "reversible", read: false,
    params: { action: { type: "string", enum: ["pause", "resume"], required: true } },
    run: function (args, cb) {
      var st = KOS.focus.state();
      if (st === "idle") { cb(fail("No session is running.")); return; }
      if (args.action === "pause" && st !== "running") { cb(fail("The session isn't running (state: " + st + ").")); return; }
      if (args.action === "resume" && st !== "paused") { cb(fail("The session isn't paused (state: " + st + ").")); return; }
      if (args.action === "pause") KOS.focus.pause(); else KOS.focus.resume();
      /* a held "working on paper" session asks its question first (399) */
      if (args.action === "resume" && KOS.focus.state() === "paused") {
        cb(fail("The session is waiting for an answer: the Focus screen asks whether the untouched time was work. It goes on once the user answers there.")); return;
      }
      cb(null, { state: KOS.focus.state() });
    }
  });

  def("focus_switch", {
    desc: "Switch what the RUNNING study session is for — subject, topics (one subject) or assignment — without stopping it. The clock runs on and the session pays once; the time so far stays with what it was for.",
    category: "governor", tier: "reversible", read: false,
    params: {
      subject: { type: "string", enum: SUBJECTS, desc: "omit with no refs for General study" },
      refs: { type: "array", maxLen: 20, items: { type: "string", maxLen: 60 }, desc: "topics in ONE subject, as \"subject:ref\"" },
      assignmentId: { type: "recordId" }
    },
    run: function (args, cb) {
      if (KOS.focus.state() === "idle") { cb(fail("No session is running.")); return; }
      if (KOS.focus.kind() === "reading") { cb(fail("A reading session has no subject to switch.")); return; }
      var badRefs = checkRefs(args.refs);
      if (badRefs) { cb(badRefs); return; }
      if (args.refs && args.refs.length && KOS.spec.subjectsOf(args.refs).length > 1) { cb(fail("A stretch links ONE subject — pick topics from one.")); return; }
      if (args.assignmentId != null && (!KOS.assignments || !KOS.assignments.get(args.assignmentId))) {
        cb(fail("No assignment with id " + args.assignmentId + " — list them first.")); return;
      }
      var moved = KOS.focus.switchTo({ subject: args.subject || null, refs: args.refs || [],
        assignmentId: args.assignmentId != null ? args.assignmentId : undefined });
      var s = KOS.focus.session();
      cb(null, { switched: moved, subject: s.subject, ref: s.ref, refs: s.refs || [],
        assignmentId: s.assignmentId != null ? s.assignmentId : null,
        stretches: KOS.focus.segments().map(function (p) { return { subject: p.subject, ref: p.ref, minutes: Math.round(p.secs / 60) }; }) });
    }
  });

  def("focus_end_session", {
    desc: "End the running session. Completing pays the award through the one governor pipeline. Ending a Pomodoro EARLY logs it but forfeits the award — early:true must be stated deliberately; a custom, stopwatch or until session keeps every full 10 minutes either way.",
    category: "governor", tier: "reversible", read: false,
    params: { early: { type: "boolean" } },
    run: function (args, cb) {
      var st = KOS.focus.state();
      if (st === "idle") { cb(fail("No session is running.")); return; }
      /* review:false — the assistant reports the outcome in the conversation
         rather than throwing the stage's completion modal at the user. The
         session is logged and paid identically either way (Build 6.5). */
      var blocksRule = KOS.governor.focusRule(KOS.focus.session().mode) === "blocks" && KOS.focus.kind() !== "reading";
      if (args.early) {
        KOS.focus.endEarly({ confirmed: true, review: false });
        var kept = blocksRule && KOS.governor.lastAward ? KOS.governor.lastAward() : null;
        cb(null, blocksRule
          ? { ended: true, early: true, awardForfeited: false, awarded: kept ? { xp: kept.xp, gold: kept.gold, hp: kept.hp } : null }
          : { ended: true, early: true, awardForfeited: true });
        return;
      }
      if (!KOS.focus.canComplete()) {
        cb(fail("The work interval isn't finished — ending now would forfeit the award. Pass early:true only if the user explicitly wants that."));
        return;
      }
      KOS.focus.endComplete({ review: false });
      var paid = KOS.governor.lastAward ? KOS.governor.lastAward() : null;
      cb(null, { ended: true, early: false, awarded: paid ? { xp: paid.xp, gold: paid.gold, hp: paid.hp } : null });
    }
  });

  def("media_log_activity", {
    desc: "Log a deliberate leisure act on a collection entry (one act = one media session; 0 HP by contract, feeds the rest streak only).",
    category: "governor", tier: "reversible", read: false,
    params: {
      entryId: { type: "integer", required: true, min: 1 },
      action: { type: "string", enum: ["progress", "completed"], required: true }
    },
    run: function (args, cb) {
      KOS.mediadb.get(args.entryId, function (err, entry) {
        if (err || !entry) { cb(fail("No collection entry with id " + args.entryId + ".")); return; }
        var e = KOS.media.logActivity(entry, args.action);
        cb(null, { logged: true, sessionId: e.id, title: entry.title });
      });
    }
  });
})();
