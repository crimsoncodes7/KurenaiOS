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
      if (d.minLen != null && v.length < d.minLen) errs.push(path + " is too short");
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
  function validate(name, args) {
    var t = TOOLS[name];
    if (!t) return { ok: false, errors: ["unknown tool: " + name] };
    if (args === null || args === undefined) args = {};
    if (typeof args !== "object" || Array.isArray(args)) return { ok: false, errors: ["arguments must be an object"] };
    var errs = [];
    checkObject(args, t.params, "", errs);
    if (errs.length) return { ok: false, errors: errs };
    /* a record id read back as the record holds it: "12" is the old number 12 */
    Object.keys(t.params).forEach(function (k) { if (t.params[k].type === "recordId" && args[k] != null) args[k] = KOS.store.idOf(args[k]); });
    return { ok: true, args: args };
  }

  /* descriptor → real JSON Schema for the provider side */
  function toSchema(props) {
    var out = { type: "object", properties: {}, additionalProperties: false };
    var req = [];
    Object.keys(props).forEach(function (k) {
      var d = props[k], s = {};
      s.type = d.type === "integer" ? "integer" : d.type === "recordId" ? "string" : d.type;
      if (d.type === "recordId" && !d.desc) s.description = "The record's id exactly as a list or read tool gave it (a number or text such as \"a-k3j9x2pq\")";
      if (d.desc) s.description = d.desc;
      if (d.enum) s.enum = d.enum;
      if (d.min != null) s.minimum = d.min;
      if (d.max != null) s.maximum = d.max;
      if (d.maxLen != null && d.type === "string") s.maxLength = d.maxLen;
      if (d.type === "array" && d.items) {
        s.items = d.items.props
          ? { type: "object", properties: toSchema(d.items.props).properties, additionalProperties: false }
          : (function () { var inner = { type: d.items.type === "integer" ? "integer" : d.items.type }; if (d.items.enum) inner.enum = d.items.enum; return inner; })();
      }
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
  function putAndSync(entry, pushBefore, activityAction, cb) {
    KOS.mediadb.put(entry, function (err, rec) {
      if (err) { cb(err); return; }
      if (activityAction) KOS.media.logActivity(rec, activityAction);
      if (KOS.mediapush.snapshot(rec) !== pushBefore) KOS.mediapush.schedule(rec);
      cb(null, rec);
    });
  }

  var DATE_RX = /^\d{4}-\d{2}-\d{2}$/;
  var TIME_RE = /^\d{2}:\d{2}$/;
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
  KOS.ai._kit = { TOOLS: TOOLS, SUBJECTS: SUBJECTS, MODULES: MODULES, TOPIC_STATUSES: TOPIC_STATUSES, validate: validate, toSchema: toSchema, def: def, fail: fail, refExists: refExists, requireRef: requireRef, clampText: clampText,
    sanEntry: sanEntry, putAndSync: putAndSync, TIME_RE: TIME_RE, validDate: validDate, blocksToText: blocksToText, checkRefs: checkRefs };
})();
