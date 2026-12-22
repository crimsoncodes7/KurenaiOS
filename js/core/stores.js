/* Kurenai OS — core/stores.js
   THE STORE REGISTRY (quality W1, RC4; DI-14, DI-21, AA-26; invariant 7).

   One row per IndexedDB database the app opens: what it holds, whether the
   full backup carries it (and under which key), how to count it and what
   Reset everything does to it. Every surface that speaks about "all of your
   data on this device" reads this table — the full backup, its restore and
   the checkpoints, Backup & Restore's "What a backup covers" and its "Not in
   the file" line, and Reset everything — so a new store cannot be forgotten
   by one of them (smoke134 U fails when the app opens a database the table
   does not list, smoke253 when a part does not go there and back).

   The rows name databases by their base name; the data namespace's suffix
   (KOS.dataMode.suffix, "-empty"/"-sample") is added here, so a review
   namespace only ever counts or clears its own.

   Clearing is generic: open the database as it is (no version change, so
   the owner's own open connection is untouched), clear every object store
   in one transaction. A database that was never created is left uncreated.
   Reset everything reloads the page after, so no owner keeps a cache of
   what was cleared.

     KOS.stores.list()               → the rows
     KOS.stores.get(id)              → one row
     KOS.stores.parts("write"|"restore") → the rows the backup carries, in
                                       the order it takes them
     KOS.stores.owner(row)           → the module that exports and restores
                                       it, or null when it cannot
     KOS.stores.name(id)             → its database name in this namespace
     KOS.stores.count(id, cb)        → cb(err, n | null)
     KOS.stores.size(id, cb)         → cb(err, bytes): an estimate, read only
     KOS.stores.clear(id, cb)        → cb(err)
     KOS.stores.clearAll(cb)         → cb(err, ids cleared): every row but
                                       the checkpoints and the state's mirror */
(function () {
  "use strict";
  var KOS = window.KOS = window.KOS || {};
  function suffix() { return (KOS.dataMode && KOS.dataMode.suffix) || ""; }

  /* backup: the key the full backup file carries it under (null: not in
     the file, and `why` says why). count: the object store whose rows are
     counted, or a function(cb). keep: Reset everything leaves it.
     THE BACKUP reads: own, the module under KOS with available(),
     exportAll(cb) and importAll(value, cb); part, what a restore's report
     calls it (kept: what it calls one it left alone, when that differs);
     got and of, the count it reports — the field of importAll's answer and
     the word after it; none, what an empty store writes; also, take and
     give, for a store that fills two keys. */
  var ROWS = [
    { id: "media", db: "kurenai-os-media", backup: "mediaEntries", mark: "蒐", tone: "anime", count: "entries", unit: ["title", "titles"],
      own: "mediadb", part: "media vault", kept: "the Collection", got: "entries", of: "entries", also: "mediaKV",
      take: function (b, d) { b.mediaEntries = d.entries; b.mediaKV = d.kv; }, give: function (b) { return { entries: b.mediaEntries, kv: b.mediaKV || [] }; },
      label: "The Collection: anime, books, visual novels and games, with routes, quotes and physical volumes",
      /* the AniList, VNDB and GitHub sign-ins stay through a reset (they are
         never in a backup either); every other key goes, the cloud sync's
         base copy and watermarks with them, so a signed-in device links
         again as a fresh install and takes the account's copy back down */
      keepKey: function (key) { return !!(KOS.mediadb && KOS.mediadb.tokenKeys && KOS.mediadb.tokenKeys[key]); } },
    { id: "files", db: "kurenai-os-files", backup: "attachments", mark: "档", tone: "muted", unit: ["file", "files"],
      own: "attach", part: "attachments", of: "files",
      label: "Files and attachments, with your profile picture and banner",
      count: function (cb) {
        if (!KOS.attach || !KOS.attach.available || !KOS.attach.available() || !KOS.attach.listMeta) { cb(null, null); return; }
        KOS.attach.listMeta(function (err, rows) {
          /* the profile picture and banner ride the backup but are not documents */
          cb(err, (rows || []).filter(function (r) { return !(typeof r.origin === "string" && /^profile:/.test(r.origin)); }).length);
        });
      } },
    { id: "money", db: "kurenai-os-money", backup: "money", mark: "円", tone: "books", count: "tx", unit: ["transaction", "transactions"],
      own: "money", part: "money transactions", got: "tx",
      label: "Money's transactions" },
    { id: "reviews", db: "kurenai-os-reviews", backup: "reviews", mark: "復", tone: "teal", count: "rev", unit: ["rating", "ratings"],
      own: "reviewLog", part: "review log", kept: "the review log", got: "rows", of: "reviews",
      label: "The review log: every flashcard rating" },
    { id: "ink", db: "kurenai-os-ink", backup: "ink", mark: "筆", tone: "muted", count: "pages", unit: ["page", "pages"],
      own: "ink", part: "handwriting", got: "pages", of: "pages",
      label: "Handwriting: notebooks and their pages" },
    { id: "mind", db: "kurenai-os-mind", backup: "mind", mark: "心", tone: "teal", count: "entries", unit: ["entry", "entries"],
      own: "mindJournal", part: "Mind's Journal", got: "entries", of: "entries",
      /* the places it has always had in the file and in a restore */
      write: 3.5, restore: 6.5,
      label: "Mind's Journal" },
    { id: "creatives", db: "kurenai-os-creatives", backup: "creatives", mark: "創", tone: "amber", count: "files", unit: ["piece", "pieces"],
      own: "creatives.files", part: "creative work", got: "files", of: "files",
      label: "Creatives' work and Writing Desk drafts" },
    { id: "ledger", db: "kurenai-os-ledger", backup: "ledger", mark: "録", tone: "gold", count: "entries", unit: ["session", "sessions"],
      own: "ledgerArchive", part: "older sessions", got: "entries", none: [],
      label: "Older sessions, past the ledger's 2,000" },
    { id: "jaMined", db: "kurenai-os-ja-mined", backup: "jaMined", mark: "語", tone: "amber", count: "lines", unit: ["line", "lines"],
      own: "jaMined", part: "mined Japanese lines", got: "lines", none: [],
      label: "Japanese lines you saved" },
    { id: "reports", db: "kurenai-os-reports", backup: "reports", mark: "報", tone: "teal", count: "reports", unit: ["report", "reports"],
      own: "reportStore", part: "saved reports", got: "reports", none: { reports: [], snapshots: [] },
      label: "Saved Reports and snapshots" },
    { id: "attempts", db: "kurenai-os-attempts", backup: "attempts", mark: "試", tone: "amber", count: "att", unit: ["attempt", "attempts"],
      own: "attempts", part: "recorded attempts", got: "rows", none: [],
      label: "Recorded exam attempts: timing and marks per part, never the ink" },
    /* ---- not in the file ---- */
    { id: "papers", db: "kurenai-os-papers", backup: null, count: "files", unit: ["paper", "papers"],
      label: "The Paper library's own PDFs", why: "a paper you Keep in my cloud is also copied into Files, which the file does carry" },
    { id: "filetext", db: "kurenai-os-filetext", backup: null, count: null,
      label: "The text read from your PDFs, for search", why: "read again from the files" },
    { id: "backups", db: "kurenai-os-backups", backup: null, count: "backups", unit: ["checkpoint", "checkpoints"], keep: true,
      label: "Checkpoints, the last five", why: "they are copies themselves; Reset everything keeps them" },
    { id: "statemirror", db: "kurenai-os-statemirror", backup: null, count: null, keep: true, state: true,
      label: "A copy of the state document", why: "the state document itself is in the file" }
  ];
  var BY_ID = {};
  ROWS.forEach(function (r) { BY_ID[r.id] = r; });

  function parts(when) {
    var at = function (r) { return r[when] || ROWS.indexOf(r); };
    return ROWS.filter(function (r) { return r.backup; }).sort(function (a, b) { return at(a) - at(b); });
  }
  function owner(r) {
    var o = r.own.split(".").reduce(function (x, k) { return x && x[k]; }, KOS);
    return o && o.available() ? o : null;
  }

  function idb() { try { return window.indexedDB || null; } catch (e) { return null; } }
  function name(id) { var r = BY_ID[id]; return r ? r.db + suffix() : null; }

  /* open a database AS IT IS: cb(null, db) or cb(null, null) when it was
     never created (the open is aborted so it stays uncreated) */
  function openExisting(dbName, cb) {
    var I = idb();
    if (!I) { cb(null, null); return; }
    var created = false, rq;
    try { rq = I.open(dbName); } catch (e) { cb(e); return; }
    rq.onupgradeneeded = function () { created = true; try { rq.transaction.abort(); } catch (e) {} };
    rq.onsuccess = function () { cb(null, rq.result); };
    rq.onerror = function (e) {
      if (created) { if (e && e.preventDefault) e.preventDefault(); cb(null, null); return; }
      cb(rq.error || new Error("open failed"));
    };
    rq.onblocked = function () {};
  }

  function count(id, cb) {
    var r = BY_ID[id];
    if (!r || r.count == null) { cb(null, null); return; }
    if (typeof r.count === "function") { r.count(cb); return; }
    openExisting(name(id), function (err, db) {
      if (err || !db) { cb(err || null, db ? null : 0); return; }
      if (!db.objectStoreNames.contains(r.count)) { db.close(); cb(null, 0); return; }
      var rq = db.transaction(r.count, "readonly").objectStore(r.count).count();
      rq.onsuccess = function () { db.close(); cb(null, rq.result); };
      rq.onerror = function () { db.close(); cb(rq.error || new Error("count failed")); };
    });
  }

  /* size(id, cb) → cb(err, bytes): every record, a blob by its own size
     and the rest by its JSON length (DI-15); an estimate, 0 for a database
     never created. Read only. */
  function blobBytes(v, acc) {
    if (v == null || typeof v !== "object") return v;
    if (typeof Blob !== "undefined" && v instanceof Blob) { acc.b += v.size || 0; return undefined; }
    if (v instanceof ArrayBuffer) { acc.b += v.byteLength; return undefined; }
    if (ArrayBuffer.isView && ArrayBuffer.isView(v)) { acc.b += v.byteLength; return undefined; }
    return v;
  }
  function size(id, cb) {
    openExisting(name(id), function (err, db) {
      if (err || !db) { cb(err || null, 0); return; }
      var stores = Array.prototype.slice.call(db.objectStoreNames), acc = { b: 0 };
      if (!stores.length) { db.close(); cb(null, 0); return; }
      var t;
      try { t = db.transaction(stores, "readonly"); } catch (e) { db.close(); cb(e); return; }
      stores.forEach(function (st) {
        var rq = t.objectStore(st).openCursor();
        rq.onsuccess = function () {
          var c = rq.result;
          if (!c) return;
          /* AA-38: n first, or the replacer's blob bytes are lost */
          try { var n = JSON.stringify(c.value, function (k, v) { return blobBytes(v, acc); }).length; acc.b += n; } catch (e) { /* not JSON: skipped */ }
          c.continue();
        };
      });
      t.oncomplete = function () { db.close(); cb(null, acc.b); };
      t.onerror = t.onabort = function () { db.close(); cb(t.error || new Error("size failed")); };
    });
  }

  function clear(id, cb) {
    var r = BY_ID[id];
    if (!r) { cb(new Error("No store " + id)); return; }
    openExisting(name(id), function (err, db) {
      if (err) { cb(err); return; }
      if (!db) { cb(null); return; }
      var stores = Array.prototype.slice.call(db.objectStoreNames);
      if (!stores.length) { db.close(); cb(null); return; }
      var t = db.transaction(stores, "readwrite");
      stores.forEach(function (s) {
        var os = t.objectStore(s);
        if (!r.keepKey) { os.clear(); return; }
        /* a store with keys to keep: delete the others one by one */
        var cur = os.openCursor();
        cur.onsuccess = function () {
          var c = cur.result;
          if (!c) return;
          if (!r.keepKey(String(c.key))) c.delete();
          c.continue();
        };
      });
      t.oncomplete = function () { db.close(); cb(null); };
      t.onerror = function () { db.close(); cb(t.error || new Error("clear failed")); };
      t.onabort = function () { db.close(); cb(t.error || new Error("clear aborted")); };
    });
  }

  function clearAll(cb) {
    var ids = ROWS.filter(function (r) { return !r.keep; }).map(function (r) { return r.id; }), done = [];
    (function next(i) {
      if (i >= ids.length) { cb(null, done); return; }
      clear(ids[i], function (err) {
        if (err) { cb(new Error(BY_ID[ids[i]].label + ": " + (err.message || err)), done); return; }
        done.push(ids[i]);
        next(i + 1);
      });
    })(0);
  }

  KOS.stores = {
    list: function () { return ROWS.slice(); },
    get: function (id) { return BY_ID[id] || null; },
    parts: parts,
    owner: owner,
    name: name,
    count: count,
    size: size,
    clear: clear,
    clearAll: clearAll
  };
})();
