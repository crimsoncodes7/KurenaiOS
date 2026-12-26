/* Kurenai OS — core/visualpicks.js · KOS.visualPicks
   YOUR PICTURE PICKS FOLLOW YOU (invariant 30a): the vault heroes, the season
   scenery and your own pictures for the art slots, on every device.

   They are drawn from the media kv (`hero.<module>`, `hero.season.<SEASON>`,
   `art.own.<slot>`), which also holds the provider sign-ins and is never synced
   whole. Only the keys in keys() pass through here, either way. The kv stays
   what the pages read. Beside it:

     state.visuals[key]  the synced record: {updatedAt, off, title, crop, file | url}.
                         `off`: removed; `title`: a hero's title, by syncId;
                         `file`: the picture in the file store (KOS.profilePics'
                         machinery, origin "profile:visual:<key>"); `url`: a web
                         picture. Never the picture itself.
     kv value            what the reader needs (entryId, banner | source | src,
                         crop) and `rec`, the record it was made from: equal to
                         the state's, the two are in step. `pend`: a choice made
                         here at that time and not recorded yet. `mine`: chosen
                         here. `kept`: "kept.<key>" holds a picture another
                         device's choice replaced.

   ONE STEP brings a key into step, whichever side moved: a choice made here is
   written up (file, kv, state), a record newer than the kv is written down (the
   file fetched first). What cannot be done yet — a file or a title not here, a
   store that refuses — leaves both sides as they are and is tried again.

   A PICK FROM BEFORE THIS (a kv value with neither mark) is recorded only after
   a good cloud cycle, and only where the account has none for that key; it is
   stamped 1, so a choice made on purpose anywhere is always the later one. Where
   the account has one, the account's is shown and this device's own picture is
   kept (useKept puts it back). The same holds whenever another device's choice
   replaces a picture chosen here: no picture is lost.                    */
(function () {
  "use strict";
  var KOS = window.KOS = window.KOS || {};
  var MODULES = ["anime", "books", "vn", "game"], SEASONS = ["WINTER", "SPRING", "SUMMER", "FALL"];
  var FIRST = 1, READ_MAX = 45000, KEPT = "kept.";
  var pulled = false, seen = {}, late = {}, chain = Promise.resolve();

  function keys() {
    return MODULES.map(function (m) { return "hero." + m; })
      .concat(SEASONS.map(function (s) { return "hero.season." + s; }),
        Object.keys((KOS.art && KOS.art.SLOTS) || {}).map(function (s) { return "art.own." + s; }));
  }
  function allowed(key) { return keys().indexOf(key) !== -1; }
  function isHero(key) { return MODULES.indexOf(key.slice(5)) !== -1; }
  function field(key) { return isHero(key) ? "banner" : /^art\./.test(key) ? "src" : "source"; }
  function which(key) { return "visual:" + key; }
  function P() { return KOS.profilePics; }
  function map() { return (KOS.store && KOS.store.state && KOS.store.state.visuals) || {}; }
  function str(v) { return JSON.stringify(v); }

  /* the record as this version reads one, or null: another device's document
     is data, so a file must be one of this key's own and an address http(s) */
  function clean(key, r) {
    if (!r || typeof r !== "object" || !(r.updatedAt > 0) || !isFinite(r.updatedAt)) return null;
    var out = { updatedAt: r.updatedAt };
    if (r.off) { out.off = true; return out; }
    if (isHero(key) && typeof r.title === "string" && r.title) out.title = r.title;
    if (typeof r.file === "string" && r.file.indexOf(P().prefix(which(key))) === 0) out.file = r.file;
    else if (typeof r.url === "string" && /^https?:\/\//i.test(r.url)) out.url = r.url;
    if (!out.title && !out.file && !out.url) return null;
    var crop = KOS.imageCrop.normalise(r.crop);
    if (crop) out.crop = crop;
    return out;
  }
  function record(key) { return clean(key, map()[key]); }
  function put(key, rec) {
    var st = KOS.store.state;
    if (!st.visuals || typeof st.visuals !== "object") st.visuals = {};
    if (str(st.visuals[key]) === str(rec)) return;
    st.visuals[key] = rec;
    KOS.store.save();
  }

  function pic(key, v) { var p = v && v[field(key)]; return typeof p === "string" && p ? p : null; }
  /* a kv value without its marks */
  function bare(key, v) {
    if (!v || v.off) return { off: true };
    var out = {};
    if (isHero(key)) out.entryId = v.entryId == null ? null : v.entryId;
    out[field(key)] = pic(key, v);
    out.crop = KOS.imageCrop.normalise(v.crop);
    return out;
  }
  function chosen(key, v) { return !!v && !!(v.off || pic(key, v) || (isHero(key) && v.entryId != null)); }
  function token(key, v) { return v ? str([v.pend, v.rec, v.entryId, v.crop, (pic(key, v) || "").length]) : ""; }

  function kv(fn, a, b) {
    return new Promise(function (res, rej) {
      var cb = function (err, v, written) { if (err) rej(err); else res(fn === "updateKV" ? written : v); };
      if (b === undefined) KOS.mediadb[fn](a, cb); else KOS.mediadb[fn](a, b, cb);
    });
  }
  function row(fn, id) { return new Promise(function (res) { KOS.mediadb[fn](id, function (err, e) { res(err ? null : e || null); }); }); }
  /* write a value only over the one that was read */
  function swap(key, was, next) {
    return kv("updateKV", key, function (old) { return token(key, old) === token(key, was) ? next : undefined; });
  }
  function dataUrl(blob, mime) {
    return blob.arrayBuffer().then(function (buf) {
      var b = new Uint8Array(buf), s = "";
      for (var i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192));
      return b.length ? "data:" + (blob.type || mime || "image/jpeg") + ";base64," + window.btoa(s) : null;
    });
  }
  /* a picture's data URL from the file store (or your bucket), or null */
  function readFile(id) {
    return Promise.race([P().read(id), new Promise(function (res) { setTimeout(function () { res(null); }, READ_MAX); })])
      .then(function (blob) { return blob ? dataUrl(blob) : null; }).then(null, function () { return null; });
  }

  /* ---------------- one key, into step ---------------- */
  function step(key, ctx) {
    delete late[key];
    return kv("getKV", key).then(function (v) {
      var s = record(key);
      if (v && v.pend) return s && s.updatedAt > v.pend ? down(key, v, s, ctx) : up(key, v, v.pend, ctx);
      if (!s) return chosen(key, v) && pulled ? up(key, v, v.rec ? v.rec.updatedAt : FIRST, ctx) : null;
      if (!v || str(v.rec) !== str(s)) return down(key, v, s, ctx);
      if (ctx.source === "tab" && seen[key] !== str(s)) ctx.moved.push(key);
      seen[key] = str(s);
      return ctx.mend ? mend(key, v, s) : null;
    });
  }
  function up(key, v, at, ctx) {
    var raw = { updatedAt: at, crop: v.crop }, p = pic(key, v);
    if (v.off) raw.off = true;
    return Promise.resolve(isHero(key) && v.entryId != null ? row("get", v.entryId) : null).then(function (e) {
      if (e && e.syncId) raw.title = e.syncId;
      if (!p || v.off) return;
      if (!/^data:/.test(p)) { raw.url = p; return; }
      return P().contentId(which(key), p).then(function (id) {
        return P().writeVerified(which(key), p, { fileId: id }).then(function () { raw.file = id; });
      });
    }).then(function () {
      var rec = clean(key, raw);
      if (!rec || (p && !v.off && !rec.file && !rec.url)) return;     /* nothing another device could show: it stays here */
      return swap(key, v, Object.assign(bare(key, v), { rec: rec, mine: true }, v.kept ? { kept: true } : null)).then(function (written) {
        var now = record(key);
        /* a later choice, here or elsewhere, came in meanwhile */
        if (!written || (now && (now.updatedAt > at || (at === FIRST && str(now) !== str(rec))))) return step(key, ctx);
        put(key, rec);
        seen[key] = str(rec);
        if (now && now.file && now.file !== rec.file) return P().release(now.file);
      });
    });
  }
  function down(key, v, s, ctx) {
    var next = s.off ? { off: true } : { crop: s.crop || null };
    return Promise.resolve(s.file ? readFile(s.file) : s.url || null).then(function (p) {
      if (s.file && !p) { late[key] = true; return false; }  /* not here yet: the reference is left alone */
      if (!s.off) next[field(key)] = p;
      if (!isHero(key) || s.off) return true;
      next.entryId = null;
      return !s.title || row("getBySyncId", s.title).then(function (e) {
        if (!e || e.module !== key.slice(5)) return false;            /* the title is still to come */
        next.entryId = e.id;
        return true;
      });
    }).then(function (ok) {
      if (!ok) return;
      var mine = v && (v.mine || !v.rec) && pic(key, v), lost = mine && mine !== pic(key, next);
      next.rec = s;
      if (lost || (v && v.kept)) next.kept = true;
      return Promise.resolve(lost ? kv("setKV", KEPT + key, bare(key, v)) : null).then(function () {
        return swap(key, v, next);
      }).then(function (written) {
        if (!written || str(record(key)) !== str(s)) return step(key, ctx);
        seen[key] = str(s);
        ctx.moved.push(key);
      });
    });
  }
  /* in step: is what the record names still there? A title that took another
     identity (the first link, a fold) is named by it, and a file another
     device removed as replaced is put back from the copy here. */
  function mend(key, v, s) {
    var p = pic(key, v);
    return Promise.resolve(isHero(key) && v.mine && v.entryId != null ? row("get", v.entryId) : null).then(function (e) {
      if (!e || !e.syncId || e.syncId === s.title) return;
      var rec = clean(key, Object.assign({}, s, { title: e.syncId }));
      return swap(key, v, Object.assign({}, v, { rec: rec })).then(function (written) {
        if (written && str(record(key)) === str(s)) { put(key, rec); seen[key] = str(rec); }
      });
    }).then(function () {
      if (!s.file || !p || !/^data:/.test(p)) return;
      return P().record(s.file).then(function (f) {
        if (f && (f.blob || f.evicted)) return;
        return P().contentId(which(key), p).then(function (id) {
          return id === s.file ? P().writeVerified(which(key), p, { fileId: id }) : null;
        });
      });
    });
  }

  /* ---------------- the passes ---------------- */
  /* one at a time, across tabs too: two tabs would write one file twice */
  function queued(fn) {
    var L = null;
    function safe() { return fn().then(null, function (e) { console.warn("Kurenai OS: a picture pick could not be brought into step", e); }); }
    try { L = window.navigator.locks; } catch (e) { L = null; }
    chain = chain.then(function () {
      return L && L.request ? L.request("kos-visuals" + ((KOS.dataMode && KOS.dataMode.suffix) || ""), safe) : safe();
    }).then(null, function () {});
    return chain;
  }
  /* which page draws a key: only that one is redrawn */
  function pageOf(key) {
    var k = key.split(".");
    return k[1] === "season" ? "seasonal" : k[0] === "hero" ? k[1] : k[2] === "banner" ? "governor" : k[2];
  }
  function pass(list, opts) {
    if (!KOS.mediadb || !KOS.mediadb.available() || !KOS.imageCrop || !P()) return Promise.resolve([]);
    var ctx = Object.assign({ moved: [], source: "device" }, opts);
    return queued(function () {
      return list.reduce(function (p, key) {
        return p.then(function () { return step(key, ctx); }).then(null, function () { late[key] = true; });
      }, Promise.resolve()).then(function () {
        return new Promise(function (res) { if (KOS.art && KOS.art.loadOwn) KOS.art.loadOwn(res); else res(false); });
      }).then(function (own) {
        var nav = KOS.currentNav && KOS.currentNav();
        if (!nav || !KOS.rerender || !(own || ctx.moved.length)) return;
        if (ctx.moved.some(function (k) { return pageOf(k) === nav.viewId; }) || (own && KOS.art.SLOTS[nav.viewId])) {
          KOS.rerender({ background: "hard", changed: ["art"], source: ctx.source });
        }
      });
    }).then(function () { return ctx.moved; });
  }

  /* ---------------- choosing ---------------- */
  /* set(key, value | null, cb): a choice made here. The kv is written first,
     so it shows at once; the record and the file follow. The same choice
     again writes nothing. */
  function set(key, value, cb) {
    cb = cb || function () {};
    if (!allowed(key)) { cb(new Error("Not a picture this keeps: " + key)); return; }
    KOS.mediadb.updateKV(key, function (old) {
      var next = bare(key, value), was = old && (old.rec || old.pend) ? bare(key, old) : null;
      if (str(next) === str(was) || (next.off && !chosen(key, old))) return undefined;
      next.pend = Math.max(Date.now(), ((record(key) || {}).updatedAt || 0) + 1, ((old && old.pend) || 0) + 1);
      if (old && old.kept) next.kept = true;
      return next;
    }, function (err, now, written) {
      cb(err || null);
      if (written) pass([key], { source: "local" });
    });
  }
  /* the picture another device's choice replaced here, back again; the one it
     replaces is kept in its place */
  function useKept(key, cb) {
    cb = cb || function () {};
    if (!allowed(key)) { cb(new Error("Not a picture this keeps: " + key)); return; }
    kv("getKV", KEPT + key).then(function (kept) {
      if (!pic(key, kept)) { cb(null); return; }
      return kv("getKV", key).then(function (cur) {
        var back = pic(key, cur) ? bare(key, cur) : null;
        return kv("setKV", KEPT + key, back).then(function () {
          return kv("updateKV", key, function (old) { return old ? Object.assign({}, old, { kept: !!back }) : undefined; });
        }).then(function () { set(key, kept, cb); });
      });
    }).then(null, cb);
  }
  /* a title folded into another (KOS.mediaLink.repoint): its heroes follow */
  function repoint(from, to) {
    var hit = MODULES.map(function (m) { return "hero." + m; }).filter(function (key) { var r = record(key); return from && r && r.title === from; });
    hit.forEach(function (key) { put(key, clean(key, Object.assign({}, record(key), { title: to }))); });
    if (hit.length) pass(hit);
  }

  /* after a good cloud cycle that brought anything (cloudsync) */
  function run() { pulled = true; return pass(keys(), { mend: true }); }
  if (P() && P().hold) P().hold(function () {
    return keys().map(function (key) { return (record(key) || {}).file; });
  });
  window.addEventListener("kos-state-replaced", function (e) {
    var d = e.detail || {};
    if (d.kind !== "restore" && d.changed && d.changed.indexOf("visuals") === -1 && d.changed.indexOf("artSlots") === -1) return;
    pass(keys(), { source: d.kind === "tab" ? "tab" : "device" });
  });

  /* a picture that could not be read or written yet: cloudsync asks again at
     its next cycle, whether or not that one brings anything */
  function due() { return Object.keys(late).length > 0; }

  KOS.visualPicks = { keys: keys, allowed: allowed, set: set, useKept: useKept, repoint: repoint, run: run, due: due,
    /* tests: every pass asked for so far is done */
    idle: function () { return chain; } };
})();
