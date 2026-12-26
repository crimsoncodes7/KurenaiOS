/* Kurenai OS — core/notify.js
   The notification centre's domain layer: ONE feed for the things that are
   about YOU — calendar alerts, reminders, assignment alerts, an episode
   airing for a title being watched, a Budget Planner item reaching its
   release day. Housekeeping (sync cycles, cloud state, repairs) is not a
   notification: it stays on its own page and in the toast.

   Shape of the contract (the same honesty as the alert tickers it joins):
   - The feed is a LEDGER of things that happened, `state.notify.items`,
     appended through push() by the surfaces that detect them. Nothing in
     here re-derives a due date: the calendar, reminders and assignments
     keep their own alert rules and their own once-only `notified` /
     `alerted` maps (invariant 42); they hand the fired alert here and the
     ledger dedupes on its deterministic id. So a reminder is never
     announced twice, and the feed never disagrees with the ticker.
   - The two things nobody else watched — an episode AIRING and a wishlist
     RELEASE — are watched here (tick), from data the app already holds:
     the airing cache (KOS.anime.recordAiring hands over the next-episode
     schedule of every watched title, kept small in `state.notify.airing`
     so the moment is remembered after the cache moves on) and the
     Planner's release dates.
   - read state is `state.notify.read[id] = ts`; both maps and the ledger
     ride the state document, so a notification read on the phone is read
     on the Mac (cloudmerge: natural-key array + keyed maps).
   - DEVICE alerts (the OS notification on a Mac, a PWA notification on a
     phone) are a per-device opt-in through the Notification permission —
     shown for a NEW item that arrived on this device while it was open,
     through the service-worker registration where one controls the page
     (that is what an installed phone app needs) and the plain
     constructor otherwise. There is no push server: an alert fires while
     the app is open, and the page says so.                               */
(function () {
  "use strict";
  window.KOS = window.KOS || {};
  var store = KOS.store;

  var CAP = 200;                       // ledger rows kept
  var RETAIN = 45 * 86400000;          // and no older than this
  var FRESH = 10 * 60 * 1000;          // an item this recent is "just happened" → device alert
  var listeners = [];

  var KINDS = {
    calendar:   { label: "Calendar",   glyph: "暦", section: "productivity", view: "calendar" },
    reminder:   { label: "Reminders",  glyph: "🔔", section: "productivity", view: "reminders" },
    assignment: { label: "Assignments", glyph: "課", section: "study", view: "assignments" },
    airing:     { label: "Airing",     glyph: "映", section: "collection", view: "anime" },
    wishlist:   { label: "Wishlist",   glyph: "願", section: "collection", view: "wishlist" },
    pacing:     { label: "Pacing",     glyph: "暦", section: "study", view: "pacing" },
    /* roadmap 1.6: a running Focus session nobody has touched for 30 min,
       and the session it then ended */
    focus:      { label: "Focus",      glyph: "集", section: "productivity", view: "focus" },
    /* a scheduled prompt's reply (core/aischedule.js): the message the user
       asked Kurenai to send at a time, arrived */
    assistant:  { label: "Assistant",  glyph: "助", section: "assistant", view: "assistant" },
    /* a saved report (core/reportstore.js): "Your week in review is ready" */
    reports:    { label: "Reports",    glyph: "録", section: "reports", view: "reports" },
    /* a goal (core/goals.js, roadmap 5.4): a period ending tomorrow, a
       deadline tomorrow, reached, or missed — one notice each, by id */
    goal:       { label: "Goals",      glyph: "標", section: "productivity", view: "goals" },
    /* Money (core/money.js): a trial ending tomorrow, a bill two days
       ahead, income a day late — id money:<rule>:<date> */
    money:      { label: "Money",      glyph: "円", section: "productivity", view: "money" },
    /* the Exams & Deadlines hub (roadmap 5.8, core/exams.js notices): a
       start-by that is today, an overdue milestone, a test tomorrow, exam
       season starting — id exam:<assessment>:<event> */
    exam:       { label: "Exams",      glyph: "試", section: "study", view: "exams" },
    /* a badge's tier earned (core/achievements.js, roadmap 5.16) — id
       ach:<badge>:<tier>, once; progress pings are never in the ledger */
    achievement: { label: "Badges",    glyph: "章", section: "governor", view: "achievements" }
  };

  function N() {
    var s = store.state;
    if (!s.notify || typeof s.notify !== "object") s.notify = {};
    if (!Array.isArray(s.notify.items)) s.notify.items = [];
    if (!s.notify.read || typeof s.notify.read !== "object") s.notify.read = {};
    if (!s.notify.airing || typeof s.notify.airing !== "object") s.notify.airing = {};
    return s.notify;
  }
  function emit() {
    listeners.forEach(function (fn) { try { fn(); } catch (e) { /* a listener must not break the feed */ } });
  }
  function onChange(fn) {
    if (typeof fn !== "function") return function () {};
    listeners.push(fn);
    return function off() { var i = listeners.indexOf(fn); if (i !== -1) listeners.splice(i, 1); };
  }

  /* ---------------- filters and quiet hours (frame 14b) ----------------
     Per device, in state.ui: a filtered kind is kept in the ledger but
     leaves the feed, the bell, the unread count and device alerts, so
     turning it back on loses nothing. Quiet hours hold device alerts only;
     the feed still records what happened. */
  function ui() { return store.state.ui = store.state.ui || {}; }
  function isMuted(kind) { var m = ui().notifyMuted; return !!(m && m[kind]); }
  /* Exam season's "Quiet the rest" (roadmap 5.8 §12.1): while it is on,
     notices from outside study wait — kept in the ledger, out of the feed,
     the bell, the count and device alerts — and come back when it ends.
     Exam, reminder and study notices are never held. */
  function isHeld(kind) { return !!(KOS.exams && KOS.exams.quieted && KOS.exams.quieted(kind)); }
  function held() { return N().items.filter(function (it) { return KINDS[it.kind] && !isMuted(it.kind) && isHeld(it.kind) && !N().read[it.id]; }).length; }
  function setMuted(kind, on) {
    if (!KINDS[kind]) return;
    var u = ui();
    u.notifyMuted = u.notifyMuted && typeof u.notifyMuted === "object" ? u.notifyMuted : {};
    if (on) u.notifyMuted[kind] = true; else delete u.notifyMuted[kind];
    store.save(); emit();
  }
  var QUIET_DEFAULT = { on: false, from: "23:00", to: "07:00" };
  function quiet() {
    var q = ui().notifyQuiet || {};
    var hm = /^([01]\d|2[0-3]):[0-5]\d$/;
    return { on: !!q.on, from: hm.test(q.from) ? q.from : QUIET_DEFAULT.from, to: hm.test(q.to) ? q.to : QUIET_DEFAULT.to };
  }
  function setQuiet(patch) {
    var u = ui();
    u.notifyQuiet = Object.assign(quiet(), patch || {});
    store.save(); emit();
  }
  /* inside the window, which may run past midnight (23:00–07:00) */
  function inQuiet(d) {
    d = d || new Date();
    /* a one-off hold (the Evening Review's Good night, roadmap 5.10): device
       alerts wait until the morning review, tonight only */
    var hold = +ui().notifyHoldUntil || 0;
    if (hold && d.getTime() < hold) return true;
    var q = quiet();
    if (!q.on) return false;
    var now = d.getHours() * 60 + d.getMinutes();
    var f = q.from.split(":"), t = q.to.split(":");
    var a = +f[0] * 60 + +f[1], b = +t[0] * 60 + +t[1];
    return a === b ? false : a < b ? now >= a && now < b : now >= a || now < b;
  }

  /* ---------------- the ledger ---------------- */
  function all() {
    var n = N();
    if (n.items.some(function (it) { return !it || !KINDS[it.kind]; })) { prune(n); store.save(); }
    return n.items.filter(function (it) { return !isMuted(it.kind) && !isHeld(it.kind); }).sort(function (a, b) { return b.ts - a.ts; });
  }
  function isRead(item) { return !!N().read[item.id]; }
  function unread() {
    var n = N();
    return all().filter(function (it) { return !n.read[it.id]; }).length;
  }
  function prune(n) {
    var floor = Date.now() - RETAIN;
    /* rows of a kind this build no longer knows (the sync/system lines an
       earlier build wrote) leave with the old ones */
    n.items = n.items.filter(function (it) { return it && KINDS[it.kind] && it.ts >= floor; });
    if (n.items.length > CAP) {
      n.items.sort(function (a, b) { return b.ts - a.ts; });
      n.items.length = CAP;
    }
    var keep = {};
    n.items.forEach(function (it) { keep[it.id] = true; });
    Object.keys(n.read).forEach(function (id) { if (!keep[id]) delete n.read[id]; });
  }
  /* push({id, kind, title, body, ts, view, arg, cover}) → true when the
     item is new to the ledger. `id` must be deterministic for the event
     (kind:record:occurrence) — that is the whole dedupe. */
  function push(item) {
    if (!item || !item.id || !KINDS[item.kind]) return false;
    var n = N();
    if (n.items.some(function (it) { return it.id === item.id; })) return false;
    var rec = {
      id: String(item.id), kind: item.kind,
      title: String(item.title || "").slice(0, 200),
      body: String(item.body || "").slice(0, 300),
      ts: typeof item.ts === "number" ? item.ts : Date.now(),
      view: item.view || KINDS[item.kind].view || null,
      arg: item.arg === undefined ? null : item.arg,
      cover: item.cover || null
    };
    n.items.push(rec);
    prune(n);
    store.save();
    emit();
    if (Date.now() - rec.ts < FRESH) deviceAlert(rec);
    return true;
  }
  function markRead(ids) {
    var n = N(), now = Date.now(), changed = false;
    (Array.isArray(ids) ? ids : [ids]).forEach(function (id) {
      if (id && !n.read[id]) { n.read[id] = now; changed = true; }
    });
    if (changed) { store.save(); emit(); }
  }
  function markAllRead() { markRead(N().items.map(function (it) { return it.id; })); }
  function markUnread(ids) {
    var n = N(), changed = false;
    (ids || []).forEach(function (id) { if (n.read[id]) { delete n.read[id]; changed = true; } });
    if (changed) { store.save(); emit(); }
  }
  /* the whole feed, or only these ids */
  function clear(ids) {
    var n = N();
    n.items = ids ? n.items.filter(function (it) { return ids.indexOf(it.id) < 0; }) : [];
    if (ids) prune(n); else n.read = {};
    store.save(); emit();
  }
  /* the router's own address for a notice, so the service worker opens a
     closed app straight on it (audit SH-30: it rebuilt the hash itself and
     dropped every object arg) */
  function hashOf(it) {
    if (!it || !it.view || !KOS.router || !KOS.router.routeFor) return null;
    try { return KOS.router.routeFor(it.view, it.arg == null ? undefined : it.arg); } catch (e) { return null; }
  }
  /* open the thing a notification is about, and count it read */
  function open(item) {
    markRead(item.id);
    if (item.view && KOS.views && KOS.views[item.view]) KOS.show(item.view, item.arg === null ? undefined : item.arg);
  }

  /* ---------------- the two watchers ---------------- */
  /* the Anime module hands over the airing cache after every refresh:
     remember the next episode of every WATCHED title so the moment it
     airs is announced even after the cache has moved on to the one after */
  function recordAiring(byId, rows) {
    var n = N(), changed = false;
    (rows || []).forEach(function (e) {
      if (e.status !== "inProgress" || !e.externalIds || !e.externalIds.anilistId) return;
      var a = byId[e.externalIds.anilistId];
      if (!a || !a.airingAt) return;
      var key = String(e.externalIds.anilistId);
      var cur = n.airing[key];
      if (cur && cur.ep === a.episode && cur.at === a.airingAt) return;
      n.airing[key] = { ep: a.episode, at: a.airingAt, title: e.title, entryId: e.id, cover: e.coverUrl || null };
      changed = true;
    });
    if (changed) store.save();
  }
  function tickAiring() {
    var n = N(), now = Math.floor(Date.now() / 1000), changed = false;
    Object.keys(n.airing).forEach(function (key) {
      var s = n.airing[key];
      if (!s || s.at > now) return;
      push({ id: "air:" + key + ":" + s.ep, kind: "airing",
        title: "Episode " + s.ep + " of " + s.title + " aired",
        body: "Airing schedule from AniList", ts: s.at * 1000,
        view: "anime", cover: s.cover });
      delete n.airing[key];
      changed = true;
    });
    if (changed) store.save();
  }
  function tickWishlist() {
    if (!KOS.wishlist || !KOS.srs) return;
    var today = KOS.srs.todayISO();
    KOS.wishlist.byStatus("waitingForRelease").forEach(function (it) {
      if (!it.releaseDate || it.releaseDate > today) return;
      /* the day it lands, or the first open after — a quiet ledger line,
         never a device alert for an old release (ts is the release day) */
      var p = it.releaseDate.split("-");
      var at = new Date(+p[0], +p[1] - 1, +p[2], 9, 0, 0, 0).getTime();
      push({ id: "wish:" + it.id + ":" + it.releaseDate, kind: "wishlist",
        title: it.title + " is out", body: "Release day — it was waiting on your Budget Planner",
        ts: at, view: "wishlist", cover: it.coverUrl || null });
    });
  }
  function tick() {
    try { tickAiring(); } catch (e) { /* never break the app for a feed line */ }
    try { tickWishlist(); } catch (e2) { /* ditto */ }
    try { if (KOS.pacing && KOS.pacing.noteRollover) KOS.pacing.noteRollover(); } catch (e3) { /* ditto */ }
  }

  /* ---------------- device alerts ---------------- */
  var native = {
    supported: function () { return typeof window !== "undefined" && "Notification" in window; },
    permission: function () { return native.supported() ? window.Notification.permission : "unsupported"; },
    /* the per-device opt-in: permission alone is not consent to be pinged
       (Chrome remembers permission across sites' whims); the switch is */
    enabled: function () {
      var ui = store.state.ui = store.state.ui || {};
      return !!ui.notifyDevice && native.permission() === "granted";
    },
    setEnabled: function (v) {
      var ui = store.state.ui = store.state.ui || {};
      ui.notifyDevice = !!v;
      store.save();
      emit();
    },
    /* request(cb(granted)) — must run from a user gesture */
    request: function (cb) {
      cb = cb || function () {};
      if (!native.supported()) { cb(false); return; }
      var ran, done = function (p) { if (ran) return; ran = 1; var ok = p === "granted"; native.setEnabled(ok); cb(ok); };
      try {
        var r = window.Notification.requestPermission(done);
        if (r && r.then) r.then(done);
      } catch (e) { done(); }
    }
  };
  function deviceAlert(rec) {
    if (!native.enabled() || isMuted(rec.kind) || isHeld(rec.kind) || inQuiet()) return;
    if (typeof document !== "undefined" && document.visibilityState === "visible" && document.hasFocus && document.hasFocus()) {
      /* the page is in front — the bell and the toast already say it */
      return;
    }
    var opts = { body: rec.body || "", tag: rec.id, icon: "icons/icon-192.png", badge: "icons/icon-192.png",
      data: { view: rec.view, arg: rec.arg, hash: hashOf(rec) } };
    try {
      if (navigator.serviceWorker && navigator.serviceWorker.controller) {
        navigator.serviceWorker.ready.then(function (reg) {
          if (reg && reg.showNotification) reg.showNotification(rec.title, opts);
          else new window.Notification(rec.title, opts);
        }).catch(function () {});
        return;
      }
      var nt = new window.Notification(rec.title, opts);
      nt.onclick = function () { window.focus(); open(rec); };
    } catch (e) { /* a browser that lists the API but refuses it */ }
  }

  /* ---------------- formatting ---------------- */
  function ago(ts) {
    var d = Date.now() - ts;
    if (d < 0) d = 0;
    var m = Math.floor(d / 60000), h = Math.floor(d / 3600000), dd = Math.floor(d / 86400000);
    if (m < 1) return "just now";
    if (m < 60) return m + "m ago";
    if (h < 24) return h + "h ago";
    if (dd < 7) return dd + (dd === 1 ? " day ago" : " days ago");
    return new Date(ts).toLocaleDateString(undefined, { day: "numeric", month: "short" });
  }

  KOS.notify = {
    KINDS: KINDS,
    all: all, unread: unread, isRead: isRead,
    push: push, markRead: markRead, markAllRead: markAllRead, markUnread: markUnread, clear: clear, open: open, hashOf: hashOf,
    recordAiring: recordAiring, tick: tick, onChange: onChange,
    native: native, ago: ago,
    isMuted: isMuted, setMuted: setMuted, quiet: quiet, setQuiet: setQuiet, inQuiet: inQuiet,
    isHeld: isHeld, held: held,
    _state: N
  };
})();
