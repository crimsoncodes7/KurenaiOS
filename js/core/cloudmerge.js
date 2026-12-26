/* Kurenai OS — core/cloudmerge.js
   The three-way merge for the synced state document (invariant 33):
   reconcile two devices' edits instead of last-save-wins or asking.

   merge(base, local, remote): BASE is the last document both sides agreed
   on. Each leaf changed on one side only takes that side; changed
   identically is the same; changed differently, a rule decides:

   - RECORD ARRAYS (sessions, events, reminders, assignments, cards …)
     merge BY ID: both sides' additions survive, a deletion on either side
     wins, a record edited on both merges field by field with the later
     `updatedAt` breaking ties. Ids are per-device counters, so a collision
     (same id, absent from base, different origin) re-keys the LOCAL record
     and rewrites every reference first (invariant 33a).
   - ADDITIVE COUNTERS (gold, XP, HP): base + Δlocal + Δremote.
   - SETS (owned cosmetics) union; KEYED MAPS (progress, srs …) per key.
   - Any other leaf: an edit war goes local, unless the enclosing record
     says the remote edit is newer.

   NO BASE (a first link where both hold data): records union (de-duplicated
   by id and origin), counters take the larger, and leaf conflicts go to
   the richer document (more sessions).

   PURE: plain JSON in and out; cloudsync.js owns when it runs.          */
(function () {
  "use strict";
  window.KOS = window.KOS || {};

  /* ---------------- the schema the merge knows about ---------------- */
  /* Record arrays keyed by `id` (or another field), the counter they mint
     from, and every place that counter's ids are referenced. `refs` are
     rewritten when a colliding local record is re-keyed. */
  var RECORDS = [
    { path: "sessions", id: "id", counter: null, sortBy: "ts", cap: 2000,
      refs: [{ kind: "deep", path: "sessions", field: "metrics.reverses" }] },   /* an Undo's correction (DI-28) */
    { path: "custom.cards", id: "id", counter: "custom.nextId",
      refs: [{ kind: "mapKey", path: "srs", fmt: function (id) { return "u" + id; } },
             /* the Error Log entry a mistake was turned into a card from (U7) */
             { kind: "field", path: "errorLog.items", field: "cardId" },
             { kind: "deep", path: "outside.runs", map: true, list: "made", field: "cardId" }] },   /* what an outside answer made (170) */
    { path: "custom.quizzes", id: "id", counter: "custom.nextId" },
    /* DI-07: EVERY place an id is stored is listed here. A re-keyed record
       whose references were not rewritten left its goal, its exam link, its
       Focus minutes and its Daily Review pick pointing at the OTHER
       device's record that kept the id. `deep` reaches a nested field
       (`map`: the path is a keyed map of records; `one`: a single record;
       `list`: an array inside each record); `review` is the Daily Review's
       own refs ({kind, id} in a day's three and first task, and the
       triage map's "kind:id" keys). */
    { path: "calendar.events", id: "id", counter: "calendar.nextId",
      refs: [{ kind: "notified", path: "calendar.notified" },
        { kind: "deep", path: "goals.items", field: "links.eventId" },
        { kind: "deep", path: "sessions", field: "metrics.eventId" },
        { kind: "deep", path: "focus.active", one: true, field: "eventId" },
        { kind: "deep", path: "focus.handoff", one: true, field: "snap.eventId" },
        { kind: "deep", path: "exams.assessments", map: true, field: "links.calendarId" },
        { kind: "deep", path: "outside.runs", map: true, list: "made", field: "eventId" },
        { kind: "review", path: "dayReview.days", name: "event" }] },
    { path: "assignments.items", id: "id", counter: "assignments.nextId",
      refs: [{ kind: "field", path: "calendar.events", field: "assignmentId" },
        { kind: "deep", path: "goals.items", field: "links.assignmentId" },
        { kind: "deep", path: "exams.assessments", map: true, field: "links.assignmentId" },
        { kind: "deep", path: "sessions", field: "metrics.assignmentId" },
        { kind: "deep", path: "sessions", list: "metrics.segments", field: "assignmentId" },
        { kind: "deep", path: "focus.active", one: true, field: "assignmentId" },
        { kind: "deep", path: "focus.active", one: true, list: "segs", field: "assignmentId" },
        { kind: "deep", path: "focus.handoff", one: true, field: "snap.assignmentId" },
        { kind: "deep", path: "focus.handoff", one: true, list: "snap.segs", field: "assignmentId" },
        { kind: "deep", path: "outside.runs", map: true, field: "assignmentId" },
        { kind: "deep", path: "outside.runs", map: true, list: "made", field: "assignmentId" },
        { kind: "review", path: "dayReview.days", name: "assignment" }] },
    { path: "reminders.items", id: "id", counter: "reminders.nextId",
      refs: [{ kind: "review", path: "dayReview.days", name: "reminder" },
        { kind: "deep", path: "outside.runs", map: true, list: "made", field: "reminderId" }] },
    { path: "reminders.lists", id: "id", counter: "reminders.nextId",
      refs: [{ kind: "field", path: "reminders.items", field: "listId" }] },
    { path: "tracker.entries", id: "id", counter: "tracker.nextId" },
    { path: "resources.items", id: "id", counter: "resources.nextId" },
    { path: "wishlist.items", id: "id", counter: "wishlist.nextId" },
    { path: "wishlist.budget.history", id: "month" },
    { path: "goals.items", id: "id", counter: "goals.nextId",
      refs: [{ kind: "mapKey", path: "goals.completionLedger", fmt: function (id) { return String(id); } },
        { kind: "deep", path: "outside.runs", map: true, field: "goalId" },
        { kind: "deep", path: "outside.runs", map: true, list: "made", field: "goalId" }] },
    { path: "pacing.weeks", id: "wb" },
    { path: "pacing.entries", id: "id", counter: "pacing.nextId", prefix: "p",
      refs: [{ kind: "review", path: "dayReview.days", name: "plan" },
        { kind: "deep", path: "outside.runs", map: true, list: "made", field: "planId" }] },
    { path: "notify.items", id: "id", sortBy: "ts", cap: 200 },   // natural string ids (kind:record:occurrence)
    { path: "assistant.schedules", id: "id" },                    // random string ids (core/aischedule.js)
    /* Money (roadmap 5.4): random or fixed string ids, never a counter, so
       nothing is ever re-keyed — transactions in IndexedDB point at them */
    { path: "money.categories", id: "id" },
    { path: "money.rules", id: "id" },
    { path: "money.pots", id: "id" },
    { path: "money.imports", id: "id" },
    { path: "todo.manual", id: "id", counter: "todo.nextId" },
    { path: "todo.habits", id: "id", counter: "todo.nextId" },
    /* Routines (roadmap 5.10): random string ids, never re-keyed; the log
       (routines.log) is a keyed map and merges per day and per step */
    { path: "routines.items", id: "id" },
    { path: "errorLog.items", id: "id" },
    { path: "oop.classes", id: "id", counter: "oop.nextId",
      refs: [{ kind: "field", path: "oop.links", field: "child" },
             { kind: "field", path: "oop.links", field: "parent" }] }
  ];
  var ADDITIVE = {
    "governor.hp": { min: 0, max: 100 },
    "governor.gold": { min: 0 },
    "governor.xp": { min: 0 }
  };
  var SETS = { "governor.owned": true };
  /* record FIELDS that are sets wherever they appear: `refs`, the "sid:ref"
     topic links on assignments, events, papers, sessions and plan rows
     (roadmap 1.1). A link added on one device and another removed on the
     other both survive; the whole list is never one side's leaf. These are
     spec keys, not record ids, so they need no entry in RECORDS[].refs —
     re-keying a record never rewrites them. An assessment's scope picks
     (`include`, `exclude`, roadmap 5.8) are the same kind of link. */
  /* an assignment's work-on days (roadmap 5.10) are a set the same way */
  var SET_FIELDS = { refs: true, include: true, exclude: true, workOn: true,
    /* a reminder's completion history (epoch ms): two devices completing
       it both keep their entry (RC21, PR-27) */
    completions: true, mistakeTypes: true };
  /* ORDERED lists merge whole: a changed list on both sides is one leaf
     (the enclosing record's rule decides, else local), never element-wise —
     merging an ordering position by position can double one item and lose
     another. Paths are prefixes: the Shrine's tie orders (roadmap 1.5), the
     fitted FSRS parameters (one fit's 21 numbers) and the Wall's showcase (DI-31). */
  var ATOMIC_PREFIX = ["media.shrine.order.", "srsCfg.fit.w", "achievements.showcase"];
  /* a Japanese facet (state.japanese.facets["<item>|<skill>"]) is one memory state — stability,
     difficulty and due belong together. Changed on both devices, the one reviewed more recently
     wins whole (a tie goes local), so two devices never mix one facet's numbers (invariant 113). */
  /* a Mind concept card (state.mind.cards["<concept>:<i>"], roadmap 5.9) is the same: one FSRS
     memory, merged whole by the later review. A position's versions are a keyed map, so two
     devices' revisions both survive (invariant 138). */
  /* CARBON-1-3: a flashcard's or a question's schedule (state.srs[key]; a key
     holds dots, "compsci:4.1.1.7:10") and a Code card's (state.code.cards[id])
     are the same one FSRS memory: field by field, a Mac review and an iPad
     review mixed one card's stability with the other's due (invariant 111). */
  var FACET_PATH = /^(?:(?:japanese\.facets|mind\.cards|code\.cards)\.[^.]+|srs\..+)$/;
  /* Mind's evidence is words and the ticks that mark THEM: field by field, one device's long
     explain-back and the other's ticks made a rung neither had earned (invariant 137). An
     explain-back and a judged case merge whole, the later one, and a judgement keeps `heldAt`,
     the time its bar was first met, from either side. A scenario's answer that counts for Apply
     is never lost to a miss elsewhere; else one that was right, else the later, and of two that
     do not count the LATER time stays, so a miss today still holds Apply until tomorrow. A
     checkpoint's synthesis keeps every tick earned (its record is the best of every attempt)
     beside the longer text, whichever side is local. */
  var MIND_WORDS = /^mind\.(?:explains\..+|climb\..+\.judge)$/, MIND_ANSWER = /^mind\.(?:lessons\..+\.check|climb\..+\.apply|checkpoints\..+\.answers)\.\d+$/, MIND_SYNTH = /^mind\.checkpoints\.[^.]+\.synth$/;
  function synthMerge(l, r) {
    function text(s) { return (Array.isArray(s.bullets) ? s.bullets : []).join(" "); }
    var a = text(l), b = text(r), win = clone(b.length > a.length || (b.length === a.length && b > a) ? r : l);
    win.ticks = Object.assign({}, isPlain(l.ticks) ? l.ticks : {}, isPlain(r.ticks) ? r.ticks : {});
    return win;
  }
  function mindMerge(l, r, answer, preferRemote) {
    function rank(a) { return a.ok ? (a.apply !== false ? 2 : 1) : 0; }
    var d = answer ? rank(r) - rank(l) : 0;
    if (!d) d = (+r.at || 0) - (+l.at || 0);
    var win = d > 0 || (!d && preferRemote) ? r : l;
    if (answer) {
      var late = Math.max(+l.at || 0, +r.at || 0);
      if (rank(win) < 2 && late > (+win.at || 0)) { win = clone(win); win.at = late; }
      return win;
    }
    if (!l.heldAt && !r.heldAt) return win;
    win = clone(win); win.heldAt = Math.min(l.heldAt || Infinity, r.heldAt || Infinity);
    return win;
  }
  /* a picture you chose (state.visuals["hero.anime"], KOS.visualPicks, invariant 30a): the file, the
     crop and the title belong together, so the later choice wins whole; a tie falls the same way on
     every device. A removal is a record too (`off`), so it is never undone by an older pick. */
  var VISUAL_PATH = /^visuals\..+$/;
  function visualMerge(l, r) {
    function text(v) { return JSON.stringify(Object.keys(v).sort().map(function (k) { return [k, v[k]]; })); }
    var d = stamp(r) - stamp(l);
    return d > 0 || (!d && text(r) > text(l)) ? r : l;
  }
  /* an earned badge (state.achievements.earned[id], roadmap 5.16) and a month
     of the ledger's rollup (state.achievements.months[m]) only ever go UP
     (invariant 162): merged field by field, numbers by the larger — times
     (`at` and a tier's time in `t`) by the EARLIER — so no device can take
     back a tier the other earned, or shrink a month the other counted. */
  var MONO_PATH = /^achievements\.(earned|months)\.[^.]+$/;
  function monoMerge(l, r, earliest) {
    var out = {};
    Object.keys(l).concat(Object.keys(r)).forEach(function (k) {
      if (Object.prototype.hasOwnProperty.call(out, k)) return;
      var a = l[k], b = r[k];
      if (a === undefined) { out[k] = b; return; }
      if (b === undefined) { out[k] = a; return; }
      if (isPlain(a) && isPlain(b)) { out[k] = monoMerge(a, b, k === "t" || earliest); return; }
      if (typeof a === "number" && typeof b === "number") { out[k] = (earliest || k === "at") ? Math.min(a, b) : Math.max(a, b); return; }
      out[k] = a;
    });
    return out;
  }
  /* a Focus session put down for another device (state.focus.handoff, invariant 33b): one
     value, taken by removing it. Taken on either side it is gone; two devices that each put one
     down while neither had heard of the other keep BOTH, the older first and the newer behind it
     (`next`), so no work is lost. */
  function handoffMerge(b, l, r) {
    function chain(h) { var out = []; for (; isPlain(h) && h.id; h = h.next) out.push(h); return out; }
    function lacks(list) { return function (h) { return !list.some(function (x) { return x.id === h.id; }); }; }
    var B = chain(b), L = chain(l), R = chain(r), newHere = lacks(B);
    return L.filter(function (h) { return newHere(h) || !lacks(R)(h); })
      .concat(R.filter(function (h) { return newHere(h) && lacks(L)(h); }))
      .sort(function (x, y) { return y.at - x.at || (y.id > x.id ? 1 : -1); })
      .reduce(function (rest, h) { h = clone(h); if (rest) h.next = rest; else delete h.next; return h; }, null);
  }
  /* ONE FOCUS SESSION, PAID ONCE (invariant 33b): two devices (or tabs) that both ended the same
     session (`metrics.fid`), neither having seen the other's entry, keep the longer one; the
     other goes, and what it paid goes with it from its own side's gold, XP and HP. Every device
     that merges the pair chooses the same one. Needs the common ancestor: only against it are
     the counters sums. */
  function foldSameSession(B, L, R) {
    if (!B || !Array.isArray(L.sessions) || !Array.isArray(R.sessions)) return;
    var agreed = {}, theirs = {};
    (B.sessions || []).forEach(function (e) { if (e) agreed[String(e.id)] = true; });
    function fid(e) { return isPlain(e) && !agreed[String(e.id)] && isPlain(e.metrics) && e.metrics.fid; }
    R.sessions.forEach(function (e) { if (fid(e)) theirs[fid(e)] = e; });
    function drop(doc, e) {
      var g = doc.governor, a = e.award || {};
      doc.sessions.splice(doc.sessions.indexOf(e), 1);
      ["gold", "xp", "hp"].forEach(function (k) { if (isPlain(g) && typeof g[k] === "number") g[k] -= a[k] || 0; });
    }
    L.sessions.slice().forEach(function (e) {
      var o = fid(e) && theirs[fid(e)];
      if (!o || o.id === e.id) return;
      var d = (e.dur || 0) - (o.dur || 0) || (o.ts || 0) - (e.ts || 0);
      if (d > 0) drop(R, o); else drop(L, e);
    });
  }
  function isAtomic(path) {
    if (typeof path !== "string") return false;
    for (var i = 0; i < ATOMIC_PREFIX.length; i++) if (path.indexOf(ATOMIC_PREFIX[i]) === 0) return true;
    return false;
  }
  function mergeSet(b, l, r) {
    var bs = Array.isArray(b) ? b : [];
    var gone = {};
    bs.forEach(function (x) { if (l.indexOf(x) === -1 || r.indexOf(x) === -1) gone[String(x)] = true; });
    var outSet = [];
    l.concat(r).forEach(function (x) {
      if (gone[String(x)] || outSet.indexOf(x) !== -1) return;
      outSet.push(x);
    });
    return outSet;
  }
  var MIN = { "created": true };

  var RECORD_BY_PATH = {};
  RECORDS.forEach(function (r) { RECORD_BY_PATH[r.path] = r; });
  var COUNTER_PATHS = {};
  RECORDS.forEach(function (r) { if (r.counter) COUNTER_PATHS[r.counter] = true; });

  /* ---------------- small utilities ---------------- */
  function isPlain(v) { return v !== null && typeof v === "object" && !Array.isArray(v); }
  function clone(v) { return v === undefined ? undefined : JSON.parse(JSON.stringify(v)); }
  function deepEqual(a, b) {
    if (a === b) return true;
    if (typeof a !== typeof b || a === null || b === null) return false;
    if (typeof a !== "object") return a !== a && b !== b;   // NaN
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    if (Array.isArray(a)) {
      if (a.length !== b.length) return false;
      for (var i = 0; i < a.length; i++) if (!deepEqual(a[i], b[i])) return false;
      return true;
    }
    var ka = Object.keys(a), kb = Object.keys(b);
    if (ka.length !== kb.length) return false;
    for (var j = 0; j < ka.length; j++) {
      if (!Object.prototype.hasOwnProperty.call(b, ka[j])) return false;
      if (!deepEqual(a[ka[j]], b[ka[j]])) return false;
    }
    return true;
  }
  function pathGet(obj, path) {
    var cur = obj, parts = path.split(".");
    for (var i = 0; i < parts.length; i++) {
      if (!isPlain(cur)) return undefined;
      cur = cur[parts[i]];
    }
    return cur;
  }
  function pathSet(obj, path, val) {
    var cur = obj, parts = path.split(".");
    for (var i = 0; i < parts.length - 1; i++) {
      if (!isPlain(cur[parts[i]])) cur[parts[i]] = {};
      cur = cur[parts[i]];
    }
    cur[parts[parts.length - 1]] = val;
  }
  function isRecordArray(arr) {
    if (!Array.isArray(arr) || !arr.length) return false;
    var seen = {};
    for (var i = 0; i < arr.length; i++) {
      var r = arr[i];
      if (!isPlain(r) || r.id === undefined || r.id === null) return false;
      if (seen[String(r.id)]) return false;
      seen[String(r.id)] = true;
    }
    return true;
  }
  function allPrimitive(arr) {
    for (var i = 0; i < arr.length; i++) if (arr[i] !== null && typeof arr[i] === "object") return false;
    return true;
  }
  function numericId(id, prefix) {
    if (typeof id === "number") return isFinite(id) ? id : 0;
    var s = String(id);
    if (prefix && s.indexOf(prefix) === 0) s = s.slice(prefix.length);
    var n = parseInt(s, 10);
    return isFinite(n) ? n : 0;
  }
  function stamp(rec) {
    var n = rec && rec.updatedAt;
    return typeof n === "number" && isFinite(n) ? n : 0;
  }

  /* Two records carrying the same id, neither known to the base: the same
     record seen twice, or two different records that happened to mint the
     same counter value on two devices? A millisecond creation stamp
     settles it outright; otherwise a coarse date plus how much of the
     rest of the record agrees. */
  var PRECISE = ["ts", "created", "createdAt", "addedAt", "added"];
  var NAMES = ["title", "name", "q", "text", "topic"];
  /* creation stamps: two rows whose stamps differ are two records; two rows
     with the same (non-empty) stamps are one */
  function stampsDiffer(a, b) {
    for (var i = 0; i < PRECISE.length; i++) {
      var f = PRECISE[i];
      if (a[f] != null && b[f] != null && a[f] !== b[f]) return true;
    }
    return false;
  }
  function sameStamps(a, b) {
    var any = false;
    for (var i = 0; i < PRECISE.length; i++) {
      var f = PRECISE[i];
      if (a[f] == null && b[f] == null) continue;
      if (a[f] !== b[f]) return false;
      any = true;
    }
    return any;
  }
  function sameOrigin(a, b) {
    for (var i = 0; i < PRECISE.length; i++) {
      var f = PRECISE[i], x = a[f], y = b[f];
      if (typeof x === "number" && typeof y === "number" && x > 1e12 && y > 1e12) return x === y;
    }
    for (var j = 0; j < PRECISE.length; j++) {
      var g = PRECISE[j];
      if (a[g] != null && b[g] != null && a[g] !== b[g]) return false;
    }
    /* the same day and the same words: the same thing */
    for (var n = 0; n < NAMES.length; n++) {
      var nf = NAMES[n];
      if (a[nf] != null && b[nf] != null) return a[nf] === b[nf];
    }
    var keys = {}, same = 0, total = 0;
    Object.keys(a).concat(Object.keys(b)).forEach(function (k) { keys[k] = true; });
    Object.keys(keys).forEach(function (k) {
      if (k === "id" || k === "updatedAt") return;
      var x = a[k], y = b[k];
      if (x !== null && typeof x === "object") return;
      if (y !== null && typeof y === "object") return;
      total++;
      if (x === y) same++;
    });
    return total === 0 || same / total >= 0.6;
  }

  /* ---------------- collision re-keying ---------------- */
  function maxIdIn(arr, prefix) {
    var m = 0;
    (arr || []).forEach(function (r) {
      if (!isPlain(r)) return;
      m = Math.max(m, numericId(r.id, prefix));
      ["subtasks", "subs"].forEach(function (sub) {
        if (Array.isArray(r[sub])) r[sub].forEach(function (s) { if (isPlain(s)) m = Math.max(m, numericId(s.id, prefix)); });
      });
    });
    return m;
  }
  function rewriteRefs(doc, spec, oldId, newId) {
    (spec.refs || []).forEach(function (ref) {
      var target = pathGet(doc, ref.path);
      if (ref.kind === "field" && Array.isArray(target)) {
        target.forEach(function (r) { if (isPlain(r) && r[ref.field] === oldId) r[ref.field] = newId; });
      } else if (ref.kind === "mapKey" && isPlain(target)) {
        var from = ref.fmt(oldId), to = ref.fmt(newId);
        if (Object.prototype.hasOwnProperty.call(target, from)) {
          target[to] = target[from];
          delete target[from];
        }
      } else if (ref.kind === "deep") {
        var recs = Array.isArray(target) ? target
          : ref.map && isPlain(target) ? Object.keys(target).map(function (k) { return target[k]; })
          : ref.one && isPlain(target) ? [target] : [];
        var parts = ref.field.split("."), leaf = parts[parts.length - 1];
        recs.forEach(function (r) {
          if (!isPlain(r)) return;
          var hosts = ref.list ? pathGet(r, ref.list) : [parts.length > 1 ? pathGet(r, parts.slice(0, -1).join(".")) : r];
          if (!Array.isArray(hosts)) return;
          hosts.forEach(function (h) { if (isPlain(h) && h[leaf] === oldId) h[leaf] = newId; });
        });
      } else if (ref.kind === "review") {
        var days = target;
        if (!isPlain(days)) return;
        var hit = function (x) { if (isPlain(x) && x.kind === ref.name && String(x.id) === String(oldId)) x.id = newId; };
        Object.keys(days).forEach(function (d) {
          var rec = days[d];
          if (!isPlain(rec)) return;
          Object.keys(rec).forEach(function (slot) {
            var r = rec[slot];
            if (!isPlain(r)) return;
            if (Array.isArray(r.three)) r.three.forEach(hit);
            hit(r.first);
            if (isPlain(r.tomorrow)) hit(r.tomorrow.first);
            if (isPlain(r.triaged)) {
              var from = ref.name + ":" + oldId, to = ref.name + ":" + newId;
              if (Object.prototype.hasOwnProperty.call(r.triaged, from)) { r.triaged[to] = r.triaged[from]; delete r.triaged[from]; }
            }
          });
        });
      } else if (ref.kind === "notified" && isPlain(target)) {
        Object.keys(target).forEach(function (k) {
          var parts = k.split("|");
          if (parts.length >= 2 && parts[1] === String(oldId)) {
            parts[1] = String(newId);
            target[parts.join("|")] = target[k];
            delete target[k];
          }
        });
      }
    });
  }
  /* Give every colliding LOCAL record a fresh id before the merge sees it.
     Returns the number of records re-keyed. Mutates `local` only. Each
     rename is pushed to `renames` ({path, id, from, to}) so the store can
     move the LIVE object to its new id before it takes the merged document
     in (December audit SY-38): an editor holding the record then saves its
     own record, not the other device's that took the old id. */
  function rekeyCollisions(base, local, remote, renames) {
    var renamed = 0;
    /* fresh ids come from the counter's whole family, so a counter shared
       by two arrays (reminder items and lists) never hands out a number
       either of them, or either side, already holds */
    var ceiling = {};
    function ceilingFor(spec) {
      var key = spec.counter || spec.path;
      if (ceiling[key] !== undefined) return ceiling[key];
      var m = 0;
      RECORDS.forEach(function (s) {
        if ((s.counter || s.path) !== key) return;
        [base, local, remote].forEach(function (doc) {
          m = Math.max(m, maxIdIn(pathGet(doc, s.path), s.prefix));
        });
      });
      if (spec.counter) {
        [base, local, remote].forEach(function (doc) {
          var n = pathGet(doc, spec.counter);
          if (typeof n === "number" && isFinite(n)) m = Math.max(m, n - 1);
        });
      }
      ceiling[key] = m;
      return m;
    }
    /* MOVED: another tab or device already re-keyed this device's record and
       its document is the remote one — the remote holds a DIFFERENT record
       (another creation stamp) under the id, and ours under a new id. Our
       copy and the base's follow it to that id first, so this side's
       changes merge into our record, never into the other device's
       (December audit SY-38, Carbon's two-tab case). */
    RECORDS.forEach(function (spec) {
      if (!spec.counter && spec.path !== "sessions") return;
      var L = pathGet(local, spec.path), R = pathGet(remote, spec.path), B = pathGet(base, spec.path);
      if (!Array.isArray(L) || !Array.isArray(R) || !Array.isArray(B) || !L.length || !R.length) return;
      var inR = {}, inB = {};
      R.forEach(function (r) { if (isPlain(r)) inR[String(r[spec.id])] = r; });
      B.forEach(function (r) { if (isPlain(r)) inB[String(r[spec.id])] = r; });
      L.forEach(function (rec) {
        if (!isPlain(rec)) return;
        var k = String(rec[spec.id]), b = inB[k], r = inR[k];
        if (!b || !r || !stampsDiffer(b, r) || !sameStamps(rec, b)) return;
        var moved = null;
        for (var i = 0; i < R.length; i++) {
          if (isPlain(R[i]) && String(R[i][spec.id]) !== k && sameStamps(R[i], b)) { moved = R[i]; break; }
        }
        if (!moved) return;
        var oldId = rec[spec.id], newId = moved[spec.id];
        rec[spec.id] = newId; rewriteRefs(local, spec, oldId, newId);
        b[spec.id] = newId; rewriteRefs(base, spec, oldId, newId);
        if (renames) renames.push({ path: spec.path, id: spec.id, from: oldId, to: newId });
        renamed++;
      });
    });
    RECORDS.forEach(function (spec) {
      if (!spec.counter && spec.path !== "sessions") return;   // keyed by a natural key
      var L = pathGet(local, spec.path), R = pathGet(remote, spec.path), B = pathGet(base, spec.path);
      if (!Array.isArray(L) || !Array.isArray(R) || !L.length || !R.length) return;
      var inR = {}, inB = {};
      R.forEach(function (r) { if (isPlain(r)) inR[String(r[spec.id])] = r; });
      (B || []).forEach(function (r) { if (isPlain(r)) inB[String(r[spec.id])] = true; });
      L.forEach(function (rec) {
        if (!isPlain(rec)) return;
        var k = String(rec[spec.id]);
        if (!inR[k] || inB[k]) return;
        if (deepEqual(rec, inR[k]) || sameOrigin(rec, inR[k])) return;
        var next = ceilingFor(spec) + 1;
        ceiling[spec.counter || spec.path] = next;
        var oldId = rec[spec.id];
        var newId = spec.prefix ? spec.prefix + next : next;
        rec[spec.id] = newId;
        if (renames) renames.push({ path: spec.path, id: spec.id, from: oldId, to: newId });
        rewriteRefs(local, spec, oldId, newId);
        if (spec.counter) {
          var cur = pathGet(local, spec.counter);
          if (typeof cur !== "number" || cur <= next) pathSet(local, spec.counter, next + 1);
        }
        renamed++;
      });
    });
    return renamed;
  }

  /* ---------------- the record-array merge ---------------- */
  function mergeRecords(B, L, R, spec, ctx) {
    var idf = spec.id;
    var bIdx = {}, lIdx = {}, rIdx = {};
    (B || []).forEach(function (r) { if (isPlain(r)) bIdx[String(r[idf])] = r; });
    L.forEach(function (r) { if (isPlain(r)) lIdx[String(r[idf])] = r; });
    R.forEach(function (r) { if (isPlain(r)) rIdx[String(r[idf])] = r; });
    var out = [];
    L.forEach(function (l) {
      if (!isPlain(l)) { out.push(l); return; }
      var k = String(l[idf]);
      var r = rIdx[k], b = bIdx[k];
      if (r) {
        /* the same record on both sides: a later updatedAt names the side
           that wins a same-field edit war inside it */
        var sub = { preferRemote: ctx.preferRemote, stats: ctx.stats };
        var sl = stamp(l), sr = stamp(r);
        if (sl && sr && sl !== sr) sub.preferRemote = sr > sl;
        out.push(mergeValue(b, l, r, sub, null));
      } else if (b) {
        /* remote deleted it — a deletion wins over an edit */
        ctx.stats.deleted++;
      } else {
        out.push(l);                       // local addition
        ctx.stats.added++;
      }
    });
    R.forEach(function (r) {
      if (!isPlain(r)) return;
      var k = String(r[idf]);
      if (lIdx[k]) return;
      if (bIdx[k]) { ctx.stats.deleted++; return; }   // local deleted it
      out.push(r);                         // remote addition
      ctx.stats.added++;
    });
    if (spec.sortBy) {
      var f = spec.sortBy;
      out = out.map(function (r, i) { return [r, i]; })
        .sort(function (a, b) {
          var d = ((a[0] && a[0][f]) || 0) - ((b[0] && b[0][f]) || 0);
          return d || a[1] - b[1];
        })
        .map(function (p) { return p[0]; });
    }
    if (spec.cap && out.length > spec.cap) out.splice(0, out.length - spec.cap);
    return out;
  }

  /* the document, or an object on the way to an ADDITIVE counter */
  function holdsAdditive(path) {
    if (path === "") return true;
    if (typeof path !== "string") return false;
    for (var k in ADDITIVE) if (k.indexOf(path + ".") === 0) return true;
    return false;
  }

  /* ---------------- the generic three-way merge ---------------- */
  function mergeValue(b, l, r, ctx, path) {
    var hasBase = b !== undefined;
    /* two TABS that each earned the same amount (store.js, RC5): equal is
       not "the same change" for a counter. Only the tab merge asks for this
       (opts.sumEqual), and merge() grants it only when EACH side logged
       sessions the other does not hold: the same change made in both tabs
       (one cloud document applied by each, the day's HP drain run by each)
       brings the same sessions or none, and is one change. */
    if (ctx.sumEqual && hasBase && path !== null && ADDITIVE[path] && typeof l === "number" && typeof r === "number" &&
        typeof b === "number" && l === r && l !== b) {
      var ar = ADDITIVE[path], av = b + (l - b) + (r - b);
      if (ar.min !== undefined) av = Math.max(ar.min, av);
      if (ar.max !== undefined) av = Math.min(ar.max, av);
      return av;
    }
    if (deepEqual(l, r) && !(ctx.sumEqual && hasBase && holdsAdditive(path) && isPlain(l) && !deepEqual(l, b))) return l;
    if (hasBase && deepEqual(l, b)) return r;      // only remote moved
    if (hasBase && deepEqual(r, b)) return l;      // only local moved

    /* schema-aware paths first */
    if (path !== null) {
      /* one catch-up plan, whole (invariant 111d): changed on both sides, or
         with no ancestor, a plan beats none and the later one beats the other,
         the same answer on either device */
      if (path === "catchup") {
        ctx.stats.conflicts++;
        if (!isPlain(l) || !isPlain(r)) return isPlain(l) ? l : r;
        return String(l.start) + String(l.end) >= String(r.start) + String(r.end) ? l : r;
      }
      if (path === "focus.handoff") return handoffMerge(b, l, r);
      /* who picked a session up: two at once, the one the cloud heard first */
      if (path === "focus.taken") return r;
      if (ADDITIVE[path] && typeof l === "number" && typeof r === "number") {
        var rule = ADDITIVE[path];
        var v = (hasBase && typeof b === "number") ? b + (l - b) + (r - b) : Math.max(l, r);
        if (rule.min !== undefined) v = Math.max(rule.min, v);
        if (rule.max !== undefined) v = Math.min(rule.max, v);
        return v;
      }
      if (SETS[path] && Array.isArray(l) && Array.isArray(r)) return mergeSet(b, l, r);
      if (MIN[path] && typeof l === "number" && typeof r === "number") return Math.min(l, r);
      if (COUNTER_PATHS[path] && typeof l === "number" && typeof r === "number") return Math.max(l, r);
      if (RECORD_BY_PATH[path] && Array.isArray(l) && Array.isArray(r)) {
        return mergeRecords(Array.isArray(b) ? b : null, l, r, RECORD_BY_PATH[path], ctx);
      }
    }

    if (typeof path === "string" && MONO_PATH.test(path) && isPlain(l) && isPlain(r)) return monoMerge(l, r, false);
    if (typeof path === "string" && FACET_PATH.test(path) && isPlain(l) && isPlain(r)) {
      ctx.stats.conflicts++;
      return String(r.last || "") > String(l.last || "") ? r : l;
    }
    if (typeof path === "string" && VISUAL_PATH.test(path) && isPlain(l) && isPlain(r)) { ctx.stats.conflicts++; return visualMerge(l, r); }
    if (typeof path === "string" && isPlain(l) && isPlain(r) && MIND_SYNTH.test(path)) return synthMerge(l, r);
    if (typeof path === "string" && isPlain(l) && isPlain(r) && (MIND_WORDS.test(path) || MIND_ANSWER.test(path))) {
      ctx.stats.conflicts++;
      return mindMerge(l, r, MIND_ANSWER.test(path), ctx.preferRemote);
    }
    if (isPlain(l) && isPlain(r)) {
      var bb = isPlain(b) ? b : null;
      var out = {}, keys = {};
      Object.keys(l).forEach(function (k) { keys[k] = true; });
      Object.keys(r).forEach(function (k) { keys[k] = true; });
      Object.keys(keys).forEach(function (k) {
        var inL = Object.prototype.hasOwnProperty.call(l, k);
        var inR = Object.prototype.hasOwnProperty.call(r, k);
        var inB = bb && Object.prototype.hasOwnProperty.call(bb, k);
        var sub = path === null ? null : (path === "" ? k : path + "." + k);
        if (inL && inR) {
          /* a field INSIDE a record (path null) that is a set of primitive
             keys — topic links — merges as a set, not as a leaf */
          if (path === null && SET_FIELDS[k] && Array.isArray(l[k]) && Array.isArray(r[k])
              && allPrimitive(l[k]) && allPrimitive(r[k])) {
            out[k] = deepEqual(l[k], r[k]) ? l[k] : mergeSet(inB ? bb[k] : undefined, l[k], r[k]);
          } else out[k] = mergeValue(inB ? bb[k] : undefined, l[k], r[k], ctx, sub);
        }
        else if (inL) { if (!inB) out[k] = l[k]; }          // added locally, or deleted remotely
        else if (!inB) out[k] = r[k];                        // added remotely, or deleted locally
      });
      return out;
    }
    if (Array.isArray(l) && Array.isArray(r) && !isAtomic(path)) {
      if (isRecordArray(l) && isRecordArray(r)) {
        return mergeRecords(Array.isArray(b) ? b : null, l, r, { id: "id" }, ctx);
      }
      if (l.length === r.length && allPrimitive(l) && allPrimitive(r)) {
        var bArr = Array.isArray(b) && b.length === l.length ? b : null;
        return l.map(function (x, i) { return mergeValue(bArr ? bArr[i] : undefined, x, r[i], ctx, null); });
      }
    }
    ctx.stats.conflicts++;
    return ctx.preferRemote ? r : l;
  }

  /* progress carries a status and a checklist that must agree — the
     merge can tick the fourth box from one device onto a status the other
     device still calls "started" */
  function reconcileProgress(doc) {
    var p = doc && doc.progress;
    if (!isPlain(p)) return;
    Object.keys(p).forEach(function (k) {
      var v = p[k];
      if (!isPlain(v) || !Array.isArray(v.check)) return;
      if (v.check.length && v.check.every(Boolean)) v.status = "done";
      else if ((!v.status || v.status === "none") && v.check.some(Boolean)) v.status = "started";
    });
  }

  /* did EACH side log at least one session of its own since the base, and
     none the other also holds? (after the re-keying, so an id is one entry) */
  function ownSessions(B, L, R) {
    if (!B) return false;
    function ids(d) {
      var o = {};
      (Array.isArray(d.sessions) ? d.sessions : []).forEach(function (e) { if (e && e.id != null) o[String(e.id)] = true; });
      return o;
    }
    var b = ids(B), l = ids(L), r = ids(R), nl = 0, nr = 0, shared = 0;
    Object.keys(l).forEach(function (k) { if (!b[k]) { if (r[k]) shared++; else nl++; } });
    Object.keys(r).forEach(function (k) { if (!b[k] && !l[k]) nr++; });
    return nl > 0 && nr > 0 && shared === 0;
  }

  /* merge(base, local, remote[, opts]) → { doc, stats, rekeyed, renames }
     `base` may be null (no common ancestor). Inputs are not mutated.
     opts.sumEqual: an additive counter moved by the SAME amount on both
     sides is summed, not taken as one change (the tab merge only, and only
     when each side logged sessions of its own: ownSessions). */
  function merge(base, local, remote, opts) {
    var B = isPlain(base) ? clone(base) : null;
    var L = clone(isPlain(local) ? local : {});
    var R = clone(isPlain(remote) ? remote : {});
    var stats = { added: 0, deleted: 0, conflicts: 0 };
    var renames = [];
    var rekeyed = rekeyCollisions(B, L, R, renames);
    foldSameSession(B, L, R);
    var preferRemote = false;
    if (!B) {
      var ls = Array.isArray(L.sessions) ? L.sessions.length : 0;
      var rs = Array.isArray(R.sessions) ? R.sessions.length : 0;
      preferRemote = rs > ls;
    }
    var ctx = { preferRemote: preferRemote, stats: stats, sumEqual: !!(opts && opts.sumEqual) && ownSessions(B, L, R) };
    var doc = mergeValue(B === null ? undefined : B, L, R, ctx, "");
    reconcileProgress(doc);
    return { doc: doc, stats: stats, rekeyed: rekeyed, renames: renames };
  }

  KOS.cloudmerge = {
    merge: merge,
    deepEqual: deepEqual,
    /* exposed for tests */
    _sameOrigin: sameOrigin,
    _monoMerge: monoMerge,
    _records: RECORDS
  };
})();
