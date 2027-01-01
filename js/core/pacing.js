/* Kurenai OS — core/pacing.js
   The integrated weekly plan: the schema gate, the one-time seed
   (js/data/pacing.js, invariant 80) and every derivation the Pacing view
   reads. The plan lives in state.pacing, so it rides localStorage, the
   full backup and the cloud document with no parallel store.

   It owns NO progress, mastery or reward (invariants 82, 5a): a row's
   coverage is READ from KOS.store.peekProgress through its linked leaves,
   and nothing here calls KOS.sessions.log. A second status field beside
   the four canonical checks is the drift invariant 27 forbids; a row
   stores only its note and, for a PERSONAL row, its tick (done/doneAt), a
   logistics fact. An unticked row from an ended week CARRIES OVER by a
   derived read, never moved or copied (invariant 82a).

   ALIGNMENT (invariant 83): for a week and subject, are the spec points
   class teaches ones my plan has covered, is about to reach, or has not
   scheduled? Set arithmetic over linked leaf refs; a row with no refs is
   evidence-free and excluded, never guessed at (invariants 76/77).     */
(function () {
  "use strict";
  window.KOS = window.KOS || {};

  var SCHEMA = 1;
  var SUBJECTS = ["compsci", "maths", "it"];
  var SOURCES = ["school", "personal"];

  function P() {
    var s = KOS.store.state.pacing;
    if (!s || typeof s !== "object") {
      s = KOS.store.state.pacing = { v: SCHEMA, seeded: false, importedOn: null, nextId: 1,
        offset: { schoolMinusPersonal: 1 }, weeks: [], entries: [] };
    }
    if (!Array.isArray(s.weeks)) s.weeks = [];
    if (!Array.isArray(s.entries)) s.entries = [];
    if (!s.offset || typeof s.offset !== "object") s.offset = { schoolMinusPersonal: 1 };
    if (!isFinite(s.nextId) || s.nextId < 1) s.nextId = nextFreeId(s);
    return s;
  }

  /* ids are "p<n>" so the seed and anything added later share one namespace
     and a restored backup can never collide with a row created since */
  function nextFreeId(s) {
    var max = 0;
    (s.entries || []).forEach(function (e) {
      var m = /^p(\d+)$/.exec(String(e && e.id));
      if (m) max = Math.max(max, parseInt(m[1], 10));
    });
    return max + 1;
  }

  function str(v) { return v == null ? "" : String(v); }
  function intOrNull(v) {
    var n = parseInt(v, 10);
    return isFinite(n) ? n : null;
  }

  /* ---------------- the schema gates ----------------
     Two records, two normalisers, in the house idiom: a stored record is
     built field by field from what is known, so an unrecognised key in an
     old save or a hand-edited backup can never ride back into the app. */
  function normaliseWeek(w) {
    w = w || {};
    return {
      wb: str(w.wb).trim(),
      label: str(w.label).trim() || str(w.wb).trim(),
      schoolWk: intOrNull(w.schoolWk),
      personalWk: intOrNull(w.personalWk),
      note: str(w.note)
    };
  }
  function normalise(e) {
    e = e || {};
    var subject = SUBJECTS.indexOf(e.subject) !== -1 ? e.subject : null;
    return {
      id: str(e.id),
      source: SOURCES.indexOf(e.source) !== -1 ? e.source : "personal",
      subject: subject,
      wk: intOrNull(e.wk),
      wb: str(e.wb),
      /* trimmed at the gate, so " " can never pass a required-title check
         and no row is stored under a name that renders as nothing */
      kind: str(e.kind).trim(),
      area: str(e.area).trim(),
      paper: str(e.paper).trim(),
      title: str(e.title).trim(),
      detail: str(e.detail).trim(),
      /* a ref only survives if the generated specification really has that
         leaf — a plan that points at a topic page which does not exist is
         worse than a plan that admits it has no link. When the leaf index
         is not loaded yet the refs are kept as-is: an unavailable index is
         not evidence that a ref is wrong, and silently emptying the plan
         would be the worse failure. */
      refs: (Array.isArray(e.refs) ? e.refs : []).map(str)
        .filter(function (r) { return r && (!indexReady(subject) || leafOf(subject, r)); }),
      note: str(e.note),
      /* every row takes a tick (Graphite review B, frame 10f): a class row
         ticked is "I sat that lesson", a personal row "I did the week's
         item". Only a personal row carries over when left unticked. */
      done: !!e.done,
      doneAt: e.done && isFinite(e.doneAt) ? e.doneAt : null,
      /* a class row's lessons each take their own tick (review B): `sat`
         names the lessons sat, by their text, and the row counts as done
         once every lesson in it is sat */
      sat: (Array.isArray(e.sat) ? e.sat : []).map(str).filter(Boolean),
      /* a lesson moved off its timetabled day: lesson text → ISO weekday
         (1 Monday … 7 Sunday). Only overrides are stored; every other
         lesson takes its day from the class timetable (lessonPlan) */
      lessonDays: cleanLessonDays(e.lessonDays),
      /* a row the Exams planner sent (invariant 126): "exam:<assessment
         id>", so it can be replaced or undone as a set; empty otherwise */
      tag: /^exam:[a-z0-9]{1,24}$/.test(str(e.tag)) ? str(e.tag) : "",
      /* U4: per-row customisation (soft-hide, sync-safe order, optional weekday 1..7) */
      hidden: !!e.hidden,
      order: intOrNull(e.order),
      day: (function (d) { return d >= 1 && d <= 7 ? d : null; })(intOrNull(e.day))
    };
  }
  function cleanLessonDays(m) {
    var out = {};
    if (!m || typeof m !== "object" || Array.isArray(m)) return out;
    Object.keys(m).forEach(function (k) {
      var d = parseInt(m[k], 10);
      if (k && d >= 1 && d <= 7) out[k] = d;
    });
    return out;
  }

  /* ---------------- the one-time seed ----------------
     js/data/pacing.js is a SEED, not a live source. It is copied in once;
     from then on state.pacing is authoritative and re-running this is a
     no-op, so a user's edits (and a cloud pull carrying them) are never
     overwritten by the file that shipped with the build. */
  /* ---------------- one-time plan moves ----------------
     The seed is copied once, so a change of plan for an EXISTING install has
     to be carried as a migration flagged inside state.pacing (it then travels
     with the state document, so a second device applies it once too).
     personalShift1 (2026-09-11): every personal row moves one plan-week
     later — half term and the mock week stay skipped, so the old final week
     (w/c 7 Dec) lands on a new w/c 21 Dec. School rows are untouched. */
  var PERSONAL_SHIFT_1 = {
    "2026-09-07": "2026-09-14", "2026-09-14": "2026-09-21", "2026-09-21": "2026-09-28",
    "2026-09-28": "2026-10-05", "2026-10-05": "2026-10-12", "2026-10-12": "2026-10-19",
    "2026-10-19": "2026-11-02", "2026-11-02": "2026-11-09", "2026-11-09": "2026-11-16",
    "2026-11-16": "2026-11-23", "2026-11-23": "2026-11-30", "2026-11-30": "2026-12-07",
    "2026-12-07": "2026-12-21"
  };
  /* personalReflow1 (2026-10-07): the personal CS and Maths rows had not been
     started, so every UNTICKED one is laid out again from w/c 12 Oct, five
     per subject per week (one 90-minute session each, a row per study day),
     in their existing order and skipping every week that is a break for the
     personal plan (half term, the mock week and, from termTwo1, the
     Christmas break at w/c 28 Dec, February half term and Easter). A row too big for one session
     is first split into consecutive rows by the table below (the first part
     keeps the row's id, tick and note; the others take fixed ids so two
     devices applying it independently mint the same rows). Ticked rows stay
     where they are, and count against their week's five. The plan runs on
     through the weeks termTwo1 added until it fits (w/c 22 Feb for CS), and
     only past those as extra personal-only weeks. IT is untouched. */
  var REFLOW_1_FROM = "2026-10-12";
  var REFLOW_1_PER_WEEK = 5;
  var REFLOW_1_SPLITS = [
    ["p51", "Subroutines, parameters, return values & scope", [
      ["Subroutines & parameters", ["4.1.1.10", "4.1.1.11"]],
      ["Return values & variable scope (local & global)", ["4.1.1.12", "4.1.1.13", "4.1.1.14"]]]],
    ["p64", "Bitmapped & vector graphics, sound representation & MIDI", [
      ["Bitmapped & vector graphics", ["4.5.6.1", "4.5.6.4"]],
      ["Sound representation & MIDI", ["4.5.6.7", "4.5.6.8"]]]],
    ["p70", "Hardware, software & classification of software", [
      ["Hardware, software & classification of software", ["4.6.1.1", "4.6.1.2"]],
      ["System software & the role of the operating system", ["4.6.1.3", "4.6.1.4"]]]],
    ["p73", "Logic gates & Boolean algebra", [
      ["Logic gates & truth tables", ["4.6.4.1"]],
      ["Boolean algebra: expressions & identities", ["4.6.5.1"]]]],
    ["p89", "Assembly language & the AQA instruction set", [
      ["The instruction set, addressing modes & interrupts", ["4.7.3.3", "4.7.3.4", "4.7.3.6"]],
      ["Assembly language operations & the AQA instruction set", ["4.7.3.5"]]]],
    ["p90", "I/O devices, secondary storage & RAID", [
      ["Input & output devices", ["4.7.4.1"]],
      ["Secondary storage devices & RAID", ["4.7.4.2"]]]],
    ["p98", "Abstraction, decomposition & automation", [
      ["Problem-solving, algorithms, abstraction & information hiding", ["4.4.1.1", "4.4.1.2", "4.4.1.3"]],
      ["Procedural, functional & data abstraction; problem reduction", ["4.4.1.3"]],
      ["Decomposition, composition & automation", ["4.4.1.9"]]]],
    ["p103", "IP addressing, subnetting, NAT & DHCP", [
      ["IP addressing, standards & subnetting", ["4.9.4.3", "4.9.4.4", "4.9.4.5", "4.9.4.6"]],
      ["DHCP, NAT & port forwarding", ["4.9.4.7", "4.9.4.8", "4.9.4.9"]]]],
    ["p105", "Databases: ER modelling, normalisation & referential integrity", [
      ["Databases: conceptual models & ER modelling", ["4.10.1"]],
      ["Relational databases, referential integrity & normalisation", ["4.10.2", "4.10.3"]]]],
    ["p109", "SQL & transaction processing (ACID)", [
      ["SQL", ["4.10.4"]],
      ["Client–server databases & transaction processing (ACID)", ["4.10.5"]]]],
    ["p110", "Big Data & functional programming", [
      ["Big Data: volume, velocity, variety & unstructured data", ["4.11.1"]],
      ["Big Data: the fact-based model & graph schema", ["4.11.1"]],
      ["Functional programming: function type, first-class objects & application", ["4.12.1.1", "4.12.1.2", "4.12.1.3"]],
      ["Partial application, composition, functional programs & list processing", ["4.12.1.4", "4.12.1.5", "4.12.2.1", "4.12.3.1"]]]],
    ["p114", "Statistical sampling & the large data set", [
      ["Sampling: population, sample & sampling methods", ["S1.1"]],
      ["The large data set", ["S1.1"]]]],
    ["p119", "Data presentation: histograms, box plots & outliers", [
      ["Interpreting diagrams: histograms, cumulative frequency & box plots", ["S2.1"]],
      ["Outliers & comparing data sets", ["S2.4"]]]],
    ["p132", "Exponentials, logarithms & modelling", [
      ["Exponentials, logarithms & the laws of logarithms", ["6.1", "6.3", "6.4"]],
      ["Solving a^x = b, logarithmic graphs & exponential growth and decay", ["6.5", "6.6", "6.7"]]]],
    ["p133", "Vectors in 2D and 3D", [
      ["Vectors in 2D & 3D: magnitude & direction", ["10.1", "10.2"]],
      ["Vector addition, position vectors & vector problems", ["10.3", "10.4", "10.5"]]]],
    ["p159", "Forces, force diagrams & Newton's laws", [
      ["Forces, force diagrams & Newton's first and second laws", ["M8.1", "M8.2"]],
      ["Newton's third law & equilibrium of forces", ["M8.4"]]]],
    ["p168", "Integration by parts & using partial fractions", [
      ["Integration by parts", ["8.5"]],
      ["Integration using partial fractions", ["8.6"]]]],
    ["p171", "Implicit & parametric differentiation, concavity & connected rates", [
      ["Implicit & parametric differentiation", ["7.5"]],
      ["Concavity & connected rates of change", ["7.5"]]]],
    ["p173", "Numerical methods (iteration, Newton–Raphson, trapezium rule)", [
      ["Locating roots & iterative methods", ["9.1", "9.2"]],
      ["Newton–Raphson, the trapezium rule & numerical methods in context", ["9.3", "9.4", "9.5"]]]]
  ];
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "June", "July", "Aug", "Sept", "Oct", "Nov", "Dec"];
  function plusWeek(wb) {
    var d = new Date(wb + "T00:00:00Z");
    d.setUTCDate(d.getUTCDate() + 7);
    return d.toISOString().slice(0, 10);
  }
  function weekLabel(wb) {
    return "w/c " + parseInt(wb.slice(8), 10) + " " + MONTHS[parseInt(wb.slice(5, 7), 10) - 1];
  }
  function reflowPersonal1(s) {
    if (s.migrations.personalReflow1) return false;
    function study(e) { return e.source === "personal" && (e.subject === "compsci" || e.subject === "maths"); }
    if (!weekAt(REFLOW_1_FROM) || !s.entries.some(study)) { s.migrations.personalReflow1 = true; return false; } /* not this plan */

    /* 1 · split the oversized rows (a row the user renamed or ticked is theirs, left alone) */
    REFLOW_1_SPLITS.forEach(function (sp, k) {
      var at = -1;
      s.entries.forEach(function (e, i) { if (e.id === sp[0]) at = i; });
      var base = at === -1 ? null : s.entries[at];
      if (!base || !study(base) || base.done || base.title !== sp[1]) return;
      var parts = sp[2].map(function (p, n) {
        return normalise(Object.assign({}, base, { title: p[0], refs: p[1],
          id: n === 0 ? base.id : "p" + (1000 + k * 10 + n),
          note: n === 0 ? base.note : "", done: false, doneAt: null, sat: [] }));
      });
      if (parts.some(function (p, n) { return n > 0 && entryById(p.id); })) return;
      Object.keys(parts[0]).forEach(function (key) { base[key] = parts[0][key]; });
      s.entries.splice.apply(s.entries, [at + 1, 0].concat(parts.slice(1)));
    });

    /* 2 · lay each subject's unticked rows out again, in order, five a week */
    function planWeeks() {
      return weeks().filter(function (w) { return w.wb >= REFLOW_1_FROM && w.personalWk != null; });
    }
    var moved = 0;
    ["compsci", "maths"].forEach(function (subject) {
      var rows = s.entries.map(function (e, i) { return { e: e, i: i }; })
        .filter(function (x) { return study(x.e) && x.e.subject === subject && !x.e.done; })
        .sort(function (a, b) { return a.e.wb < b.e.wb ? -1 : a.e.wb > b.e.wb ? 1 : a.i - b.i; });
      var at = 0, used = 0;
      rows.forEach(function (x) {
        var list, w, room;
        for (;;) {
          list = planWeeks();
          if (at >= list.length) {
            var last = list[list.length - 1];
            var wb = plusWeek(last.wb);
            s.weeks.push(normaliseWeek({ wb: wb, label: weekLabel(wb), schoolWk: null, personalWk: last.personalWk + 1,
              note: "Personal plan only — added when the personal plan was laid out again from w/c 12 Oct." }));
            continue;
          }
          w = list[at];
          room = REFLOW_1_PER_WEEK - s.entries.filter(function (e) {
            return study(e) && e.subject === subject && e.done && e.wb === w.wb;
          }).length;
          if (used < room) break;
          at++; used = 0;
        }
        if (x.e.wb !== w.wb) moved++;
        x.e.wb = w.wb;
        x.e.wk = w.personalWk;
        used++;
      });
    });
    s.nextId = Math.max(s.nextId || 1, nextFreeId(s));
    s.migrations.personalReflow1 = true;
    KOS.store.save();
    return moved > 0;
  }

  /* termTwo1 (2026-10-07): the school scheme of work stopped at the December
     mock week. The three Year 13 curriculum sheets run on to the end of the
     year, so the weeks from w/c 28 Dec (the Christmas break, Feb half term,
     Easter, and the term 2 and 3 teaching weeks up to w/c 19 Apr) and the
     class rows in them are copied in from the seed — only weeks and class
     rows this install does not have yet, so nothing it holds is touched. The
     later pure-revision weeks are not in the seed. The personal reflow below
     then plans around the new breaks. */
  var TERM_TWO_1_FROM = "2026-12-28";
  function addTermTwo1(s) {
    if (s.migrations.termTwo1) return false;
    var seed = window.KOS_PACING;
    if (!seed || !Array.isArray(seed.weeks) || !Array.isArray(seed.entries)) return false;   /* retry once the seed is there */
    if (!weekAt("2026-12-14")) { s.migrations.termTwo1 = true; return false; }                /* not this plan */
    var added = 0;
    seed.weeks.forEach(function (w) {
      if (w.wb >= TERM_TWO_1_FROM && !weekAt(w.wb)) { s.weeks.push(normaliseWeek(w)); added++; }
    });
    seed.entries.forEach(function (e) {
      if (e.source === "school" && e.wb >= TERM_TWO_1_FROM && !s.entries.some(function (x) { return x.id === e.id; })) {
        s.entries.push(normalise(e)); added++;
      }
    });
    s.nextId = Math.max(s.nextId || 1, nextFreeId(s));
    s.migrations.termTwo1 = true;
    KOS.store.save();
    return added > 0;
  }

  function applyMigrations(s) {
    s.migrations = (s.migrations && typeof s.migrations === "object") ? s.migrations : {};
    var shifted = shiftPersonal1(s);
    var grown = addTermTwo1(s);
    return reflowPersonal1(s) || grown || shifted;
  }
  function shiftPersonal1(s) {
    if (s.migrations.personalShift1) return false;
    if (!weekAt("2026-09-07") || !weekAt("2026-12-07")) { s.migrations.personalShift1 = true; return false; } /* not this plan */
    if (!weekAt("2026-12-21")) {
      s.weeks.push(normaliseWeek({ wb: "2026-12-21", label: "w/c 21 Dec", schoolWk: null, personalWk: 14,
        note: "Personal plan only — the final personal week, carried over the mocks." }));
    }
    /* move the LATEST weeks first so a row is never shifted twice */
    var moved = 0;
    Object.keys(PERSONAL_SHIFT_1).sort().reverse().forEach(function (from) {
      var to = PERSONAL_SHIFT_1[from], week = weekAt(to);
      if (!week) return;
      s.entries.forEach(function (e) {
        if (e.source !== "personal" || e.wb !== from) return;
        e.wb = to; e.wk = weekNumberFor(week, "personal"); moved++;
      });
    });
    s.migrations.personalShift1 = true;
    KOS.store.save();
    return moved > 0;
  }

  function ensureSeeded() {
    var s = P();
    if (s.seeded) return applyMigrations(s);
    var seed = window.KOS_PACING;
    if (!seed || !Array.isArray(seed.weeks) || !Array.isArray(seed.entries)) return false;
    s.v = SCHEMA;
    s.seeded = true;
    s.importedOn = str(seed.importedOn);
    s.offset = { schoolMinusPersonal: intOrNull(seed.offset && seed.offset.schoolMinusPersonal) || 1 };
    s.weeks = seed.weeks.map(normaliseWeek).filter(function (w) { return w.wb; });
    s.entries = seed.entries.map(normalise).filter(function (e) { return e.id && e.wb && e.subject; });
    s.nextId = nextFreeId(s);
    /* a fresh seed already carries the move; mark it so it never re-applies */
    s.migrations = { personalShift1: true, termTwo1: true, personalReflow1: true };
    KOS.store.save();
    return true;
  }

  /* ---------------- writes: the plan is editable ----------------
     Notion was the source once; it is not the source any more, so every
     row and every week has to be creatable, editable and removable HERE or
     the app is not really the source of truth it claims to be.

     Two rules hold across all of them. A row always belongs to a week that
     exists — an entry pointing at a week beginning nothing has is refused,
     not silently orphaned. And a row's `wk` number is DERIVED from that
     week on every write (school rows take the school number, personal rows
     the personal one), never carried independently, so the offset can be
     corrected in one place and the rows follow. */
  function weekNumberFor(week, source) {
    if (!week) return null;
    return source === "school" ? week.schoolWk : week.personalWk;
  }

  function addEntry(data) {
    var s = P();
    data = data || {};
    var week = weekAt(str(data.wb));
    if (!week) return null;
    var e = normalise(data);
    if (!e.subject || !e.title) return null;
    e.id = "p" + (s.nextId++);
    e.wk = weekNumberFor(week, e.source);
    s.entries.push(e);
    KOS.store.save();
    return e;
  }

  function updateEntry(id, patch) {
    var e = entryById(id);
    if (!e || !patch) return null;
    var merged = normalise(Object.assign({}, e, patch, { id: e.id }));
    var week = weekAt(merged.wb);
    if (!week) return null;
    if (!merged.subject || !merged.title) return null;
    merged.wk = weekNumberFor(week, merged.source);
    Object.keys(merged).forEach(function (k) { e[k] = merged[k]; });
    KOS.store.save();
    return e;
  }

  function removeEntry(id) {
    var s = P();
    var i = s.entries.findIndex(function (e) { return e.id === id; });
    if (i === -1) return false;
    s.entries.splice(i, 1);
    KOS.store.save();
    return true;
  }

  /* PR-28: a week begins on a Monday. A date inside a week is snapped back
     to its Monday; a beginning inside another week's seven days is refused
     (it took over "this week" from the week it overlapped); a label still
     reading the default ("w/c …") follows the date. */
  function mondayOf(iso) {
    var d = new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)));
    d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
    return d.toISOString().slice(0, 10);
  }
  function overlaps(wb, except) {
    var t = Date.parse(wb + "T00:00:00Z");
    return P().weeks.some(function (o) { return o.wb !== except && Math.abs(Date.parse(o.wb + "T00:00:00Z") - t) < 7 * 864e5; });
  }
  function settleWeek(w, typed, oldWb) {
    w.wb = mondayOf(w.wb);
    if (!w.label || w.label === weekLabel(typed) || (oldWb && w.label === weekLabel(oldWb)) || w.label === typed) w.label = weekLabel(w.wb);
    return w;
  }
  function addWeek(data) {
    var s = P();
    var w = normaliseWeek(data);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(w.wb)) return null;
    w = settleWeek(w, str(data && data.wb).trim(), null);
    if (overlaps(w.wb, null)) return null;         /* the week beginning IS the key */
    s.weeks.push(w);
    KOS.store.save();
    return w;
  }

  /* Moving a week to a different beginning re-points its rows in the same
     write — a half-applied move would leave rows addressing a week that no
     longer exists, which is the one state the reads above cannot render. */
  function updateWeek(wb, patch) {
    var w = weekAt(wb);
    if (!w || !patch) return null;
    var next = normaliseWeek(Object.assign({}, w, patch));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(next.wb)) return null;
    if (patch.wb !== undefined && str(patch.wb).trim() !== w.wb) next = settleWeek(next, str(patch.wb).trim(), w.wb);
    if (next.wb !== w.wb && overlaps(next.wb, w.wb)) return null;
    var moved = next.wb !== w.wb, from = w.wb;
    Object.keys(next).forEach(function (k) { w[k] = next[k]; });
    P().entries.forEach(function (e) {
      if (moved && e.wb === from) e.wb = w.wb;
      if (e.wb === w.wb) e.wk = weekNumberFor(w, e.source);
    });
    KOS.store.save();
    return w;
  }

  /* Refuses by default rather than quietly taking the rows with it: the
     caller has to say it meant to, and the UI says how many it would take. */
  function removeWeek(wb, opts) {
    var s = P();
    var i = s.weeks.findIndex(function (w) { return w.wb === wb; });
    if (i === -1) return { removed: false, entries: 0 };
    var rows = entriesFor(wb);
    if (rows.length && !(opts && opts.cascade)) return { removed: false, entries: rows.length };
    s.weeks.splice(i, 1);
    s.entries = s.entries.filter(function (e) { return e.wb !== wb; });
    KOS.store.save();
    return { removed: true, entries: rows.length };
  }

  /* the tick. Zero Governor traffic, zero study-record writes: this is
     "I did the week's item" (or "I sat that lesson" on a class row), the
     plan's own bookkeeping. */
  function setDone(id, val) {
    /* the Badge Wall re-reads this domain shortly after (roadmap 5.16) */
    if (KOS.achievements) KOS.achievements.touch("organise");
    var e = entryById(id);
    if (!e) return null;
    e.done = !!val;
    e.doneAt = e.done ? Date.now() : null;
    if (e.source === "school") e.sat = e.done ? lessonsOf(e).map(function (l) { return l.text; }) : [];
    KOS.store.save();
    return e;
  }

  /* several plan rows in one save (#328's "Tick them all" and its Undo) */
  function setDoneAll(ids, val) {
    if (KOS.achievements) KOS.achievements.touch("organise");
    ids.forEach(function (id) {
      var e = entryById(id);
      if (e && e.source === "personal") { e.done = !!val; e.doneAt = e.done ? Date.now() : null; }
    });
    KOS.store.save();
  }

  /* one lesson of a class row: "I sat that lesson". A row with one lesson
     (or none listed) is its own lesson. The row's `done` follows — every
     lesson sat — so the row-level reads keep working unchanged. */
  function setLessonSat(id, text, val) {
    var e = entryById(id);
    if (!e) return null;
    var names = lessonsOf(e).map(function (l) { return l.text; });
    if (!names.length) return setDone(id, val);
    var sat = (e.sat || []).filter(function (t) { return t !== text && names.indexOf(t) !== -1; });
    if (val) sat.push(text);
    e.sat = sat;
    var all = names.every(function (t) { return sat.indexOf(t) !== -1; });
    if (all !== !!e.done) { e.done = all; e.doneAt = all ? Date.now() : null; }
    KOS.store.save();
    return e;
  }
  function lessonSat(e, text) {
    return !!e && (lessonsOf(e).length ? (e.sat || []).indexOf(text) !== -1 : !!e.done);
  }

  /* ---------------- the class timetable ----------------
     Which weekdays each subject is taught (ISO weekday, 1 Monday … 7
     Sunday). It dates a class row's lessons: the first lesson falls on the
     first class day of the week, the second on the second, and so on, with
     any lessons beyond the last class day sharing it; a row with a single
     lesson ("supervised coursework, continuing") runs every class day.
     A lesson can be moved to another day (`lessonDays`). Read with a
     default, stored only once edited, so an untouched install writes
     nothing. */
  var TIMETABLE = { compsci: [1, 3, 5], maths: [1, 2, 5], it: [2, 4] };
  function timetable(subject) {
    var t = P().timetable;
    var src = t && typeof t === "object" && Array.isArray(t[subject]) ? t[subject] : TIMETABLE[subject] || [];
    return src.filter(function (d, i, a) { return d >= 1 && d <= 7 && a.indexOf(d) === i; }).sort();
  }
  function setTimetable(subject, days) {
    if (SUBJECTS.indexOf(subject) === -1) return null;
    var s = P();
    s.timetable = (s.timetable && typeof s.timetable === "object") ? s.timetable : {};
    s.timetable[subject] = (Array.isArray(days) ? days : []).map(function (d) { return parseInt(d, 10); })
      .filter(function (d, i, a) { return d >= 1 && d <= 7 && a.indexOf(d) === i; }).sort();
    KOS.store.save();
    return s.timetable[subject].slice();
  }
  /* one class row's lessons, each with the weekdays it falls on and those
     days as dates in the row's week. A row whose detail lists nothing is
     one lesson under its own title. */
  function lessonPlan(e) {
    if (!e || e.source !== "school") return [];
    var ls = lessonsOf(e);
    var whole = !ls.length;
    if (whole) ls = [{ text: e.title, tone: /Mock|Assessment/.test(e.kind) ? "assess" : /NEA/.test(e.kind) ? "nea" : "lesson" }];
    var tt = timetable(e.subject);
    var over = e.lessonDays || {};
    var rowDay = ls.length === 1 && e.day >= 1 && e.day <= 7 ? e.day : null;
    return ls.map(function (l, i) {
      var days = over[l.text] ? [over[l.text]]
        : rowDay ? [rowDay]
        : !tt.length ? []
        : ls.length === 1 ? tt.slice()
        : [tt[Math.min(i, tt.length - 1)]];
      return { text: l.text, tone: l.tone, whole: whole, index: i, moved: !!(over[l.text] || rowDay), days: days,
        dates: days.map(function (d) { return KOS.srs ? KOS.srs.addDays(e.wb, d - 1) : e.wb; }) };
    });
  }
  function setLessonDay(id, text, dow) {
    var e = entryById(id);
    if (!e) return null;
    var map = cleanLessonDays(e.lessonDays);
    var d = parseInt(dow, 10);
    /* back on its timetabled day is no override at all */
    delete map[text];
    var dflt = lessonPlan(Object.assign({}, e, { lessonDays: map })).filter(function (l) { return l.text === text; })[0];
    if (d >= 1 && d <= 7 && !(dflt && dflt.days.length === 1 && dflt.days[0] === d)) map[text] = d;
    e.lessonDays = map;
    KOS.store.save();
    return e;
  }
  /* the class lessons on one date, from the week that date falls in —
     what the Home Today card lists */
  function lessonsOn(dateISO) {
    var w = weekFor(dateISO);
    if (!w || dateISO < w.wb || dateISO > weekEnd(w.wb)) return [];
    var out = [];
    entriesFor(w.wb, null, "school").forEach(function (e) {
      lessonPlan(e).forEach(function (l) {
        if (l.dates.indexOf(dateISO) !== -1) out.push({ entry: e, lesson: l, sat: lessonSat(e, l.text) || (l.whole && !!e.done) });
      });
    });
    var order = { compsci: 0, maths: 1, it: 2 };
    out.sort(function (a, b) { return order[a.entry.subject] - order[b.entry.subject] || a.lesson.index - b.lesson.index; });
    return out;
  }

  /* ---------------- shifting the plan and per-row customisation ----------------
     shiftPlan / shiftPreview / undoShift and the per-row hide, week move,
     reorder and weekday (1C UR-19, U4) are the Pacing page's own: they live
     in js/modules/pacing.js (page-pacing) and join KOS.pacing when it
     loads, using the helpers below (boot budget). */

  /* ---------------- reads ---------------- */
  function weeks() {
    return P().weeks.slice().sort(function (a, b) { return a.wb < b.wb ? -1 : a.wb > b.wb ? 1 : 0; });
  }
  function weekAt(wb) {
    return P().weeks.filter(function (w) { return w.wb === wb; })[0] || null;
  }
  function entries() { return P().entries; }
  /* every row a derived read sees: a hidden row is soft-deleted (84, PR-45) */
  function visible() { return P().entries.filter(function (e) { return !e.hidden; }); }
  function entryById(id) {
    return P().entries.filter(function (e) { return e.id === id; })[0] || null;
  }
  function entriesFor(wb, subject, source, opts) {
    var incH = !!(opts && opts.includeHidden);
    var list = P().entries.map(function (e, idx) { return { e: e, idx: idx }; }).filter(function (x) {
      var e = x.e;
      return e.wb === wb
        && (incH || !e.hidden)
        && (!subject || e.subject === subject)
        && (!source || e.source === source);
    });
    if (list.some(function (x) { return x.e.order != null; })) {
      list.sort(function (a, b) {
        var oa = a.e.order != null ? a.e.order : 1e9 + a.idx;
        var ob = b.e.order != null ? b.e.order : 1e9 + b.idx;
        return oa - ob || a.idx - b.idx;
      });
    }
    return list.map(function (x) { return x.e; });
  }

  /* the week a date falls in: the last week beginning on or before it, and
     the first week for any date before the plan starts. Returns null only
     when there is no plan at all. */
  function weekFor(dateISO) {
    var ws = weeks();
    if (!ws.length) return null;
    var found = null;
    ws.forEach(function (w) { if (w.wb <= dateISO) found = w; });
    return found || ws[0];
  }
  function currentWeek() {
    return weekFor(KOS.srs ? KOS.srs.todayISO() : new Date().toISOString().slice(0, 10));
  }
  function indexOfWb(wb) {
    var ws = weeks();
    for (var i = 0; i < ws.length; i++) if (ws[i].wb === wb) return i;
    return -1;
  }

  /* Derived, never stored: a week with no school and no personal number is
     the school holiday the hub recorded that way, and a mock week is a week
     that actually contains a mock — so neither can drift from the rows. */
  function isBreak(w) { return !!w && w.schoolWk == null && w.personalWk == null; }
  function isMock(w) {
    return !!w && entriesFor(w.wb, null, "school").some(function (e) { return e.kind === "Mock"; });
  }

  /* ---------------- the specification seam ----------------
     hub.js owns the flattened leaf index. Pacing only ever READS it, and
     tolerates its absence (core loads before modules, and the smoke suites
     load pieces on their own). */
  /* the leaf index is KOS.spec (roadmap 1.1), which is core and always
     loaded; the hub's richer leaf object is preferred when the page layer
     is there, because the plan's readers draw its path and content */
  function indexReady(subject) {
    return !!(subject && KOS.spec && KOS.spec.units(subject).length);
  }
  function leafOf(subject, ref) {
    if (!ref || !indexReady(subject)) return null;
    if (KOS.spec.level(subject, ref) !== "leaf") return null;
    return (KOS.hub && KOS.hub.BYREF && KOS.hub.BYREF[subject] && KOS.hub.BYREF[subject][ref])
      || KOS.spec.node(subject, ref);
  }
  function leavesOf(entry) {
    if (!entry) return [];
    return entry.refs.map(function (r) {
      var leaf = leafOf(entry.subject, r);
      return leaf ? { ref: r, title: leaf.title, leaf: leaf } : { ref: r, title: r, leaf: null };
    });
  }

  /* Coverage is a COUNT OF CANONICAL RECORDS, not a second statistic.
     `done` is how many of the linked leaves the study record already marks
     complete and `checks` is how many of their four checks are ticked —
     both read straight off KOS.store.peekProgress, so this surface cannot
     disagree with the topic page it links to. */
  function coverage(entry) {
    var out = { refs: 0, done: 0, started: 0, checks: 0, maxChecks: 0 };
    if (!entry) return out;
    entry.refs.forEach(function (ref) {
      out.refs++;
      out.maxChecks += 4;
      var p = KOS.store.peekProgress(entry.subject, ref);
      if (!p) return;
      if (p.status === "done") out.done++;
      else if (p.status && p.status !== "none") out.started++;
      (p.check || []).forEach(function (c) { if (c) out.checks++; });
    });
    return out;
  }

  /* ---------------- ALIGNMENT ----------------
     For one week and one subject: take the spec points class is teaching,
     and ask when my own plan reaches each of them.

       lead > 0   my plan covered it that many weeks EARLIER  (ahead)
       lead === 0 same week                                   (aligned)
       lead < 0   my plan reaches it that many weeks LATER    (behind)
       unplanned  it is not in my personal curriculum at all

     Every one of those is an assertion about linked leaf refs. A class row
     with no refs (an NEA supervision week, a mock) contributes nothing, and
     a week whose class rows carry no refs at all returns evidence:false so
     the view can say so instead of drawing an empty verdict. */
  function alignment(wb, subject) {
    var out = { evidence: false, classRefs: [], ahead: 0, aligned: 0, behind: 0,
      unplanned: 0, items: [], maxLead: 0 };
    var here = indexOfWb(wb);
    if (here === -1) return out;

    var seen = {};
    entriesFor(wb, subject, "school").forEach(function (e) {
      e.refs.forEach(function (r) { seen[r] = true; });
    });
    out.classRefs = Object.keys(seen);
    if (!out.classRefs.length) return out;
    out.evidence = true;

    out.classRefs.forEach(function (ref) {
      /* the EARLIEST personal week that covers this point — first contact
         is what decides whether class is revisiting or introducing it */
      var best = null, bestIdx = Infinity;
      P().entries.forEach(function (e) {
        if (e.hidden || e.source !== "personal" || e.subject !== subject) return;
        if (e.refs.indexOf(ref) === -1) return;
        var i = indexOfWb(e.wb);
        if (i !== -1 && i < bestIdx) { bestIdx = i; best = e; }
      });
      var leaf = leafOf(subject, ref);
      var item = { ref: ref, title: leaf ? leaf.title : ref, entry: best,
        lead: best ? here - bestIdx : null };
      if (!best) { out.unplanned++; }
      else if (item.lead > 0) { out.ahead++; out.maxLead = Math.max(out.maxLead, item.lead); }
      else if (item.lead === 0) { out.aligned++; }
      else { out.behind++; }
      out.items.push(item);
    });
    return out;
  }

  /* the honest one-liner the view prints under a subject column. Returns
     null when there is nothing to claim — no sentence is better than a
     sentence built out of no evidence. */
  function alignmentLine(a) {
    if (!a || !a.evidence) return null;
    var n = a.classRefs.length;
    if (a.unplanned === n) {
      return "Class is on " + n + " spec point" + (n === 1 ? "" : "s") +
        " your own plan does not schedule.";
    }
    var parts = [];
    if (a.ahead) parts.push(a.ahead + " already covered" + (a.maxLead ? ", up to " + a.maxLead + " week" + (a.maxLead === 1 ? "" : "s") + " ago" : ""));
    if (a.aligned) parts.push(a.aligned + " landing this same week");
    if (a.behind) parts.push(a.behind + " still ahead of you");
    if (a.unplanned) parts.push(a.unplanned + " not in your plan");
    return "Of " + n + " spec point" + (n === 1 ? "" : "s") + " in class: " + parts.join(", ") + ".";
  }

  /* ---------------- THE BRAID ----------------
     The same alignment evidence, but as topology instead of a sentence.

     Each subject is two threads running through the term — what class does,
     and what I do — and every spec point they SHARE is an edge between the
     week my plan reaches it and the week class teaches it. Read as a graph
     that is what a branch is: my plan forks off early, runs its own line,
     and merges back when class arrives at the same point. An edge pointing
     backwards (class first) is the same relationship the other way round.

     Nothing here is new evidence. It is alignment() over every week at
     once, grouped so that one edge can carry several spec points, and it
     is empty — not decorative — when the plan carries no links. */
  function braid() {
    var ws = weeks();
    var out = { weeks: ws, lanes: [] };
    SUBJECTS.forEach(function (sid) {
      var lane = { subject: sid, classAt: {}, mineAt: {}, links: [], unplanned: [], linkedRefs: 0 };
      ws.forEach(function (w) {
        var c = entriesFor(w.wb, sid, "school");
        var m = entriesFor(w.wb, sid, "personal");
        if (c.length) lane.classAt[w.wb] = c.length;
        if (m.length) lane.mineAt[w.wb] = m.length;

        var a = alignment(w.wb, sid);
        if (!a.evidence) return;
        var grouped = {};
        a.items.forEach(function (i) {
          if (!i.entry) {
            lane.unplanned.push({ wb: w.wb, ref: i.ref, title: i.title });
            return;
          }
          lane.linkedRefs++;
          var key = i.entry.wb + "→" + w.wb;
          if (!grouped[key]) {
            grouped[key] = { fromWb: i.entry.wb, toWb: w.wb, lead: i.lead, refs: [] };
          }
          grouped[key].refs.push({ ref: i.ref, title: i.title, entry: i.entry });
        });
        Object.keys(grouped).forEach(function (k) { lane.links.push(grouped[k]); });
      });
      out.lanes.push(lane);
    });
    return out;
  }

  /* ---------------- CARRY-OVER ----------------
     An unticked personal row whose week has ENDED is not finished with:
     it is derived into every later week until it is ticked or moved. The
     row itself never changes weeks (its history is where it was planned),
     which is why this is a read, not a migration — the same rule the
     calendar uses for recurrence (invariant 43). "Ended" is measured
     against today's plan week, so a row from the week we are in is still
     just this week's work, and a future week never carries anything. */
  function weekEnd(wb) { return KOS.srs ? KOS.srs.addDays(wb, 6) : wb; }
  /* #328: a row whose every linked topic is marked complete in the study
     record is finished work: it is not behind and carries nowhere, ticked
     or not. An exam session is a sitting, never finished by its topics. */
  function studied(e) {
    if (!e || e.tag || !e.refs.length) return false;
    var c = coverage(e);
    return c.done === c.refs;
  }
  /* #741, AA-29: a SHIPPED row from a week that ended before the record
     began was never this account's work. The start is derived
     (KOS.sessions.since, today with no evidence), never stored. It is kept
     for the visit and read again when a copy replaces the document (a pull,
     another tab, a restored backup) or the Sample account fills itself
     ("*"), so a page that draws the plan does not depend on the whole session ledger. */
  var began = null;
  function readBegan() { return (began = KOS.sessions && KOS.sessions.since ? KOS.sessions.since() : null); }
  readBegan();
  window.addEventListener("kos-state-replaced", readBegan);
  if (KOS.changes && KOS.changes.on) KOS.changes.on(function (keys, source) { if (source !== "local" || (keys && keys.indexOf("*") !== -1)) readBegan(); });
  function beforeBegan() {
    var d = began ? new Date(began) : new Date(), seed = {};
    var iso = d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
    ((window.KOS_PACING && window.KOS_PACING.entries) || []).forEach(function (e) { if (e && e.id) seed[e.id] = true; });
    return function (e) { return !!seed[e.id] && weekEnd(e.wb) < iso; };
  }
  /* the unticked rows of my plan from weeks that ended before `wb` */
  function unticked(wb, subject) {
    var now = currentWeek();
    var here = indexOfWb(wb);
    if (!now || here === -1) return [];
    var nowIdx = indexOfWb(now.wb), early = beforeBegan();
    return P().entries.filter(function (e) {
      if (e.hidden || e.source !== "personal" || e.done) return false;
      if (subject && e.subject !== subject) return false;
      var from = indexOfWb(e.wb);
      return from !== -1 && from < here && from < nowIdx && !early(e);
    });
  }
  /* those already studied: left out of the count, offered as one tick */
  function studiedOpen(wb) {
    return unticked(wb).concat(entriesFor(wb, null, "personal").filter(function (e) { return !e.done; })).filter(studied);
  }
  function carriedInto(wb, subject) {
    var here = indexOfWb(wb);
    return unticked(wb, subject).filter(function (e) { return !studied(e); }).map(function (e) {
      var from = indexOfWb(e.wb);
      return { entry: e, fromWb: e.wb, weeksLate: here - from };
    }).sort(function (a, b) { return a.fromWb < b.fromWb ? -1 : a.fromWb > b.fromWb ? 1 : 0; });
  }
  /* one week of MY plan in numbers: rows planned there, ticked, still open,
     and what has carried into it from earlier weeks */
  function weekStatus(wb, subject) {
    var rows = entriesFor(wb, subject, "personal");
    var done = rows.filter(function (e) { return e.done; }).length;
    var carried = carriedInto(wb, subject);
    return { planned: rows.length, done: done, open: rows.length - done,
      carried: carried.length, behind: carried.length > 0 };
  }
  /* everything I owe THIS week: the week's own open rows plus what has
     carried in — the list Home ticks through */
  function dueThisWeek() {
    var now = currentWeek();
    if (!now) return { week: null, rows: [], carried: [], done: [] };
    var rows = entriesFor(now.wb, null, "personal");
    return { week: now,
      rows: rows.filter(function (e) { return !e.done; }),
      done: rows.filter(function (e) { return e.done; }),
      carried: carriedInto(now.wb) };
  }

  /* #754: the exam sessions the Exams planner sent (rows tagged
     exam:<assessment>), read onto their day; nothing is copied (147, 149).
     A session's day is its own `day`, else the date its detail opens with
     ("Mon 14 Dec · 45 min · F201"); one with neither belongs to its week.
     sessionsOn(day) → that day's sessions, then the week's undated ones:
     [{entry, date, mins, exam}] */
  function sessionDate(e) {
    var i, d;
    if (e.day) return KOS.srs.addDays(e.wb, e.day - 1);
    var m = /^[A-Z][a-z]{2} (\d{1,2}) [A-Z][a-z]{2}/.exec(e.detail || "");
    if (m) for (i = 0; i < 7; i++) { d = KOS.srs.addDays(e.wb, i); if (+d.slice(8) === +m[1]) return d; }
    return null;
  }
  function sessionsOn(day) {
    var w = weekFor(day);
    if (!w || day < w.wb || day > weekEnd(w.wb)) return [];
    return entriesFor(w.wb, null, "personal").filter(function (e) { return e.tag; }).map(function (e) {
      var m = /(\d+) min\b/.exec(e.detail || "");
      var a = KOS.exams && KOS.exams.get ? KOS.exams.get(e.tag.slice(5)) : null;
      return { entry: e, date: sessionDate(e), mins: m ? +m[1] : null, exam: a, id: e.tag.slice(5) };
    }).filter(function (x) { return x.date ? x.date === day : !x.entry.done; })
      .sort(function (a, b) { return (a.date ? 0 : 1) - (b.date ? 0 : 1); });
  }
  /* "45 min · F201": what stands under a session's title; the time first,
     since a narrow row cuts the end */
  function sessionLine(x) {
    return [x.mins ? x.mins + " min" : null, x.exam ? x.exam.title : null, x.date ? null : "any day this week"].filter(Boolean).join(" · ");
  }

  /* A class row's `detail` is the scheme of work's own list of the week's
     lessons, one per period, separated by semicolons ("Normalisation
     Practice; SQL – Simple Queries; …"). Split it so the week reads as
     lessons rather than one run-on line; a detail with no separators is
     one lesson. Nothing is stored — the row's text is the source. */
  function lessonsOf(entry) {
    var text = str(entry && entry.detail).trim();
    if (!text) return [];
    return text.split(/;\s*|\n+/).map(function (t) {
      return t.trim().replace(/[.\s]+$/, "");
    }).filter(Boolean).map(function (t) {
      var caps = (t.match(/[A-Z]/g) || []).length, letters = (t.match(/[A-Za-z]/g) || []).length;
      var assess = /\b(ASSESSMENT|TEST|MOCK|EXAM)\b/.test(t) || (letters >= 8 && caps / letters > 0.6);
      var nea = /\bNEA\b/.test(t) || /coursework/i.test(t);
      return { text: t, tone: assess ? "assess" : nea ? "nea" : "lesson" };
    });
  }

  /* ---------------- what the plan lends other surfaces ----------------
     Class milestones — a mock, an assessment, an NEA milestone — are dated
     by the week they fall in, so they can stand in the Countdown rail
     beside calendar exams and assignment deadlines. DERIVED from the
     school rows (invariant 44's rule: never written as events). */
  var MILESTONE_KINDS = { "Mock": "Mock", "Assessment": "Assessment", "NEA Milestone": "NEA milestone" };
  /* the day a milestone actually happens: the lesson that IS the
     milestone (an assessment for a Mock/Assessment row, an NEA lesson for
     an NEA one, else the first lesson), on its FIRST class day — a
     "continuing" lesson that runs every class day is a milestone once,
     when it starts, and then lives on Today's lessons only.
     Dated by its week beginning alone, a milestone read "0 days" — today —
     from Monday to Sunday (review after part 2). */
  function milestoneDate(e, today) {
    var plan = lessonPlan(e);
    var want = e.kind === "NEA Milestone" ? "nea" : "assess";
    var l = plan.filter(function (x) { return x.tone === want; })[0] || plan[0];
    if (!l || !l.dates.length) return e.wb < today && weekEnd(e.wb) >= today ? today : e.wb;
    return l.dates[0] >= today ? l.dates[0] : null;
  }
  function classMilestones(subject, limit) {
    var today = KOS.srs ? KOS.srs.todayISO() : new Date().toISOString().slice(0, 10);
    var out = [];
    P().entries.forEach(function (e) {
      if (e.hidden || e.source !== "school" || !MILESTONE_KINDS[e.kind]) return;
      if (subject && e.subject !== subject) return;
      var end = weekEnd(e.wb);
      if (end < today) return;                       /* the week has passed */
      var date = milestoneDate(e, today);
      if (!date) return;                             /* its day has passed */
      var days = Math.max(0, KOS.srs ? KOS.srs.daysBetween(today, date) : 0);
      out.push({ entry: e, days: days, date: date, label: MILESTONE_KINDS[e.kind],
        inWeek: e.wb <= today });
    });
    out.sort(function (a, b) { return a.days - b.days || a.entry.title.localeCompare(b.entry.title); });
    return limit ? out.slice(0, limit) : out;
  }

  /* the week rolled over with work left: one line in the notification
     centre per plan week, never a second one, never a device alert for an
     old week (its moment is the week beginning) */
  function noteRollover() {
    if (!KOS.notify) return false;
    /* decision B8 (design turn 41): nothing from the plan before the first
       open's welcome is answered — it is pushed then */
    if (KOS.welcome && KOS.welcome.pending()) return false;
    var now = currentWeek();
    if (!now) return false;
    readBegan();
    var carried = carriedInto(now.wb);
    if (!carried.length) return false;
    var p = now.wb.split("-");
    return KOS.notify.push({ id: "pace:carry:" + now.wb, kind: "pacing",
      title: carried.length + (carried.length === 1 ? " plan topic" : " plan topics") + " carried over into this week",
      body: "Unticked from earlier weeks — tick them off or move them: " +
        carried.slice(0, 3).map(function (c) { return c.entry.title; }).join(", ") + (carried.length > 3 ? "…" : ""),
      ts: Math.min(Date.now(), Math.max(new Date(+p[0], +p[1] - 1, +p[2], 8, 0, 0, 0).getTime(), began || 0)),
      view: "pacing", arg: now.wb });
  }

  /* per-week load, for the term ribbon. A count of planned rows — a fact
     the cell can be labelled with, not a score. */
  function load(wb) {
    var out = { total: 0, compsci: 0, maths: 0, it: 0, school: 0 };
    entriesFor(wb).forEach(function (e) {
      if (e.source === "school") { out.school++; return; }
      out.total++;
      out[e.subject]++;
    });
    return out;
  }
  function maxLoad() {
    var m = 0;
    weeks().forEach(function (w) { m = Math.max(m, load(w.wb).total); });
    return m;
  }

  /* ---------------- the only writes ----------------
     A note on a week, a note on a row. Both go through save(); neither
     touches the Governor, the session log or the study record. */
  function setWeekNote(wb, text) {
    var w = weekAt(wb);
    if (!w) return null;
    w.note = str(text);
    KOS.store.save();
    return w;
  }
  function setEntryNote(id, text) {
    var e = entryById(id);
    if (!e) return null;
    e.note = str(text);
    KOS.store.save();
    return e;
  }

  KOS.pacing = {
    SCHEMA: SCHEMA,
    /* the page's shift and row edits (js/modules/pacing.js) are written with these */
    _k: { str: str, intOrNull: intOrNull, plusWeek: plusWeek, weekLabel: weekLabel, weekNumberFor: weekNumberFor },
    SUBJECTS: SUBJECTS,
    normalise: normalise,
    normaliseWeek: normaliseWeek,
    ensureSeeded: ensureSeeded,
    state: P,
    weeks: weeks,
    weekAt: weekAt,
    weekFor: weekFor,
    currentWeek: currentWeek,
    indexOfWb: indexOfWb,
    isBreak: isBreak,
    isMock: isMock,
    entries: entries,
    visible: visible,
    entryById: entryById,
    entriesFor: entriesFor,
    leafOf: leafOf,
    leavesOf: leavesOf,
    lessonsOf: lessonsOf,
    setLessonSat: setLessonSat,
    lessonSat: lessonSat,
    lessonPlan: lessonPlan,
    lessonsOn: lessonsOn,
    setLessonDay: setLessonDay,
    timetable: timetable,
    setTimetable: setTimetable,
    TIMETABLE: TIMETABLE,
    coverage: coverage,
    alignment: alignment,
    alignmentLine: alignmentLine,
    braid: braid,
    load: load,
    maxLoad: maxLoad,
    setWeekNote: setWeekNote,
    setEntryNote: setEntryNote,
    setDone: setDone,
    setDoneAll: setDoneAll,
    weekEnd: weekEnd,
    carriedInto: carriedInto,
    studied: studied,
    studiedOpen: studiedOpen,
    sessionsOn: sessionsOn,
    sessionLine: sessionLine,
    weekStatus: weekStatus,
    dueThisWeek: dueThisWeek,
    classMilestones: classMilestones,
    noteRollover: noteRollover,
    addEntry: addEntry,
    updateEntry: updateEntry,
    removeEntry: removeEntry,
    addWeek: addWeek,
    updateWeek: updateWeek,
    removeWeek: removeWeek
  };
})();
