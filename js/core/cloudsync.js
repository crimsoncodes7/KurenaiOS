/* Kurenai OS — core/cloudsync.js
   The multi-device sync engine (Build 4a, merged in Category 8). Supabase
   is an ADDITIONAL replication layer: localStorage + IndexedDB remain the
   primary write path, every feature keeps working signed out, offline, or
   with no configuration at all. A failed sync never touches the
   successful local save.

   THE MODEL — three sync units mirroring the three local layers:
   - kos_state:  the whole KOS.store.state document, one row per user.
                 Reconciled by a THREE-WAY MERGE (core/cloudmerge.js)
                 against the last document this device and the cloud
                 agreed on, so edits made on two devices combine instead
                 of outvoting each other. The upload is a compare-and-set
                 on the document's sequence number: if the cloud moved
                 since we last saw it, we merge its copy into ours and try
                 again. No device ever asks which copy to keep.
   - kos_media:  one row per vault entry, keyed by the entry's syncId
                 (mediadb v8). Per-entry last-write-wins.
   - kos_files:  attachment METADATA; binaries go to the private
                 kos-attachments bucket under <uid>/<fileId>/<name>.

   TIMESTAMPS — all remote updated_at values are SERVER-generated (trigger);
   the client never supplies one and never compares its own clock against
   the server's. Dirtiness is derived locally instead:
   - a media entry is dirty iff entry.updatedAt !== meta.cleanLocal, where
     cleanLocal is the LOCAL updatedAt recorded at the last successful push
     or pull-apply of that entry (client clock vs itself — skew-proof);
   - the state doc is dirty iff hash(state) !== meta.lastPushedHash.
   A missed change note costs nothing: the next cycle finds the work.

   ORDER — push first, then pull (local edits are the newest truth). A push
   records the returned updated_at and the pull skips any row at that
   stamp, so our own writes never come back as another push.

   PROMPTNESS — a real local change schedules a cycle after a short quiet
   period, and a push tells the account's other open devices over Realtime;
   the timers are a safety net, not the sync path.

   REWARD NEUTRALITY — this engine NEVER calls KOS.sessions.log or
   KOS.media.logActivity and never schedules a mediapush. Pull-applies go
   through mediadb.put/add, which absorb the reward watermark, so progress
   rewarded on one device is silently absorbed on the others (single reward
   across the fleet). Deletions applied from remote use skipTombstone so a
   pulled deletion can't re-queue itself.

   FIRST LINK — needs no decision: an empty device adopts the account, an
   empty account receives the device, and when both hold data the vault
   merges per entry (external id or title) and the state documents with no
   common ancestor. An empty remote never replaces local data. */
(function () {
  "use strict";
  window.KOS = window.KOS || {};

  /* ---------------- tunables (test seams via _config) ---------------- */
  var PUSH_DEBOUNCE = 4000;        // quiet period after a local change
  /* The background cycle is a SAFETY NET, not the sync path: a real local
     change already schedules a cycle through noteChange (4 s debounce),
     and returning to the tab triggers one via focus/visibilitychange. Its
     only job is catching a change made on another device while this tab
     sits open and untouched, so it can be infrequent — at 5 minutes it
     was 288 no-op cycles a day per open tab, against a free-tier egress
     quota. Fifteen keeps an idle second device current without paying a
     copy of the account for the privilege. */
  var INTERVAL = 15 * 60 * 1000;   // background cycle while the app is open
  var MIN_PULL_GAP = 60 * 1000;    // focus/visibility cycles at most this often
  var BOOT_DELAY = 3000;           // after boot (env.local.js is deferred)
  var REALTIME_DEBOUNCE = 1500;    // quiet period after another device says "changed"
  var PAGE = 500;                  // pull page size
  var UPSERT_CHUNK = 50;           // media rows per upsert batch
  var QUIET = false;               // suppress toasts (tests)

  var BUCKET = "kos-attachments";
  var META_PREFIX = "cloudsync.meta.";            // + userId → the account's sync meta
  var BASE_PREFIX = "cloudsync.base.";            // + userId → the last document agreed with the cloud
  var PRE_PREFIX = "cloudsync.prereplace.";       // + userId → the local document before the last replace (DI-03)
  var PRELINK_PREFIX = "cloudsync.prelink.";      // + userId → the local document before this device was FIRST linked (pinned)
  /* one tab of this browser runs a cycle at a time (RC5): the meta, the
     base and the state document are shared by every tab */
  var CYCLE_LOCK = "kos-cloudsync" + ((KOS.dataMode && KOS.dataMode.suffix) || "");
  var CYCLE_LOCK_MAX = 5 * 60 * 1000;             // a cycle that never ends frees the lock
  /* a first-link backup that would not verify: wait this long before the
     next AUTOMATIC try (doubling, six hours at most); Sync now always tries */
  var LINK_RETRY = 5 * 60 * 1000, LINK_RETRY_MAX = 6 * 60 * 60 * 1000, LINK_CONSENT_AFTER = 3;
  var RESTORE_FLAG = "cloudsync.restorePending";  // store.importFull: the parts it left
  var DELETES_KEY = "cloudsync.pendingDeletes";       // owned by mediadb
  var FILE_DELETES_KEY = "cloudsync.filesPendingDeletes"; // owned by attachments

  var running = false;
  var queuedCycle = false;
  var lastCycleEnd = 0;
  var debounceTimer = null;
  var intervalTimer = null;
  var pendingHint = false;
  var lastError = null;
  var lastSyncAt = null;
  var started = false;

  var _api = null;                 // injected fake api (tests)
  var _session = null;             // injected fake session (tests)
  var _locks = null;               // injected navigator.locks stand-in (tests)
  var decided = false;             // start() has learnt whether a cloud session exists
  var pulledOnce = false;          // a cycle has finished cleanly in this page load
  var appliedThisCycle = false;    // a cloud document landed in this cycle
  var blocked = null;              // {n, at, reason}: the first link is waiting on a backup
  var consentNoBackup = false;     // the user chose to link without one

  /* ---------------- status model ---------------- */
  var statusListeners = [];
  var status = { state: "unconfigured", detail: "", lastSyncAt: null };
  function setStatus(state, detail) {
    status = { state: state, detail: detail || "", lastSyncAt: lastSyncAt };
    statusListeners.forEach(function (fn) {
      try { fn(status); } catch (e) { console.warn("cloudsync status listener failed", e); }
    });
  }
  /* → its remover */
  function onStatus(fn) {
    if (typeof fn !== "function") return function () {};
    statusListeners.push(fn); try { fn(status); } catch (e) {}
    return function () { statusListeners = statusListeners.filter(function (g) { return g !== fn; }); };
  }

  /* ---------------- small utilities ---------------- */
  function online() { return typeof navigator === "undefined" || navigator.onLine !== false; }
  function uid() { return _session ? _session.userId : (KOS.cloud ? KOS.cloud.userId() : null); }
  function ready() {
    if (_api && _session) return true;
    return !!(KOS.cloud && KOS.cloud.available() && KOS.mediadb && KOS.mediadb.available());
  }
  function tsMs(v) {
    if (!v) return 0;
    var n = Date.parse(v);
    return isNaN(n) ? 0 : n;
  }
  /* FNV-1a + length — "did the document change", not cryptography */
  function hashStr(s) {
    var h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = (h >>> 0) * 0x01000193 >>> 0;
    }
    return ("0000000" + h.toString(16)).slice(-8) + ":" + s.length;
  }
  function safeName(n) {
    n = String(n || "file").replace(/[^\w.\- ]+/g, "_").replace(/\s+/g, "_");
    if (n.length > 100) n = n.slice(-100);
    return n || "file";
  }
  function storagePath(fileId, name) { return uid() + "/" + fileId + "/" + safeName(name); }
  function toast(msg, bad, action) { if (!QUIET && KOS.ui && KOS.ui.toast) KOS.ui.toast(msg, bad, action); }

  /* ---------------- per-device keys (never synced) ----------------
     state.ui and the Collection view preferences describe THIS DEVICE's
     window, not the account's data: which page is open, whether the spec
     tree is collapsed, grid-vs-list, which Books tab. Syncing them made a
     background pull yank the user off the page they were reading (the
     remote document's ui.view won), and — because KOS.show() ends in
     store.save() — made merely LOOKING at a page mark the whole state
     document dirty and push it, so whole-document LWW could overwrite a
     real edit made on another device with nothing but a page view.

     ONE list feeds both the pushed payload and the dirty hash, so the two
     can never disagree about what a change is. Backups are a separate
     path: store.exportFull/importFull still carry state.ui verbatim.

     media.shrine.description is the user's hall NOTE — content, not a view
     preference — so it keeps syncing; only shrine's module/sort filters
     are per-device.

     focus.active is the RUNNING TIMER of this device — the one thing in
     the document that is a live process rather than data. Syncing it made
     a second device wake up holding a paused copy of a session the first
     device was still running, and completing that copy would have paid
     the session twice.                                                   */
  var DEVICE_PATHS = [
    ["ui"],
    ["focus", "active"],
    ["media", "layout"], ["media", "sort"],
    ["media", "books"], ["media", "vn"], ["media", "game"],
    ["media", "wishlist"],
    ["media", "shrine", "module"], ["media", "shrine", "sort"],
    /* Japanese mined lines are personal media and never leave the device
       (invariant 115, DI-25; KOS.jaMined): this version keeps none in the
       state and sends none of its own. A device still on the OLDER version
       keeps them in the state document and pushes them, so the cloud copy's
       `japanese.mined` is that device's: a pull takes its lines into this
       device's own store (takeMined) and every push hands the map back
       UNCHANGED (pushState), because a document without the key would make
       the older device delete its lines on its next pull. */
    ["japanese", "mined"]
  ];
  function minedOf(doc) {
    var m = doc && doc.japanese && doc.japanese.mined;
    return m && typeof m === "object" && !Array.isArray(m) ? m : null;
  }
  /* the document without that map (a shallow copy; the input is not changed) */
  function sansMined(doc) {
    if (!doc || !doc.japanese || typeof doc.japanese !== "object" || !("mined" in doc.japanese)) return doc;
    var out = {}, j = {};
    Object.keys(doc).forEach(function (k) { out[k] = doc[k]; });
    Object.keys(doc.japanese).forEach(function (k) { if (k !== "mined") j[k] = doc.japanese[k]; });
    out.japanese = j;
    return out;
  }
  /* an older device's lines, into this device's store (never over a line
     already here). Best effort: a line not taken stays in the cloud copy
     and is tried again at the next pull. cb() */
  function takeMined(doc, cb) {
    var m = minedOf(doc);
    if (!m || !Object.keys(m).length || !KOS.jaMined || !KOS.jaMined.take) { cb(); return; }
    var p;
    try { p = KOS.jaMined.take(m); } catch (e) { cb(); return; }
    p.then(function () { cb(); }, function () { cb(); });
  }
  function pathGet(obj, path) {
    var cur = obj;
    for (var i = 0; i < path.length; i++) {
      if (!cur || typeof cur !== "object") return undefined;
      cur = cur[path[i]];
    }
    return cur;
  }
  /* delete path[last] from a plain-object clone, pruning nothing else */
  function pathDrop(obj, path) {
    var cur = obj;
    for (var i = 0; i < path.length - 1; i++) {
      if (!cur || typeof cur !== "object") return;
      cur = cur[path[i]];
    }
    if (cur && typeof cur === "object") delete cur[path[path.length - 1]];
  }
  /* the state document as the cloud sees it — a clone minus the
     per-device keys. Used for the push payload AND the dirty hash. */
  function syncableState(s) {
    var out = JSON.parse(JSON.stringify(s || {}));
    DEVICE_PATHS.forEach(function (p) { pathDrop(out, p); });
    /* an emptied container is noise in the hash — drop it too */
    if (out.media && typeof out.media === "object" && !Object.keys(out.media).length) delete out.media;
    if (out.media && out.media.shrine && !Object.keys(out.media.shrine).length) delete out.media.shrine;
    return out;
  }
  /* snapshot this device's values before a remote document lands */
  /* COPIES, not references (1A): the replace now takes the document in
     place, so a held object (state.ui) would be overwritten by the remote
     copy before it could be put back */
  function deviceSnapshot(s) {
    return DEVICE_PATHS.map(function (p) {
      var v = pathGet(s, p);
      return [p, v && typeof v === "object" ? JSON.parse(JSON.stringify(v)) : v, v];
    });
  }
  /* put them back afterwards — the remote copy must never win — INTO the
     object that was there: a running Focus session, held by its module, was
     left holding a detached one, so nothing it banked after a pull was saved */
  function restoreDevice(s, snap) {
    snap.forEach(function (pair) {
      var path = pair[0], val = pair[1], cur = s, i;
      /* nothing to restore and no branch to prune — don't conjure containers */
      if (val === undefined && pathGet(s, path) === undefined) return;
      for (i = 0; i < path.length - 1; i++) {
        if (!cur[path[i]] || typeof cur[path[i]] !== "object") cur[path[i]] = {};
        cur = cur[path[i]];
      }
      var leaf = path[path.length - 1];
      if (val === undefined) { delete cur[leaf]; return; }
      var live = pair[2];
      if (val && live && typeof live === "object" && !Array.isArray(live)) {
        Object.keys(live).forEach(function (k) { delete live[k]; });
        val = Object.assign(live, val);
      }
      cur[leaf] = val;
    });
  }

  /* Boot LAZILY creates default progress records (status "none", empty
     checks) just by rendering views — those are furniture, not data. Only
     a record the user actually touched makes the state meaningful, else a
     brand-new device would classify as "data on both sides" instead of
     auto-adopting the account. */
  function progressMeaningful(p) {
    return Object.keys(p || {}).some(function (k) {
      var v = p[k] || {};
      return (v.status && v.status !== "none") ||
        (v.note && String(v.note).trim()) ||
        (Array.isArray(v.check) && v.check.some(Boolean)) ||
        !!v.rag;
    });
  }
  /* WHAT COUNTS AS THE USER'S DATA (DI-03). The first-link classifier and
     the "an empty document never wins" guards ask this. It used to look at
     a handful of fields only, so a device whose data was reminders,
     assignments, assessments, routines, plan ticks, Money settings,
     curriculum edits, a study space's evidence or the card schedule counted
     as EMPTY and was replaced by the account's copy on its first sign-in.

     Now: every record array the cloud merge knows (cloudmerge RECORDS) and
     every keyed map of evidence, MINUS what a fresh boot plants by itself —
     the SAMPLE calendar events (and the assessments the Exams hub moved
     out of them), the weekly plan's seed (KOS_PACING; a row only counts
     once ticked, noted, moved or added), Money's default categories, the
     IT units' seed (a unit counts once edited, `updatedAt`) and the
     notification ledger (history of the above, not data of its own).
     Returns the first thing found ("reminders.items", …) or null. */
  function isSampleTitle(t) { return String(t || "").indexOf("SAMPLE") !== -1; }
  var SEEDED_PATHS = { "calendar.events": 1, "pacing.weeks": 1, "pacing.entries": 1,
    "money.categories": 1, "notify.items": 1, "sessions": 1, "custom.cards": 1,
    "wishlist.items": 1, "tracker.entries": 1, "goals.items": 1 };
  var EVIDENCE_MAPS = [
    "srs", "edits.topics", "routines.log",
    "code.tasks", "code.lessons", "code.proven", "code.cards", "code.practice", "code.later", "code.katas",
    "code.projects", "code.capstones",
    "japanese.facets", "japanese.lessons", "japanese.checkpoints", "japanese.mined", "japanese.input", "japanese.fluency",
    "creatives.lessons", "creatives.works", "creatives.projects", "creatives.paid", "creatives.firsts",
    "mind.cards", "mind.lessons", "mind.explains", "mind.positions", "mind.parked", "mind.checkpoints",
    "mind.tensions", "mind.bq", "mind.paths", "mind.climb",
    "achievements.earned", "media.shrine.order", "media.shrine.notes",
    "exams.prefs", "artSlots", "visuals", "focus.handoff", "todo.autoChecked", "oop.links", "folders"
  ];
  /* SETTINGS a fresh device already holds at their shipped value: one
     counts as the user's once it differs (the IT Year 1 grade, the card
     targets, the profile). Also read by the first-link merge, which takes
     the account's value where this device still has the shipped one. */
  var SETTINGS = [
    ["srsCfg.retention", 0.9], ["srsCfg.examRetention", 0.95],
    ["itUnits.target", "Distinction*"], ["itUnits.year1", { qualification: "H019", grade: "Distinction" }],
    ["governor.about", ""], ["governor.status", ""], ["governor.theme", "kurenai"], ["governor.themeFollow", false],
    ["governor.seal", "kurenai"], ["governor.avatar", { kind: "seal", id: "seal-ember" }],
    ["governor.banner", null], ["governor.bannerImg", null], ["governor.bannerFile", null],
    ["governor.shelfSkin", null], ["governor.shrineStyle", null]
  ];
  /* a value with its empties dropped, keys in order: "unset" reads null */
  function plainOf(v) {
    if (v == null || v === "" || v === false) return null;
    if (typeof v !== "object") return v;
    if (Array.isArray(v)) return v.length ? v.map(plainOf) : null;
    var o = {}, n = 0;
    Object.keys(v).sort().forEach(function (k) { var x = plainOf(v[k]); if (x !== null) { o[k] = x; n++; } });
    return n ? o : null;
  }
  function shipped(v, def) {
    var a = plainOf(v);
    return a === null || JSON.stringify(a) === JSON.stringify(plainOf(def));
  }
  /* A Daily Review counts once you DID something in it. Opening it writes
     view markers only (seenAt, "folded", the words it showed), and those
     made a fresh device look like it held data: its first sign-in then
     merged with no common ancestor and pushed the sample events back. */
  function reviewActed(days) {
    if (!days || typeof days !== "object") return false;
    return Object.keys(days).some(function (day) {
      var d = days[day];
      if (!d || typeof d !== "object") return false;
      return ["morning", "afternoon", "evening"].some(function (slot) {
        var r = d[slot];
        if (!r || typeof r !== "object") return false;
        return r.state === "done" || r.state === "skipped" || !!r.doneAt || !!r.skippedAt ||
          !!txt(r.note) || r.mood != null || r.energy != null || nonEmptyMap(r.three) || !!r.first ||
          !!(r.tomorrow && r.tomorrow.first) || nonEmptyMap(r.triaged);
      });
    });
  }
  function at(s, dotted) { return pathGet(s, dotted.split(".")); }
  function nonEmptyMap(v) {
    return !!(v && typeof v === "object" && (Array.isArray(v) ? v.length : Object.keys(v).length));
  }
  /* the seed already carries ticks and notes (the Notion import), so a
     row counts only where it DIFFERS from its seed row, or the seed never
     had it (added by hand, or sent by the Exams planner) */
  var seedPacing = null;
  function pacingSeed() {
    if (seedPacing) return seedPacing;
    var seed = window.KOS_PACING;
    if (!seed || !Array.isArray(seed.entries)) return null;
    var rows = {}, weeks = {};
    seed.entries.forEach(function (e) { if (e && e.id != null) rows[String(e.id)] = e; });
    (seed.weeks || []).forEach(function (w) { if (w && w.wb) weeks[String(w.wb)] = w; });
    return (seedPacing = { rows: rows, weeks: weeks });
  }
  function txt(v) { return String(v == null ? "" : v).trim(); }
  function list(v) { return JSON.stringify((Array.isArray(v) ? v : []).map(String).filter(Boolean).sort()); }
  function days(v) {
    var o = {};
    if (v && typeof v === "object") Object.keys(v).sort().forEach(function (k) { o[k] = +v[k]; });
    return JSON.stringify(o);
  }
  function pacingTouched(p) {
    if (!p || typeof p !== "object") return false;
    if (nonEmptyMap(p.timetable)) return true;
    var seed = pacingSeed();
    /* without the seed loaded nothing can be told apart: count a tick */
    if (!seed) return (p.entries || []).some(function (e) { return e && e.done; });
    if ((p.weeks || []).some(function (w) {
      return w && txt(w.note) && txt(w.note) !== txt((seed.weeks[String(w.wb)] || {}).note);
    })) return true;
    return (p.entries || []).some(function (e) {
      if (!e) return false;
      var o = seed.rows[String(e.id)];
      if (!o) return true;
      return !!e.done !== !!o.done || txt(e.note) !== txt(o.note) || list(e.sat) !== list(o.sat) ||
        days(e.lessonDays) !== days(o.lessonDays) || txt(e.tag) !== txt(o.tag) ||
        txt(e.wb) !== txt(o.wb) || txt(e.title) !== txt(o.title) ||
        /* DI-29: U4's per-row hide, order and weekday are the user's too */
        !!e.hidden !== !!o.hidden || num(e.order) !== num(o.order) || num(e.day) !== num(o.day);
    });
  }
  function num(v) { return v == null || v === "" || isNaN(+v) ? null : +v; }
  /* DI-29: the Daily Review's settings (U6's per-day slot times among them)
     differ from the shipped ones — the record minus its days, normalised */
  function reviewConfigured(dr) {
    if (!dr || typeof dr !== "object" || !KOS.dayReview || !KOS.dayReview.normalise) return false;
    return JSON.stringify(KOS.dayReview.normalise(dr)) !== JSON.stringify(KOS.dayReview.normalise({}));
  }
  function moneyTouched(m) {
    if (!m || typeof m !== "object") return false;
    if ((m.rules || []).length || (m.pots || []).length) return true;
    if ((m.monthStart && m.monthStart !== 1) || (m.currency && m.currency !== "£")) return true;
    return (m.categories || []).some(function (c) {
      return c && ((c.updatedAt || 0) > 0 || (c.budget != null && c.budget !== 0) || c.rollover || c.archived);
    });
  }
  function userData(s) {
    if (!s || typeof s !== "object") return null;
    if (progressMeaningful(s.progress)) return "progress";
    var recs = (KOS.cloudmerge && KOS.cloudmerge._records) || [];
    for (var i = 0; i < recs.length; i++) {
      var p = recs[i].path;
      if (SEEDED_PATHS[p]) continue;
      var arr = at(s, p);
      if (Array.isArray(arr) && arr.length) return p;
    }
    if ((s.sessions || []).length) return "sessions";
    if (s.custom && s.custom.cards && s.custom.cards.length) return "custom.cards";
    if (s.wishlist && s.wishlist.items && s.wishlist.items.length) return "wishlist.items";
    if (s.tracker && s.tracker.entries && s.tracker.entries.length) return "tracker.entries";
    if (s.goals && s.goals.items && s.goals.items.length) return "goals.items";
    /* the boot seeder plants SAMPLE events — only an event the user
       actually created (or renamed) counts as data */
    if (s.calendar && (s.calendar.events || []).some(function (ev) { return ev && !isSampleTitle(ev.title); })) return "calendar.events";
    var as = s.exams && s.exams.assessments;
    if (as && typeof as === "object" && Object.keys(as).some(function (k) {
      var a = as[k];
      return a && !(isSampleTitle(a.title) && a.links && a.links.calendarId != null);
    })) return "exams.assessments";
    for (var j = 0; j < EVIDENCE_MAPS.length; j++) if (nonEmptyMap(at(s, EVIDENCE_MAPS[j]))) return EVIDENCE_MAPS[j];
    if (reviewActed(s.dayReview && s.dayReview.days)) return "dayReview.days";
    if (reviewConfigured(s.dayReview)) return "dayReview.config";
    for (var q = 0; q < SETTINGS.length; q++) if (!shipped(at(s, SETTINGS[q][0]), SETTINGS[q][1])) return SETTINGS[q][0];
    if (pacingTouched(s.pacing)) return "pacing";
    if (moneyTouched(s.money)) return "money";
    var u = s.itUnits && s.itUnits.units;
    if (u && Object.keys(u).some(function (k) { return u[k] && (u[k].updatedAt || 0) > 0; })) return "itUnits";
    if (s.srsCfg && s.srsCfg.fit) return "srsCfg.fit";
    if (s.governor && ((s.governor.xp || 0) > 0 || (s.governor.gold || 0) > 0 ||
        (s.governor.owned || []).length)) return "governor";
    return null;
  }
  function stateMeaningful(s) { return userData(s) != null; }
  function itUnitsTouched(it) {
    var u = it && it.units;
    return !!(u && Object.keys(u).some(function (k) { return u[k] && (u[k].updatedAt || 0) > 0; }));
  }
  /* THE FIRST-LINK MERGE HAS NO COMMON ANCESTOR, so everything a fresh boot
     plants on this device would meet the account's copy as if it were this
     device's own edit: the SAMPLE events (and the assessments moved out of
     them) went back into an account that had deleted them, and an untouched
     plan seed, shipped setting or default category out-voted the account's
     ticks and choices. `mine` (a syncable copy, changed in place) drops
     what userData already calls furniture and takes the account's value
     wherever this device still holds the shipped one. */
  /* a row the boot seeder planted and nobody renamed: "SAMPLE — … (edit me)".
     Stricter than isSampleTitle (which only decides what COUNTS as data):
     this one decides what is DROPPED, and an event of the user's own that
     merely has SAMPLE in its title must never be. */
  function isSeedTitle(t) { return /^SAMPLE — .*\(edit me\)\s*$/.test(String(t || "")); }
  function stripSeeds(mine, theirs) {
    function take(key) { if (theirs && theirs[key] != null) mine[key] = JSON.parse(JSON.stringify(theirs[key])); }
    if (mine.calendar && Array.isArray(mine.calendar.events)) {
      mine.calendar.events = mine.calendar.events.filter(function (ev) { return ev && !isSeedTitle(ev.title); });
    }
    var as = mine.exams && mine.exams.assessments;
    if (as && typeof as === "object") Object.keys(as).forEach(function (k) {
      var a = as[k];
      if (a && isSeedTitle(a.title) && a.links && a.links.calendarId != null) delete as[k];
    });
    if (!pacingTouched(mine.pacing)) take("pacing");
    /* DI-29: review settings still shipped here take the account's */
    if (!reviewConfigured(mine.dayReview) && theirs && theirs.dayReview && typeof theirs.dayReview === "object") {
      var dr = mine.dayReview = mine.dayReview && typeof mine.dayReview === "object" ? mine.dayReview : {};
      Object.keys(theirs.dayReview).forEach(function (k) { if (k !== "days" && k !== "v") dr[k] = JSON.parse(JSON.stringify(theirs.dayReview[k])); });
    }
    if (!moneyTouched(mine.money)) take("money");
    if (!itUnitsTouched(mine.itUnits) && shipped(at(mine, "itUnits.target"), "Distinction*") &&
        shipped(at(mine, "itUnits.year1"), { qualification: "H019", grade: "Distinction" })) take("itUnits");
    SETTINGS.forEach(function (st) {
      var path = st[0].split("."), theirVal = pathGet(theirs, path);
      if (theirVal === undefined || !shipped(pathGet(mine, path), st[1])) return;
      var cur = mine;
      for (var i = 0; i < path.length - 1; i++) {
        if (!cur[path[i]] || typeof cur[path[i]] !== "object") return;
        cur = cur[path[i]];
      }
      cur[path[path.length - 1]] = JSON.parse(JSON.stringify(theirVal));
    });
    return mine;
  }
  /* A PICTURE UPLOADED ON AN OLDER-VERSION DEVICE arrives as a data URL in
     the cloud document. This device may meanwhile have moved the previous
     picture into the file store (img → null, a reference), which the merge
     reads as a local edit of the same leaf and would keep: the newer
     picture was then gone from every device. A data URL in the cloud copy
     that the base did not hold is a NEW upload and takes the slot; the move
     runs again on it (KOS.profilePics), releasing the superseded file. */
  function isDataUrl(v) { return typeof v === "string" && /^data:/.test(v); }
  function keepNewerPictures(base, theirs, doc) {
    var bg = (base && base.governor) || {}, tg = (theirs && theirs.governor) || {}, g = doc && doc.governor;
    if (!g || typeof g !== "object") return;
    var ta = tg.avatar && tg.avatar.img, ba = bg.avatar && bg.avatar.img;
    if (isDataUrl(ta) && ta !== ba && g.avatar && typeof g.avatar === "object" && g.avatar.img !== ta) {
      g.avatar.img = ta;
      g.avatar.kind = tg.avatar.kind || "custom";
      g.avatar.crop = tg.avatar.crop == null ? null : JSON.parse(JSON.stringify(tg.avatar.crop));
    }
    if (isDataUrl(tg.bannerImg) && tg.bannerImg !== bg.bannerImg && g.bannerImg !== tg.bannerImg) {
      g.bannerImg = tg.bannerImg;
      g.banner = tg.banner || "custom";
      g.bannerCrop = tg.bannerCrop == null ? null : JSON.parse(JSON.stringify(tg.bannerCrop));
    }
  }

  /* ---------------- account-scoped sync meta ----------------
     One kv record per account: watermarks, echo fingerprints, pull cursors,
     the linked flag. cloudsync.* keys are excluded from backups (mediadb). */
  function blankMeta() {
    return {
      linked: false,
      state: { remoteTs: null, lastPushedHash: null, seq: 0 },
      media: {},     // syncId → {remoteTs, cleanLocal, deleted?}
      files: {},     // fileId → {remoteTs, cleanLocal, uploaded}
      cursor: { media: null, files: null }
    };
  }
  function loadMeta(cb) {
    KOS.mediadb.getKV(META_PREFIX + uid(), function (err, m) {
      if (err) { cb(err); return; }
      var meta = m && typeof m === "object" ? m : blankMeta();
      meta.state = meta.state || { remoteTs: null, lastPushedHash: null, seq: 0 };
      meta.media = meta.media || {};
      meta.files = meta.files || {};
      meta.cursor = meta.cursor || { media: null, files: null };
      cb(null, meta);
    });
  }
  function saveMeta(meta, cb) {
    KOS.mediadb.setKV(META_PREFIX + uid(), meta, function () { cb && cb(null); });
  }
  /* The merge base: the last state document this device and the cloud
     agreed on (what we last pushed, or what we last pulled), stored as the
     cloud sees it — no per-device keys, no __seq. Kept out of the meta
     record because it is by far the largest thing in the kv store and only
     changes when the cloud copy does. A missing base is not an error: the
     merge then runs without a common ancestor (cloudmerge's no-base rules)
     and the next successful push or pull writes one. */
  function loadBase(cb) {
    KOS.mediadb.getKV(BASE_PREFIX + uid(), function (err, b) {
      cb(!err && b && typeof b === "object" && "progress" in b ? b : null);
    });
  }
  function saveBase(doc, cb) {
    KOS.mediadb.setKV(BASE_PREFIX + uid(), doc, function () { cb && cb(null); });
  }

  /* ---------------- the Supabase boundary ----------------
     Every remote call goes through this one object; tests replace it whole
     via _config({api}). Callbacks are (err, data); errors carry message
     only — no tokens, no raw response objects.                            */
  function apiErr(e, fallback) {
    var msg = (e && (e.message || e.error_description || e.details)) || fallback || "Cloud request failed.";
    return new Error(String(msg));
  }
  function realApi() {
    function c() { return KOS.cloud.client(); }
    function run(builder, cb, what) {
      builder.then(function (res) {
        if (res.error) { cb(apiErr(res.error, what + " failed.")); return; }
        cb(null, res.data, res.count);
      }).catch(function (e) { cb(apiErr(e, what + " failed — network?")); });
    }
    return {
      fetchState: function (cb) {
        run(c().from("kos_state").select("state_json, updated_at").maybeSingle(), cb, "State pull");
      },
      /* the two scalars the guard and the pull actually decide on, without
         the document hanging off them — see fetchStateHead */
      fetchStateMeta: function (cb) {
        /* explicit alias: the column comes back as `seq` rather than
           depending on how the backend names a json-path selection */
        run(c().from("kos_state").select("updated_at, seq:state_json->__seq").maybeSingle(), cb, "State probe");
      },
      /* Compare-and-set. `expected` is the __seq we believe the cloud
         document carries: 0 = "there is no document yet", a positive
         number = "it is at this sequence", null = "overwrite regardless"
         (an explicit user decision: a restore, or the first upload).
         cb(err, row) — row is NULL when the cloud has moved on (a
         concurrent write from another device), which is not an error:
         the caller merges the newer copy and tries again. The check is
         the database's own row filter, so two devices racing to push can
         never both win. */
      upsertState: function (json, expected, cb) {
        var t = c().from("kos_state");
        if (expected === null || expected === undefined) {
          run(t.upsert({ user_id: uid(), state_json: json }, { onConflict: "user_id" })
            .select("updated_at").single(), cb, "State push");
          return;
        }
        if (expected === 0) {
          t.insert({ user_id: uid(), state_json: json }).select("updated_at").single()
            .then(function (res) {
              if (res.error) {
                /* 23505 = unique_violation: the row exists after all */
                if (String(res.error.code) === "23505" || /duplicate key/i.test(String(res.error.message))) { cb(null, null); return; }
                cb(apiErr(res.error, "State push failed.")); return;
              }
              cb(null, res.data);
            }).catch(function (e) { cb(apiErr(e, "State push failed — network?")); });
          return;
        }
        run(t.update({ state_json: json })
          .eq("user_id", uid()).eq("state_json->>__seq", String(expected))
          .select("updated_at"),
          function (err, rows) {
            if (err) { cb(err); return; }
            cb(null, rows && rows.length ? rows[0] : null);
          }, "State push");
      },
      fetchMediaSince: function (sinceIso, offset, cb) {
        var q = c().from("kos_media").select("entry_id, module, data_json, deleted, updated_at");
        if (sinceIso) q = q.gt("updated_at", sinceIso);
        run(q.order("updated_at", { ascending: true }).range(offset, offset + PAGE - 1), cb, "Media pull");
      },
      upsertMedia: function (rows, cb) {
        run(c().from("kos_media")
          .upsert(rows, { onConflict: "user_id,entry_id" })
          .select("entry_id, updated_at"), cb, "Media push");
      },
      countMedia: function (cb) {
        run(c().from("kos_media").select("entry_id", { count: "exact", head: true }).eq("deleted", false),
          function (err, data, count) { cb(err, count || 0); }, "Media count");
      },
      listMediaIds: function (offset, cb) {
        run(c().from("kos_media").select("entry_id").eq("deleted", false)
          .order("entry_id", { ascending: true }).range(offset, offset + 999), cb, "Media inventory");
      },
      fetchFilesSince: function (sinceIso, offset, cb) {
        var q = c().from("kos_files").select("file_id, entry_id, name, mime_type, size, meta_json, binary_uploaded, deleted, updated_at");
        if (sinceIso) q = q.gt("updated_at", sinceIso);
        run(q.order("updated_at", { ascending: true }).range(offset, offset + PAGE - 1), cb, "File-metadata pull");
      },
      upsertFiles: function (rows, cb) {
        run(c().from("kos_files")
          .upsert(rows, { onConflict: "user_id,file_id" })
          .select("file_id, updated_at"), cb, "File-metadata push");
      },
      listFileIds: function (offset, cb) {
        run(c().from("kos_files").select("file_id").eq("deleted", false)
          .order("file_id", { ascending: true }).range(offset, offset + 999), cb, "File inventory");
      },
      markUploaded: function (fileId, cb) {
        run(c().from("kos_files").update({ binary_uploaded: true })
          .eq("user_id", uid()).eq("file_id", fileId).select("updated_at"), cb, "Upload flag");
      },
      uploadBinary: function (path, blob, mime, cb) {
        c().storage.from(BUCKET).upload(path, blob, { contentType: mime || "application/octet-stream", upsert: true })
          .then(function (res) { res.error ? cb(apiErr(res.error, "Upload failed.")) : cb(null, res.data); })
          .catch(function (e) { cb(apiErr(e, "Upload failed — network?")); });
      },
      downloadBinary: function (path, cb) {
        c().storage.from(BUCKET).download(path)
          .then(function (res) { res.error ? cb(apiErr(res.error, "Download failed.")) : cb(null, res.data); })
          .catch(function (e) { cb(apiErr(e, "Download failed — network?")); });
      },
      removeBinary: function (paths, cb) {
        c().storage.from(BUCKET).remove(paths)
          .then(function (res) { res.error ? cb(apiErr(res.error, "Remote file delete failed.")) : cb(null); })
          .catch(function (e) { cb(apiErr(e, "Remote file delete failed — network?")); });
      }
    };
  }
  function api() { return _api || realApi(); }

  /* ---------------- push: the state document ---------------- */
  /* The last hash we KNOW matches the cloud copy, or null for "unknown".
     Only used to answer "was that save a real change?" cheaply, so the
     status chip stops reporting a page view as pending work. meta stays
     the authority for whether a push actually happens. */
  var cleanStateHash = null;
  function syncableHash() { return hashStr(JSON.stringify(syncableState(KOS.store.state))); }
  function validDoc(doc) { return !!(doc && typeof doc === "object" && "progress" in doc); }

  /* ---------------- the sequence ----------------
     Every push stamps a monotonic __seq and every pull records the seq it
     received. The upload is conditional on the cloud still being at the
     seq we last saw (upsertState's compare-and-set), which is what makes
     a concurrent write from another device DETECTABLE instead of silently
     outvoted — the fault behind the 8 Aug 2026 incident, where a phone
     left unopened for weeks replaced a laptop's level 53 with its own
     stale snapshot. Detection used to end in a dialog; now it ends in a
     merge (cloudmerge.js) and a retry.

     __seq lives on the pushed document only. It never enters app state
     (replaceState would persist it and it would then feed the dirty
     hash), and it is not a clock — no client ever compares wall time. */
  /* set by the paths that have already DECIDED to overwrite the cloud (a
     restore, the first upload of a device onto an empty account). */
  var forceNextPush = false;
  /* set by every push phase that sent something; the cycle's end tells
     the other devices once, not once per table */
  var pushedThisCycle = false;
  function docSeq(doc) {
    var n = doc && doc.__seq;
    return typeof n === "number" && isFinite(n) && n > 0 ? n : 0;
  }

  /* ---------------- the cheap look at the cloud copy ----------------
     The state document is by far the largest thing this account stores
     (every session, every progress record, the whole planner), and the
     pull decides on a scalar: updated_at. Downloading the document to
     read one value cost this account a full copy on every cycle of every
     open tab — the single biggest source of egress in the app.

     So: ask for the scalars, and fetch the document only once they say
     it is worth having. cb(err, {updated_at, seq, row}) where `row` is
     the full record when we happened to read it anyway and null when we
     did not. Fails soft in both directions — an api without the probe
     (the smoke fakes) or a backend that rejects the JSON-path select
     falls back to the full read, so behaviour is identical and only the
     byte count changes. */
  var probeUnavailable = false;   // latched on first refusal, per session
  function fetchStateHead(cb) {
    var a = api();
    function full(cb2) {
      a.fetchState(function (err, row) {
        if (err) { cb2(err); return; }
        cb2(null, row ? { updated_at: row.updated_at, seq: docSeq(row.state_json), row: row } : null);
      });
    }
    if (probeUnavailable || typeof a.fetchStateMeta !== "function") { full(cb); return; }
    a.fetchStateMeta(function (err, row) {
      if (err) {
        /* latch, so a backend that will not serve the json path costs one
           wasted request per session rather than one per cycle */
        probeUnavailable = true;
        full(cb);
        return;
      }
      var n = row ? Number(row.seq != null ? row.seq : row.__seq) : 0;
      cb(null, row ? { updated_at: row.updated_at,
                       seq: isFinite(n) && n > 0 ? n : 0, row: null } : null);
    });
  }

  /* ---------------- a cloud document lands ----------------
     ONE path takes a cloud document into this device, whatever asked for it
     (a pull, a push that lost its compare-and-set, the first link):

     1. an older device's mined lines go to this device's own store;
     2. the whole local document is kept as it is (preReplace; pinned as
        well on the first link);
     3. then, in ONE store transaction (KOS.store.transact: under the write
        lock, on top of what the other tabs wrote, written at once): is this
        device dirty? Clean, it takes the cloud copy. Dirty, the two are
        three-way merged against the base. Either way this device's own
        values go back on the per-device keys.

     Step 3 is synchronous from reading the local document to replacing it.
     It used to read the document, WAIT for step 2's write, then replace:
     anything saved in that wait (a tap, a Focus flush, a ticker) was
     overwritten by a merge that had never seen it, and the push that
     followed never carried it either.

     cb(err, {merged, stats, sync}): `sync` is the document as the cloud
     should now see it; `merged` says it is dirty against the cloud copy. */
  function isDirty(meta, localSync) {
    return meta.state.lastPushedHash != null
      ? meta.state.lastPushedHash !== hashStr(JSON.stringify(localSync))
      : stateMeaningful(KOS.store.state);
  }
  function land(incoming, base, meta, cb) {
    var first = !meta.linked;
    var guess = isDirty(meta, syncableState(KOS.store.state));
    takeMined(incoming, function () {
      preReplace(guess ? "merge" : "adopt", first, function () {
        KOS.store.transact(function () {
          var mine = deviceSnapshot(KOS.store.state);
          var localSync = syncableState(KOS.store.state);
          var theirs = sansMined(incoming);
          var out = { merged: isDirty(meta, localSync), stats: null, sync: null, before: null };
          try { out.before = KOS.changes ? KOS.changes.snapshot() : null; } catch (eS) { out.before = null; }
          if (!out.merged) KOS.store.replaceState(theirs);
          else {
            var b = base ? sansMined(base) : null;
            var res = KOS.cloudmerge.merge(b, b ? localSync : stripSeeds(localSync, theirs), theirs);
            keepNewerPictures(b, theirs, res.doc);
            /* the merge's cap (2,000 sessions) archives what it drops (DI-10) */
            if (KOS.ledgerArchive) {
              var gone = KOS.ledgerArchive.capped((localSync.sessions || []).concat((theirs && theirs.sessions) || []), res.doc.sessions);
              if (gone.length) KOS.ledgerArchive.archive(gone).catch(function () { /* history only */ });
            }
            KOS.store.replaceState(res.doc, res.renames);
            out.stats = res.stats;
          }
          /* per-device keys are this device's alone. New clients never push
             them, but a document written by an older client still carries
             them — the local values go back either way. */
          restoreDevice(KOS.store.state, mine);
          out.sync = syncableState(KOS.store.state);
          return out;
        }, function (err, out) {
          if (err || !out) { cb(err || new Error("The cloud copy could not be applied to this device.")); return; }
          appliedThisCycle = true;
          var moved = null;
          try { moved = out.before && KOS.changes ? KOS.changes.diff(out.before) : null; } catch (eD) { moved = null; }
          delete out.before;
          rerenderCurrent(moved);
          cb(null, out);
        });
      });
    });
  }

  /* ---------------- the copy kept before a replace (DI-03) ----------------
     Every replaceState this engine makes — a merge landing, a cloud copy
     adopted — first keeps the WHOLE local document as it was, in the media
     kv under this account (`cloudsync.prereplace.<uid>`, the last one
     only). It is cheap (one kv write the size of the base the engine
     already writes) so it can run on every pull, and it is the undo for a
     replace that should not have happened: KOS.cloudsync.preReplaced(cb)
     reads it back, and KOS.store.replaceState(rec.state) puts it back.
     Like every cloudsync.* key it never rides a backup or the cloud.

     THE COPY FROM BEFORE THE FIRST LINK IS PINNED under its own key
     (`cloudsync.prelink.<uid>`): the rolling copy above is overwritten by
     the very next pull, so minutes after a device was linked the only
     record of what it held before was gone. The pinned copy is written
     once, when a cloud document first lands on a device not yet linked, and
     no later pull touches it; Archive › Storage offers it as a download and
     can remove it (preLinked, dropPreLinked).

     The FIRST link of a device that holds data takes a verified
     KOS.backup checkpoint on top of this (firstLinkCheckpoint): that one
     covers the media, files and every other store as well. */
  function preReplace(reason, first, cb) {
    var rec;
    try {
      rec = { at: Date.now(), reason: String(reason || ""), user: userData(KOS.store.state),
        state: JSON.parse(JSON.stringify(KOS.store.state)) };
    } catch (e) { cb(); return; }
    KOS.mediadb.setKV(PRE_PREFIX + uid(), rec, function () {
      if (!first) { cb(); return; }
      KOS.mediadb.getKV(PRELINK_PREFIX + uid(), function (err, have) {
        if (!err && have && typeof have === "object" && have.state) { cb(); return; }   /* pinned: never overwritten */
        KOS.mediadb.setKV(PRELINK_PREFIX + uid(), rec, function () { cb(); });
      });
    });
  }
  function readCopy(prefix, cb) {
    if (!uid() || !KOS.mediadb || !KOS.mediadb.available()) { cb(null, null); return; }
    KOS.mediadb.getKV(prefix + uid(), function (err, rec) {
      cb(err || null, !err && rec && typeof rec === "object" && rec.state ? rec : null);
    });
  }
  function preReplaced(cb) { readCopy(PRE_PREFIX, cb); }
  function preLinked(cb) { readCopy(PRELINK_PREFIX, cb); }
  function dropPreLinked(cb) {
    if (!uid()) { cb && cb(null); return; }
    KOS.mediadb.setKV(PRELINK_PREFIX + uid(), null, function () { cb && cb(null); });
  }
  /* cb(err, checkpoint|null): a verified full checkpoint before a first
     link combines this device with the account. With no backup store
     (no IndexedDB, no SHA-256) the kv copies above are all there is; a
     checkpoint that does not VERIFY stops the link (invariant 1a: no
     verified backup, nothing changed).

     A backup that cannot verify is a full snapshot of every store that
     failed, so it is NOT retried on every cycle (each timer, each change,
     each return to the tab started another): the failure is kept in the
     meta (`linkFail` {n, at, reason}) and the next AUTOMATIC try waits
     LINK_RETRY, doubling to six hours. "Sync now" always tries. After
     LINK_CONSENT_AFTER failures the user may choose to link without it
     (linkWithoutBackup): the pinned pre-link copy of the state document is
     still taken. */
  function linkNote(reason, later) {
    return new Error("No verified backup of this device could be made, so it was not linked yet: " +
      (reason || "unknown") + (later ? ". It will try again later, or use Sync now." : ". It will try again."));
  }
  function linkWait(lf) { return Math.min(LINK_RETRY_MAX, LINK_RETRY * Math.pow(2, Math.max(0, (lf.n || 1) - 1))); }
  function firstLinkCheckpoint(cb) {
    if (!KOS.backup || !KOS.backup.available || !KOS.backup.available()) { cb(null, null); return; }
    KOS.backup.checkpoint("Before linking this device to the cloud").then(function (cp) {
      if (cp && cp.ok) cb(null, cp);
      else cb(null, null, (cp && cp.reason) || "unknown");
    }, function (e) { cb(null, null, (e && e.message) || String(e)); });
  }
  var lastMerge = null;   // {at, stats} — the most recent reconciliation, for the UI
  function noteMerge(stats) {
    lastMerge = { at: Date.now(), stats: stats };
    if (stats && (stats.added || stats.conflicts)) {
      toast("Cloud sync: combined this device's changes with your other device's.");
    }
  }

  function pushState(meta, done, opts) {
    var s = JSON.stringify(syncableState(KOS.store.state));
    var h = hashStr(s);
    if (meta.state.lastPushedHash === h) { cleanStateHash = h; done(null); return; }
    var force = forceNextPush || !!(opts && opts.force);
    forceNextPush = false;
    var attempts = 0;
    /* an older device's mined lines, as the cloud copy last held them:
       handed back unchanged (see DEVICE_PATHS) */
    var mined = null;

    function landed(doc, row) {
      meta.state.seq = doc.__seq;
      meta.state.lastPushedHash = h;
      cleanStateHash = h;
      meta.state.remoteTs = row && row.updated_at ? row.updated_at : meta.state.remoteTs;
      delete doc.__seq;
      pushedThisCycle = true;
      saveBase(doc, function () { done(null); });
    }
    function upload(expected, seq) {
      var doc = JSON.parse(s);
      doc.__seq = seq;
      if (mined) {
        if (!doc.japanese || typeof doc.japanese !== "object") doc.japanese = {};
        doc.japanese.mined = mined;
      }
      api().upsertState(doc, expected, function (err, row) {
        if (err) { done(err); return; }
        if (!row) { conflict(); return; }
        landed(doc, row);
      });
    }
    /* the cloud moved under us: take its copy in, then try again */
    function conflict() {
      if (++attempts > 4) {
        done(new Error("The cloud copy kept changing while this device was syncing — it will retry."));
        return;
      }
      api().fetchState(function (err, row) {
        if (err) { done(err); return; }
        if (!row) { upload(0, (+meta.state.seq || 0) + 1); return; }
        var incoming = row.state_json;
        var remoteSeq = docSeq(incoming);
        if (!validDoc(incoming)) { upload(null, remoteSeq + 1); return; }
        if (!stateMeaningful(incoming) && stateMeaningful(KOS.store.state)) {
          /* an empty document is never worth merging INTO real data —
             the guard below applies on the pull side too */
          meta.state.seq = remoteSeq;
          upload(null, remoteSeq + 1);
          return;
        }
        if ("__seq" in incoming) delete incoming.__seq;
        loadBase(function (base) {
          land(incoming, base, meta, function (eL, out) {
            if (eL) { done(eL); return; }
            if (out.merged) noteMerge(out.stats);
            meta.state.seq = remoteSeq;
            meta.state.remoteTs = row.updated_at;
            s = JSON.stringify(out.sync);
            h = hashStr(s);
            mined = minedOf(incoming);
            /* the cloud copy is now our common ancestor */
            saveBase(incoming, function () {
              if (!out.merged) {
                /* nothing of this device's left to send: it IS the cloud copy */
                meta.state.lastPushedHash = cleanStateHash = h;
                done(null);
                return;
              }
              upload(remoteSeq === 0 ? null : remoteSeq, remoteSeq + 1);
            });
          });
        });
      });
    }

    loadBase(function (base) {
      mined = minedOf(base);
      if (force) {
        /* an explicit decision still lands AFTER whatever the cloud holds,
           so the other device recognises it as newer */
        fetchStateHead(function (err, head) {
          if (err) { done(err); return; }
          var remoteSeq = head ? head.seq : 0;
          upload(null, Math.max(remoteSeq, +meta.state.seq || 0) + 1);
        });
        return;
      }
      var localSeq = +meta.state.seq || 0;
      upload(localSeq, localSeq + 1);
    });
  }

  /* ---------------- push: media entries ---------------- */
  function entryPayload(e) {
    var json = {};
    Object.keys(e).forEach(function (k) { if (k !== "id") json[k] = e[k]; });
    return { user_id: uid(), entry_id: e.syncId, module: e.module, data_json: json, deleted: false };
  }
  function pushMedia(meta, done) {
    KOS.mediadb.query({}, function (err, entries) {
      if (err) { done(err); return; }
      var byId = {};
      var dirty = entries.filter(function (e) {
        if (!e.syncId) return false;
        byId[e.syncId] = e;
        var m = meta.media[e.syncId];
        return !m || m.cleanLocal !== e.updatedAt;
      });
      if (!dirty.length) { done(null, 0); return; }
      var i = 0, pushed = 0;
      (function chunk() {
        if (i >= dirty.length) { done(null, pushed); return; }
        var slice = dirty.slice(i, i + UPSERT_CHUNK);
        i += UPSERT_CHUNK;
        api().upsertMedia(slice.map(entryPayload), function (err2, rows) {
          if (err2) { done(err2); return; }
          (rows || []).forEach(function (r) {
            var local = byId[r.entry_id];
            if (local) meta.media[r.entry_id] = { remoteTs: r.updated_at, cleanLocal: local.updatedAt };
          });
          pushed += slice.length;
          pushedThisCycle = true;
          chunk();
        });
      })();
    });
  }

  /* ---------------- push: media deletions (tombstones) ---------------- */
  function pushMediaDeletes(meta, done) {
    KOS.mediadb.getKV(DELETES_KEY, function (err, q) {
      q = Array.isArray(q) ? q : [];
      if (err || !q.length) { done(null); return; }
      var rows = q.map(function (t) {
        return { user_id: uid(), entry_id: t.syncId, module: t.module || "anime", data_json: {}, deleted: true };
      });
      api().upsertMedia(rows, function (err2, res) {
        if (err2) { done(err2); return; }
        (res || []).forEach(function (r) {
          meta.media[r.entry_id] = { remoteTs: r.updated_at, deleted: true };
        });
        pushedThisCycle = true;
        var pushedIds = {};
        q.forEach(function (t) { pushedIds[t.syncId] = true; });
        /* re-read: a delete may have queued while the request flew */
        KOS.mediadb.getKV(DELETES_KEY, function (e3, cur) {
          cur = Array.isArray(cur) ? cur : [];
          var remain = cur.filter(function (t) { return !pushedIds[t.syncId]; });
          KOS.mediadb.setKV(DELETES_KEY, remain, function () { done(null); });
        });
      });
    });
  }

  /* ---------------- push: attachment metadata + deletions ---------------- */
  function filePayload(m) {
    return {
      user_id: uid(), file_id: m.fileId,
      entry_id: m.subject + ":" + m.ref,
      name: m.name, mime_type: m.mime || null, size: m.size || 0,
      meta_json: { subject: m.subject, ref: m.ref, note: m.note || "", added: m.added || null,
        /* the file layer (files plan R1): links, kind, aliases, hash */
        kind: m.kind || null, aliases: m.aliases || [], links: m.links || [], hash: m.hash || null, origin: m.origin || null },
      deleted: false
      /* binary_uploaded deliberately absent — metadata pushes must never
         reset another device's upload flag */
    };
  }
  function pushFiles(meta, done) {
    if (!KOS.attach || !KOS.attach.available()) { done(null); return; }
    KOS.attach.listMeta(function (err, items) {
      if (err) { done(err); return; }
      var byId = {};
      var dirty = items.filter(function (m) {
        /* a file kept on this device only never leaves it (files plan §7) */
        if (!m.fileId || m.local) return false;
        byId[m.fileId] = m;
        var f = meta.files[m.fileId];
        return !f || f.cleanLocal !== m.updatedAt;
      });
      if (!dirty.length) { done(null); return; }
      api().upsertFiles(dirty.map(filePayload), function (err2, rows) {
        if (err2) { done(err2); return; }
        (rows || []).forEach(function (r) {
          var local = byId[r.file_id];
          var prev = meta.files[r.file_id] || {};
          if (local) meta.files[r.file_id] = { remoteTs: r.updated_at, cleanLocal: local.updatedAt, uploaded: !!prev.uploaded };
        });
        pushedThisCycle = true;
        done(null);
      });
    });
  }
  function pushFileDeletes(meta, done) {
    KOS.mediadb.getKV(FILE_DELETES_KEY, function (err, q) {
      q = Array.isArray(q) ? q : [];
      if (err || !q.length) { done(null); return; }
      var rows = q.map(function (t) {
        return { user_id: uid(), file_id: t.fileId, entry_id: null, name: t.name || "(deleted)",
                 mime_type: null, size: 0, meta_json: {}, deleted: true };
      });
      api().upsertFiles(rows, function (err2, res) {
        if (err2) { done(err2); return; }
        (res || []).forEach(function (r) {
          meta.files[r.file_id] = { remoteTs: r.updated_at, deleted: true };
        });
        pushedThisCycle = true;
        /* deliberate deletion semantics: a user deletion also removes the
           uploaded binary — best-effort; the tombstone row is the truth */
        var paths = q.filter(function (t) { return t.name; })
          .map(function (t) { return storagePath(t.fileId, t.name); });
        function clearQueue() {
          var pushedIds = {};
          q.forEach(function (t) { pushedIds[t.fileId] = true; });
          KOS.mediadb.getKV(FILE_DELETES_KEY, function (e3, cur) {
            cur = Array.isArray(cur) ? cur : [];
            var remain = cur.filter(function (t) { return !pushedIds[t.fileId]; });
            KOS.mediadb.setKV(FILE_DELETES_KEY, remain, function () { done(null); });
          });
        }
        if (paths.length) api().removeBinary(paths, function () { clearQueue(); });
        else clearQueue();
      });
    });
  }

  /* ---------------- pull: the state document ---------------- */
  /* refresh what the user is LOOKING AT after a pull — never navigate */
  function rerenderCurrent(changed) {
    try {
      KOS.store.replaced("device", changed);   /* the theme, the HUD, the rail … */
      /* W2: only a page that reads what the pull moved is redrawn, and a
         page with work in it shows "Updated on another device · Refresh"
         instead (js/core/redraw.js). No keys = unknown = everything. */
      if (KOS.rerender) KOS.rerender({ background: "hard", changed: changed || null, source: "device" });
    } catch (e) { console.warn("cloudsync: rerender after remote apply failed", e); }
  }
  /* Take a cloud document in. done(err, applied, merged): `merged` is
     true when this device held unsynced changes of its own, which were
     three-way merged with the cloud copy rather than replaced by it — the
     caller then pushes the result. */
  function applyRemoteState(row, meta, done, opts) {
    var incoming = row.state_json;
    if (!validDoc(incoming)) {
      done(new Error("The cloud copy of the app state looks invalid — not applied."));
      return;
    }
    /* an empty remote must never clobber meaningful local data */
    if (!stateMeaningful(incoming) && stateMeaningful(KOS.store.state)) {
      console.warn("cloudsync: remote state is empty while local has data — refusing to apply.");
      meta.state.remoteTs = row.updated_at;   // acknowledged, not applied; the next push overwrites it
      meta.state.lastPushedHash = null; cleanStateHash = null; forceNextPush = true;
      done(null, false, false);
      return;
    }
    /* __seq is the sync engine's own bookkeeping — record it, then keep it
       out of app state so it can never feed the dirty hash back to itself */
    var remoteSeq = docSeq(incoming);
    if ("__seq" in incoming) delete incoming.__seq;
    function go(base) {
      /* dirty = this device holds edits the cloud has not seen (with no
         recorded hash, on a first link: "whatever is meaningful"). Decided
         inside land, at the moment the document is replaced. */
      land(incoming, base, meta, function (err, out) {
        if (err) { done(err); return; }
        meta.state.seq = remoteSeq;
        meta.state.remoteTs = row.updated_at;
        if (out.merged) {
          noteMerge(out.stats);
          /* the merged document descends from the cloud copy and is dirty
             against it — the push that follows uploads it */
          meta.state.lastPushedHash = null; cleanStateHash = null;
        } else {
          meta.state.lastPushedHash = cleanStateHash = hashStr(JSON.stringify(out.sync));
        }
        saveBase(incoming, function () { done(null, true, out.merged); });
      });
    }
    /* the first link's two documents have never met: no base */
    if (opts && opts.noBase) go(null);
    else loadBase(go);
  }
  function pullState(meta, done) {
    /* the common case by far: nothing new since our last pull, answered
       by a timestamp instead of by a copy of the whole document */
    fetchStateHead(function (err, head) {
      if (err) { done(err); return; }
      if (!head) { done(null, false, false); return; }
      if (tsMs(head.updated_at) <= tsMs(meta.state.remoteTs)) { done(null, false, false); return; }
      if (head.row) { applyRemoteState(head.row, meta, done); return; }
      api().fetchState(function (e2, row) {
        if (e2) { done(e2); return; }
        if (!row) { done(null, false, false); return; }
        if (tsMs(row.updated_at) <= tsMs(meta.state.remoteTs)) { done(null, false, false); return; }
        applyRemoteState(row, meta, done);
      });
    });
  }

  /* ---------------- pull: media entries ---------------- */
  function applyMediaRow(row, meta, out, next) {
    var m = meta.media[row.entry_id];
    /* echo of our own push, or nothing newer than we already recorded */
    if (m && tsMs(row.updated_at) <= tsMs(m.remoteTs)) { next(); return; }
    if (row.deleted) {
      KOS.mediadb.getBySyncId(row.entry_id, function (err, local) {
        function fin() {
          meta.media[row.entry_id] = { remoteTs: row.updated_at, deleted: true };
          out.deleted++;
          next();
        }
        if (err || !local) { fin(); return; }
        KOS.mediadb.remove(local.id, function () { fin(); }, { skipTombstone: true });
      });
      return;
    }
    var rec = row.data_json && typeof row.data_json === "object" ? row.data_json : {};
    rec.syncId = row.entry_id;
    KOS.mediadb.getBySyncId(row.entry_id, function (err, local) {
      if (err) { next(); return; }
      if (local && m && local.updatedAt !== m.cleanLocal) {
        /* the local copy changed since our last common state — local wins
           (it pushes next cycle and overwrites this remote row) */
        next();
        return;
      }
      function saved(e2, recSaved) {
        if (!e2 && recSaved) {
          meta.media[row.entry_id] = { remoteTs: row.updated_at, cleanLocal: recSaved.updatedAt };
          out.applied++;
        }
        next();
      }
      if (local) { rec.id = local.id; KOS.mediadb.put(rec, saved); return; }
      /* No row carries this syncId — but the same MEDIA may already be
         here under another one. Two devices that each pulled AniList (or
         VNDB) minted two syncIds for one title, and applying the remote
         row as an addition is exactly how the vault grew duplicates. Match
         by provider identity instead, fold the two into one row and keep
         the lexically smaller syncId — a tie-break every device computes
         the same way, so both converge on one cloud row; the loser is
         tombstoned so its cloud copy is deleted rather than re-pulled. */
      findByProviderId(rec, function (dup) {
        if (!dup) { delete rec.id; KOS.mediadb.add(rec, saved); return; }
        var remote = KOS.mediadb.normalise(rec);
        remote.updatedAt = rec.updatedAt || remote.updatedAt;
        var merged = KOS.media.mergeRows([dup, remote]);
        var winner = dup.syncId < row.entry_id ? dup.syncId : row.entry_id;
        var loser = winner === dup.syncId ? row.entry_id : dup.syncId;
        merged.id = dup.id;
        merged.syncId = winner;
        KOS.mediadb.put(merged, function (e3, recSaved) {
          if (e3 || !recSaved) { next(); return; }
          out.applied++;
          /* GO-29 / CL-90: links to the losing syncId follow the winner */
          if (KOS.mediaLink) KOS.mediaLink.repoint({ syncId: loser, id: loser === dup.syncId ? dup.id : null }, recSaved);
          /* either way the merged row differs from what the cloud holds,
             so it is left DIRTY (no cleanLocal) and pushes next cycle; the
             losing remote row is remembered as deleted so its echo is
             ignored */
          meta.media[row.entry_id] = winner === row.entry_id
            ? { remoteTs: row.updated_at, cleanLocal: null }
            : { remoteTs: row.updated_at, deleted: true };
          KOS.mediadb.recordTombstones([{ syncId: loser, module: recSaved.module, ts: Date.now() }], function () { next(); });
        });
      });
    });
  }
  /* the provider identity a vault row is matched on across devices —
     the same order bulkUpsert uses (VNDB, AniList, MAL) */
  function findByProviderId(rec, cb) {
    var x = rec.externalIds || {};
    var tries = [];
    if (x.vndbId != null) tries.push(["vndb", x.vndbId]);
    if (x.anilistId != null) tries.push(["anilist", x.anilistId]);
    if (x.malId != null) tries.push(["mal", x.malId]);
    (function step() {
      var t = tries.shift();
      if (!t) { cb(null); return; }
      KOS.mediadb.getByExternal(t[0], t[1], function (err, hit) {
        if (!err && hit && hit.module === (rec.module === "manga" || rec.module === "ln" ? "books" : rec.module) &&
            hit.syncId && hit.syncId !== rec.syncId) { cb(hit); return; }
        step();
      });
    })();
  }
  /* W2: the stores outside the state document a pull moved in this cycle,
     named to the change bus at its end (js/core/redraw.js) */
  var storesMoved = {};
  function movedBy(key, done) {
    return function (e, o) { if (o && (o.applied || o.deleted)) storesMoved[key] = 1; done(e, o); };
  }
  function pullMedia(meta, done) {
    done = movedBy("db:media", done);
    var out = { applied: 0, deleted: 0 };
    var since = meta.cursor.media;
    var offset = 0, maxTs = since;
    (function page() {
      /* DI-11: ask from two minutes before the cursor (a row the server committed late sits
         behind it); applyMediaRow skips a row this device already holds at that stamp */
      api().fetchMediaSince(KOS.sideSync ? KOS.sideSync.since(since) : since, offset, function (err, rows) {
        if (err) { done(err, out); return; }
        rows = rows || [];
        var i = 0;
        (function step() {
          if (i >= rows.length) {
            if (rows.length === PAGE) { offset += PAGE; page(); }
            else { meta.cursor.media = maxTs; done(null, out); }
            return;
          }
          var row = rows[i++];
          if (!maxTs || tsMs(row.updated_at) > tsMs(maxTs)) maxTs = row.updated_at;
          applyMediaRow(row, meta, out, step);
        })();
      });
    })();
  }

  /* ---------------- pull: attachment metadata ---------------- */
  function applyFileRow(row, meta, out, next) {
    var f = meta.files[row.file_id];
    if (f && tsMs(row.updated_at) <= tsMs(f.remoteTs)) { next(); return; }
    if (!KOS.attach || !KOS.attach.available()) { next(); return; }
    if (row.deleted) {
      KOS.attach.getByFileId(row.file_id, function (err, local) {
        function fin() {
          meta.files[row.file_id] = { remoteTs: row.updated_at, deleted: true };
          out.deleted++;
          next();
        }
        if (err || !local) { fin(); return; }
        KOS.attach.remove(local.id, function () { fin(); }, { skipTombstone: true });
      });
      return;
    }
    var mj = row.meta_json || {};
    KOS.attach.putRemoteMeta({
      fileId: row.file_id,
      subject: mj.subject || (row.entry_id ? String(row.entry_id).split(":")[0] : ""),
      ref: mj.ref || (row.entry_id ? String(row.entry_id).split(":").slice(1).join(":") : ""),
      name: row.name, mime: row.mime_type, size: row.size,
      note: mj.note || "", added: mj.added || null,
      updatedAt: tsMs(row.updated_at),
      kind: mj.kind || null, aliases: mj.aliases || null, links: mj.links || null, hash: mj.hash || null, origin: mj.origin || null
    }, function (err, rec) {
      if (!err && rec) {
        meta.files[row.file_id] = { remoteTs: row.updated_at, cleanLocal: rec.updatedAt,
                                    uploaded: !!row.binary_uploaded };
        out.applied++;
      }
      next();
    });
  }
  function pullFiles(meta, done) {
    done = movedBy("db:files", done);
    var out = { applied: 0, deleted: 0 };
    var since = meta.cursor.files;
    var offset = 0, maxTs = since;
    (function page() {
      api().fetchFilesSince(KOS.sideSync ? KOS.sideSync.since(since) : since, offset, function (err, rows) {   // DI-11, as above
        if (err) { done(err, out); return; }
        rows = rows || [];
        var i = 0;
        (function step() {
          if (i >= rows.length) {
            if (rows.length === PAGE) { offset += PAGE; page(); }
            else { meta.cursor.files = maxTs; done(null, out); }
            return;
          }
          var row = rows[i++];
          if (!maxTs || tsMs(row.updated_at) > tsMs(maxTs)) maxTs = row.updated_at;
          applyFileRow(row, meta, out, step);
        })();
      });
    })();
  }

  /* ---------------- first link ---------------- */
  function assessLink(meta, done) {
    KOS.mediadb.count(null, function (e1, localMedia) {
      function withFiles(localFiles) {
        var localHas = stateMeaningful(KOS.store.state) || localMedia > 0 || localFiles > 0;
        api().fetchState(function (e2, stateRow) {
          if (e2) { done(e2); return; }
          api().countMedia(function (e3, remoteMedia) {
            if (e3) { done(e3); return; }
            var remoteHas = (stateRow && stateMeaningful(stateRow.state_json)) || remoteMedia > 0;
            if (!localHas && !remoteHas) done(null, { kind: "fresh" });
            else if (localHas && !remoteHas) done(null, { kind: "localOnly" });
            else if (!localHas && remoteHas) done(null, { kind: "remoteOnly", stateRow: stateRow });
            else done(null, { kind: "both", stateRow: stateRow });
          });
        });
      }
      if (KOS.attach && KOS.attach.available()) {
        KOS.attach.listMeta(function (e4, items) { withFiles((items || []).length); });
      } else withFiles(0);
    });
  }

  /* adopt everything remote onto an empty device */
  function adoptRemote(meta, done) {
    pullState(meta, function (e1) {
      if (e1) { done(e1); return; }
      pullMedia(meta, function (e2) {
        if (e2) { done(e2); return; }
        pullFiles(meta, function (e3) {
          if (e3) { done(e3); return; }
          meta.linked = true;
          done(null);
        });
      });
    });
  }

  /* the "both sides have data" merge: media per-entry (adopt-or-insert with
     external-id and title fallbacks so the same show tracked on two devices
     becomes ONE row, not two), files by fileId, and the state documents
     three-way merged with no common ancestor. The one place local client
     time meets server time is the newer-copy decision for a matched media
     pair — a one-time, first-link-only comparison, documented in Help. */
  /* data-integrity#3: what the first link combined, counted: the
     Collection's rows by where they came from, the study record's domains
     by how many each gained or lost. Kept for Backup & Restore. */
  var linkCounts = null;
  function linkReport(before) {
    var c = linkCounts || { added: 0, updated: 0, kept: 0 }, lines = [];
    var media = [c.added ? c.added + " from the cloud" : null, c.updated ? c.updated + " updated from the cloud" : null,
      c.kept ? c.kept + " kept as on this device" : null].filter(Boolean);
    if (media.length) lines.push("Collection: " + media.join(", "));
    lines = lines.concat(KOS.store.tallyWords ? KOS.store.tallyWords(KOS.store.tally(KOS.store.state), before, true) : []);
    if (KOS.store.noteReport) KOS.store.noteReport({ kind: "link", lines: lines.length ? lines : ["Nothing new on either side: the two copies already matched"] });
    return lines;
  }
  function firstLinkMerge(stateRow, meta, done) {
    KOS.mediadb.query({}, function (err, locals) {
      if (err) { done(err); return; }
      var bySync = {}, byExt = { anilist: {}, mal: {}, vndb: {} }, byTitleMod = {};
      locals.forEach(function (e) {
        if (e.syncId) bySync[e.syncId] = e;
        var x = e.externalIds || {};
        if (x.anilistId != null) byExt.anilist[e.module + "|" + x.anilistId] = e;
        if (x.malId != null) byExt.mal[e.module + "|" + x.malId] = e;
        if (x.vndbId != null) byExt.vndb[e.module + "|" + x.vndbId] = e;
        var tk = e.module + "|" + (e.titleLower || String(e.title || "").toLowerCase());
        if (!byTitleMod[tk]) byTitleMod[tk] = e;
      });
      var claimed = {};   // local id → already matched to a remote row
      linkCounts = { added: 0, updated: 0, kept: 0 };
      function matchLocal(row) {
        var d = row.data_json || {};
        var cand = bySync[row.entry_id] || null;
        var x = d.externalIds || {};
        if (!cand && x.anilistId != null) cand = byExt.anilist[row.module + "|" + x.anilistId];
        if (!cand && x.malId != null) cand = byExt.mal[row.module + "|" + x.malId];
        if (!cand && x.vndbId != null) cand = byExt.vndb[row.module + "|" + x.vndbId];
        if (!cand && d.title) cand = byTitleMod[row.module + "|" + String(d.title).toLowerCase()];
        if (cand && claimed[cand.id]) return null;
        return cand || null;
      }
      var offset = 0, maxTs = null;
      (function page() {
        api().fetchMediaSince(null, offset, function (e2, rows) {
          if (e2) { done(e2); return; }
          rows = rows || [];
          var i = 0;
          (function step() {
            if (i >= rows.length) {
              if (rows.length === PAGE) { offset += PAGE; page(); return; }
              finishState();
              return;
            }
            var row = rows[i++];
            if (!maxTs || tsMs(row.updated_at) > tsMs(maxTs)) maxTs = row.updated_at;
            if (row.deleted) { meta.media[row.entry_id] = { remoteTs: row.updated_at, deleted: true }; step(); return; }
            var local = matchLocal(row);
            if (!local) {
              var rec = row.data_json && typeof row.data_json === "object" ? row.data_json : {};
              rec.syncId = row.entry_id;
              delete rec.id;
              KOS.mediadb.add(rec, function (e3, saved) {
                if (!e3 && saved) { meta.media[row.entry_id] = { remoteTs: row.updated_at, cleanLocal: saved.updatedAt }; linkCounts.added++; }
                step();
              });
              return;
            }
            claimed[local.id] = true;
            var remoteNewer = tsMs(row.updated_at) > (local.updatedAt || 0);
            if (remoteNewer) {
              var rec2 = row.data_json && typeof row.data_json === "object" ? row.data_json : {};
              rec2.syncId = row.entry_id;
              rec2.id = local.id;
              KOS.mediadb.put(rec2, function (e4, saved) {
                if (!e4 && saved) { meta.media[row.entry_id] = { remoteTs: row.updated_at, cleanLocal: saved.updatedAt }; linkCounts.updated++; }
                step();
              });
            } else {
              /* keep the local copy, adopt the remote identity, leave it
                 dirty so the next push uploads local content over it */
              local.syncId = row.entry_id;
              KOS.mediadb.put(local, function (e5, saved) {
                if (!e5 && saved) { meta.media[row.entry_id] = { remoteTs: row.updated_at, cleanLocal: null }; linkCounts.kept++; }
                step();
              });
            }
          })();
        });
      })();
      function finishState() {
        meta.cursor.media = maxTs;
        pullFiles(meta, function (e6) {
          if (e6) { done(e6); return; }
          var incoming = stateRow && stateRow.state_json;
          if (validDoc(incoming) && stateMeaningful(incoming)) {
            /* no base: the two documents have never met. The merged document
               is pushed by the cycle that follows, as a compare-and-set on
               the sequence just read (never an unconditional overwrite). */
            applyRemoteState(stateRow, meta, function (eS) {
              if (eS) { done(eS); return; }
              meta.linked = true;
              done(null);
            }, { noBase: true });
            return;
          }
          /* nothing meaningful in the cloud document: this device's copy
             is the account's copy — leave the hash null so the push phase
             uploads it */
          meta.state.lastPushedHash = null; cleanStateHash = null; forceNextPush = true;
          if (stateRow) meta.state.remoteTs = stateRow.updated_at;
          meta.linked = true;
          done(null);
        });
      }
    });
  }

  /* ---------------- restore reconcile ----------------
     After importFull the local data is the truth: remote rows the backup
     does not hold are tombstoned, never for a part it left (34). */
  function restoreReconcile(meta, left, done) {
    if (!left.media) meta.media = {};
    if (!left.files) meta.files = {};
    meta.state = { remoteTs: null, lastPushedHash: null, seq: 0 };
    cleanStateHash = null;
    KOS.mediadb.query({}, function (err, locals) {
      if (err) { done(err); return; }
      var have = {};
      locals.forEach(function (e) { if (e.syncId) have[e.syncId] = true; });
      var missing = [];
      var offset = 0;
      if (left.media) filesPass();
      else (function page() {
        api().listMediaIds(offset, function (e2, rows) {
          if (e2) { done(e2); return; }
          rows = rows || [];
          rows.forEach(function (r) { if (!have[r.entry_id]) missing.push(r.entry_id); });
          if (rows.length === 1000) { offset += 1000; page(); return; }
          filesPass();
        });
      })();
      function filesPass() {
        var haveF = {}, missingF = [];
        function finish() {
          var q = missing.map(function (id) { return { syncId: id, module: "anime", ts: Date.now() }; });
          KOS.mediadb.recordTombstones(q, function () {
            if (!missingF.length) { KOS.mediadb.setKV(RESTORE_FLAG, false, function () { done(null); }); return; }
            KOS.mediadb.getKV(FILE_DELETES_KEY, function (e5, cur) {
              cur = Array.isArray(cur) ? cur : [];
              missingF.forEach(function (id) { cur.push({ fileId: id, ts: Date.now() }); });
              KOS.mediadb.setKV(FILE_DELETES_KEY, cur, function () {
                KOS.mediadb.setKV(RESTORE_FLAG, false, function () { done(null); });
              });
            });
          });
        }
        if (!KOS.attach || !KOS.attach.available()) { finish(); return; }
        KOS.attach.listMeta(function (e3, items) {
          if (e3) { done(e3); return; }
          items.forEach(function (m) { if (m.fileId) haveF[m.fileId] = true; });
          if (left.files) {
            /* a file that did not restore comes back from the cloud */
            Object.keys(meta.files).forEach(function (id) { if (!haveF[id]) delete meta.files[id]; });
            meta.cursor.files = null;
            finish();
            return;
          }
          var offsetF = 0;
          (function pageF() {
            api().listFileIds(offsetF, function (e4, rows) {
              if (e4) { done(e4); return; }
              rows = rows || [];
              rows.forEach(function (r) { if (!haveF[r.file_id]) missingF.push(r.file_id); });
              if (rows.length === 1000) { offsetF += 1000; pageF(); return; }
              finish();
            });
          })();
        });
      }
    });
  }

  /* ---------------- one full cycle ---------------- */
  function cycle(reason, cb) {
    cb = cb || function () {};
    if (!ready()) { setStatus("unconfigured"); cb(null, null); return; }
    if (!uid()) { setStatus("signedOut"); cb(null, null); return; }
    if (!online()) { setStatus("offline", pendingHint ? "changes pending" : ""); cb(null, null); return; }
    if (running) { queuedCycle = true; cb(null, null); return; }
    /* a repair is changing the stores (the picture move runs after the
       first pull): look again shortly rather than sync under it */
    if (KOS.repairs && KOS.repairs.applying && KOS.repairs.applying()) {
      setTimeout(function () { cycle(reason, cb); }, 900);
      return;
    }
    running = true;
    lastError = null;
    pushedThisCycle = false;
    appliedThisCycle = false;
    setStatus("syncing");
    var release = function () {};

    function finish(err, summary) {
      running = false;
      lastCycleEnd = Date.now();
      release();
      if (pushedThisCycle) { pushedThisCycle = false; rtAnnounce(); }
      if (err) {
        lastError = err;
        setStatus("error", err.message);
      } else {
        pendingHint = false;
        lastSyncAt = Date.now();
        /* the account's copy is here: repairs that wait for it may run
           (settled), and again whenever a cloud document landed */
        var firstGood = !pulledOnce;
        pulledOnce = true;
        if (firstGood || appliedThisCycle) kickRepairs();
        /* UR-3: the Daily Review's auto-open waited for the account's copy */
        if (firstGood && KOS.reviewSheet && KOS.reviewSheet.maybeOpen) setTimeout(function () { try { KOS.reviewSheet.maybeOpen(); } catch (eR) { /* not data */ } }, 0);
        setStatus("synced");
        var movedKeys = Object.keys(storesMoved);
        storesMoved = {};
        /* your picture picks (invariant 30a): after the first good cycle, and
           whenever a document, a title or a file arrived or one is still due */
        if (KOS.visualPicks && (firstGood || appliedThisCycle || movedKeys.length || KOS.visualPicks.due())) setTimeout(function () { KOS.visualPicks.run(); }, 0);
        if (movedKeys.length && KOS.changes) { try { KOS.changes.note(movedKeys, { source: "device" }); } catch (eN) { /* a redraw is not data */ } }
        if (summary && (summary.applied || summary.deleted)) {
          toast("Cloud sync: " + (summary.applied ? summary.applied + " item" + (summary.applied === 1 ? "" : "s") + " updated from your other device" : "") +
            (summary.applied && summary.deleted ? ", " : "") +
            (summary.deleted ? summary.deleted + " removed" : "") + ".");
        }
      }
      if (queuedCycle) { queuedCycle = false; setTimeout(function () { cycle("queued"); }, 250); }
      else if (!err) setTimeout(autoUpload, 1500);
      cb(err || null, summary || null);
    }

    withCycleLock(function (rel) {
     release = rel;
     /* what the other tabs wrote, before anything is compared or sent */
     try { if (KOS.store.sync) KOS.store.sync(); } catch (eS) { /* the cycle reads the state as it is */ }
     loadMeta(function (e0, meta) {
      if (e0) { finish(e0); return; }
      var fresh = !meta.linked;
      blocked = fresh ? meta.linkFail || null : null;

      function main() {
        KOS.mediadb.getKV(RESTORE_FLAG, function (eR, restorePending) {
          /* A restore is the user declaring this backup authoritative for
             the account, so it is not merged — the restored document is
             allowed to land on top of a newer cloud copy unconditionally. */
          if (restorePending) forceNextPush = true;
          function afterReconcile(eRec) {
            if (eRec) { saveMeta(meta, function () { finish(eRec); }); return; }
            pushState(meta, function (e1) {
              if (e1) { saveMeta(meta, function () { finish(e1); }); return; }
              pushMediaDeletes(meta, function (e2) {
                if (e2) { saveMeta(meta, function () { finish(e2); }); return; }
                pushMedia(meta, function (e3) {
                  if (e3) { saveMeta(meta, function () { finish(e3); }); return; }
                  pushFileDeletes(meta, function (e4) {
                    if (e4) { saveMeta(meta, function () { finish(e4); }); return; }
                    pushFiles(meta, function (e5) {
                      if (e5) { saveMeta(meta, function () { finish(e5); }); return; }
                      pullState(meta, function (e6, applied, merged) {
                        if (e6) { saveMeta(meta, function () { finish(e6); }); return; }
                        /* a pull that had to merge leaves the merged document
                           dirty against the cloud — send it now, not next cycle */
                        function afterState(e6b) {
                          if (e6b) { saveMeta(meta, function () { finish(e6b); }); return; }
                          pullMedia(meta, function (e7, mOut) {
                            if (e7) { saveMeta(meta, function () { finish(e7); }); return; }
                            pullFiles(meta, function (e8, fOut) {
                              var summary = {
                                applied: (mOut ? mOut.applied : 0) + (fOut ? fOut.applied : 0),
                                deleted: (mOut ? mOut.deleted : 0) + (fOut ? fOut.deleted : 0)
                              };
                              saveMeta(meta, function () { finish(e8 || null, summary); });
                            });
                          });
                        }
                        if (merged) pushState(meta, afterState);
                        else afterState(null);
                      });
                    });
                  });
                });
              });
            });
          }
          /* fresh: a link just took in every row, so one missing here failed to
             save. true: an older version's note, which did not say what it left */
          if (restorePending && meta.linked) restoreReconcile(meta, fresh || restorePending === true ? { media: 1, files: 1 } : restorePending, afterReconcile);
          else afterReconcile(null);
        });
      }

      if (meta.linked) { main(); return; }

      /* first sign-in of this account on this device — every outcome is
         automatic, and none of them can lose data: adopting fills an
         empty device, uploading fills an empty account, and merging
         combines (media per entry, state three-way with no ancestor) */
      assessLink(meta, function (eA, res) {
        if (eA) { finish(eA); return; }
        if (res.kind === "fresh") {
          meta.linked = true;
          saveMeta(meta, function () { main(); });
        } else if (res.kind === "remoteOnly") {
          var before0 = KOS.store.tally ? KOS.store.tally(KOS.store.state) : {};
          linkCounts = null;
          adoptRemote(meta, function (eB) {
            if (eB) { finish(eB); return; }
            saveMeta(meta, function () {
              linkReport(before0);
              toast("Cloud data downloaded — this device now mirrors your account.", false, { label: "Details", run: function () { KOS.show("data"); } });
              rerenderCurrent();
              main();
            });
          });
        } else if (res.kind === "localOnly") {
          /* validate through the R3 serializer first — the same gate the
             backup export uses — then let the idempotent push do the rest */
          KOS.store.snapshotFull(function (eS, snapshot) {
            if (eS) { finish(eS); return; }
            if (!snapshot || !validDoc(snapshot.state)) {
              finish(new Error("The local data failed validation — nothing was uploaded."));
              return;
            }
            meta.linked = true;
            meta.state.lastPushedHash = null; cleanStateHash = null; forceNextPush = true;
            saveMeta(meta, function () {
              if (KOS.store.noteReport) KOS.store.noteReport({ kind: "link", lines: ["This device's data became your account's copy: the account held nothing yet"] });
              toast("Local data uploaded — this account now syncs across devices.");
              main();
            });
          });
        } else {
          /* this device holds data AND so does the account: keep a
             verified copy of everything here first, then combine */
          var combine = function (cp) {
            if (cp) meta.firstLinkCheckpoint = cp.id;
            delete meta.linkFail; blocked = null;
            var before = KOS.store.tally ? KOS.store.tally(KOS.store.state) : {};
            firstLinkMerge(res.stateRow || null, meta, function (eM) {
              if (eM) { finish(eM); return; }
              saveMeta(meta, function () {
                var lines = linkReport(before);
                toast("Merged with your cloud data" + (lines.length ? ": " + lines.slice(0, 3).join(", ") + (lines.length > 3 ? " and more" : "") : ", nothing new on either side") + ".", false,
                  { label: "Details", run: function () { KOS.show("data"); } });
                main();
              });
            });
          };
          if (consentNoBackup) {
            /* the user's own choice after the backup kept failing */
            consentNoBackup = false;
            meta.linkedWithoutBackup = Date.now();
            combine(null);
            return;
          }
          var lf = meta.linkFail;
          var asked = reason === "manual" || reason === "retry" || reason === "migrate" || reason === "pre-upload";
          if (lf && !asked && Date.now() - (lf.at || 0) < linkWait(lf)) { finish(linkNote(lf.reason, true)); return; }
          firstLinkCheckpoint(function (eC, cp, why) {
            if (why) {
              meta.linkFail = blocked = { n: ((lf && lf.n) || 0) + 1, at: Date.now(), reason: String(why) };
              saveMeta(meta, function () { finish(linkNote(why, false)); });
              return;
            }
            combine(cp);
          });
        }
      });
     });
    });
  }
  /* one tab's cycle at a time. fn(release): release() must be called when
     the cycle ends; without Web Locks it runs at once, as before. */
  function locksApi() {
    if (_locks) return _locks;
    try { return navigator.locks && typeof navigator.locks.request === "function" ? navigator.locks : null; } catch (e) { return null; }
  }
  function withCycleLock(fn) {
    var L = locksApi(), entered = false;
    function enter(rel) { if (entered) { rel(); return; } entered = true; fn(rel); }
    if (!L) { enter(function () {}); return; }
    var p;
    try {
      p = L.request(CYCLE_LOCK, function () {
        return new Promise(function (res) {
          var t = setTimeout(res, CYCLE_LOCK_MAX);
          enter(function () { clearTimeout(t); res(); });
        });
      });
    } catch (e) { enter(function () {}); return; }
    if (p && p.catch) p.catch(function () { enter(function () {}); });
  }
  /* repairs that wait for the account's copy (KOS.repairs `ready`) */
  function kickRepairs() {
    if (!KOS.repairs || !KOS.repairs.runAuto) return;
    setTimeout(function () {
      function tidy() {
        /* profile records no state references any more (the loser of two
           uploads made at once), a week after they were made */
        try {
          if (settled() && KOS.profilePics && KOS.profilePics.sweep) {
            var q = KOS.profilePics.sweep(); if (q && q.catch) q.catch(function () {});
          }
        } catch (e2) { /* housekeeping */ }
      }
      try { var p = KOS.repairs.runAuto(); if (p && p.then) p.then(tidy, tidy); else tidy(); } catch (e) { /* a repair is never the cycle's failure */ }
    }, 0);
  }
  /* SETTLED: this page load holds the account's copy, or knows there is no
     account to wait for. A repair that MOVES synced state (the profile
     pictures) waits for it: run before the first pull, its change met a
     newer cloud copy as this device's own edit and won. */
  function settled() {
    if (_api && _session) return pulledOnce;
    if (!decided) return false;
    return ready() && uid() ? pulledOnce : true;
  }
  /* the account's copy is still on its way: the engine is starting, or is
     signed in and has not finished a first cycle. False signed out, and
     once stopped — for what would rather wait for the pull than act on a
     stale copy (the Daily Review's auto-open, UR-3). */
  function awaiting() {
    if (_api && _session) return !pulledOnce;
    if (!started) return false;
    if (!decided) return true;
    return ready() && uid() ? !pulledOnce : false;
  }
  function linkWithoutBackup(cb) {
    consentNoBackup = true;
    cycle("consent", function (err, out) { cb && cb(err || null, out || null); });
  }

  /* ---------------- explicit user actions ---------------- */
  /* Kept for callers that predate automatic linking: there is no pending
     decision any more, so this is simply a cycle. */
  function migrateUp(cb) { cycle("migrate", function (err) { cb && cb(err || null, err ? null : {}); }); }

  /* explicit binary upload — "Sync files now". cb(err, report). */
  function uploadBinaries(cb) {
    cb = cb || function () {};
    if (!uid()) { cb(new Error("Sign in first.")); return; }
    if (!KOS.attach || !KOS.attach.available()) { cb(new Error("The file store isn't available here.")); return; }
    /* metadata first, so every binary has a row to hang off */
    cycle("pre-upload", function () {
      loadMeta(function (e0, meta) {
        if (e0) { cb(e0); return; }
        KOS.attach.listMeta(function (err, items) {
          if (err) { cb(err); return; }
          var todo = (items || []).filter(function (m) {
            var f = meta.files[m.fileId];
            return m.fileId && m.hasBlob && !m.local && !(f && f.uploaded);
          });
          var report = { uploaded: 0, skipped: (items || []).length - todo.length, failed: [] };
          var i = 0;
          setStatus("syncing", "uploading files");
          (function step() {
            if (i >= todo.length) {
              saveMeta(meta, function () {
                setStatus(lastError ? "error" : "synced");
                cb(null, report);
              });
              return;
            }
            var m = todo[i++];
            KOS.attach.getByFileId(m.fileId, function (e1, rec) {
              if (e1 || !rec || !rec.blob) {
                report.failed.push({ name: m.name, error: "local read failed" });
                step();
                return;
              }
              api().uploadBinary(storagePath(m.fileId, m.name), rec.blob, m.mime, function (e2) {
                if (e2) { report.failed.push({ name: m.name, error: e2.message }); step(); return; }
                api().markUploaded(m.fileId, function (e3, rows) {
                  if (!e3) {
                    var f = meta.files[m.fileId] || {};
                    f.uploaded = true;
                    if (rows && rows[0] && rows[0].updated_at) f.remoteTs = rows[0].updated_at;
                    meta.files[m.fileId] = f;
                    report.uploaded++;
                  } else {
                    report.failed.push({ name: m.name, error: e3.message });
                  }
                  step();
                });
              });
            });
          })();
        });
      });
    });
  }

  /* AUTOMATIC BINARY SYNC (files plan §7, decision D): after a good
     cycle, a few files not yet in your private bucket go up — under the
     25 MB cap, never one kept on this device only, a handful a cycle so a
     big library trickles rather than floods. Per device, on by default
     (state.ui.filesAutoUpload); "Sync files now" still sends the rest. */
  var AUTO_PER_CYCLE = 4, autoBusy = false;
  function autoUpload() {
    if (autoBusy || running || !uid() || !online() || !KOS.attach || !KOS.attach.available()) return;
    var ui = KOS.store.state.ui || {};
    /* off on this device: only your profile picture, banner and picture
       picks still go up (KOS.profilePics, KOS.visualPicks) — the state carried them to every device before
       they moved into the file store, so turning automatic upload off must
       not keep them from your other devices */
    var profileOnly = ui.filesAutoUpload === false;
    autoBusy = true;
    loadMeta(function (e0, meta) {
      if (e0) { autoBusy = false; return; }
      KOS.attach.listMeta(function (err, items) {
        var todo = (items || []).filter(function (m) {
          var f = meta.files[m.fileId];
          if (profileOnly && !(typeof m.origin === "string" && /^profile:/.test(m.origin))) return false;
          return m.fileId && m.hasBlob && !m.local && (m.size || 0) <= 25 * 1024 * 1024 && f && f.remoteTs && !f.uploaded && !f.deleted;
        }).sort(function (a, b) {
          /* the profile pictures first: they are on every page */
          return (/^profile:/.test(b.origin || "") ? 1 : 0) - (/^profile:/.test(a.origin || "") ? 1 : 0);
        }).slice(0, AUTO_PER_CYCLE);
        if (err || !todo.length) { autoBusy = false; return; }
        var i = 0;
        (function step() {
          if (i >= todo.length) { saveMeta(meta, function () { autoBusy = false; notifyFiles(); }); return; }
          var m = todo[i++];
          KOS.attach.getByFileId(m.fileId, function (e1, rec) {
            if (e1 || !rec || !rec.blob) { step(); return; }
            api().uploadBinary(storagePath(m.fileId, m.name), rec.blob, m.mime, function (e2) {
              if (e2) { step(); return; }
              api().markUploaded(m.fileId, function (e3, rows) {
                if (!e3) {
                  var f = meta.files[m.fileId] || {};
                  f.uploaded = true;
                  if (rows && rows[0] && rows[0].updated_at) f.remoteTs = rows[0].updated_at;
                  meta.files[m.fileId] = f;
                }
                step();
              });
            });
          });
        })();
      });
    });
  }
  function notifyFiles() { try { window.dispatchEvent(new window.CustomEvent("kos-files")); } catch (e) { /* old engine */ } }
  /* which files are safe in the cloud: {fileId: true} — the storage page
     and "Free up space" read it */
  function uploadedFiles(cb) {
    if (!uid()) { cb(null, {}); return; }
    loadMeta(function (err, meta) {
      if (err) { cb(err, {}); return; }
      var out = {};
      Object.keys(meta.files || {}).forEach(function (k) { if (meta.files[k] && meta.files[k].uploaded && !meta.files[k].deleted) out[k] = true; });
      cb(null, out);
    });
  }

  /* pull one binary down to this device (the ☁ Download action) */
  function downloadFile(fileId, cb) {
    cb = cb || function () {};
    if (!uid()) { cb(new Error("Sign in first.")); return; }
    KOS.attach.getByFileId(fileId, function (err, rec) {
      if (err || !rec) { cb(err || new Error("No local record for that file.")); return; }
      api().downloadBinary(storagePath(fileId, rec.name), function (e2, blob) {
        if (e2) { cb(e2); return; }
        KOS.attach.setBlob(fileId, blob, function (e3) { cb(e3 || null); });
      });
    });
  }

  /* ---------------- lifecycle ---------------- */
  /* Every KOS.show() ends in store.save(), so a plain page view nudges us.
     With ui/view prefs out of the synced document that nudge usually
     represents NOTHING to push — flipping the chip to "changes pending" for
     it made the chip pure noise. Media/file nudges are always real (their
     dirtiness is per-row and can't be checked from here). */
  var noteStateOnly = true;
  function noteChange(kind) {
    if (kind !== "state") noteStateOnly = false;
    if (!started || !uid()) { pendingHint = true; return; }
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(function () {
      debounceTimer = null;
      var onlyState = noteStateOnly;
      noteStateOnly = true;
      if (onlyState && cleanStateHash && syncableHash() === cleanStateHash) return;
      pendingHint = true;
      if (status.state === "synced" || status.state === "pending") setStatus("pending");
      cycle("change");
    }, PUSH_DEBOUNCE);
  }
  function noteRestore(left) {
    if (!KOS.mediadb || !KOS.mediadb.available()) return;
    KOS.mediadb.setKV(RESTORE_FLAG, left || {}, function () { noteChange("restore"); });
  }
  function syncNow(cb) { cycle("manual", cb); }
  function retry(cb) { lastError = null; cycle("retry", cb); }

  /* ---------------- the Realtime nudge ----------------
     One broadcast channel per account. A device that has just pushed
     sends a one-line "changed" note; every other device on the channel
     schedules a cycle, so a change made on the laptop is on the phone in
     a couple of seconds instead of at the next timer or tab focus. The
     note carries no data (a device id and a time), so a stranger who
     guessed the channel name would learn only that something synced —
     the tables behind it stay behind RLS. Everything here is guarded:
     without the channel API, or when the socket cannot connect, the
     timers and focus triggers carry on exactly as before. */
  var rtChannel = null;
  var rtTimer = null;
  var deviceId = Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
  function rtSchedule() {
    if (rtTimer) clearTimeout(rtTimer);
    rtTimer = setTimeout(function () { rtTimer = null; cycle("realtime"); }, REALTIME_DEBOUNCE);
  }
  function rtStart() {
    if (rtChannel || _api || !uid()) return;
    var c = KOS.cloud && KOS.cloud.client && KOS.cloud.client();
    if (!c || typeof c.channel !== "function") return;
    try {
      var ch = c.channel("kos-sync-" + uid(), { config: { broadcast: { self: false } } });
      ch.on("broadcast", { event: "changed" }, function (msg) {
        var payload = msg && msg.payload;
        if (payload && payload.device === deviceId) return;
        rtSchedule();
      });
      ch.subscribe();
      rtChannel = ch;
    } catch (e) {
      rtChannel = null;
    }
  }
  function rtStop() {
    if (rtTimer) { clearTimeout(rtTimer); rtTimer = null; }
    if (!rtChannel) return;
    try {
      var c = KOS.cloud.client();
      if (c && typeof c.removeChannel === "function") c.removeChannel(rtChannel);
      else rtChannel.unsubscribe();
    } catch (e) { /* the socket is already gone */ }
    rtChannel = null;
  }
  function rtAnnounce() {
    if (!rtChannel) return;
    try {
      var r = rtChannel.send({ type: "broadcast", event: "changed", payload: { device: deviceId, at: Date.now() } });
      if (r && typeof r.catch === "function") r.catch(function () {});
    } catch (e) { /* best effort */ }
  }

  function start() {
    if (started) return;
    started = true;
    setTimeout(function () {
      if (!ready()) {
        setStatus(KOS.cloud && KOS.cloud.configured() ? "signedOut" : "unconfigured");
        decided = true;
        kickRepairs();
        return;
      }
      KOS.cloud.onAuth(function (event) {
        if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED" || event === "INITIAL_SESSION") {
          if (uid()) { rtStart(); cycle("auth"); }
        } else if (event === "SIGNED_OUT") {
          rtStop();
          cleanStateHash = null;   // next account's cleanliness is unknown
          pulledOnce = false; blocked = null;
          consentNoBackup = false;   // a choice made for the account that just left
          setStatus("signedOut");
          kickRepairs();
        }
      });
      KOS.cloud.init(function (e0, session) {
        decided = true;
        if (session) { rtStart(); cycle("boot"); }
        else { setStatus("signedOut"); kickRepairs(); }
      });
      intervalTimer = setInterval(function () { cycle("interval"); }, INTERVAL);
      window.addEventListener("online", function () {
        setTimeout(function () { cycle("online"); }, 2000);
      });
      window.addEventListener("offline", function () {
        if (uid()) setStatus("offline", pendingHint ? "changes pending" : "");
      });
      document.addEventListener("visibilitychange", function () {
        if (document.visibilityState === "visible" && Date.now() - lastCycleEnd > MIN_PULL_GAP) cycle("visible");
      });
      window.addEventListener("focus", function () {
        if (Date.now() - lastCycleEnd > MIN_PULL_GAP) cycle("focus");
      });
    }, BOOT_DELAY);
  }
  function stop() {
    if (intervalTimer) { clearInterval(intervalTimer); intervalTimer = null; }
    if (debounceTimer) { clearTimeout(debounceTimer); debounceTimer = null; }
    rtStop();
    started = false;
  }

  KOS.cloudsync = {
    start: start,
    stop: stop,
    syncNow: syncNow,
    /* one cycle asked for by the app itself (KOS.ext, around a provider's
       lease): unlike Sync now it keeps every automatic wait — the first
       link's backup backoff above all */
    cycleNow: function (cb) { cycle("ext", cb); },
    retry: retry,
    noteChange: noteChange,
    noteRestore: noteRestore,
    migrateUp: migrateUp,
    uploadBinaries: uploadBinaries,
    downloadFile: downloadFile,
    autoUpload: autoUpload,
    uploadedFiles: uploadedFiles,
    onStatus: onStatus,
    getStatus: function () { return status; },
    /* Linking is automatic now; nothing is ever pending. Kept so callers
       written against the decision-era API keep working. */
    linkStatus: function () { return null; },
    /* {at, stats:{added, deleted, conflicts}} for the last time this device
       had to combine its own changes with another device's, or null */
    lastMerge: function () { return lastMerge; },
    /* what makes a document the user's data, or null (DI-03) */
    userData: userData,
    /* the local document as it was before the last replace, or null (DI-03) */
    preReplaced: preReplaced,
    /* … and as it was before this device was first linked (pinned), or null */
    preLinked: preLinked,
    dropPreLinked: dropPreLinked,
    /* this page load holds the account's copy, or there is none to wait for */
    settled: settled,
    /* signed in with sync on: what is written here can reach another device */
    account: function () { return ready() && !!uid(); },
    /* cb(document|null): the last one this device and the cloud agreed on */
    agreed: loadBase,
    awaiting: awaiting,
    /* {n, at, reason, consent} while the first link waits on a backup that
       will not verify (consent: the user may now link without one), or null */
    linkBlocked: function () {
      return blocked ? { n: blocked.n, at: blocked.at, reason: blocked.reason, consent: blocked.n >= LINK_CONSENT_AFTER } : null;
    },
    linkWithoutBackup: linkWithoutBackup,
    lastError: function () { return lastError ? lastError.message : null; },
    lastSync: function () { return lastSyncAt; },
    isRunning: function () { return running; },
    /* test seams — smoke17 injects a fake api + session and shrinks waits */
    /* the document a push sends (tests: what never leaves the device) */
    _syncableState: syncableState,
    _cycle: cycle,
    _config: function (opts) {
      opts = opts || {};
      if ("locks" in opts) _locks = opts.locks;
      if ("api" in opts) _api = opts.api;
      if ("session" in opts) { _session = opts.session; started = true; }
      if (opts.pushDebounce != null) PUSH_DEBOUNCE = opts.pushDebounce;
      if (opts.interval != null) INTERVAL = opts.interval;
      if (opts.minPullGap != null) MIN_PULL_GAP = opts.minPullGap;
      if (opts.bootDelay != null) BOOT_DELAY = opts.bootDelay;
      if (opts.page != null) PAGE = opts.page;
      if (opts.quiet != null) QUIET = !!opts.quiet;
    }
  };
})();
