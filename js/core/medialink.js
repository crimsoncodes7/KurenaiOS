/* Kurenai OS — js/core/medialink.js
   A goal or Wishlist item that follows a Collection title (GO-29, CL-90).

   Both records ride the synced state document, but they used to name the
   title by `linkedEntryId`, the vault row's local IndexedDB id — which
   never leaves the device (invariant 32): on another device, or after a
   restore, a fold of duplicates or a pull in another order, the same
   number is a different title or none. The cross-device identity is the
   row's `syncId`, so a link is now `linkedSyncId`, resolved through the
   syncId index. `linkedEntryId` stays as the id it was made with on its
   own device (old builds still read it) and is never rewritten from
   another device's resolution, so two devices never trade it back and
   forth.

     resolve(kind, rec, cb, {strict})  the linked row, or null; a legacy link (an id
                              and no syncId) is written back only when the
                              row's title agrees, else the title is looked
                              up in its module; a dangling syncId is looked
                              up by title too
     fill(kind, rec)          a link just made ON THIS DEVICE (an id): its
                              syncId, written when the row is read
     localId(rec)             this device's row id for the link, if known
     matches(rec, entry)      does the record link this row
     repoint(from, entry)     a row folded into another (dedupe, the cloud
                              merge): every link to it follows the winner
     migrate(cb)              once per boot: every legacy link resolved
   kind is "goal" or "wish". */
(function () {
  "use strict";
  var KOS = window.KOS = window.KOS || {};
  var local = {};   /* syncId -> this device's row id (memory only) */

  function st() { return KOS.store.state; }
  function list(kind) {
    var s = st();
    if (kind === "goal") return (s.goals && s.goals.items) || [];
    return (s.wishlist && s.wishlist.items) || [];
  }
  function live(kind, rec) {
    var all = list(kind);
    for (var i = 0; i < all.length; i++) if (all[i].id === rec.id) return all[i];
    return null;
  }
  function lower(s) { return String(s || "").trim().toLowerCase(); }
  function titleOf(e) { return e.titleLower || lower(e.title); }
  /* a goal's title carries a verb ("Finish Frieren"); the title it names */
  function bare(t) { return lower(t).replace(/^(finish|complete|read|watch|play|clear|buy)\s+/, ""); }
  function mod(m) { return m === "games" ? "game" : m || null; }
  function db() { return KOS.mediadb && KOS.mediadb.available && KOS.mediadb.available(); }

  function titleOk(rec, entry) {
    var t = bare(rec.title), e = titleOf(entry);
    if (!t || !e) return true;
    return t === e || t.indexOf(e) !== -1 || e.indexOf(t) !== -1;
  }
  /* the one row in the record's module whose title is the record's */
  function byTitle(rec, cb) {
    var t = bare(rec.title);
    if (!t || !db()) { cb(null); return; }
    var q = { search: t, limit: 25 };
    if (mod(rec.module)) q.module = mod(rec.module);
    KOS.mediadb.query(q, function (err, rows) {
      var hits = (rows || []).filter(function (e) { return titleOf(e) === t; });
      cb(!err && hits.length === 1 ? hits[0] : null);
    });
  }
  function adopt(kind, rec, entry) {
    local[entry.syncId] = entry.id;
    var r = live(kind, rec) || rec;
    if (r.linkedSyncId === entry.syncId) return;
    r.linkedSyncId = entry.syncId;
    if (r !== rec) rec.linkedSyncId = entry.syncId;
    if (r.linkedEntryId == null) r.linkedEntryId = entry.id;
    KOS.store.save();
  }

  /* opts.strict: a WRITE through the link (the purchase handoff) takes
     only a row it can vouch for — never the unverified guess */
  function resolve(kind, rec, cb, opts) {
    if (!rec || !db() || (!rec.linkedSyncId && rec.linkedEntryId == null)) { cb(null); return; }
    function fallback() {
      byTitle(rec, function (e) { if (e) adopt(kind, rec, e); cb(e || null); });
    }
    if (rec.linkedSyncId) {
      KOS.mediadb.getBySyncId(rec.linkedSyncId, function (err, e) {
        if (!err && e) { local[e.syncId] = e.id; cb(e); return; }
        fallback();
      });
      return;
    }
    KOS.mediadb.get(rec.linkedEntryId, function (err, e) {
      if (!err && e && titleOk(rec, e)) { adopt(kind, rec, e); cb(e); return; }
      /* the id names another title here (or none): the record's title, if
         one row has it; else the row the id names is shown as before but
         NOT written back, so a wrong guess never travels to other devices */
      byTitle(rec, function (t) {
        if (t) { adopt(kind, rec, t); cb(t); return; }
        cb(!err && e && !(opts && opts.strict) ? e : null);
      });
    });
  }
  function fill(kind, rec) {
    if (!rec || rec.linkedEntryId == null || !db()) return;
    var id = rec.linkedEntryId;
    KOS.mediadb.get(id, function (err, e) {
      var r = live(kind, rec) || rec;
      if (err || !e || r.linkedEntryId !== id) return;
      local[e.syncId] = e.id;
      if (r.linkedSyncId !== e.syncId) { r.linkedSyncId = e.syncId; KOS.store.save(); }
    });
  }
  function localId(rec) {
    if (!rec) return null;
    if (rec.linkedSyncId) return local[rec.linkedSyncId] != null ? local[rec.linkedSyncId] : null;
    return rec.linkedEntryId != null ? rec.linkedEntryId : null;
  }
  function matches(rec, entry) {
    if (!rec || !entry) return false;
    return rec.linkedSyncId ? rec.linkedSyncId === entry.syncId : rec.linkedEntryId != null && rec.linkedEntryId === entry.id;
  }
  function repoint(from, entry) {
    if (!from || !entry || !entry.syncId) return 0;
    var n = 0;
    ["goal", "wish"].forEach(function (kind) {
      list(kind).forEach(function (r) {
        var hit = from.syncId && r.linkedSyncId ? r.linkedSyncId === from.syncId : !r.linkedSyncId && from.id != null && r.linkedEntryId === from.id;
        if (!hit) return;
        r.linkedSyncId = entry.syncId; r.linkedEntryId = entry.id; n++;
      });
    });
    local[entry.syncId] = entry.id;
    /* a vault hero names its title the same way (invariant 30a) */
    if (KOS.visualPicks) KOS.visualPicks.repoint(from.syncId, entry.syncId);
    if (n) KOS.store.save();
    return n;
  }
  var migrating = null;
  function migrate(cb) {
    if (migrating) { migrating.then(function (n) { if (cb) cb(n); }); return; }
    migrating = new Promise(function (res) {
      if (!db()) { res(0); return; }
      var todo = [];
      ["goal", "wish"].forEach(function (kind) {
        list(kind).forEach(function (r) { if (r && (r.linkedSyncId || r.linkedEntryId != null)) todo.push([kind, r]); });
      });
      var i = 0, n = 0;
      (function next() {
        if (i >= todo.length) { res(n); return; }
        var t = todo[i++], had = t[1].linkedSyncId;
        resolve(t[0], t[1], function () { if (t[1].linkedSyncId !== had) n++; next(); });
      })();
    });
    migrating.then(function (n) { migrating = null; if (cb) cb(n); });
  }

  KOS.mediaLink = { resolve: resolve, fill: fill, localId: localId, matches: matches, repoint: repoint, migrate: migrate };
})();
