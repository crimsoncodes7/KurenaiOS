/* Kurenai OS — core/store.js
   Single-object state persisted to localStorage on every mutation. */
(function () {
  "use strict";
  window.KOS = window.KOS || {};

  /* ---- the data namespace (Graphite review aid) ----
     "Mine" is the real account. "Empty" and "Sample" are two separate
     namespaces — their own localStorage key and their own IndexedDB
     databases (mediadb.js and attachments.js read `suffix`) — so looking at
     the empty or the full app never touches the real data, and cloud sync
     and provider sync stay off outside "Mine" (cloud.js, main.js). Switching
     reloads the page; the choice is per device. */
  var MODE_KEY = "kurenai-os-data-mode";
  var MODE = "";
  try { MODE = localStorage.getItem(MODE_KEY) || ""; } catch (e) { MODE = ""; }
  if (MODE !== "empty" && MODE !== "sample") MODE = "";
  KOS.dataMode = {
    mode: MODE,
    suffix: MODE ? "-" + MODE : "",
    set: function (next) {
      next = next === "empty" || next === "sample" ? next : "";
      if (next === MODE) return;
      try {
        if (next) localStorage.setItem(MODE_KEY, next); else localStorage.removeItem(MODE_KEY);
      } catch (e) { return; }
      if (KOS.store && KOS.store.flush) KOS.store.flush();
      window.location.reload();
    }
  };

  var KEY = MODE ? "kurenai-os-" + MODE + "-v1" : "kurenai-os-v1";
  var epoch = 0, docEpoch = 0;     /* W8 (AP-18): see bump() */

  var DEFAULTS = {
    v: 1,
    created: Date.now(),
    progress: {},          // "subject:ref" -> {status, check:[c,s,q,u], note}
    ui: { subject: "compsci", view: "dash", openSections: {}, lastRef: {}, railOpen: true,
          /* Code (roadmap 5.3): per-device choices and unsaved drafts */
          code: { drafts: {} },
          /* Japanese (roadmap 5.5): per-device view choices */
          japanese: {},
          /* Creatives (roadmap 5.7 item 3): the Daily Creative's days, Momentum, the open draft */
          creatives: {},
          /* Mind (roadmap 5.9): the reading mode and place, a dialogue's turn, the Daily 15 */
          mind: {} },
    oop: { classes: [], links: [], nextId: 1 },
    /* folders of your own on the Files page (1C, UR-14): {id: {name, at}} */
    folders: {},
    /* Code (roadmap 5.3, core/code.js): evidence, task passes, proofs and
       the retrieval schedule — keyed maps throughout, so the cloud merge
       folds two devices per key */
    code: { v: 1, tasks: {}, lessons: {}, proven: {}, cards: {}, practice: {}, later: {} },
    /* Japanese (roadmap 5.5, core/ja.js): facets (item × skill, on KOS.fsrs), lesson and
       checkpoint evidence, input tallies and settings — keyed maps throughout (mined lines
       stay on the device, KOS.jaMined) */
    japanese: { v: 1, facets: {}, lessons: {}, checkpoints: {}, input: {},
      settings: { furigana: "unknown", dailyMin: 40, speech: false }, fluency: {} },
    /* Creatives (core/creatives.js): reading evidence, works (records only; their files are in
       kurenai-os-creatives), projects, pay-once keys and Firsts — keyed maps throughout */
    creatives: { v: 1, lessons: {}, works: {}, projects: {}, paid: {}, firsts: {} },
    /* Mind (roadmap 5.9, core/mind.js): concept cards (on KOS.fsrs), lesson evidence, the one
       written prompt, versioned positions, checkpoints — keyed maps throughout */
    mind: { v: 1, cards: {}, lessons: {}, explains: {}, positions: {}, parked: {}, checkpoints: {}, tensions: {}, bq: {}, paths: {} },
    /* Achievements (roadmap 5.16, core/achievements.js): the tiers earned (never taken back), the
       ledger's monthly rollup, the showcase and the title — progress itself is never stored */
    achievements: { v: 1, earned: {}, months: {}, showcase: [], title: null },
    /* one-off repairs (core/repairs.js, quality W1): a receipt per repair that has run —
       {at, hash, checkpoint, summary} — so no device runs one twice; a keyed map */
    repairs: {},
    worked: { last: null },
    trace: {},

    /* ---- Build 2a: the Behavioural Governor ---- */
    custom: { nextId: 1, cards: [] },
    /* user-created flashcards: {id, sid, ref, q, a, created:"YYYY-MM-DD"} */

    srs: {},
    /* the schedule per card key ("sid:ref:i" curriculum, "u<id>" custom),
       FSRS since roadmap 5.6 (core/fsrs.js):
       {s, d, fl:"YYYY-MM-DD" (the day FSRS last moved it), ivl, reps,
        due:"YYYY-MM-DD", last:"YYYY-MM-DD", views, lapses, lastRating,
        ef (SM-2's ease, frozen at the switch; read only to convert)} */
    srsCfg: { retention: 0.9, examRetention: 0.95 },
    /* the flashcard scheduler's settings, synced: the recall it aims for
       at each due date (0.80–0.95) and on the day of a real exam (0 off,
       0.90–0.98), both set on Card stats */

    sessions: [],
    /* study session log — the data backbone streaks/HP/XP/RAG read from:
       {id, ts, date:"YYYY-MM-DD", type:"flashcards|due-review|quiz|exam|todo|focus",
        subject, ref, refs?:["sid:ref"], dur (seconds|null), metrics:{...}} */

    governor: {
      hp: 100, gold: 0, xp: 0,
      owned: [],                       // purchased catalog item ids
      theme: "kurenai",                // active OS theme variant
      seal: "kurenai",                 // active kanji seal variant
      avatar: { kind: "seal", id: "seal-ember", img: null, crop: null, frame: null },
      banner: null, bannerImg: null, bannerCrop: null,
      /* the one identity blurb (Build 6): a short status line and a few
         lines of "about". Every surface that shows who you are — the
         Governor hero, the Home profile band, the topbar popover — reads
         these two fields, so they can never drift apart. */
      status: "", about: "",
      shelfSkin: null,                 // Build 3j — Books Physical-tab shelf cosmetic
      shrineStyle: null,               // Build 3j — Shrine card border cosmetic
      themeFollow: false,              // design 21h — Atelier Dawn by day, the chosen dark theme by night
      lastTick: null,                  // "YYYY-MM-DD" of the last HP day-tick
      lastBacklogDrain: null           // "YYYY-MM-DD" the backlog penalty last applied
    },

    /* ---- Build 6.6: the calendar event, one record per thing ----
       There is NO global reminder threshold any more: alerts[] lives on each
       event, in the same minute-offset vocabulary reminders and assignments
       use. The v1 branch (a single `notifyDays` + a per-event `notify` day
       count) migrates once, on first access, in modules/calendar.js.
       Assignments are NEVER events — the grid reads them from
       state.assignments through KOS.assignments.forDate(). */
    /* `v` is deliberately absent here: DEFAULTS are deep-merged UNDER the
       stored state, so defaulting it to 2 would stamp a legacy branch as
       already-migrated and the one-time pass would never run. The migration
       writes it. */
    calendar: {
      nextId: 1, seeded: false,
      events: [],
      /* {id, v, title, date:"YYYY-MM-DD", allDay,
          time:"HH:MM"|null,            // start (kept as `time` since 2a)
          endTime:"HH:MM"|null,
          type:"exam|deadline|study|lesson|personal",
          subject:null|sid, ref:null, description, location,
          colour:""|palette id,         // "" = inherit the type's hue
          recur:"none|daily|weekly|fortnightly|monthly|yearly",
          recurUntil:null|"YYYY-MM-DD",
          alerts:[minutes before],
          paper, room, refs:["sid:ref"],         // exam (1.1: was topics pairs)
          durationMins:null|int,                 // exam + study block
          priority:0-3, status, showInCountdown,  // deadline
          assignmentId:null|int,                 // study block → assignment LINK
          created, updatedAt} */
      notified: {}                     // "date|eventId|occurrence|mins" -> fired
    },

    todo: {
      nextId: 1,
      manual: [],                      // LEGACY: emptied by the 6.2 migration into state.reminders
      autoChecked: {}                  // "YYYY-MM-DD|autoKey" -> true (per-day auto item ticks)
    },

    /* ---- Build 6.4: the Assignment Tracker (core/assignments.js) ----
       The canonical assignment record. Calendar chips, Countdown rows, the
       Home urgent card and Focus-session links are all DERIVED from this
       array — nothing else stores an assignment, so deleting one removes
       every surface it appeared on. Rides the normal state export. */
    assignments: {
      v: 1,
      nextId: 1,
      items: []
      /* {id,title,subject,type,description,assigned,due,dueTime,status,
          progress,priority,estimateMins,actualMins,subtasks[{id,text,done}],
          notes,refs["sid:ref"],alerts[minutes],alerted{},
          showInCalendar,showInCountdown,rewarded,created,updatedAt,
          submittedAt,completedAt} */
    },

    /* ---- Build 6.2: the Reminders store (core/reminders.js) ----
       Lists are containers (one per item); tags are cross-list labels (many).
       Smart sections are derived, never stored. Rides the normal state export
       so backup/restore carries every reminder, list and tag. */
    reminders: {
      v: 1,
      nextId: 1,
      items: [],
      /* {id,title,notes,done,completedAt,due,dueTime,priority,listId,tags[],
          subs[{id,text,done}],recur,alerts[minutes],alerted{},lastRewardedOn,
          created,updatedAt} */
      lists: [],                       // {id, name, colour}
      rewardLog: {},                   // "YYYY-MM-DD" -> rewarded completions (anti-farming cap)
      migrated: false                  // the one-time todo.manual → reminders move
    },

    focus: {
      active: null,                    // running-session snapshot (survives reload → restored paused)
      nextId: 1,
      lastConfig: { mode: "pomodoro", workMin: 25, breakMin: 5, subject: "", ref: "", refs: [] },
      penalizeDistractions: true       // tab-switch HP nick, opt-out in Focus Timer setup
    },

    /* ---- The integrated weekly plan (core/pacing.js) ----
       School scheme of work, both personal curriculums and IT F201 in ONE
       week-indexed plan, imported once from Notion (js/data/pacing.js is
       the seed; `seeded` makes that a one-time copy). Rows link to the
       generated specification leaves they cover, which is what lets the
       Pacing view compare what class is teaching against what my own plan
       has already been through.

       No progress lives here. A row's coverage is read from state.progress
       through those leaf refs, so pacing can never disagree with the topic
       page it links to, and pacing writes nothing to the Governor. The only
       stored per-row state is a note. Rides the normal state export. */
    pacing: {
      v: 1,
      seeded: false,
      importedOn: null,
      nextId: 1,
      offset: { schoolMinusPersonal: 1 },
      weeks: [],
      /* {wb:"YYYY-MM-DD", label, schoolWk|null, personalWk|null, note} */
      entries: []
      /* {id, source:"school"|"personal", subject, wk, wb, kind, area, paper,
          title, detail, refs:[specRef], note} */
    },

    /* ---- the editable curriculum (core/edits.js) ----
       One fork per topic and kind — notes, spec, flashcards, quiz, exam —
       replacing the shipped material for that topic while it exists. The
       shipped files are never written; deleting the fork restores them.
       Rides the normal state export and the cloud document. */
    edits: { v: 1, topics: {} },

    /* ---- Build 2c: tracking completion ---- */
    tracker: {
      nextId: 1,
      entries: []
      /* exam/paper records (FR-3.4/3.5 share one shape, discriminated by kind):
         {id, kind:"exam"|"paper", subject, refs:["sid:ref"], ref|null, topic,
          paper, marks, max, grade, date:"YYYY-MM-DD", well, badly, notes,
          reviewed:bool, added, updatedAt} — core/tracker.js is the gate;
          subject/ref are derived from refs (roadmap 1.1) */
    },

    /* ---- roadmap 5.8: the Exams & Deadlines hub ----
       One assessment record per exam, mock, test or deadline, keyed by a
       random string id (invariant 120); core/exams.js is the gate. */
    exams: { v: 1, assessments: {}, prefs: {} },

    resources: {
      nextId: 1,
      items: []                        // {id, subject, ref|null, name, url}
    },

    /* ---- Build 3a: Collection Matrix ----
       View preferences ONLY. Media entries live in IndexedDB
       ("kurenai-os-media"), never here — see js/core/mediadb.js. */
    media: { layout: "grid", sort: "updated" },
    /* progress entries additionally carry rag: null|"r"|"a"|"g" (manual
       confidence — separate concept from completion status) */

    /* ---- Build 3g: Purchase / Budget Planner (Collection Matrix) ----
       Wishlist items across Books, Games and Visual Novels, against ONE
       shared monthly budget pool (not per-module limits). This module is
       pure logistics — it DELIBERATELY never touches the Governor: no
       sessions, no XP/gold/HP. Buying things is not media engagement, so
       it stays outside the reward loop, consistent with HP never touching
       leisure. Release dates are entered by hand (no viable automated
       cross-media source exists). Lives in localStorage so it rides the
       standard backup (exportFull serialises the whole state object). */
    wishlist: {
      nextId: 1,
      budget: { monthlyLimit: 0, currency: "£", history: [] },
      /* history: [{ month:"YYYY-MM", spent,
                     items:[{id,title,module,price,currency,purchasedAt}] }] */
      items: []
      /* {id, module:"books"|"vn"|"game", title, coverUrl, coverCrop, price, currency,
          retailer, retailerUrl, priority, releaseDate:"YYYY-MM-DD"|null,
          status:"wantToBuy"|"waitingForRelease"|"purchased"|"cancelled",
          linkedEntryId:null|entryId, notes, addedAt, purchasedAt } */
    },

    /* ---- Collection Goals v2 ----
       Automatic goals derive from the local vault/wishlist; manual goals keep
       their own counter. Completion is recorded once but never creates a
       second Governor payout — the underlying Collection activity already
       paid through its canonical session. LocalStorage rides full backup. */
    goals: {
      v: 2,
      nextId: 1,
      items: [],
      completionLedger: {}
      /* {id,title,description,notes,type,target,current,module,linkedEntryId,
          filterKind,filterValue,startDate,deadline,
          status:"active"|"completed"|"failed",
          progress,lastCurrent,createdAt,updatedAt,completedAt,failedAt,
          completionRecordedAt}; completionLedger[id] is the anti-farming mark. */
    }
  };

  function deepMerge(base, extra) {
    if (extra === null || typeof extra !== "object" || Array.isArray(extra)) return extra;
    var out = Array.isArray(base) ? [] : Object.assign({}, base);
    Object.keys(extra).forEach(function (k) {
      if (base && typeof base[k] === "object" && base[k] !== null && !Array.isArray(base[k])) {
        out[k] = deepMerge(base[k], extra[k]);
      } else {
        out[k] = extra[k];
      }
    });
    return out;
  }

  /* fields older saves/backups may still carry but nothing reads:
     `streak` (streaks derive from the sessions log since 2a) and the
     never-used `notes` reserve. Scrubbed on load and on import so they
     stop riding into saves and backup files. */
  function scrubLegacy(s) {
    delete s.streak;
    delete s.notes;
    return renameRefs(s);
  }

  /* Specification refs that were renamed. Edexcel numbers Paper 3 as one
     run (Statistics 1–5, Mechanics 6–9) and the generator gave the whole
     paper the prefix "S", so Kinematics read "S7" as if it were
     Statistics. Mechanics keeps its section numbers and takes "M": S6–S9
     became M6–M9 on 1 Oct 2026 (tools/gen_data.py MECH_SECTIONS).
     Stored state names topics in many places — "sid:ref" keys (progress,
     SRS card keys, forks, quick notes), "sid:ref" strings (refs lists),
     and bare refs beside a subject (plan rows, ledger entries, lastRef).
     This gate is the one every document passes through — boot, backup
     import, cloud pull — so a copy written by a device that has not
     updated yet is folded in when it arrives. Idempotent; when both the
     old and the new key exist, the new one is kept. Returns the count. */
  var REF_RENAMES = { maths: /^S([6-9])(?=[.:]|$)/ };
  /* Computer Science sub-points taught as one topic (9 Oct 2026,
     tools/gen_data.py CS_MERGES): the folded leaf's ref becomes the kept
     leaf's. Exact refs only — a card key "compsci:4.5.1.3:5" must keep its
     old suffix, because the merged deck's cards still carry those keys.
     Where the kept leaf already has a record the kept leaf's wins, as for
     every rename. */
  var REF_ALIASES = {
    compsci: {
      "4.5.1.2": "4.5.1.1", "4.5.1.3": "4.5.1.1", "4.5.1.4": "4.5.1.1", "4.5.1.5": "4.5.1.1", "4.5.1.6": "4.5.1.1", "4.5.1.7": "4.5.1.1",
      "4.4.1.4": "4.4.1.3", "4.4.1.5": "4.4.1.3", "4.4.1.6": "4.4.1.3", "4.4.1.7": "4.4.1.3", "4.4.1.8": "4.4.1.3",
      "4.4.1.10": "4.4.1.9", "4.4.1.11": "4.4.1.9",
      "4.4.4.5": "4.4.4.4", "4.4.4.7": "4.4.4.6",
      "4.5.3.2": "4.5.3.1", "4.5.4.2": "4.5.4.1",
      "4.5.4.6": "4.5.4.5", "4.5.4.9": "4.5.4.5",
      "4.5.5.2": "4.5.5.1", "4.5.6.2": "4.5.6.1", "4.5.6.3": "4.5.6.1",
      "4.5.6.5": "4.5.6.4", "4.5.6.6": "4.5.6.4",
      "4.1.1.4": "4.1.1.3", "4.1.1.5": "4.1.1.3"
    }
  };
  function renamedRef(sid, ref) {
    if (typeof ref !== "string") return null;
    var al = REF_ALIASES[sid];
    if (al && Object.prototype.hasOwnProperty.call(al, ref)) return al[ref];
    var re = REF_RENAMES[sid];
    return re && re.test(ref) ? ref.replace(re, "M$1") : null;
  }
  function renamedKey(k) {
    var i = typeof k === "string" ? k.indexOf(":") : -1;
    if (i < 0) return null;
    var r = renamedRef(k.slice(0, i), k.slice(i + 1));
    return r == null ? null : k.slice(0, i + 1) + r;
  }
  /* CC-15: a folded leaf's record meets the kept leaf's own (an older
     backup, an older device's pull): the member's evidence is MERGED into
     the kept record — the further status, every check either earned, the
     larger figures, both notes — instead of the member being thrown away
     because the kept leaf already had a record. Where the two genuinely
     disagree on a value with no order (a string, a list of rows), the kept
     record's stands, as before. */
  var STATUS_RANK = { none: 0, notStarted: 0, "not-started": 0, started: 1, paused: 1, inProgress: 1, done: 3, completed: 3 };
  function foldRecord(kept, member) {
    if (!kept || typeof kept !== "object" || Array.isArray(kept)) return kept != null ? kept : member;
    if (!member || typeof member !== "object" || Array.isArray(member)) return kept;
    Object.keys(member).forEach(function (f) {
      var a = kept[f], b = member[f];
      if (b == null) return;
      if (a == null || a === "") { kept[f] = b; return; }
      if (f === "status" && typeof a === "string" && typeof b === "string") {
        if ((STATUS_RANK[b] || 0) > (STATUS_RANK[a] || 0)) kept[f] = b;
      } else if ((f === "note" || f === "notes") && typeof a === "string" && typeof b === "string") {
        if (b && a.indexOf(b) === -1) kept[f] = a + "\n\n" + b;
      } else if (typeof a === "number" && typeof b === "number") {
        if (b > a) kept[f] = b;
      } else if (typeof a === "boolean" && typeof b === "boolean") {
        kept[f] = a || b;
      } else if (Array.isArray(a) && Array.isArray(b) && a.concat(b).every(function (x) { return typeof x === "boolean"; })) {
        for (var i = 0; i < Math.max(a.length, b.length); i++) a[i] = !!a[i] || !!b[i];
      } else if (a && b && typeof a === "object" && typeof b === "object" && !Array.isArray(a) && !Array.isArray(b)) {
        kept[f] = foldRecord(a, b);
      }
    });
    return kept;
  }
  function renameRefs(s) {
    var n = 0;
    function walk(o, bareSid) {
      if (Array.isArray(o)) {
        for (var i = 0; i < o.length; i++) {
          var v = o[i];
          if (typeof v === "string") {
            var r = renamedKey(v) || (bareSid ? renamedRef(bareSid, v) : null);
            if (r != null) { o[i] = r; n++; }
          } else if (v && typeof v === "object") walk(v, null);
        }
        return;
      }
      var sid = typeof o.subject === "string" ? o.subject : typeof o.sid === "string" ? o.sid : null;
      Object.keys(o).forEach(function (k) {
        var v = o[k];
        if (typeof v === "string") {
          var r = renamedKey(v) || (k === "ref" && sid ? renamedRef(sid, v) : null) || renamedRef(k, v);
          if (r != null) { o[k] = r; n++; }
        } else if (Array.isArray(v)) walk(v, k === "refs" ? sid : null);
        else if (v && typeof v === "object") walk(v, null);
        var nk = renamedKey(k);
        if (nk != null) {
          if (!Object.prototype.hasOwnProperty.call(o, nk)) o[nk] = o[k];
          else o[nk] = foldRecord(o[nk], o[k]);      /* CC-15: merged, never dropped */
          delete o[k]; n++;
        }
      });
    }
    if (s && typeof s === "object") walk(s, null);
    return n;
  }

  /* ================= THE STATE DOCUMENT'S STORAGE (quality W1, RC5; DI-04, DI-10) =================

     TWO TABS. Every tab keeps its own in-memory copy of the document and
     used to write the WHOLE of it 120 ms after a change, so the next save
     in one tab erased what the other had written (a Focus session was lost
     this way on 1 November 2026). Now:

     - localStorage holds a monotonic REV beside the document (REV_KEY). A
       tab remembers its BASE: the last document it read from or wrote to
       localStorage (`lsJson`, `lsRev`).
     - The debounced save takes the Web Lock `kos-state-write<suffix>` (no
       lock where the browser has none). Inside it, if the stored document
       is not the base (another tab wrote, or an older copy of the app that
       writes no rev), the stored document is merged in THREE WAYS —
       KOS.cloudmerge.merge(base, memory, stored) — before anything is
       written, and the result goes into memory in place (the
       KOS.store.state object is kept, and so is every top-level domain the
       merge did not change). The rev is written FIRST and the document
       second: an interrupted write leaves a moved rev over an unchanged
       document, which the next merge finds to be a no-op, never a new
       document under an old rev.
     - Another tab hears of a write through the `storage` event on the
       document's key (fired once the new value is visible to it): with no
       unsaved changes it adopts the stored document, otherwise it merges
       it in and saves; then it redraws in the background
       (KOS.rerender({background, changed, source: "tab"}): only a page that
       reads what moved, js/core/redraw.js). No BroadcastChannel: the storage
       event already carries the news, after the value is readable.
     - flush() (pagehide) cannot wait for a lock: the same check, merge and
       write, synchronously.

     THE TAB MERGE'S RULES, BY DOMAIN — cloudmerge's own, unchanged (the
     per-device paths `ui` and `focus.active` are NOT stripped between tabs:
     a three-way merge keeps the path only one tab changed):
       sessions, calendar.events, reminders.items/lists, assignments.items,
       tracker.entries, resources.items, wishlist.items, goals.items,
       pacing.weeks/entries, custom.cards/quizzes, todo.manual/habits,
       routines.items, notify.items, assistant.schedules, money.categories/
       rules/pots, oop.classes ........ records BY ID: additions on both
                                        sides kept, a deletion wins, a same-id
                                        collision RE-KEYED (refs rewritten),
                                        a record edited on both merged field
                                        by field (later updatedAt wins a
                                        field both changed)
       *.nextId counters .............. the larger
       governor.gold / xp / hp ........ ADDITIVE: base + Δthis + Δother — and,
                                        between tabs only (TAB_MERGE.sumEqual),
                                        also when both earned the SAME amount
                                        AND each logged sessions of its own
                                        (the same change made in both — a
                                        pulled document, the day's drain —
                                        has no such sessions and counts once)
       governor.owned ................. a set (union, a removal on either wins)
       refs/include/exclude/workOn/completions inside a record ... sets
       achievements.earned/months ..... monotonic (never taken back)
       japanese.facets, mind.cards .... the one reviewed later, whole
       media.shrine.order, srsCfg.fit.w  whole lists (one leaf)
       progress, srs, code, japanese, creatives, mind, edits, exams,
       routines.log, dayReview, money (settings), ext, notify.read, repairs,
       ui, focus, and every other map ...... per key, recursively; a leaf
                                        changed differently in both tabs
                                        keeps THIS tab's value (the save
                                        that merges)
     The last rule is the only last-write-wins case: a number or a list of
     plain values (not a set above) changed in BOTH tabs keeps one tab's
     value — e.g. a tally counted up in both (assistant.tally) or the
     showcase reordered in both. Records, money, pay and badges never take it.

     ONE CHANGE, ONCE (the RC5 review's P0). The additive rule is only right
     when each tab's change is its OWN. A change that would be made by every
     open tab — a cloud document landing, the day's HP drain, the mirror's
     recovery at boot — goes through KOS.store.transact(fn): under the write
     lock the tab first takes in what the others wrote (takeIn), runs fn on
     that, and writes at once, so the next tab finds it already made.
     replaceState takes in first too. A document written at a rev this tab
     has already reached, yet different, was computed from the document
     BEFORE this tab's last write (a pagehide flush that could not wait for
     the lock): it is merged against that one (`prevJson`), whichever of the
     two landed last, so neither write is lost.

     QUARANTINE. A stored document that does not parse is copied aside
     (QUARANTINE_KEY in localStorage when it fits, else the IndexedDB
     mirror) BEFORE anything may overwrite it; until the copy is confirmed,
     no save writes the document's key. The user is told by a persistent
     notice until they dismiss it.

     THE MIRROR (DI-10). After a localStorage write the document and its rev
     go to IndexedDB `kurenai-os-statemirror<suffix>` too, coalesced to at
     most one write every 2 s and at once when the page is hidden. At boot
     the synchronous read stays localStorage's; the mirror is read next and,
     when its rev is NEWER (or localStorage held nothing usable), it wins:
     adopted over an empty store, otherwise merged in three ways against the
     loaded document (a copy of which is kept in the mirror first). If
     localStorage is FULL, the mirror is the primary for the session, with a
     persistent notice; a save that fails in both stores is reported as a
     failure, never as saved. In that mode every write is a read, a
     three-way merge and a put inside ONE IndexedDB transaction (so two tabs
     never overwrite each other), and the stored rev is rewritten as
     "<rev>m": the other tabs hear it, take the mirror's document in and
     save there too. flush() returns a promise that settles when the write
     is down (pwa.js waits for it before a reload); a tab CLOSED within a
     moment of a change in this mode can still lose that change — the
     browser gives no synchronous write once localStorage is full.
     KOS.store.health() is the read-only status. */
  var REV_KEY = KEY + ".rev";
  var QUARANTINE_KEY = KEY + ".quarantine";
  var QUARANTINE_META = KEY + ".quarantine.meta";
  var LOCK_NAME = "kos-state-write" + KOS.dataMode.suffix;
  var MIRROR_DB = "kurenai-os-statemirror" + KOS.dataMode.suffix;
  var MIRROR_GAP = 2000;
  var TAB_MERGE = { sumEqual: true };   // see cloudmerge: equal gold earned in two tabs is summed

  var health = { primary: "localStorage", lastSaveOk: null, lastError: null, rev: 0, bytes: 0,
    mirroredRev: 0, merges: 0, quarantine: null, recovered: null };
  var lsJson = null, lsRev = 0;     // the base: the last document read from or written to localStorage
  var prevJson = null;              // the base before that one (a racing write's ancestor)
  var seenRev = 0, seenMark = false; // the newest rev READ from localStorage (never this tab's own), and whether it was marked "m"
  var mJson = null, mRev = 0;       // the mirror's document as this tab last read or wrote it (mirror-primary mode)
  var TAB = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);   // this page load
  var lastRev = 0, revFloor = 0;    // the highest rev this tab wrote anywhere; the mirror's at boot
  var loadedJson = null, loadRev = 0;
  var hold = false;                 // a quarantine copy not yet confirmed: never overwrite KEY
  var quarantinedRaw = null;
  var notices = [];

  function jclone(v) { return JSON.parse(JSON.stringify(v)); }
  function parseDoc(raw) {
    if (typeof raw !== "string") return null;
    try { var d = JSON.parse(raw); return d && typeof d === "object" && !Array.isArray(d) ? d : null; }
    catch (e) { return null; }
  }
  function readRev() {
    try { var n = parseInt(localStorage.getItem(REV_KEY), 10); return n > 0 ? n : 0; } catch (e) { return 0; }
  }
  function revMarked() {
    try { return /m$/.test(String(localStorage.getItem(REV_KEY) || "")); } catch (e) { return false; }
  }
  function setBase(json, rev) {
    if (json !== lsJson) prevJson = lsJson;
    lsJson = json; lsRev = rev;
  }
  function isQuota(e) {
    return !!e && (e.name === "QuotaExceededError" || e.name === "NS_ERROR_DOM_QUOTA_REACHED" || e.code === 22 || e.code === 1014);
  }
  function errText(e) { return String((e && (e.message || e.name)) || e || "unknown error"); }

  /* ---- persistent notices (KOS.ui.banner; queued until ui.js has loaded) ---- */
  function notice(id, opts) {
    notices = notices.filter(function (n) { return n.id !== id; });
    notices.push({ id: id, opts: opts });
    showNotices();
  }
  function showNotices() {
    if (!KOS.ui || !KOS.ui.banner || !document.body) return;
    var list = notices; notices = [];
    list.forEach(function (n) { KOS.ui.banner(n.id, n.opts); });
  }

  /* ---- the IndexedDB mirror: one store `doc`, records {id, rev, json, at} ---- */
  function mirrorOpen(cb) {
    var idb = null;
    try { idb = window.indexedDB; } catch (e) { idb = null; }
    if (!idb) return cb(new Error("IndexedDB unavailable"));
    var req;
    try { req = idb.open(MIRROR_DB, 1); } catch (e) { return cb(e); }
    req.onupgradeneeded = function () {
      var db = req.result;
      if (!db.objectStoreNames.contains("doc")) db.createObjectStore("doc", { keyPath: "id" });
    };
    req.onsuccess = function () { cb(null, req.result); };
    req.onerror = function () { cb(req.error || new Error("mirror open failed")); };
  }
  function mirrorGet(id, cb) {
    mirrorOpen(function (err, db) {
      if (err) return cb(err);
      try {
        var r = db.transaction("doc", "readonly").objectStore("doc").get(id);
        r.onsuccess = function () { db.close(); cb(null, r.result || null); };
        r.onerror = function () { db.close(); cb(r.error || new Error("mirror read failed")); };
      } catch (e) { db.close(); cb(e); }
    });
  }
  /* newerOnly: never put an older rev over a newer one (another tab's) */
  function mirrorPut(rec, newerOnly, cb) {
    mirrorOpen(function (err, db) {
      if (err) return cb(err);
      var done = false;
      function end(e) { if (done) return; done = true; try { db.close(); } catch (x) {} cb(e || null); }
      try {
        var tx = db.transaction("doc", "readwrite"), os = tx.objectStore("doc");
        tx.oncomplete = function () { end(null); };
        tx.onerror = function () { end(tx.error || new Error("mirror write failed")); };
        tx.onabort = function () { end(tx.error || new Error("mirror write aborted")); };
        if (!newerOnly) os.put(rec);
        else {
          var g = os.get(rec.id);
          g.onsuccess = function () {
            var cur = g.result;
            if (!cur || !(cur.rev > rec.rev)) os.put(rec);
          };
        }
      } catch (e) { end(e); }
    });
  }
  function mirrorAll(cb) {
    mirrorOpen(function (err, db) {
      if (err) return cb(err, []);
      try {
        var out = [], r = db.transaction("doc", "readonly").objectStore("doc").openCursor();
        r.onsuccess = function () {
          var c = r.result;
          if (c) { out.push(c.value); c.continue(); } else { db.close(); cb(null, out); }
        };
        r.onerror = function () { db.close(); cb(r.error || new Error("mirror read failed"), []); };
      } catch (e) { db.close(); cb(e, []); }
    });
  }
  function mirrorDelete(id, cb) {
    mirrorOpen(function (err, db) {
      if (err) return cb(err);
      try {
        var tx = db.transaction("doc", "readwrite");
        tx.objectStore("doc").delete(id);
        tx.oncomplete = function () { db.close(); cb(null); };
        tx.onerror = tx.onabort = function () { db.close(); cb(tx.error || new Error("mirror delete failed")); };
      } catch (e) { db.close(); cb(e); }
    });
  }
  /* MIRROR-PRIMARY MODE: read, merge and put in ONE readwrite transaction.
     The mirror's document counts as another tab's only when its rev passes
     the one this tab's base stands at; an older copy (the 2 s mirror of a
     localStorage write) is simply written over. cb(err, rec) */
  function mirrorWrite(cb) {
    mirrorOpen(function (err, db) {
      if (err) return cb(err);
      var done = false, rec = null;
      function end(e) { if (done) return; done = true; try { db.close(); } catch (x) {} cb(e || null, rec); }
      try {
        var tx = db.transaction("doc", "readwrite"), os = tx.objectStore("doc");
        tx.oncomplete = function () { end(null); };
        tx.onerror = function () { end(tx.error || new Error("mirror write failed")); };
        tx.onabort = function () { end(tx.error || new Error("mirror write aborted")); };
        var g = os.get("state");
        g.onsuccess = function () {
          var cur = g.result, baseRev = mJson != null ? mRev : lsRev;
          if (cur && typeof cur.json === "string" && cur.json !== mJson && (cur.rev || 0) > baseRev && KOS.cloudmerge) {
            var other = parseDoc(cur.json);
            if (other) {
              var bj = mJson != null ? mJson : lsJson;
              var mres = KOS.cloudmerge.merge(bj != null ? parseDoc(bj) : null, jclone(state), other, TAB_MERGE);
              applyDoc(mres.doc, mres.renames);
              health.merges++;
            }
          }
          var json = JSON.stringify(state);
          rec = { id: "state", rev: Math.max(cur ? cur.rev || 0 : 0, readRev(), lsRev, lastRev, revFloor) + 1, json: json, at: Date.now() };
          os.put(rec);
        };
        g.onerror = function () { try { tx.abort(); } catch (x) { end(g.error); } };
      } catch (e) { end(e); }
    });
  }
  /* tell the other tabs the mirror moved: the stored rev, marked "m" */
  function mirrorPing(rev) {
    try { localStorage.setItem(REV_KEY, String(rev) + "m"); } catch (e) { /* too full even for that: the next boot's recovery reads the mirror */ }
  }
  /* another tab wrote the mirror: take its document in. cb(changed) */
  function mirrorTakeIn(cb) {
    mirrorGet("state", function (err, rec) {
      var baseRev = mJson != null ? mRev : lsRev;
      if (err || !rec || typeof rec.json !== "string" || rec.json === mJson || !((rec.rev || 0) > baseRev) || !KOS.cloudmerge) { if (cb) cb(false); return; }
      var other = parseDoc(rec.json);
      if (!other) { if (cb) cb(false); return; }
      var bj = mJson != null ? mJson : lsJson, base = bj != null ? parseDoc(bj) : null;
      var clean = !!base && KOS.cloudmerge.deepEqual(jclone(state), base);
      if (clean) applyDoc(other);
      else { var mm = KOS.cloudmerge.merge(base, jclone(state), other, TAB_MERGE); applyDoc(mm.doc, mm.renames); }
      mJson = rec.json; mRev = rec.rev || 0;
      lastRev = Math.max(lastRev, mRev); health.rev = Math.max(health.rev, mRev);
      health.merges++;
      if (health.primary !== "indexeddb") toMirror(new Error("another tab is saving to the mirror"));
      if (!clean) save();
      if (cb) cb(true);
    });
  }
  var mirrorReady = false, mirrorTimer = null, mirrorDirty = false;
  function mirrorSoon() {
    mirrorDirty = true;
    if (!mirrorReady || mirrorTimer || health.primary !== "localStorage") return;
    /* trailing, one write per MIRROR_GAP at most (and at once on hide) */
    mirrorTimer = setTimeout(function () { mirrorTimer = null; mirrorNow(); }, MIRROR_GAP);
  }
  /* the localStorage document as last read or written, to the mirror now */
  function mirrorNow(cb) {
    clearTimeout(mirrorTimer); mirrorTimer = null;
    if (!mirrorReady || !mirrorDirty || health.primary !== "localStorage" || lsJson == null || !parseDoc(lsJson)) {
      if (cb) cb(null);
      return;
    }
    mirrorDirty = false;
    var rec = { id: "state", rev: lsRev, json: lsJson, at: Date.now() };
    mirrorPut(rec, true, function (err) {
      if (err) { mirrorDirty = true; health.mirrorError = errText(err); }
      else { health.mirroredRev = Math.max(health.mirroredRev, rec.rev); health.mirrorError = null; }
      if (cb) cb(err);
    });
  }

  /* ---- quarantine: an unreadable stored document is copied aside first ---- */
  function quarantineNotice(meta) {
    notice("store-quarantine", {
      tone: "danger",
      /* design turn 36: a label, not a paragraph (the reasons are in Storage) */
      text: meta.where === "pending" ? "Your saved data couldn't be read · setting a copy aside, nothing is saved over it"
        : meta.where === "failed" ? "Your saved data couldn't be read · nothing is saved this session; export a backup"
        : "Your saved data couldn't be read · a copy was kept, nothing deleted",
      actions: [
        quarantinedRaw ? { label: "Download the copy", run: function () {
          try {
            var a = document.createElement("a");
            a.href = URL.createObjectURL(new Blob([quarantinedRaw], { type: "application/json" }));
            a.download = "kurenai-os-unreadable-" + new Date(meta.at).toISOString().slice(0, 10) + ".json";
            document.body.appendChild(a); a.click(); a.remove();
          } catch (e) { /* the copy stays where it was set aside */ }
        } } : null,
        { label: "Got it", run: function () {
          meta.told = true;
          try { localStorage.setItem(QUARANTINE_META, JSON.stringify(meta)); } catch (e) {}
          if (KOS.ui && KOS.ui.banner) KOS.ui.banner("store-quarantine", null);
        } }
      ].filter(Boolean)
    });
  }
  function quarantine(raw, why) {
    var at = Date.now(), key = QUARANTINE_KEY;
    quarantinedRaw = raw;
    var meta = { at: at, why: errText(why), where: "localStorage", key: key, told: false };
    try {
      /* ONE copy in localStorage at most (each is a whole document, and a
         few of them fill it): a second, different one goes to the mirror */
      var prev = localStorage.getItem(QUARANTINE_KEY);
      if (prev != null && prev !== raw) throw new Error("the localStorage slot holds an earlier copy");
      localStorage.setItem(key, raw);
      if (localStorage.getItem(key) !== raw) throw new Error("the copy did not read back");
      try { localStorage.setItem(QUARANTINE_META, JSON.stringify(meta)); } catch (e) {}
      health.quarantine = meta;
      quarantineNotice(meta);
      return true;
    } catch (e) {
      hold = true;
      meta.where = "pending"; meta.key = "quarantine-" + at;
      health.quarantine = meta;
      quarantineNotice(meta);
      mirrorPut({ id: meta.key, rev: 0, json: raw, at: at, why: meta.why }, false, function (err) {
        if (err) {
          meta.where = "failed";
          health.lastError = "The unreadable copy could not be set aside: " + errText(err);
          quarantineNotice(meta);
          return;
        }
        meta.where = "indexeddb";
        try { localStorage.setItem(QUARANTINE_META, JSON.stringify(meta)); } catch (x) {}
        quarantineNotice(meta);
        hold = false;
        save();
      });
      return false;
    }
  }

  /* ---- the merge into memory ---- */
  /* replace the document in place, as replaceState does, but keep every
     top-level domain the new document leaves equal (its object identity) */
  /* IN PLACE, all the way down: a module that holds an object out of the
     state (Focus's running session, a list a page is drawing) keeps holding
     the live one. An object keeps its identity and takes the new keys; an
     array keeps its identity and, where it holds records, each record
     object is reused by its id. */
  function isObj(v) { return !!v && typeof v === "object" && !Array.isArray(v); }
  function assignDeep(dst, src) {
    Object.keys(dst).forEach(function (k) { if (!Object.prototype.hasOwnProperty.call(src, k)) delete dst[k]; });
    Object.keys(src).forEach(function (k) {
      var a = dst[k], b = src[k];
      if (isObj(a) && isObj(b)) assignDeep(a, b);
      else if (Array.isArray(a) && Array.isArray(b)) assignList(a, b);
      else if (a !== b) dst[k] = b;
    });
  }
  /* a row's identity for keeping its object: its id, and its kind where rows
     of several kinds share one array (a Daily Review's picks: reminder 3 and
     assignment 3 are two rows). Each current object is taken by ONE incoming
     row at most, so two rows that share an id never fold into one object
     (December audit DI-33). */
  function rowKey(x) { return typeof x.id + ":" + x.id + (x.kind != null ? "|" + x.kind : ""); }
  /* a record's creation stamp never changes, so two rows that carry
     different ones are two records, whatever their ids say. This is the
     case another TAB brings: its merge re-keyed this device's record and
     wrote the result, so this tab sees the other device's record under the
     id its live object holds, with no rename to tell it (SY-38, Carbon's
     two-tab case). The stamps are cloudmerge's own (sameOrigin's PRECISE). */
  var STAMPS = ["ts", "created", "createdAt", "addedAt", "added"];
  function otherOrigin(a, b) {
    for (var i = 0; i < STAMPS.length; i++) {
      var f = STAMPS[i];
      if (a[f] != null && b[f] != null && a[f] !== b[f]) return true;
    }
    return false;
  }
  function sameStamp(a, b) {
    var any = false;
    for (var i = 0; i < STAMPS.length; i++) {
      var f = STAMPS[i];
      if (a[f] == null && b[f] == null) continue;
      if (a[f] !== b[f]) return false;
      any = true;
    }
    return any;
  }
  function assignList(dst, src) {
    var byId = null;
    if (dst.length && isObj(dst[0]) && dst[0].id != null) {
      byId = {};
      dst.forEach(function (x) { if (isObj(x) && x.id != null && !byId[rowKey(x)]) byId[rowKey(x)] = x; });
    }
    var displaced = [], fresh = [];
    var out = src.map(function (b, i) {
      if (byId && isObj(b) && b.id != null) {
        var k = rowKey(b), a = byId[k];
        if (a && otherOrigin(a, b)) { delete byId[k]; displaced.push(a); fresh.push(i); return b; }
        if (a) { delete byId[k]; assignDeep(a, b); return a; }
        fresh.push(i);
      }
      return b;
    });
    /* a live object that lost its id to another record follows its own
       record to wherever it now is (its new id), so whoever holds it keeps
       acting on it */
    displaced.forEach(function (a) {
      for (var j = 0; j < fresh.length; j++) {
        var i = fresh[j], b = out[i];
        if (b !== a && isObj(b) && sameStamp(a, b)) { assignDeep(a, b); out[i] = a; fresh.splice(j, 1); return; }
      }
    });
    dst.length = 0;
    for (var i = 0; i < out.length; i++) dst.push(out[i]);
  }
  /* a merge that re-keyed this device's records (cloudmerge renames) moves
     each LIVE object to its new id first, so it keeps its own record when
     the document lands and an editor holding it saves that record, never the
     other device's that now owns the old id (December audit SY-38) */
  function moveRenamed(renames) {
    (renames || []).forEach(function (r) {
      var arr = String(r.path).split(".").reduce(function (o, k) { return o && o[k]; }, state);
      if (!Array.isArray(arr)) return;
      for (var i = 0; i < arr.length; i++) {
        if (isObj(arr[i]) && arr[i][r.id] === r.from) { arr[i][r.id] = r.to; return; }
      }
    });
  }
  function applyDoc(doc, renames) {
    bump(); docEpoch++;
    moveRenamed(renames);
    var next = deepMerge(JSON.parse(JSON.stringify(DEFAULTS)), doc);
    scrubLegacy(next);
    assignDeep(state, next);
  }
  /* a document at a rev this tab has already reached, yet different, was
     computed from the document BEFORE this tab's last write (see above) */
  function isSibling(rev) { return rev <= lsRev && prevJson != null; }
  function mergeIn(other, raw, rev) {
    var bj = isSibling(rev) ? prevJson : lsJson;
    var res = KOS.cloudmerge.merge(bj != null ? parseDoc(bj) : null, jclone(state), other, TAB_MERGE);
    applyDoc(res.doc, res.renames);
    setBase(raw, rev);
    health.merges++;
    return res;
  }
  /* what the other tabs wrote to localStorage, into memory now.
     → false (nothing new), "adopted" (memory was clean) or "merged" (this
     tab holds changes of its own on top: a save is due) */
  /* W8 (AP-18): a counter that moves whenever the state may have changed —
     every save, every transaction, every document taken in from another
     tab or the cloud. A derived read (readiness) memoises on it.
     docEpoch moves only when a whole document is taken in (another tab, the
     cloud, a restore): a page open saves too, so a read kept ACROSS opens
     (the badges' values) keys on this one instead. */
  function bump() { epoch = (epoch || 0) + 1; }
  function takeIn() {
    if (hold || !KOS.cloudmerge) return false;
    var now = null;
    try { now = localStorage.getItem(KEY); } catch (e) { return false; }
    if (now == null || now === lsJson || now === quarantinedRaw) return false;
    var other = parseDoc(now);
    if (!other) return false;             // the next save sets it aside
    var rev = readRev(), how;
    if (!isSibling(rev) && memoryIsBase()) { applyDoc(other); setBase(now, rev); health.merges++; how = "adopted"; }
    else { mergeIn(other, now, rev); how = "merged"; }
    bump(); docEpoch++;
    lastRev = Math.max(lastRev, rev);
    health.rev = Math.max(health.rev, rev);
    seenRev = rev; seenMark = revMarked();
    return how;
  }
  function memoryIsBase() {
    var b = lsJson != null ? parseDoc(lsJson) : null;
    return !!b && !!KOS.cloudmerge && KOS.cloudmerge.deepEqual(jclone(state), b);
  }

  /* ---- the write ---- */
  function saved(json, rev) {
    health.lastSaveOk = true; health.lastError = null;
    health.rev = rev; health.bytes = json.length * 2;   // UTF-16, as the browsers count it
    if (KOS.ui && KOS.ui.flashSaved) KOS.ui.flashSaved();
    return true;
  }
  function failed(e, both) {
    health.lastSaveOk = false; health.lastError = errText(e);
    console.error("Kurenai OS: save failed", e);
    if (both) {
      notice("store-failed", { tone: "danger",
        text: "Your latest changes couldn't be saved · export a backup",
        actions: [{ label: "Open Storage", run: function () { if (KOS.show) KOS.show("storage"); } }] });
    }
    if (KOS.ui && KOS.ui.toast) KOS.ui.toast("Save failed — storage may be full. Export your data.", true);
    return false;
  }
  function toMirror(e) {
    health.primary = "indexeddb";
    health.quotaAt = Date.now();
    clearTimeout(mirrorTimer); mirrorTimer = null;
    console.warn("Kurenai OS: localStorage is full; saving to IndexedDB for this session", e);
    notice("store-quota", { tone: "danger",
      text: "Saving to backup storage · this browser's storage is full",
      actions: [{ label: "Open Storage", run: function () { if (KOS.show) KOS.show("storage"); } }] });
  }
  /* returns true (written), false (failed or held) or null (the mirror's write is under way) */
  function writeNow(how) {
    if (hold) {
      health.lastSaveOk = false;
      health.lastError = "Held: the unreadable copy is still being set aside";
      return false;
    }
    var storedRaw = null, storedRev = readRev();
    try { storedRaw = localStorage.getItem(KEY); } catch (e) { storedRaw = null; }
    if (storedRaw != null && storedRaw !== lsJson && storedRaw !== quarantinedRaw) {
      var other = parseDoc(storedRaw);
      if (!other) { if (!quarantine(storedRaw, new Error("unreadable when saving"))) return false; }
      else if (KOS.cloudmerge) mergeIn(other, storedRaw, storedRev);
      else if (how === "save") { save(); return false; }   // the merge is not loaded yet: shortly
    }
    var json = JSON.stringify(state);
    if (health.primary === "localStorage") {
      var rev = Math.max(storedRev, lsRev, lastRev, revFloor) + 1;
      try {
        localStorage.setItem(REV_KEY, String(rev));   // FIRST (see above)
        localStorage.setItem(KEY, json);
        setBase(json, rev); lastRev = rev;
        mirrorSoon();
        return saved(json, rev);
      } catch (e) {
        try { if (storedRev) localStorage.setItem(REV_KEY, String(storedRev)); else localStorage.removeItem(REV_KEY); } catch (x) {}
        if (!isQuota(e)) return failed(e, false);
        toMirror(e);
      }
    }
    /* the mirror is the primary: its rev passes localStorage's, so the next
       boot takes it (recovery precedence); read, merged and put in one
       transaction, then the other tabs are told */
    mirrorWriting = new Promise(function (res) {
      mirrorWrite(function (err, rec) {
        if (err || !rec) { failed(err || new Error("mirror write failed"), true); res(false); return; }
        mJson = rec.json; mRev = rec.rev; lastRev = Math.max(lastRev, rec.rev);
        health.mirroredRev = Math.max(health.mirroredRev, rec.rev);
        mirrorPing(rec.rev);
        saved(rec.json, rec.rev);
        res(true);
      });
    });
    return null;
  }
  var mirrorWriting = null;

  var state;
  var raw = null;
  try { raw = localStorage.getItem(KEY); } catch (e) { raw = null; }
  var loaded = raw != null ? parseDoc(raw) : null;
  try {
    state = loaded ? deepMerge(JSON.parse(JSON.stringify(DEFAULTS)), loaded)
                   : JSON.parse(JSON.stringify(DEFAULTS));
  } catch (e) {
    loaded = null;
    state = JSON.parse(JSON.stringify(DEFAULTS));
  }
  loadRev = readRev();
  seenRev = loadRev; seenMark = revMarked();
  lastRev = loadRev;
  health.rev = loadRev;
  if (loaded) { loadedJson = raw; lsJson = raw; lsRev = loadRev; }
  else if (raw != null) {
    console.warn("Kurenai OS: stored state unreadable — set aside, starting fresh.");
    quarantine(raw, new Error("unreadable at load"));
    lsRev = loadRev;
  } else {
    /* nothing stored yet: the defaults are what "nothing" means */
    lsJson = null;
  }
  /* a quarantine from an earlier boot not yet acknowledged */
  if (!health.quarantine) {
    try {
      var qm = parseDoc(localStorage.getItem(QUARANTINE_META));
      if (qm && !qm.told && qm.where !== "pending") {
        health.quarantine = qm;
        try { if (qm.where === "localStorage") quarantinedRaw = localStorage.getItem(qm.key); } catch (e) {}
        quarantineNotice(qm);
      }
    } catch (e) {}
  }
  var renamedAtLoad = scrubLegacy(state);

  var saveTimer = null, lockQueued = false;
  if (renamedAtLoad) save();
  function save() {
    bump();
    /* Build 4a — nudge cloud sync (debounced + no-op when absent/signed
       out; dirtiness is DERIVED by hashing, so a missed nudge is only a
       missed shortcut, never lost data) */
    if (window.KOS && KOS.cloudsync && KOS.cloudsync.noteChange) KOS.cloudsync.noteChange("state");
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () { saveTimer = null; underLock(function () { return writeNow("save"); }); }, 120);
  }
  /* one writer at a time across tabs; a write already queued for the lock
     takes the latest memory when it runs, so a second is not queued */
  function underLock(fn) {
    var L = null;
    try { L = navigator.locks; } catch (e) { L = null; }
    if (!L || typeof L.request !== "function") { fn(); return; }
    if (lockQueued) return;
    lockQueued = true;
    var p;
    try {
      p = L.request(LOCK_NAME, function () { lockQueued = false; fn(); });
    } catch (e) { lockQueued = false; fn(); return; }
    if (p && p.catch) p.catch(function () { if (lockQueued) { lockQueued = false; fn(); } });
  }

  /* a turn of its own under the same lock (never coalesced) */
  function locked(fn) {
    var L = null, ran = false;
    function run() { if (ran) return; ran = true; fn(); }
    try { L = navigator.locks; } catch (e) { L = null; }
    if (!L || typeof L.request !== "function") { run(); return; }
    var p;
    try { p = L.request(LOCK_NAME, function () { run(); }); } catch (e) { run(); return; }
    if (p && p.catch) p.catch(function () { run(); });
  }
  /* ONE CHANGE, ONCE ACROSS TABS (see the header): under the write lock,
     take in what the other tabs wrote, run fn on that, write at once.
     done(err, fn's result). Without Web Locks it runs at once. */
  function transact(fn, done) {
    locked(function () {
      function run() {
        var out, err = null;
        bump();
        try { out = fn(); } catch (e) { err = e; console.error("Kurenai OS: a store transaction failed", e); }
        clearTimeout(saveTimer); saveTimer = null;
        if (window.KOS && KOS.cloudsync && KOS.cloudsync.noteChange) KOS.cloudsync.noteChange("state");
        try { writeNow("transact"); } catch (e2) { console.error("Kurenai OS: save failed", e2); }
        if (done) done(err, out);
      }
      if (health.primary === "indexeddb") mirrorTakeIn(function () { run(); });
      else { takeIn(); run(); }
    });
  }

  /* an IMMEDIATE, synchronous write, for a page that is going away: there
     is no later tick for the debounce to run in (invariant 4c). It cannot
     wait for the lock: the same check, merge and write, at once. */
  function flush() {
    clearTimeout(saveTimer);
    saveTimer = null;
    var r = false;
    try { r = writeNow("flush"); }
    catch (e) { console.error("Kurenai OS: flush failed", e); }
    /* localStorage: already down. The mirror: when its transaction is. */
    if (typeof Promise === "undefined") return undefined;
    return r === null && mirrorWriting ? mirrorWriting : Promise.resolve(!!r);
  }

  /* THE STATE WAS REPLACED (invariant 164a): a restore, a cloud document
     ("device") or another tab's ("tab"). Whatever keeps something read from
     the state or the stores listens and reads it again; no caller lists them. */
  function replaced(kind, changed) {
    window.dispatchEvent(new window.CustomEvent("kos-state-replaced", { detail: { kind: kind, changed: changed || null } }));
  }
  /* another tab wrote the document */
  function redrawQuietly(changed) {
    if (changed && !changed.length) return;       // only this device's `ui` moved: nothing a page shows
    replaced("tab", changed);
    if (KOS.rerender) { try { KOS.rerender({ background: true, changed: changed || null, source: "tab" }); } catch (e) { /* a redraw is not data */ } }
  }
  function otherTabWrote() {
    /* W2: what the other tab changed, by top-level key, so only a page
       that reads it is redrawn (js/core/redraw.js) */
    var snap = null;
    try { snap = KOS.changes ? KOS.changes.snapshot() : null; } catch (e) { snap = null; }
    var how = takeIn();
    if (!how) return;
    if (how === "merged") save();
    mirrorSoon();
    var changed = null;
    try { changed = snap ? KOS.changes.diff(snap) : null; } catch (e2) { changed = null; }
    redrawQuietly(changed);
  }
  /* a write this tab never read because its own write landed on top of it:
     the event still carries it. It replaced the very document this tab's
     last write was computed from, so that one is the common ancestor. */
  function overwrittenWrite(e) {
    if (hold || !KOS.cloudmerge || typeof e.newValue !== "string" || e.newValue === lsJson) return false;
    if (prevJson == null || e.oldValue !== prevJson) return false;
    var now = null;
    try { now = localStorage.getItem(KEY); } catch (x) { return false; }
    if (now !== lsJson) return false;
    var other = parseDoc(e.newValue);
    if (!other) return false;
    var ow = KOS.cloudmerge.merge(parseDoc(prevJson), jclone(state), other, TAB_MERGE);
    applyDoc(ow.doc, ow.renames);
    health.merges++;
    save();
    redrawQuietly();
    return true;
  }
  window.addEventListener("storage", function (e) {
    if (e.key === KEY) { if (!overwrittenWrite(e)) otherTabWrote(); }
    else if (e.key === REV_KEY && /m$/.test(String(e.newValue || ""))) mirrorTakeIn(function (changed) { if (changed) redrawQuietly(); });
  });
  function leaving() {
    if (saveTimer || lockQueued) flush();
    mirrorNow();
  }
  window.addEventListener("pagehide", leaving);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") leaving(); });

  /* the mirror at boot: read before it is ever written, and win when newer */
  function recoverFromMirror(done) {
    mirrorGet("state", function (err, rec) {
      mirrorReady = true;
      function finish(r) { mirrorSoon(); if (done) done(r || null); }
      if (err || !rec || typeof rec.json !== "string") return finish();
      var doc = parseDoc(rec.json);
      if (!doc) return finish();
      revFloor = Math.max(revFloor, rec.rev || 0);
      health.mirroredRev = Math.max(health.mirroredRev, rec.rev || 0);
      var lsEmpty = loadedJson == null;
      /* newer than anything READ from localStorage (this tab's own boot
         saves raise the stored rev without holding the mirror's changes);
         a rev marked "m" says the mirror was the primary at that rev */
      function newer() { var r = rec.rev || 0; return r > seenRev || (r === seenRev && seenMark); }
      if (!lsEmpty && !newer()) return finish();
      /* under the lock, and against what is stored NOW: a tab that booted
         beside this one may have recovered the same copy already */
      function apply() {
        transact(function () {
          /* empty: nothing was stored at load and no other tab has written since
             (this tab's own boot saves are not a document to merge into) */
          var empty = lsEmpty && seenRev === 0;
          if (!empty && !newer()) return null;
          if (empty || !KOS.cloudmerge) applyDoc(doc);
          else { var rm = KOS.cloudmerge.merge(parseDoc(lsJson), jclone(state), doc, TAB_MERGE); applyDoc(rm.doc, rm.renames); }
          mJson = rec.json; mRev = rec.rev || 0;
          health.recovered = { from: "indexeddb", rev: rec.rev || 0, at: rec.at || null, merged: !empty };
          return health.recovered;
        }, function (err, got) {
          if (got) redrawQuietly();
          finish(got || null);
        });
      }
      /* the loaded document is kept in the mirror before the newer copy is merged over it */
      if (lsEmpty) apply();
      else mirrorPut({ id: "before-recovery", rev: loadRev, json: loadedJson, at: Date.now() }, false, function (e2) {
        if (e2) { health.lastError = "Recovery skipped: " + errText(e2); return finish(); }
        apply();
      });
    });
  }
  var recovery = new Promise(function (res) { recoverFromMirror(res); });

  /* WHAT A DOCUMENT HOLDS, per domain (data-integrity#3): a restore and a
     first link report these before and after. Counts only, never content. */
  var TALLY = [["sessions", "sessions"], ["srs", "scheduled cards"], ["assignments.items", "assignments"],
    ["reminders.items", "reminders"], ["calendar.events", "events"], ["exams.assessments", "exams and deadlines"],
    ["goals.items", "goals"], ["routines.items", "routines"], ["pacing.entries", "plan rows"], ["wishlist.items", "wishlist items"], ["errorLog.items", "logged mistakes"]];
  function tally(doc) {
    var out = {};
    TALLY.forEach(function (t) {
      var v = t[0].split(".").reduce(function (o, k) { return o && o[k]; }, doc);
      out[t[1]] = Array.isArray(v) ? v.length : v && typeof v === "object" ? Object.keys(v).length : 0;
    });
    return out;
  }
  /* "340 sessions (this device had 120)" for a restore; "+220 sessions" for a merge */
  function tallyWords(after, before, merge) {
    var out = [];
    TALLY.forEach(function (t) {
      var a = after[t[1]] || 0, b = before[t[1]] || 0;
      if (merge) { if (a !== b) out.push((a > b ? "+" : "−") + Math.abs(a - b).toLocaleString("en-GB") + " " + t[1]); }
      else if (a || b) out.push(a.toLocaleString("en-GB") + " " + t[1] + (a !== b ? " (this device had " + b.toLocaleString("en-GB") + ")" : ""));
    });
    return out;
  }
  /* the last restore or first link, for the toast and Backup & Restore
     (assistant-archive#1): per device, like all of state.ui */
  function noteReport(r) {
    var st = KOS.store.state;
    st.ui = st.ui || {};
    st.ui.lastReport = { kind: r.kind, at: Date.now(), from: r.from || null, lines: (r.lines || []).slice(0, 40),
      kept: (r.kept || []).slice(0, 20), missing: (r.missing || []).slice(0, 20) };
    KOS.store.save();
    return st.ui.lastReport;
  }

  KOS.store = {
    epoch: function () { return epoch; },
    docEpoch: function () { return docEpoch; },
    replaced: replaced,
    state: state,
    save: save,
    flush: flush,
    /* this page load's id (a running Focus session names its tab) */
    tabId: TAB,
    /* what the other tabs wrote, into memory now (a ticker asks before it
       acts on a once-a-day marker) */
    sync: function () { var how = takeIn(); if (how === "merged") save(); return !!how; },
    /* a change every open tab would make: once across them (see the header) */
    transact: transact,
    /* the unreadable copies set aside (Storage lists them): a promise of
       [{key, where: "localStorage" | "indexeddb", at, why, bytes}] */
    quarantines: function () {
      return new Promise(function (res) {
        var out = [], meta = null;
        try { meta = parseDoc(localStorage.getItem(QUARANTINE_META)); } catch (e) {}
        try {
          for (var i = 0; i < localStorage.length; i++) {
            var k = localStorage.key(i);
            if (k !== QUARANTINE_KEY && (k.indexOf(QUARANTINE_KEY + ".") !== 0 || k === QUARANTINE_META)) continue;
            var v = localStorage.getItem(k) || "";
            var at = k === QUARANTINE_KEY ? (meta && meta.key === k ? meta.at : null) : +k.slice(QUARANTINE_KEY.length + 1) || null;
            out.push({ key: k, where: "localStorage", at: at, why: meta && meta.key === k ? meta.why : null, bytes: v.length * 2 });
          }
        } catch (e) {}
        mirrorAll(function (err, recs) {
          (recs || []).forEach(function (r) {
            if (/^quarantine-/.test(String(r.id))) out.push({ key: r.id, where: "indexeddb", at: r.at || null, why: r.why || null, bytes: String(r.json || "").length * 2 });
          });
          res(out);
        });
      });
    },
    quarantineRead: function (key) {
      return new Promise(function (res) {
        if (/^quarantine-/.test(String(key))) return mirrorGet(key, function (err, r) { res(!err && r ? r.json : null); });
        try { res(String(key).indexOf(QUARANTINE_KEY) === 0 && key !== QUARANTINE_META ? localStorage.getItem(key) : null); } catch (e) { res(null); }
      });
    },
    quarantineDrop: function (key) {
      return new Promise(function (res) {
        function forget() {
          try {
            var m = parseDoc(localStorage.getItem(QUARANTINE_META));
            if (m && m.key === key) localStorage.removeItem(QUARANTINE_META);
          } catch (e) {}
          if (health.quarantine && health.quarantine.key === key) {
            health.quarantine = null; quarantinedRaw = null;
            if (KOS.ui && KOS.ui.banner) KOS.ui.banner("store-quarantine", null);
          }
        }
        if (/^quarantine-/.test(String(key))) return mirrorDelete(key, function (err) { if (!err) forget(); res(!err); });
        try {
          if (String(key).indexOf(QUARANTINE_KEY) !== 0 || key === QUARANTINE_META) return res(false);
          localStorage.removeItem(key); forget(); res(true);
        } catch (e) { res(false); }
      });
    },
    /* the storage's read-only status (RC5) for the Storage page:
       {primary: "localStorage" | "indexeddb", lastSaveOk, lastError, rev,
       bytes (UTF-16 size of the last document written), mirroredRev,
       merges, quarantine, recovered} */
    health: function () { return JSON.parse(JSON.stringify(health)); },
    /* the mirror written now (a page going away does this itself); a promise */
    mirrorFlush: function () { return new Promise(function (res) { mirrorDirty = true; mirrorNow(function (e) { res(!e); }); }); },
    /* settles once the boot's mirror read has run (null, or what it recovered) */
    recovery: recovery,
    _showNotices: showNotices,

    progressKey: function (subjectId, ref) { return subjectId + ":" + ref; },
    /* the renamed-ref table (S6–S9 → M6–M9) for stores outside the state
       document — topic attachments in IndexedDB use it at boot */
    renamedRef: renamedRef,

    getProgress: function (subjectId, ref) {
      var k = this.progressKey(subjectId, ref);
      if (!state.progress[k]) {
        state.progress[k] = { status: "none", check: [false, false, false, false], note: "" };
      }
      return state.progress[k];
    },

    peekProgress: function (subjectId, ref) {
      return state.progress[this.progressKey(subjectId, ref)] || null;
    },

    setStatus: function (subjectId, ref, status) {
      this.getProgress(subjectId, ref).status = status;
      save();
      if (KOS.achievements) KOS.achievements.onProgress(subjectId);
    },

    setCheck: function (subjectId, ref, i, val) {
      var p = this.getProgress(subjectId, ref);
      p.check[i] = !!val;
      // all four checks complete -> mark completed automatically
      if (p.check.every(Boolean)) p.status = "done";
      else if (p.status === "done") p.status = "started";
      // …and a topic carrying any check at all cannot still read "Not started":
      // the Topic Status component shows the status and the check-derived
      // mastery side by side, and the two must never contradict each other.
      else if (p.status === "none" && p.check.some(Boolean)) p.status = "started";
      save();
      if (KOS.achievements) KOS.achievements.onProgress(subjectId);
    },

    setNote: function (subjectId, ref, text) {
      this.getProgress(subjectId, ref).note = text;
      save();
    },

    exportJSON: function () {
      var blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "kurenai-os-backup-" + new Date().toISOString().slice(0, 10) + ".json";
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
    },

    importJSON: function (file, done) {
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var incoming = JSON.parse(reader.result);
          if (!incoming || typeof incoming !== "object" || !("progress" in incoming)) {
            throw new Error("Not a Kurenai OS backup file");
          }
          Object.keys(state).forEach(function (k) { delete state[k]; });
          Object.assign(state, deepMerge(JSON.parse(JSON.stringify(DEFAULTS)), incoming));
          scrubLegacy(state);
          save();
          done && done(null);
        } catch (e) { done && done(e); }
      };
      reader.onerror = function () { done && done(new Error("Could not read file")); };
      reader.readAsText(file);
    },

    /* --- R3 fix: unified full-coverage backup/restore ---
       Combines localStorage state + the media vault (entries + non-token KV)
       + document attachments into one JSON file. AniList/VNDB tokens are left
       out — a backup file may be copied, shared or stored anywhere — so the
       user reconnects services after a restore.                            */
    /* The complete backup object, not downloaded: the one representation of
       "all of the user's data". cb(err, result). */
    /* opts.files === false leaves the stored files out (the streamed file
       writes them itself, one at a time, DI-09); opts.partial names a part
       that fails in `result.missing` and carries on. A CHECKPOINT never asks
       for partial: a part it could not read means it is not a backup. */
    snapshotFull: function (cb, opts) {
      opts = opts || {};
      var result = {
        kos_backup_version: 2,
        exportedAt: Date.now(),
        state: JSON.parse(JSON.stringify(state)),
        mediaEntries: [],
        mediaKV: [],
        attachments: []
      };

      var steps = 0, completed = 0, hadError = false;
      function stepDone(err, part) {
        if (hadError) return;
        if (err && !opts.partial) { hadError = true; cb(err); return; }
        if (err) (result.missing = result.missing || []).push({ part: part, reason: (err && err.message) || String(err) });
        if (++completed >= steps) cb(null, result);
      }

      if (window.KOS && KOS.mediadb && KOS.mediadb.available()) {
        steps++;
        KOS.mediadb.exportAll(function (err, data) {
          if (!err) { result.mediaEntries = data.entries; result.mediaKV = data.kv; }
          stepDone(err, "mediaEntries");
        });
      }
      if (opts.files !== false && window.KOS && KOS.attach && KOS.attach.available()) {
        steps++;
        KOS.attach.exportAll(function (err, items) {
          if (!err) result.attachments = items;
          stepDone(err, "attachments");
        });
      }
      /* Money's transactions (roadmap 5.4) live in their own IndexedDB */
      if (window.KOS && KOS.money && KOS.money.available()) {
        steps++;
        KOS.money.exportAll(function (err, dump) {
          if (!err) result.money = dump;
          stepDone(err, "money");
        });
      }
      /* the review log (roadmap 5.6) lives in its own IndexedDB */
      if (window.KOS && KOS.reviewLog && KOS.reviewLog.available()) {
        steps++;
        KOS.reviewLog.exportAll(function (err, rows) {
          if (!err) result.reviews = rows;
          stepDone(err, "reviews");
        });
      }
      /* Mind's Journal (roadmap 5.9, invariant 139) lives in its own IndexedDB */
      if (window.KOS && KOS.mindJournal && KOS.mindJournal.available()) {
        steps++;
        KOS.mindJournal.exportAll(function (err, dump) {
          if (!err && dump) result.mind = dump;
          stepDone(err, "mind");
        });
      }
      /* handwriting (roadmap 6.1) lives in its own IndexedDB */
      if (window.KOS && KOS.ink && KOS.ink.available()) {
        steps++;
        KOS.ink.exportAll(function (err, dump) {
          if (!err && dump) result.ink = dump;
          stepDone(err, "ink");
        });
      }
      /* Creatives' files (roadmap 5.7 item 3) live in their own IndexedDB */
      if (window.KOS && KOS.creatives && KOS.creatives.files.available()) {
        steps++;
        KOS.creatives.files.exportAll(function (err, dump) {
          if (!err && dump) result.creatives = dump;
          stepDone(err, "creatives");
        });
      }
      /* the session ledger's archive, entries past the 2,000 cap (DI-10);
         this and the next three are written even when empty (AA-30) */
      if (window.KOS && KOS.ledgerArchive && KOS.ledgerArchive.available()) {
        steps++;
        KOS.ledgerArchive.exportAll(function (err, rows) {
          if (!err) result.ledger = rows || [];
          stepDone(err, "ledger");
        });
      }
      /* Japanese mined lines, this device's only (DI-25, invariant 115) */
      if (window.KOS && KOS.jaMined && KOS.jaMined.available()) {
        steps++;
        KOS.jaMined.exportAll(function (err, rows) {
          if (!err) result.jaMined = rows || [];
          stepDone(err, "jaMined");
        });
      }
      /* saved Reports and their boundary snapshots (AA-13, DI-09) */
      if (window.KOS && KOS.reportStore && KOS.reportStore.exportAll && KOS.reportStore.available()) {
        steps++;
        KOS.reportStore.exportAll(function (err, dump) {
          if (!err) result.reports = dump || { reports: [], snapshots: [] };
          stepDone(err, "reports");
        });
      }
      /* recorded exam attempts (docs/exams-rework-plan.md §8.1) */
      if (window.KOS && KOS.attempts && KOS.attempts.available()) {
        steps++;
        KOS.attempts.exportAll(function (err, rows) {
          if (!err) result.attempts = rows || [];
          stepDone(err, "attempts");
        });
      }
      if (steps === 0) cb(null, result);
    },

    /* the backup FILE (DI-09): written in pieces by KOS.backupFile, one
       stored file at a time, never as one string; a part that could not be
       read is named in the file and handed back as `missing` */
    exportFull: function (done) {
      function save(blob, info) {
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "kurenai-os-full-backup-" + new Date().toISOString().slice(0, 10) + ".json";
        document.body.appendChild(a);
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
        done && done(null, info);
      }
      if (window.KOS && KOS.backupFile) {
        KOS.backupFile.write(function (err, out) { if (err) { done && done(err); return; } save(out.blob, out); });
        return;
      }
      this.snapshotFull(function (err, result) {
        if (err) { done && done(err); return; }
        save(new Blob([JSON.stringify(result)], { type: "application/json" }), { missing: result.missing || [] });
      }, { partial: true });
    },

    /* a backup file in either layout: the line-per-file one (DI-09,
       KOS.backupFile) is read a line at a time, its files restored one by
       one; the one-document layout is read whole, as before */
    importFull: function (file, done) {
      function begin(parsed, eachFile) {
        var backup, incoming;
        try {
          if (parsed && typeof parsed === "object" && "state" in parsed) {
            backup = parsed;
            incoming = parsed.state;
          } else if (parsed && typeof parsed === "object" && "progress" in parsed) {
            /* legacy format: the whole file IS the state object */
            incoming = parsed;
            backup = { kos_backup_version: 1, state: incoming };
          } else {
            return done && done(new Error("Not a Kurenai OS backup file"));
          }
          if (!incoming || typeof incoming !== "object" || !("progress" in incoming)) {
            return done && done(new Error("Not a Kurenai OS backup file"));
          }
        } catch (e) { return done && done(e); }
        /* a part the backup itself could not read when it was made (DI-09) */
        var gone = Array.isArray(backup && backup.missing) ? backup.missing : [];

        var before = tally(KOS.store.state), U = KOS.store.state.ui, bk = U && U.lastBackupAt;
        KOS.store.replaceState(incoming);
        /* AA-90: this device's own */
        if ((U = KOS.store.state.ui)) { U.lastBackupAt = bk; KOS.store.save(); }

        var version = backup.kos_backup_version || 1;
        var report = { restoredSections: ["study & governor data"], missingSections: gone.map(function (m) {
          return String((m && m.part) || "a part") + " (not in this backup: " + String((m && m.reason) || "it could not be read") + ")";
        }), kept: [], from: backup.exportedAt || null };
        /* the counts before and after, kept on this device for Backup & Restore (assistant-archive#1) */
        function finishReport() {
          report.counts = tallyWords(tally(KOS.store.state), before, false);
          report.cloud = !!(window.KOS && KOS.cloud && KOS.cloud.userId && KOS.cloud.userId());
          noteReport({ kind: "restore", from: report.from, lines: report.counts.concat(report.restoredSections.slice(1)),
            kept: report.kept, missing: report.missingSections });
          replaced("restore");
          return done && done(null, report);
        }
        /* data-integrity#6: a part the file does not carry, or could not read
           (`missing`; its empty list is not the truth), leaves this device's own */
        function lost(part) { return gone.some(function (m) { return m && m.part === part; }); }
        function keep(part, label) { var k = !backup[part] || lost(part); if (k) report.kept.push(label); return k; }

        if (version < 2) {
          report.missingSections.push(
            "media vault (not in this backup — re-sync from AniList/VNDB to restore)",
            "attachments (not in this backup — attach files again manually)"
          );
          return finishReport();
        }

        function restoreMedia(next) {
          if (keep("mediaEntries", "the Collection")) return next();
          if (!window.KOS || !KOS.mediadb || !KOS.mediadb.available()) {
            report.missingSections.push("media vault (IndexedDB unavailable)");
            return next();
          }
          var data = { entries: backup.mediaEntries, kv: backup.mediaKV || [] };
          KOS.mediadb.importAll(data, function (err) {
            if (err) report.missingSections.push("media vault (error: " + err.message + ")");
            else report.restoredSections.push("media vault (" + data.entries.length + " entries)");
            next();
          });
        }

        var filesGone = lost("attachments");
        function restoreFiles(next) {
          if (eachFile) {
            /* one file at a time; the store is emptied only when the first
               file arrives (a backup with none leaves the files as they are,
               as the one-document layout always did) */
            if (!window.KOS || !KOS.attach || !KOS.attach.available()) {
              report.missingSections.push("attachments (IndexedDB unavailable)");
              return next();
            }
            var begun = false, put = 0, failed = [];
            eachFile(function (item, nx) {
              function one() {
                KOS.attach.importOne(item, function (e) {
                  if (e) failed.push((item && item.name) || "a file"); else put++;
                  nx();
                });
              }
              if (begun) { one(); return; }
              KOS.attach.importBegin(function (e) {
                if (e) { failed.push("the file store (" + e.message + ")"); nx(); return; }
                begun = true; one();
              });
            }, function (e2, bad) {
              /* DI-24: a backup that holds its files, even none, is the whole
                 truth about them: files it does not hold go. Only a backup
                 that says its files could not be read leaves them alone. */
              if (!begun && !e2 && !filesGone) {
                KOS.attach.importBegin(function (e3) {
                  if (e3) report.missingSections.push("attachments (error: " + e3.message + ")");
                  else report.restoredSections.push("attachments (none in this backup; this device's removed)");
                  next();
                });
                return;
              }
              if (e2) report.missingSections.push("attachments (error: " + e2.message + ")");
              if (failed.length || (bad && bad.length)) {
                report.missingSections.push("files that did not restore: " + failed.concat(bad || []).slice(0, 8).join(", ") +
                  (failed.length + (bad ? bad.length : 0) > 8 ? " and more" : ""));
              }
              if (put) report.restoredSections.push("attachments (" + put + " files)");
              next();
            });
            return;
          }
          var items = backup.attachments || [];
          /* DI-24: an empty files section still replaces; a missing one does not */
          if (!items.length && (!Array.isArray(backup.attachments) || filesGone)) return next();
          if (!window.KOS || !KOS.attach || !KOS.attach.available()) {
            report.missingSections.push("attachments (IndexedDB unavailable)");
            return next();
          }
          KOS.attach.importAll(items, function (err) {
            if (err) report.missingSections.push("attachments (error: " + err.message + ")");
            else report.restoredSections.push("attachments (" + items.length + " files)");
            next();
          });
        }

        function restoreMoney(next) {
          if (keep("money", "money transactions")) return next();
          if (!window.KOS || !KOS.money || !KOS.money.available()) {
            report.missingSections.push("money transactions (IndexedDB unavailable)");
            return next();
          }
          KOS.money.importAll(backup.money, function (err, out) {
            if (err) report.missingSections.push("money transactions (error: " + err.message + ")");
            else report.restoredSections.push("money transactions (" + out.tx + ")");
            next();
          });
        }

        function restoreReviews(next) {
          if (keep("reviews", "the review log")) return next();
          if (!window.KOS || !KOS.reviewLog || !KOS.reviewLog.available()) {
            report.missingSections.push("review log (IndexedDB unavailable)");
            return next();
          }
          KOS.reviewLog.importAll(backup.reviews, function (err, out) {
            if (err) report.missingSections.push("review log (error: " + err.message + ")");
            else report.restoredSections.push("review log (" + out.rows + " reviews)");
            next();
          });
        }

        function restoreInk(next) {
          if (keep("ink", "handwriting")) return next();
          if (!window.KOS || !KOS.ink || !KOS.ink.available()) {
            report.missingSections.push("handwriting (IndexedDB unavailable)");
            return next();
          }
          KOS.ink.importAll(backup.ink, function (err, out) {
            if (err) report.missingSections.push("handwriting (error: " + err.message + ")");
            else report.restoredSections.push("handwriting (" + out.pages + " pages)");
            next();
          });
        }

        function restoreCreatives(next) {
          if (keep("creatives", "creative work")) return next();
          if (!window.KOS || !KOS.creatives || !KOS.creatives.files.available()) {
            report.missingSections.push("creative work (IndexedDB unavailable)");
            return next();
          }
          KOS.creatives.files.importAll(backup.creatives, function (err, out) {
            if (err) report.missingSections.push("creative work (error: " + err.message + ")");
            else report.restoredSections.push("creative work (" + out.files + " files)");
            next();
          });
        }

        function restoreMind(next) {
          if (keep("mind", "Mind's Journal")) return next();
          if (!window.KOS || !KOS.mindJournal || !KOS.mindJournal.available()) {
            report.missingSections.push("Mind's Journal (IndexedDB unavailable)");
            return next();
          }
          KOS.mindJournal.importAll(backup.mind, function (err, out) {
            if (err) report.missingSections.push("Mind's Journal (error: " + err.message + ")");
            else report.restoredSections.push("Mind's Journal (" + out.entries + " entries)");
            next();
          });
        }

        function restoreLedger(next) {
          if (keep("ledger", "older sessions")) return next();
          if (!window.KOS || !KOS.ledgerArchive || !KOS.ledgerArchive.available()) {
            report.missingSections.push("older sessions (IndexedDB unavailable)");
            return next();
          }
          KOS.ledgerArchive.importAll(backup.ledger, function (err, out) {
            if (err) report.missingSections.push("older sessions (error: " + err.message + ")");
            else report.restoredSections.push("older sessions (" + out.entries + ")");
            next();
          });
        }

        function restoreJaMined(next) {
          if (keep("jaMined", "mined Japanese lines")) return next();
          if (!window.KOS || !KOS.jaMined || !KOS.jaMined.available()) {
            report.missingSections.push("mined Japanese lines (IndexedDB unavailable)");
            return next();
          }
          KOS.jaMined.importAll(backup.jaMined, function (err, out) {
            if (err) report.missingSections.push("mined Japanese lines (error: " + err.message + ")");
            else report.restoredSections.push("mined Japanese lines (" + out.lines + ")");
            next();
          });
        }

        function restoreReports(next) {
          if (keep("reports", "saved reports")) return next();
          if (!window.KOS || !KOS.reportStore || !KOS.reportStore.importAll || !KOS.reportStore.available()) {
            report.missingSections.push("saved reports (IndexedDB unavailable)");
            return next();
          }
          KOS.reportStore.importAll(backup.reports, function (err, out) {
            if (err) report.missingSections.push("saved reports (error: " + err.message + ")");
            else report.restoredSections.push("saved reports (" + out.reports + ")");
            next();
          });
        }

        function restoreAttempts(next) {
          if (keep("attempts", "recorded attempts")) return next();
          if (!window.KOS || !KOS.attempts || !KOS.attempts.available()) {
            report.missingSections.push("recorded attempts (IndexedDB unavailable)");
            return next();
          }
          KOS.attempts.importAll(backup.attempts, function (err, out) {
            if (err) report.missingSections.push("recorded attempts (error: " + err.message + ")");
            else report.restoredSections.push("recorded attempts (" + out.rows + ")");
            next();
          });
        }

        restoreMedia(function () { restoreFiles(function () { restoreMoney(function () { restoreReviews(function () { restoreInk(function () { restoreCreatives(function () { restoreMind(function () { restoreLedger(function () { restoreJaMined(function () { restoreReports(function () { restoreAttempts(function () {
          /* Build 4a — a restore is authoritative for this account: cloud
             sync must re-baseline (push everything, tombstone remote rows
             the backup no longer carries) instead of trusting stale
             watermarks. No-op when cloud sync is absent or signed out. */
          if (window.KOS && KOS.cloudsync && KOS.cloudsync.noteRestore) KOS.cloudsync.noteRestore();
          finishReport();
        }); }); }); }); }); }); }); }); }); }); });
      }
      if (window.KOS && KOS.backupFile && file && typeof file.slice === "function") {
        KOS.backupFile.read(file, function (err, parsed, eachFile) {
          if (err) { done && done(err); return; }
          begin(parsed, eachFile);
        });
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        var parsed;
        try { parsed = JSON.parse(reader.result); } catch (e) { return done && done(e); }
        begin(parsed, null);
      };
      reader.onerror = function () { done && done(new Error("Could not read file")); };
      reader.readAsText(file);
    },

    /* Replace the whole state document in place (restore + Build 4a cloud
       pull share this path): defaults merged under, legacy fields scrubbed,
       every existing reference to KOS.store.state stays valid. */
    tally: tally, tallyWords: tallyWords, noteReport: noteReport,
    /* RECORD IDS (bk:data-integrity#2, invariant 33a): a new assignment,
       reminder, reminder list, step or calendar event takes a random string
       id, as Money's records do, so two devices never mint the same one;
       ids made before stay numbers. idOf reads an id back from a form
       value, a route or a tool argument: digits are an old number. */
    newId: function (prefix) { return prefix + "-" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); },
    idOf: function (v) {
      if (v == null || v === "") return null;
      if (typeof v === "number") return v;
      v = String(v);
      return /^\d+$/.test(v) ? Number(v) : v;
    },

    /* renames: a cloud merge's re-keyed records (cloudsync), moved first */
    replaceState: function (incoming, renames) {
      /* first what the other tabs wrote, so this tab's base is the stored
         document: the replace is then THIS tab's one change on top of it
         (two tabs applying the same document never count it twice) */
      takeIn();
      /* 1A (bk:data-integrity#5): IN PLACE, as another tab's document is
         taken in (applyDoc → assignDeep): the result is the same document,
         but every object and every row with an id keeps its identity, so a
         page or module still holding `state.reminders` (or any part of it)
         writes into the live state after a cloud pull, not into a detached
         copy that the next save never sees. It moves docEpoch too: a whole
         document was taken in. */
      applyDoc(incoming, renames);
      save();
    },

    reset: function () {
      takeIn();
      Object.keys(state).forEach(function (k) { delete state[k]; });
      Object.assign(state, JSON.parse(JSON.stringify(DEFAULTS)));
      save();
    }
  };
})();
