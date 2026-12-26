/* Kurenai OS — js/core/backup.js
   The backup-before-change safeguard (quality programme W0, plan §B1).

   Before any one-off repair or migration runs on a real account, a FULL
   backup is taken and checked against what it was taken from:

     KOS.backup.checkpoint(label)        → Promise<{ok, id, counts, bytes, reason?}>
     KOS.backup.withCheckpoint(label, fn) → Promise<{ok, checkpoint, value?, reason?}>
     KOS.backup.list()                   → Promise<[{id, label, at, bytes, counts}]> newest first
     KOS.backup.verify(id)               → Promise<{ok, reason?}>  (the stored copy against its own hashes)
     KOS.backup.download(id)             → Promise   (the share sheet, else a download)
     KOS.backup.restore(id)              → Promise<report>  (verified first, then store.importFull)

   The backup IS `KOS.store.snapshotFull` — the one serialiser of "all of
   the user's data", so it carries exactly what the full backup file
   carries and leaves out exactly what it leaves out (provider and GitHub
   tokens, cloudsync.* kv; cloud sessions are not in any store it reads;
   invariants 7 and 35). It lives in its own IndexedDB,
   `kurenai-os-backups`, never synced and never in a backup itself; the
   last KEEP (5) verified checkpoints are kept. KOS.backup.read(id, part)
   gives one part back as a value.

   VERIFIED means: every chunk saved is read back from IndexedDB and each
   part's SHA-256 matches the snapshot it was made from, AND a second snapshot of the live stores taken after the save
   matches them too (so nothing moved while it was taken). Anything less is
   ok:false, the unverified copy is deleted, and withCheckpoint does not run
   its change. Nothing here touches the Governor, the network or the cloud. */
(function () {
  "use strict";
  var KOS = window.KOS = window.KOS || {};

  /* scoped like every store by the data namespace (KOS.dataMode), so a
     checkpoint taken in the Sample or a review namespace never lands beside
     — or rotates out — the real account's */
  var DB = "kurenai-os-backups" + ((KOS.dataMode && KOS.dataMode.suffix) || ""), STORE = "backups", KEEP = 5, TRIES = 2;
  /* the state, and every part the store registry says the backup carries */
  var PARTS = KOS.stores.parts("write").reduce(function (a, r) { return a.concat(r.backup, r.also || []); }, ["state"]);
  /* the kv keys a backup must never carry (mediadb's TOKEN_KV_KEYS, and the
     cloud's own watermarks); checked on every checkpoint as a guard */
  var SECRET_KV = /^(anilist\.(clientId|token|viewer)|vndb\.(token|user)|github\.token|code\.github\.(outbox|status)|assistant\.key\.|cloudsync\.)/;

  var seam = { afterRead: null };   /* tests only: tamper with the text read back */

  /* ---------------- IndexedDB ----------------
     AP-90: a checkpoint is a metadata record in `backups` and its content
     in `chunks`, about a megabyte a chunk (one keyed field of a part, or a
     run of an array's rows), written, read back and hashed ONE CHUNK AT A
     TIME, so no step holds the account as one string. A part's hash is the
     hash of its chunks' hashes. A record from before (`text`, v1) still
     verifies, restores and downloads as it was saved. */
  var dbp = null, CHUNK = 1 << 20, CAP = 200 << 20;
  function idb() { return window.indexedDB || null; }
  function available() { return !!idb(); }
  function open() {
    if (dbp) return dbp;
    dbp = new Promise(function (res, rej) {
      if (!idb()) { rej(new Error("This browser has no IndexedDB.")); return; }
      var rq = idb().open(DB, 2);
      rq.onupgradeneeded = function () {
        var d = rq.result;
        if (!d.objectStoreNames.contains(STORE)) d.createObjectStore(STORE, { keyPath: "id" }).createIndex("at", "at");
        if (!d.objectStoreNames.contains("chunks")) d.createObjectStore("chunks", { keyPath: "k" });
      };
      rq.onsuccess = function () { res(rq.result); };
      rq.onerror = function () { dbp = null; rej(rq.error || new Error("The backup store could not open.")); };
    });
    return dbp;
  }
  function run(mode, fn, store) {
    return open().then(function (d) {
      return new Promise(function (res, rej) {
        var t = d.transaction(store || STORE, mode), out;
        t.oncomplete = function () { res(out); };
        t.onerror = function () { rej(t.error || new Error("Backup store error")); };
        t.onabort = function () { rej(t.error || new Error("Backup store aborted")); };
        fn(t.objectStore(store || STORE), function (v) { out = v; });
      });
    });
  }
  function getRec(id) { return run("readonly", function (os, set) { var r = os.get(id); r.onsuccess = function () { set(r.result || null); }; }); }
  function putRec(rec) { return run("readwrite", function (os) { os.put(rec); }); }
  function range(id, part) { var a = id + "|" + (part ? part + "|" : ""); return window.IDBKeyRange.bound(a, a + "￿"); }
  function delRec(id) {
    return run("readwrite", function (os) { os.delete(id); }).then(function () { return run("readwrite", function (os) { os.delete(range(id)); }, "chunks"); });
  }
  function chunkKeys(id, part) { return run("readonly", function (os, set) { var r = os.getAllKeys(range(id, part)); r.onsuccess = function () { set(r.result || []); }; }, "chunks"); }
  function getChunk(k) { return run("readonly", function (os, set) { var r = os.get(k); r.onsuccess = function () { set(r.result || null); }; }, "chunks"); }
  function putChunk(c) { return run("readwrite", function (os) { os.put(c); }, "chunks"); }
  function allMeta() {
    return run("readonly", function (os, set) {
      var r = os.getAll();
      r.onsuccess = function () {
        set((r.result || []).map(function (x) { return { id: x.id, label: x.label, at: x.at, bytes: x.bytes, counts: x.counts }; })
          .sort(function (a, b) { return b.at - a.at || (b.id < a.id ? -1 : 1); }));
      };
    });
  }

  /* ---------------- hashing and counting ---------------- */
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join(""); }
  function sha256(text) {
    var subtle = window.crypto && window.crypto.subtle;
    if (subtle && window.TextEncoder) {
      return subtle.digest("SHA-256", new window.TextEncoder().encode(text)).then(hex);
    }
    if (KOS.codeZip && KOS.codeZip.sha256) return Promise.resolve(KOS.codeZip.sha256(text));
    return Promise.reject(new Error("No SHA-256 available."));
  }
  function count(v) {
    if (v == null) return 0;
    if (Array.isArray(v)) return v.length;
    if (typeof v === "object") {
      var n = 0, arrays = false;
      Object.keys(v).forEach(function (k) { if (Array.isArray(v[k])) { arrays = true; n += v[k].length; } });
      return arrays ? n : Object.keys(v).length;
    }
    return 1;
  }
  /* key-sorted JSON: a restore re-merges the state under the store's
     defaults, which reorders keys without changing a value */
  function canon(v) {
    if (v === null || typeof v !== "object") return JSON.stringify(v);
    if (Array.isArray(v)) return "[" + v.map(function (x) { return x === undefined ? "null" : canon(x); }).join(",") + "]";
    return "{" + Object.keys(v).sort().filter(function (k) { return v[k] !== undefined && typeof v[k] !== "function"; })
      .map(function (k) { return JSON.stringify(k) + ":" + canon(v[k]); }).join(",") + "}";
  }
  /* a part's chunks, made one at a time: next() → {key, a, t} | null.
     `key` is the part's field (null: the part itself), `a` an array run */
  function chunker(v) {
    var slots = [], si = 0, i = 0;
    if (Array.isArray(v)) slots.push({ key: null, arr: v });
    else if (v && typeof v === "object" && Object.keys(v).length) Object.keys(v).sort().forEach(function (k) {
      if (v[k] !== undefined && typeof v[k] !== "function") slots.push(Array.isArray(v[k]) ? { key: k, arr: v[k] } : { key: k, val: v[k] });
    });
    else slots.push({ key: null, val: v });
    return function () {
      var s = slots[si];
      if (!s) return null;
      if (!s.arr) { si++; return { key: s.key, a: false, t: canon(s.val) }; }
      var out = [], n = 0;
      while (i < s.arr.length && n < CHUNK) { var t = s.arr[i] === undefined ? "null" : canon(s.arr[i]); out.push(t); n += t.length; i++; }
      if (i >= s.arr.length) { si++; i = 0; }
      return { key: s.key, a: true, t: "[" + out.join(",") + "]" };
    };
  }
  /* each(next, fn) runs fn(chunk) → Promise over every chunk in turn;
     resolves the part's hash (of its chunks' hashes) */
  function each(next, fn) {
    var sig = [];
    return (function go() {
      var c = next();
      if (!c) return sha256(sig.join("\n"));
      return sha256(c.t).then(function (h) { sig.push((c.key == null ? "" : c.key) + (c.a ? "[" : "=") + h); return fn(c); }).then(go);
    })();
  }
  /* {counts, hashes} of a backup object, part by part ("-": no such part) */
  function digest(obj, fn) {
    var counts = {}, hashes = {};
    return PARTS.reduce(function (p, part) {
      return p.then(function () {
        var v = obj ? obj[part] : undefined;
        counts[part] = count(v);
        if (v === undefined) { hashes[part] = "-"; return; }
        return each(chunker(v), function (c) { return fn ? fn(part, c) : null; }).then(function (h) { hashes[part] = h; });
      });
    }, Promise.resolve()).then(function () { return { counts: counts, hashes: hashes }; });
  }
  /* v1: one string, each part hashed whole */
  function digest1(obj) {
    var hashes = {};
    return PARTS.reduce(function (p, part) {
      return p.then(function () { var v = obj[part]; return sha256(v === undefined ? "" : canon(v)).then(function (h) { hashes[part] = h; }); });
    }, Promise.resolve()).then(function () { var counts = {}; PARTS.forEach(function (k) { counts[k] = count(obj[k]); }); return { counts: counts, hashes: hashes }; });
  }
  function differs(a, b) {
    for (var i = 0; i < PARTS.length; i++) {
      var k = PARTS[i];
      /* a checkpoint saved before a part existed (the ledger archive and the mined
         lines, RC5) did not hash it: that part is not compared */
      if (!Object.prototype.hasOwnProperty.call(a.hashes || {}, k)) continue;
      if (a.counts[k] !== b.counts[k]) return k + " count " + b.counts[k] + " ≠ " + a.counts[k];
      if (a.hashes[k] !== b.hashes[k]) return k + " content differs";
    }
    return null;
  }
  /* a v2 record's stored chunks against its own hashes, a chunk at a time */
  function check(rec) {
    var why = null;
    return PARTS.reduce(function (p, part) {
      return p.then(function () {
        var want = (rec.hashes || {})[part];
        if (why || !want || want === "-") return;
        return chunkKeys(rec.id, part).then(function (keys) {
          var j = 0, sig = [];
          return (function go() {
            if (j >= keys.length) return sha256(sig.join("\n"));
            return getChunk(keys[j++]).then(function (c) {
              if (!c || typeof c.t !== "string") throw new Error("lost");
              var t = c.t, raw = (c.key == null ? "" : JSON.stringify(c.key) + ":") + t;
              if (seam.afterRead && seam.afterRead(raw) !== raw) t = seam.afterRead(raw);
              return sha256(t).then(function (h) { sig.push((c.key == null ? "" : c.key) + (c.a ? "[" : "=") + h); }).then(go);
            });
          })().then(function (h) { if (h !== want) why = part + " content differs"; }, function () { why = part + " could not be read back"; });
        });
      });
    }, Promise.resolve()).then(function () { return why; });
  }
  function snapshot() {
    return new Promise(function (res, rej) {
      if (!KOS.store || !KOS.store.snapshotFull) { rej(new Error("The store is not loaded.")); return; }
      KOS.store.snapshotFull(function (err, r) { err ? rej(err) : res(r); });
    });
  }
  function leak(obj) {
    var kv = (obj && obj.mediaKV) || [];
    for (var i = 0; i < kv.length; i++) if (SECRET_KV.test(String(kv[i] && kv[i].key))) return kv[i].key;
    return null;
  }
  function newId(at) { return "bk-" + at + "-" + Math.random().toString(36).slice(2, 8); }
  var lastAt = 0;   /* two checkpoints in one millisecond still order */
  function stamp() { var t = Date.now(); lastAt = t > lastAt ? t : lastAt + 1; return lastAt; }

  /* keep the newest KEEP (fewer once they pass CAP together, never under
     two) — and never a checkpoint a repair's receipt names: a later repair
     may need it (the reports rebuild reads the DI-27 clean-up's), so it is
     pinned and does not count */
  function pinned() {
    var out = {}, r = (KOS.store && KOS.store.state && KOS.store.state.repairs) || {};
    Object.keys(r).forEach(function (k) { if (r[k] && r[k].checkpoint) out[r[k].checkpoint] = true; });
    return out;
  }
  function rotate() {
    return allMeta().then(function (list) {
      var pin = pinned(), n = 0, sum = 0;
      return list.filter(function (m) {
        if (pin[m.id]) return false;
        sum += m.bytes || 0;
        return ++n > KEEP || (n > 2 && sum > CAP);
      }).reduce(function (p, m) { return p.then(function () { return delRec(m.id); }); }, Promise.resolve());
    });
  }

  /* one attempt: snapshot → save chunk by chunk → read back → compare with
     the snapshot, then (the snapshot let go) with the live stores */
  function attempt(label) {
    var snap, mine, rec, at = stamp(), id = newId(at), bytes = 0, n = 0, lost;
    return snapshot().then(function (s) {
      snap = s;
      var k = leak(snap);
      if (k) throw new Error("A credential would ride the backup: " + k);
      /* files the browser could not read ride by their records only: named */
      lost = (snap.attachments || []).filter(function (a) { return a && a.unreadable; }).map(function (a) { return a.name || "a file"; });
      return digest(snap, function (part, c) {
        bytes += c.t.length;
        return putChunk({ k: id + "|" + part + "|" + ("00000" + n++).slice(-6), key: c.key, a: c.a, t: c.t });
      });
    }).then(function (d) {
      mine = d;
      rec = { id: id, v: 2, label: String(label || "checkpoint"), at: at, bytes: bytes, counts: d.counts, hashes: d.hashes,
        head: { kos_backup_version: snap.kos_backup_version, exportedAt: snap.exportedAt } };
      snap = null;
      return putRec(rec);
    }).then(function () {
      return getRec(id);
    }).then(function (back) {
      if (!back) return { ok: false, reason: "the saved copy could not be read back" };
      return check(back).then(function (why) {
        if (why) return { ok: false, reason: "saved copy: " + why };
        return snapshot().then(function (s) { return digest(s); }).then(function (live) {
          var w = differs(mine, live);
          return w ? { ok: false, reason: "the live stores moved while checking: " + w, retry: true } : { ok: true };
        });
      });
    }).then(function (v) {
      if (v.ok) return rotate().then(function () { return { ok: true, id: id, label: rec.label, at: at, counts: rec.counts, bytes: bytes, unreadable: lost }; });
      return delRec(id).then(function () { return { ok: false, id: null, counts: mine.counts, bytes: bytes, reason: v.reason, retry: v.retry }; });
    }, function (e) { return delRec(id).then(function () { throw e; }); });
  }

  function checkpoint(label) {
    var n = 0;
    function go() {
      n++;
      return attempt(label).then(function (r) {
        if (!r.ok && r.retry && n < TRIES) return go();
        delete r.retry;
        return r;
      });
    }
    return go().catch(function (e) { return { ok: false, id: null, counts: null, bytes: 0, reason: (e && e.message) || String(e) }; });
  }

  function withCheckpoint(label, fn) {
    return checkpoint(label).then(function (cp) {
      if (!cp.ok) return { ok: false, checkpoint: cp, reason: "No verified backup, so nothing was changed: " + cp.reason };
      return Promise.resolve().then(function () { return fn(cp); }).then(function (value) {
        return { ok: true, checkpoint: cp, value: value };
      });
    });
  }

  /* the stored copy against the hashes it was saved with */
  function load(id) {
    return getRec(id).then(function (rec) {
      if (!rec) return { ok: false, reason: "no such backup" };
      if (rec.v === 2) return check(rec).then(function (why) { return why ? { ok: false, reason: why, rec: rec } : { ok: true, rec: rec }; });
      var parsed;
      try { parsed = JSON.parse(rec.text); } catch (e) { return { ok: false, reason: "the saved copy does not parse", rec: rec }; }
      return digest1(parsed).then(function (d) {
        var why = differs({ counts: rec.counts, hashes: rec.hashes }, d);
        return why ? { ok: false, reason: why, rec: rec } : { ok: true, rec: rec, parsed: parsed };
      });
    });
  }
  function verify(id) { return load(id).then(function (r) { return r.ok ? { ok: true } : { ok: false, reason: r.reason }; }); }
  function chunksOf(id, part) {
    return chunkKeys(id, part).then(function (keys) {
      var out = [];
      return keys.reduce(function (p, k) { return p.then(function () { return getChunk(k).then(function (c) { out.push(c); }); }); }, Promise.resolve()).then(function () { return out; });
    });
  }
  /* one part of a stored checkpoint, as a value */
  function read(id, part) {
    return getRec(id).then(function (rec) {
      if (!rec) return undefined;
      if (rec.v !== 2) return JSON.parse(rec.text)[part];
      return chunksOf(id, part).then(function (list) {
        if (!list.length) return undefined;
        var o = list[0].key == null ? (list[0].a ? [] : JSON.parse(list[0].t)) : {};
        list.forEach(function (c) {
          var v = JSON.parse(c.t);
          if (c.key == null) { if (c.a) o = o.concat(v); }
          else o[c.key] = c.a ? (o[c.key] || []).concat(v) : v;
        });
        return o;
      });
    });
  }
  KOS.backup = Object.assign(KOS.backup || {}, {
    DB: DB, KEEP: KEEP, PARTS: PARTS.slice(),
    available: available,
    checkpoint: checkpoint,
    withCheckpoint: withCheckpoint,
    list: allMeta,
    verify: verify,
    digest: digest,
    read: read,
    canon: canon,
    sha256: sha256,
    _seam: seam,
    /* restore, restoreSafe and download join from backup-restore.js (page-data) */
    _k: { load: load, chunksOf: chunksOf },
    _raw: { get: getRec, put: putRec, keys: chunkKeys, chunk: getChunk, putChunk: putChunk }
  });
})();
