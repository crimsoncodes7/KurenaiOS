/* Kurenai OS — core/goals-collection.js
   The Collection's goal types, registered with the Goals engine
   (core/goals.js). These are the fourteen types Collection Goals v2 had,
   moved here unchanged, so no existing goal reads differently.

   They READ the local vault, its custom lists and the Budget Planner, and
   never duplicate media state, call a provider or change a vault entry.
   GO-02: they measure the GOAL'S OWN PERIOD (its start to its deadline, or
   a repeating goal's week or month) from each title's activity journal
   (invariant 99) — they used to read the vault as it stands, so "complete
   ten titles" made today was met at once by 222 old completions and paid
   Goal getter. Titles added count by createdAt, purchases by purchasedAt;
   favourites, which the journal does not record, from a baseline taken
   when the goal is made.                                                  */
(function () {
  "use strict";
  var store = KOS.store, G = KOS.goals;
  var MODULES = [
    { id: "", label: "All media" },
    { id: "anime", label: "Anime" },
    { id: "books", label: "Books" },
    { id: "vn", label: "Visual novels" },
    { id: "game", label: "Games" }
  ];
  function moduleLabel(id) {
    for (var i = 0; i < MODULES.length; i++) if (MODULES[i].id === (id || "")) return MODULES[i].label;
    return "All media";
  }
  function mods(ctx, fn) { ctx.stats(function (agg) { var m = agg.modules || {}; fn(agg, function (id) { return m[id] || {}; }); }); }
  /* the period's events: fn(p, m) with m(module) → that module's counts */
  var ALL = ["anime", "books", "vn", "game"];
  function inPeriod(ctx, fn) {
    ctx.period(function (p) { var mm = p.modules || {}; fn(p, function (id) { return mm[id] || {}; }); });
  }
  function sum(m, mod, key) { return mod ? (m(mod)[key] || 0) : ALL.reduce(function (n, id) { return n + (m(id)[key] || 0); }, 0); }
  function rangeTs(ctx) {
    return [ctx.from ? new Date(ctx.from + "T00:00:00").getTime() : -Infinity, ctx.to ? new Date(ctx.to + "T23:59:59").getTime() : Infinity];
  }
  /* WHAT COUNTED, for the figures read from the journal. The figure is
     KOS.mediadb.periodStats (one cursor, shared by every goal of a pass);
     its rows are the same events read title by title, by the same rules,
     only for the open goal page. Completions are the very set the figure
     counted (p.completedIds), each found by its syncId. */
  var STATUS = { completed: "Completed", inProgress: "In progress", planned: "Planned", onHold: "On hold", dropped: "Dropped" };
  function dayOf(ts) { var d = new Date(ts); function two(n) { return (n < 10 ? "0" : "") + n; } return d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate()); }
  function titleRow(e, value, ts, sub) {
    return { title: e.title, sub: sub || "", module: e.module, date: ts ? dayOf(ts) : null, at: ts || 0, value: value, entry: e.syncId, go: { view: e.module, arg: undefined } };
  }
  function lastDone(e, r) {
    return (e.journal || []).reduce(function (t, ev) { return ev[1] === "status" && ev[3] === "completed" && ev[0] >= r[0] && ev[0] <= r[1] && ev[0] > t ? ev[0] : t; }, 0);
  }
  function doneList(g, ctx, cb, keep) {
    ctx.period(function (p) {
      var ids = Object.keys(p.completedIds || {}), rows = [], left = ids.length, r = rangeTs(ctx);
      if (!left) { cb({ rows: [] }); return; }
      ids.forEach(function (id) {
        KOS.mediadb.getBySyncId(id, function (err, e) {
          if (e && (!g.module || e.module === g.module) && (!keep || keep[id])) rows.push(titleRow(e, 1, lastDone(e, r), moduleLabel(e.module)));
          if (!--left) cb({ rows: rows });
        });
      });
    });
  }
  /* a title's steps forward of the given kinds in the period, as periodStats adds them */
  function steps(mod, kinds) {
    return function (g, ctx, cb) {
      var r = rangeTs(ctx);
      KOS.mediadb.query({ module: mod, sort: "title" }, function (err, list) {
        var rows = [];
        (err ? [] : list).forEach(function (e) {
          var n = 0, ts = 0;
          (e.journal || []).forEach(function (ev) {
            if (kinds.indexOf(ev[1]) === -1 || ev[0] < r[0] || ev[0] > r[1] || typeof ev[3] !== "number") return;
            var was = typeof ev[2] === "number" ? ev[2] : 0;
            if (ev[3] > was) { n += ev[3] - was; ts = Math.max(ts, ev[0]); }
          });
          if (n) rows.push(titleRow(e, Math.round(n * 100) / 100, ts, "Last moved"));
        });
        cb({ rows: rows });
      });
    };
  }
  function purchasedItems() {
    var w = store.state.wishlist;
    return w && Array.isArray(w.items) ? w.items.filter(function (it) { return it.status === "purchased"; }) : [];
  }
  function bought(from, to) {
    var r = rangeTs({ from: from, to: to });
    return purchasedItems().filter(function (it) { var ts = it.purchasedAt || 0; return ts >= r[0] && ts <= r[1]; });
  }
  function boughtRow(it) {
    return { title: it.title, sub: "Bought", module: it.module || null, date: it.purchasedAt ? dayOf(it.purchasedAt) : null, at: it.purchasedAt || 0, go: { view: "wishlist", arg: undefined } };
  }
  function filterQuery(g) {
    var q = { status: "completed", sort: "title" };
    if (g.module) q.module = g.module;
    if (g.filterKind === "genre") q.genre = g.filterValue;
    if (g.filterKind === "tag") q.tag = g.filterValue;
    if (g.filterKind === "list") q.customList = g.filterValue;
    return q;
  }
  var ADDS = { repeat: true, adds: true };
  function listed(list, more) { return Object.assign({}, ADDS, { list: list }, more || {}); }
  function reg(id, label, icon, fields, measure, extra) {
    G.register(Object.assign({ id: id, domain: "collection", label: label, icon: icon, fields: fields || {}, measure: measure }, extra || {}));
  }

  reg("titles-completed", "Complete a number of titles", "✓", { module: true }, function (g, ctx, cb) {
    inPeriod(ctx, function (p, m) { cb({ current: sum(m, g.module, "completed"), unit: "titles", meta: moduleLabel(g.module) }); });
  }, listed(function (g, ctx, cb) { doneList(g, ctx, cb); }));
  reg("episodes-watched", "Watch episodes", "映", {}, function (g, ctx, cb) { inPeriod(ctx, function (p, m) { cb({ current: m("anime").progress || 0, unit: "episodes" }); }); }, listed(steps("anime", ["progress"])));
  reg("chapters-read", "Read chapters", "頁", {}, function (g, ctx, cb) { inPeriod(ctx, function (p, m) { cb({ current: (m("books").progress || 0) + (m("books").chapter || 0), unit: "chapters" }); }); }, listed(steps("books", ["progress", "chapter"])));
  reg("volumes-read", "Read volumes", "冊", {}, function (g, ctx, cb) { inPeriod(ctx, function (p, m) { cb({ current: m("books").volumes || 0, unit: "volumes" }); }); }, listed(steps("books", ["volumes"])));
  /* the linked title and what it measures: read(r, entry|null) */
  function readLinked(g, read) {
    if (!g.linkedEntryId && !g.linkedSyncId) { read({ current: 0, unit: "title", meta: "No title linked" }, null); return; }
    /* GO-29: by the title's syncId, so every device measures the same title */
    KOS.mediaLink.resolve("goal", g, function (entry) {
      var r = { current: 0, target: g.target, unit: "", meta: "" };
      if (!entry) { r.meta = "Linked title is no longer in the vault"; read(r, null); return; }
      r.meta = entry.title;
      if (g.type === "specific-title") {
        r.current = entry.status === "completed" ? 1 : 0; r.target = 1; r.unit = "title";
      } else if (entry.progress && entry.progress.total) {
        r.current = entry.progress.current || 0; r.target = entry.progress.total;
        r.unit = entry.progress.unit || (entry.module === "anime" ? "episodes" : entry.module === "books" ? "chapters" : "steps");
        if (entry.status === "completed") r.current = r.target;
      } else {
        r.current = entry.status === "completed" ? 1 : 0; r.target = 1; r.unit = "series";
      }
      read(r, entry);
    });
  }
  function linked(g, ctx, cb) { readLinked(g, function (r) { cb(r); }); }
  var ONE = { adds: true, list: function (g, ctx, cb) {
    readLinked(g, function (r, e) {
      if (!e) { cb({ note: r.meta + "." }); return; }
      cb({ rows: [titleRow(e, r.current, lastDone(e, [-Infinity, Infinity]), STATUS[e.status] || "")],
        note: "This one title as it stands now, with what was done before the goal began." });
    });
  } };
  reg("specific-title", "Complete a specific title", "◎", { linked: true }, linked, ONE);
  reg("finish-series", "Finish a series", "終", { linked: true }, linked, ONE);
  reg("filtered-completed", "Complete titles from a list, tag, or genre", "篩", { module: true, filter: true }, function (g, ctx, cb) {
    filtered(g, ctx, function (ids) {
      cb({ current: Object.keys(ids).length, unit: "titles",
        meta: (g.filterKind ? g.filterKind + ": " : "") + (g.filterValue || "Any") + (g.module ? " · " + moduleLabel(g.module) : "") });
    });
  }, listed(function (g, ctx, cb) { filtered(g, ctx, function (ids) { doneList(g, ctx, cb, ids); }); }));
  /* the titles of the filter completed in the period: {syncId: true} */
  function filtered(g, ctx, fn) {
    inPeriod(ctx, function (p) {
      KOS.mediadb.query(filterQuery(g), function (err, rows) {
        var ids = {};
        (err ? [] : rows).forEach(function (r) { if (p.completedIds[r.syncId]) ids[r.syncId] = true; });
        fn(ids);
      });
    });
  }
  function price(it) { return Number(it.price) || 0; }
  reg("spend-below", "Spend below a set amount", "◈", {}, function (g, ctx, cb) {
    var cur = Math.round(bought(g.startDate, g.deadline).reduce(function (n, it) { return n + price(it); }, 0) * 100) / 100;
    var unit = (store.state.wishlist && store.state.wishlist.budget && store.state.wishlist.budget.currency) || "£";
    cb({ current: cur, unit: unit, meta: unit + Math.max(0, g.target - cur).toFixed(2).replace(/\.00$/, "") + " remaining" });
  }, { direction: "under", adds: true, list: function (g, ctx, cb) {
    cb({ rows: bought(g.startDate, g.deadline).filter(price).map(function (it) { return Object.assign(boughtRow(it), { value: price(it) }); }) });
  } });
  reg("library-size", "Grow the collection", "蔵", { module: true }, function (g, ctx, cb) {
    inPeriod(ctx, function (p, m) { cb({ current: sum(m, g.module, "added"), unit: "titles", meta: "added · " + moduleLabel(g.module) }); });
  }, listed(function (g, ctx, cb) {
    var r = rangeTs(ctx), q = { sort: "title" };
    if (g.module) q.module = g.module;
    KOS.mediadb.query(q, function (err, list) {
      cb({ rows: (err ? [] : list).filter(function (e) { return ALL.indexOf(e.module) !== -1 && e.createdAt >= r[0] && e.createdAt <= r[1]; })
        .map(function (e) { return titleRow(e, 1, e.createdAt, "Added to " + moduleLabel(e.module)); }) });
    });
  }));
  /* the journal does not record favourites: counted from the number held
     when the goal was made (params.favBase, taken by onCreate) */
  reg("favourites", "Enshrine favourites", "祠", {}, function (g, ctx, cb) {
    ctx.stats(function (agg) {
      var base = g.params && typeof g.params.favBase === "number" ? g.params.favBase : null;
      if (base == null) { cb({ current: 0, unit: "enshrined", meta: "Counting from now" }); return; }
      cb({ current: Math.max(0, (agg.favourites || 0) - base), unit: "enshrined" });
    });
  }, { list: function (g, ctx, cb) {
    KOS.mediadb.query({ favourite: true, sort: "title" }, function (err, list) {
      var base = g.params && typeof g.params.favBase === "number" ? g.params.favBase : null;
      list = err ? [] : list;
      cb({ rows: list.map(function (e) { return titleRow(e, null, 0, moduleLabel(e.module)); }),
        note: base == null ? "Counting from now." : "Every favourite now: " + list.length + ", less the " + base + " held when counting began. When each was enshrined is not recorded." });
    });
  }, onCreate: function (g) {
    g.params = g.params || {};
    if (typeof g.params.favBase === "number" || !KOS.mediadb || !KOS.mediadb.stats) return;
    KOS.mediadb.stats(function (err, agg) {
      if (err || !agg) return;
      var cur = G.get ? G.get(g.id) : null, t = cur || g;
      t.params = t.params || {};
      if (typeof t.params.favBase !== "number") { t.params.favBase = agg.favourites || 0; store.save(); }
    });
  } });
  reg("purchases", "Complete purchases", "包", {}, function (g, ctx, cb) {
    cb({ current: bought(ctx.from, ctx.to).length, unit: "purchases" });
  }, listed(function (g, ctx, cb) { cb({ rows: bought(ctx.from, ctx.to).map(function (it) { return Object.assign(boughtRow(it), { value: 1 }); }) }); }));
  reg("game-hours", "Play a number of hours", "時", {}, function (g, ctx, cb) { inPeriod(ctx, function (p, m) { cb({ current: m("game").hours || 0, unit: "hours" }); }); }, listed(steps("game", ["hours"])));
  reg("routes-cleared", "Clear visual-novel routes", "路", {}, function (g, ctx, cb) { inPeriod(ctx, function (p, m) { cb({ current: m("vn").route || 0, unit: "routes" }); }); }, listed(steps("vn", ["route"])));

  G.MODULES = MODULES;
  G.moduleLabel = moduleLabel;

  /* every type is registered: migrate a stored v2 record now, at boot, so
     no page's first render is the write (render purity, smoke56) */
  G.all();
})();
