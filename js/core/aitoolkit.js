/* Kurenai OS — core/aitoolkit.js
   What every file of the assistant's tool registry shares: the registry
   itself, the strict argument validator, the provider schemas and the
   small helpers. The tools are defined by area in aitools-<area>.js, in
   the order index.html loads them, and aitools.js comes last with the
   contract (its header), the public surface and the local-model shortlist.
   `KOS.ai._kit` exists only while those files load: aitools.js takes it
   away, so nothing defines a tool later except through
   KOS.ai.tools.define, which never replaces one.                          */
(function () {
  "use strict";
  window.KOS = window.KOS || {};

  var TOOLS = Object.create(null);   // a name like "constructor" is no tool
  var SUBJECTS = ["compsci", "maths", "it"];
  var MODULES = ["anime", "books", "vn", "game"];
  var TOPIC_STATUSES = ["none", "started", "paused", "done"];

  /* ================= the argument validator =================
     A deliberate JSON-Schema subset: enough to be strict, small enough to
     be auditable. Descriptor: {type, required, enum, min, max, minLen,
     maxLen, pattern, items, props (object), desc}. Unknown fields are
     always rejected; nothing is coerced.                                  */
  function checkValue(v, d, path, errs) {
    if (v === null || v === undefined) {
      if (d.required) errs.push(path + " is required");
      return;
    }
    var t = d.type;
    if (t === "integer") {
      if (typeof v !== "number" || v !== Math.floor(v)) { errs.push(path + " must be an integer"); return; }
    } else if (t === "recordId") {
      /* bk:data-integrity#2: an old record's whole number, or a string id (a new
         record's "a-…", a routine habit's "s_…") */
      if (!(typeof v === "number" && v >= 1 && v === Math.floor(v)) && !(typeof v === "string" && /^([1-9][0-9]{0,9}|[a-z]{1,3}[-_][a-z0-9]{4,24})$/.test(v))) {
        errs.push(path + " must be a record id"); return;
      }
      return;
    } else if (t === "number") {
      if (typeof v !== "number" || isNaN(v)) { errs.push(path + " must be a number"); return; }
    } else if (t === "string") {
      if (typeof v !== "string") { errs.push(path + " must be a string"); return; }
    } else if (t === "boolean") {
      if (typeof v !== "boolean") { errs.push(path + " must be a boolean"); return; }
    } else if (t === "array") {
      if (!Array.isArray(v)) { errs.push(path + " must be an array"); return; }
    } else if (t === "object") {
      if (typeof v !== "object" || Array.isArray(v)) { errs.push(path + " must be an object"); return; }
    }
    if (d.enum && d.enum.indexOf(v) === -1) errs.push(path + " must be one of: " + d.enum.join(", "));
    if (t === "string") {
      if (d.minLen != null && v.trim().length < d.minLen) errs.push(path + " is too short");
      if (d.maxLen != null && v.length > d.maxLen) errs.push(path + " is too long (max " + d.maxLen + ")");
      if (d.pattern && !d.pattern.test(v)) errs.push(path + " has an invalid format");
    }
    if (t === "number" || t === "integer") {
      if (d.min != null && v < d.min) errs.push(path + " must be ≥ " + d.min);
      if (d.max != null && v > d.max) errs.push(path + " must be ≤ " + d.max);
    }
    if (t === "array") {
      if (d.minLen != null && v.length < d.minLen) errs.push(path + " needs at least " + d.minLen + " item(s)");
      if (d.maxLen != null && v.length > d.maxLen) errs.push(path + " has too many items (max " + d.maxLen + ")");
      if (d.items) v.forEach(function (item, i) { checkValue(item, d.items, path + "[" + i + "]", errs); });
    }
    if (t === "object" && d.props) checkObject(v, d.props, path + ".", errs);
  }
  function checkObject(args, props, prefix, errs) {
    Object.keys(args).forEach(function (k) {
      if (!props[k]) errs.push("unknown field: " + prefix + k);
    });
    Object.keys(props).forEach(function (k) {
      checkValue(args[k], props[k], prefix + k, errs);
    });
  }
  /* a record id read back as the record holds it: "12" is the old number 12 */
  function settle(v, d) {
    if (v == null || !d) return v;
    if (d.type === "recordId") return KOS.store.idOf(v);
    if (d.type === "array" && d.items) v.forEach(function (x, i) { v[i] = settle(x, d.items); });
    if (d.type === "object" && d.props) Object.keys(v).forEach(function (k) { v[k] = settle(v[k], d.props[k]); });
    return v;
  }

  /* ================= one or many (171a) =================
     A tool's run() is written for ONE record; two marks on its spec let one
     call carry a list:
       each: true — offered as {items: [{…its arguments…}]};
       ids: "id" (or "entryId", "ref") — that argument is offered as a list,
         "ids", for the same change to each; "whole" as well means run() takes
         the list itself (remover() below).
     The plain single form is always taken too. unfold() turns whatever came
     into a list of single calls, checked whole before the first one runs. */
  var EACH_MAX = 100, IDS_MAX = 500;
  function pluralOf(t) { return t.ids + "s"; }
  function idsParam(t) {
    var d = t.params[t.ids];
    return { type: "array", minLen: 1, maxLen: t.idsMax || IDS_MAX, required: d.required, items: { type: d.type, enum: d.enum, maxLen: d.maxLen, min: d.min },
      desc: d.desc || (t.read ? "one or many" : "one or many: the same to each") };
  }
  function offered(t) {
    var p = t.params;
    if (t.ids) {
      p = {};
      Object.keys(t.params).forEach(function (k) { if (k === t.ids) p[pluralOf(t)] = idsParam(t); else p[k] = t.params[k]; });
    }
    return t.each ? { items: { type: "array", required: true, minLen: 1, maxLen: EACH_MAX, desc: "one or many, all in this call (up to " + EACH_MAX + ")", items: { type: "object", props: p } } } : p;
  }
  function unfold(t, args) {
    var errs = [], list = [], many = !!(t.each && args.items !== undefined);
    var rows = many ? args.items : [args], plural = t.ids && pluralOf(t);
    if (many) {
      Object.keys(args).forEach(function (k) { if (k !== "items") errs.push("unknown field: " + k + " (put it in each item)"); });
      if (!Array.isArray(rows) || !rows.length) errs.push("items must be a list of at least one");
      else if (rows.length > EACH_MAX) errs.push("items has too many (max " + EACH_MAX + "): send the rest in a second call");
      if (errs.length) return { errors: errs };
    }
    rows.forEach(function (row, i) {
      var at = many ? "items[" + i + "]." : "";
      if (!row || typeof row !== "object" || Array.isArray(row)) { errs.push("items[" + i + "] must be an object"); return; }
      if (!plural || row[plural] === undefined) {
        if (t.whole && row[t.ids] !== undefined) { var one = Object.assign({}, row); one[plural] = [row[t.ids]]; delete one[t.ids]; row = one; }
        else {
          if (plural && t.params[t.ids].required && row[t.ids] === undefined) errs.push(at + plural + " is required");
          else checkObject(row, t.params, at, errs);
          list.push(row);
          return;
        }
      }
      if (row[t.ids] !== undefined) { errs.push(at + t.ids + " and " + plural + ": give one of them"); return; }
      var d = idsParam(t); d.required = true;
      var n = errs.length;
      checkValue(row[plural], d, at + plural, errs);
      if (errs.length > n) return;
      if (t.whole) {
        var rest = Object.assign({}, row); delete rest[plural];
        checkObject(rest, t.params, at, errs);
        list.push(row);
        return;
      }
      row[plural].filter(function (id, j, a) { return a.indexOf(id) === j; }).forEach(function (id, j) {
        var call = JSON.parse(JSON.stringify(row)); delete call[plural]; call[t.ids] = id;
        if (!j) checkObject(call, t.params, at, errs);
        list.push(call);
      });
    });
    if (errs.length) return { errors: errs.length > 8 ? errs.slice(0, 8).concat("and " + (errs.length - 8) + " more") : errs };
    list.forEach(function (call) {
      settle(call, { type: "object", props: t.params });
      if (t.whole && call[plural]) settle(call[plural], { type: "array", items: t.params[t.ids] });
    });
    return { list: list };
  }
  function validate(name, args) {
    var t = TOOLS[name];
    if (!t) return { ok: false, errors: ["unknown tool: " + name] };
    if (args === null || args === undefined) args = {};
    if (typeof args !== "object" || Array.isArray(args)) return { ok: false, errors: ["arguments must be an object"] };
    var u = unfold(t, args);
    return u.errors ? { ok: false, errors: u.errors } : { ok: true, args: args, list: u.list };
  }
  function errorOf(e) { return e instanceof Error ? e : fail((e && (e.message || e.error)) || String(e)); }
  /* run every call of the list in order. One: its own result. Many: every
     record as saved, what failed and why, and ONE undo for all of them. */
  function runList(t, list, cb) {
    var out = [], failed = [], undos = [], batch = list.length > 1 ? { media: [] } : null, i = 0;
    function one(args, done) {
      var said = false;
      function answer(err, res, undo) { if (said) return; said = true; done(err ? errorOf(err) : null, res, undo || null); }
      try { t.run(args, answer, batch); } catch (e) { answer(e); }
    }
    if (!batch) { one(list[0], cb); return; }
    (function next() {
      if (i < list.length) {
        one(list[i++], function (err, res, undo) {
          if (err) failed.push({ item: i, error: err.message }); else { out.push(res); if (undo) undos.push(undo); }
          next();
        });
        return;
      }
      if (batch.media.length && KOS.media) KOS.media.logActivityBatch(batch.media);
      if (!out.length) { cb(fail("Nothing was done. " + failed.slice(0, 5).map(function (f) { return f.item + ": " + f.error; }).join(" "))); return; }
      var res = { count: out.length, items: out };
      if (failed.length) res.failed = failed;
      /* what was already so has nothing to take back */
      cb(null, res, undos.length && undos.length === out.filter(function (r) { return !(r && r.unchanged); }).length ? { label: "undo all " + out.length, run: function (ucb) {
        var left = undos.slice(), bad = null;
        (function back() {
          var u = left.pop();
          if (!u) { ucb(bad); return; }
          try { u.run(function (e) { bad = bad || e || null; back(); }); } catch (e) { bad = bad || e; back(); }
        })();
      } } : null);
    })();
  }

  /* descriptor → real JSON Schema for the provider side */
  function toSchema(props) {
    var out = { type: "object", properties: {}, additionalProperties: false };
    var req = [];
    Object.keys(props).forEach(function (k) {
      var d = props[k], s = {};
      s.type = d.type === "integer" ? "integer" : d.type === "recordId" ? "string" : d.type;
      if (d.type === "recordId" && !d.desc && k !== "x") s.description = "The record's id exactly as a list or read tool gave it (a number or text such as \"a-k3j9x2pq\")";
      if (d.desc) s.description = d.desc;
      if (d.enum) s.enum = d.enum;
      if (d.min != null) s.minimum = d.min;
      if (d.max != null) s.maximum = d.max;
      if (d.maxLen != null && d.type === "string") s.maxLength = d.maxLen;
      if (d.type === "array" && d.items) s.items = toSchema({ x: d.items }).properties.x;
      if (d.type === "object" && d.props) {
        var sub = toSchema(d.props);
        s.properties = sub.properties;
        s.additionalProperties = false;
        if (sub.required) s.required = sub.required;
      }
      if (d.required) req.push(k);
      out.properties[k] = s;
    });
    if (req.length) out.required = req;
    return out;
  }

  function def(name, spec) { TOOLS[name] = spec; }

  /* A delete tool: by ids, or everything a filter matches, in one call and
     behind one approval card that names what goes. o: desc, category, noun
     ([one, many]), ids (what an id is called, "id" unless said), idType (a
     descriptor), filters (params), load(cb): read what get() and match()
     look in, once a call; match(args, cb): the records a filter picks;
     get(id, cb): the record or null; name(rec);
     idOf(rec) when that isn't rec.id; refuse(rec): why it can't go, or null;
     remove(rec, cb, args); list(): the state's list they live in, for an Undo
     that puts them back where they were; or back(recs, cb, was): put them back
     some other way, given what snap(rec), or the record itself, was, and the
     list's order. With neither, or when canBack(rec) says no, it is for good. */
  function remover(name, o) {
    var key = o.ids || "id", keys = key + "s", params = Object.assign({}, o.filters || {});
    params[key] = o.idType;
    /* what the call really asks for: an empty word, null, all: false or openOnly: false picks nothing */
    function given(args) { return Object.keys(args).filter(function (k) { var v = args[k]; return v != null && String(v).trim() !== "" && !((k === "all" || k === "openOnly") && !v); }); }
    function why(r) { return o.refuse ? o.refuse(r) : null; }
    function snapOf(r) { return JSON.stringify(o.snap ? o.snap(r) : r); }
    function idOf(r) { return o.idOf ? o.idOf(r) : r.id; }
    function pick(args, cb) {
      if (o.load) o.load(function (err) { if (err) cb(errorOf(err)); else choose(args, cb); }); else choose(args, cb);
    }
    function choose(args, cb) {
      if (!args[keys]) {
        if (!given(args).length) { cb(fail("Say which: " + keys + (o.filters ? ", or a filter (" + Object.keys(o.filters).join(", ") + ")" : "") + ".")); return; }
        o.match(args, function (err, recs) { cb(err || null, recs || [], []); });
        return;
      }
      if (given(args).length > 1) { cb(fail("Give " + keys + " or a filter, not both.")); return; }
      var found = [], missing = [], ids = args[keys].filter(function (x, i, a) { return a.indexOf(x) === i; });
      (function next(i) {
        if (i >= ids.length) { cb(null, found, missing); return; }
        o.get(ids[i], function (rec) { if (rec) found.push(rec); else missing.push(ids[i]); next(i + 1); });
      })(0);
    }
    function none(args) {
      return fail(args[keys] ? "No " + o.noun[0] + " with id " + args[keys].slice(0, 5).join(", ") + "." : "No " + o.noun[1] + " match that, so nothing was deleted.");
    }
    def(name, {
      desc: o.desc, category: o.category, tier: "consequential", read: false, ids: key, whole: true, params: params, noun: o.noun,
      target: function (args, cb) {
        pick(args, function (err, recs) {
          /* the card names only what will go; the whole record is what was approved */
          var go = (recs || []).filter(function (r) { return !why(r); });
          cb(err ? [] : go.map(function (r) { return { desc: o.name(r), fp: idOf(r) + "|" + digest(o.name(r) + snapOf(r)) }; }),
            err || (go.length ? null : recs.length ? fail(why(recs[0])) : none(args)));
        });
      },
      run: function (args, cb) {
        pick(args, function (err, recs, missing) {
          if (err) { cb(err); return; }
          var asked = args[keys], one = asked && asked.length === 1;
          if (!recs.length) { cb(none(args)); return; }
          var was = o.list ? o.list().map(idOf) : null, gone = [], rows = [], failed = missing.map(function (id) { return { id: id, error: "not found" }; });
          (function next(i) {
            if (i < recs.length) {
              var r = recs[i], no = why(r), id = idOf(r), title = o.name(r), snap = JSON.parse(snapOf(r));
              if (no) { failed.push({ id: id, error: no }); next(i + 1); return; }
              /* `kept`: what was done instead of deleting it */
              o.remove(r, function (e, kept) {
                if (e) failed.push({ id: id, error: e.message || String(e) }); else { gone.push(snap); rows.push(kept ? { id: id, title: title, kept: kept } : { id: id, title: title }); }
                next(i + 1);
              }, args);
              return;
            }
            if (!gone.length) { cb(fail(failed.slice(0, 5).map(function (f) { return f.error; }).join(" "))); return; }
            var kept = rows.filter(function (x) { return x.kept; });
            var res = one ? { id: rows[0].id, deleted: true, title: rows[0].title } : { deleted: gone.length - kept.length, items: rows.slice(0, 25) };
            if (kept.length) res.kept = kept.slice(0, 25);
            if (failed.length) res.failed = failed.slice(0, 50);
            var undo = (o.back || o.list) && (!o.canBack || gone.every(o.canBack));
            cb(null, res, undo ? { label: "put " + (gone.length === 1 ? "it" : "them") + " back", run: function (ucb) {
              if (o.back) o.back(gone, ucb, was); else { putBack(o.list(), gone, was); ucb(null); }
            } } : null);
          })(0);
        });
      }
    });
  }
  function digest(s) { for (var h = 5381, i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return s.length + "." + h; }
  /* deleted records of a list in the state, back under their own ids and, when
     `was` (the ids in their old order) is given, after the ones they followed */
  function putBack(list, recs, was) {
    function at(r) { return was ? was.indexOf(r.id) : -1; }
    recs.slice().sort(function (a, b) { return at(a) - at(b); }).forEach(function (r) {
      if (list.some(function (x) { return x.id === r.id; })) return;
      list.splice(placeOf(list, was, at(r)), 0, r);
    });
    KOS.store.save();
  }
  function placeOf(list, was, i) {
    if (i < 0) return list.length;
    for (var j = i - 1; j >= 0; j--) for (var k = 0; k < list.length; k++) if (list[k].id === was[j]) return k + 1;
    return 0;
  }
  /* the items of a record's own list (quotes, volumes) an Undo gives back: only what is
     missing now, so what was added since stays */
  function giveBack(now, was, left) {
    var out = (now || []).slice();
    was.forEach(function (x, i) {
      var s = JSON.stringify(x);
      if (left.indexOf(x) < 0 && !out.some(function (y) { return JSON.stringify(y) === s; })) out.splice(Math.min(i, out.length), 0, x);
    });
    return out;
  }
  /* a list tool's answer: how many there are, `max` of them from `offset`, and where the
     next ones start. Of several, a long text is cut and says its length; one alone is whole. */
  var OFFSET = { type: "integer", min: 0, desc: "skip this many (nextOffset of the last answer)" }, LONG = 400;
  function paged(name, rows, args, max, out) {
    var from = args.offset || 0, part = rows.slice(from, from + max).map(out), res = { total: rows.length };
    if (rows.length > 1) part.forEach(function (o) {
      Object.keys(o).forEach(function (k) {
        if (typeof o[k] !== "string" || o[k].length <= LONG) return;
        (o.cut = o.cut || {})[k] = o[k].length + " characters: narrow the list to this one to read it whole";
        o[k] = o[k].slice(0, LONG) + "…";
      });
    });
    res[name] = part;
    if (from + part.length < rows.length) res.nextOffset = from + part.length;
    return res;
  }
  /* a record as a tool shows it: what is empty is left out, so what a
     result names is set and what it doesn't name isn't */
  function tidy(o) {
    var out = {};
    Object.keys(o).forEach(function (k) {
      var v = o[k];
      if (v === null || v === undefined || v === "" || (Array.isArray(v) && !v.length)) return;
      out[k] = v;
    });
    return out;
  }

  /* ================= shared helpers ================= */
  function fail(msg) { return new Error(msg); }
  function refExists(subject, ref) {
    return !!(KOS.hub && KOS.hub.BYREF[subject] && KOS.hub.BYREF[subject][ref]);
  }
  function requireRef(subject, ref) {
    if (!refExists(subject, ref)) return fail("“" + ref + "” is not a spec point in " + subject + " — use study_search_spec or study_list_topics to find the right ref.");
    return null;
  }
  function clampText(s, n) { s = String(s == null ? "" : s); return s.length > n ? s.slice(0, n) + "…" : s; }

  /* sanitized media entry — never blobs, never reward/push bookkeeping */
  function sanEntry(e, full) {
    var out = {
      id: e.id, module: e.module, title: e.title, status: e.status,
      score: e.score, favourite: !!e.favourite,
      progress: {
        current: e.progress && e.progress.current,
        total: e.progress && e.progress.total,
        volumes: e.progress && e.progress.volumes,
        totalVolumes: e.progress && e.progress.totalVolumes
      },
      genres: (e.genres || []).slice(0, 6),
      syncSource: e.syncSource || "manual"
    };
    if (!full) return out;
    out.notes = clampText(e.notes, 2000);
    out.tags = (e.tags || []).slice(0, 10);
    out.customLists = (e.customLists || []).slice(0, 12);
    out.dates = e.dates || null;
    out.pushEligible = !!(KOS.mediapush && KOS.mediapush.eligible && KOS.mediapush.eligible(e));
    if (e.module === "books") {
      out.author = e.author || "";
      out.format = e.format;
      out.mood = (e.mood || []).slice(0, 8);
      out.shelves = (e.shelves || []).slice(0, 12);
      out.dnf = e.dnf && e.dnf.isDnf ? { isDnf: true, reason: clampText(e.dnf.reason, 300) } : { isDnf: false };
      out.physical = e.physical ? { owned: !!e.physical.owned, volumeCount: (e.physical.volumes || []).length,
        volumes: (e.physical.volumes || []).slice(0, 60).map(function (v) {
          return { number: v.number, condition: v.condition || null, price: v.price != null ? v.price : null, purchaseDate: v.purchaseDate || null };
        }) } : null;
    }
    if (e.module === "vn") {
      out.developer = e.developer || "";
      out.routes = (e.routes || []).map(function (r) { return { name: r.name, cleared: !!r.cleared }; });
      out.chapters = (e.chapters || []).map(function (c) { return { name: c.name, status: c.status || null }; });
      out.quoteCount = (e.quotes || []).length;
      out.cgGallery = e.cgGallery || null;
      out.contentWarnings = (e.contentWarnings || []).slice(0, 12);
    }
    if (e.module === "game") {
      out.publisher = e.publisher || "";
      out.platform = e.platform || null;
      out.completionTier = e.completionTier || null;
      out.playtimeHours = e.playtimeHours != null ? e.playtimeHours : null;
      out.backlogPriority = e.backlogPriority || null;
      out.steamAppId = (e.externalIds && e.externalIds.steamAppId) || null;
    }
    if (e.module === "anime" && e.extra) {
      out.season = e.extra.season || null;
      out.seasonYear = e.extra.seasonYear || null;
    }
    return out;
  }

  /* the ONE media update path — mirrors medview.quickEdit exactly:
     put() (absorbs the reward watermark), the same activity logging the UI
     does, then a push scheduled only when the pushable snapshot changed.
     pushBefore = KOS.mediapush.snapshot(entry) captured BEFORE mutation. */
  function putAndSync(entry, pushBefore, activityAction, cb, batch) {
    KOS.mediadb.put(entry, function (err, rec) {
      if (err) { cb(err); return; }
      /* many titles in one call are one act, one session (invariant 5) */
      if (activityAction) { if (batch) batch.media.push([rec, activityAction]); else KOS.media.logActivity(rec, activityAction); }
      if (KOS.mediapush.snapshot(rec) !== pushBefore) KOS.mediapush.schedule(rec);
      cb(null, rec);
    });
  }

  var DATE_RX = /^\d{4}-\d{2}-\d{2}$/;
  var TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/, TIME_OR_NONE = /^(([01]\d|2[0-3]):[0-5]\d)?$/;
  function badDates(o, keys) {
    var bad = keys.filter(function (k) { return o[k] && !validDate(o[k]); });
    return bad.length ? fail(bad.join(", ") + " must be a real YYYY-MM-DD date.") : null;
  }
  function validDate(s) {
    if (!DATE_RX.test(s)) return false;
    var p = s.split("-");
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return d.getFullYear() === +p[0] && d.getMonth() === +p[1] - 1 && d.getDate() === +p[2];
  }

  /* notes-block → plain text (read path only; rendering stays content.js) */
  function blocksToText(blocks) {
    var lines = [];
    (blocks || []).forEach(function (b) {
      if (typeof b === "string") { lines.push(b); return; }
      if (b.page) { lines.push("\n== " + b.page + " =="); return; }
      if (b.h) { lines.push("\n# " + b.h); return; }
      if (b.ul) { b.ul.forEach(function (li) { lines.push("• " + li); }); return; }
      if (b.ol) { b.ol.forEach(function (li, i) { lines.push((i + 1) + ". " + li); }); return; }
      if (b.kv) { b.kv.forEach(function (p) { lines.push(p[0] + ": " + p[1]); }); return; }
      if (b.table) {
        lines.push((b.table.head || []).join(" | "));
        (b.table.rows || []).forEach(function (r) { lines.push(r.join(" | ")); });
        return;
      }
      if (b.code) { lines.push("```" + (b.code.lang || "") + "\n" + b.code.src + "\n```"); return; }
      if (b.callout) {
        var body = b.callout.body;
        lines.push("[" + (b.callout.t || "info") + (b.callout.h ? " — " + b.callout.h : "") + "] " +
          (typeof body === "string" ? body : ""));
        if (Array.isArray(body)) lines.push(blocksToText(body));
        return;
      }
      if (b.steps) { b.steps.forEach(function (s, i) { lines.push((i + 1) + ") " + (s.h ? s.h + ": " : "") + (s.m || "") + (s.n ? " (" + s.n + ")" : "")); }); return; }
      if (b.worked) {
        lines.push("Worked example: " + (b.worked.title || ""));
        (b.worked.steps || []).forEach(function (s) { lines.push("  " + (s.m || "") + (s.n ? " — " + s.n : "")); });
        if (b.worked.result) lines.push("  Result: " + b.worked.result);
        return;
      }
      /* svg and anything unknown: skipped — visual only */
    });
    return lines.join("\n");
  }
  /* topic links arrive as "sid:ref" keys (unit, parent or leaf); every one
     must exist — a wrong ref is an error, never silently dropped */
  function checkRefs(refs) {
    var bad = (refs || []).filter(function (k) { return !KOS.spec.parse(k); });
    return bad.length ? fail("Not in the specification: " + bad.join(", ") + " — use study_spec_tree or study_search_spec to find the right refs.") : null;
  }

  KOS.ai = KOS.ai || {};
  KOS.ai._kit = { TIME_OR_NONE: TIME_OR_NONE, badDates: badDates, OFFSET: OFFSET, paged: paged, giveBack: giveBack, placeOf: placeOf, TOOLS: TOOLS, SUBJECTS: SUBJECTS, MODULES: MODULES, TOPIC_STATUSES: TOPIC_STATUSES, validate: validate, toSchema: toSchema, offered: offered, runList: runList, remover: remover, putBack: putBack, tidy: tidy, def: def, fail: fail, refExists: refExists, requireRef: requireRef, clampText: clampText,
    sanEntry: sanEntry, putAndSync: putAndSync, TIME_RE: TIME_RE, validDate: validDate, blocksToText: blocksToText, checkRefs: checkRefs };
})();
