/* Kurenai OS — js/modules/moneyrepair.js (lazy bundle "page-money")
   MG-90: a statement imported TWICE before W4 (the import update of
   November). Imports then kept no record and gave rows no identity, so the
   second import's rows were not flagged as already here, nothing lists
   either file, and nothing can undo one. Every month the statement covers
   reads about twice out and twice in.

   This is a CONSENT repair through KOS.repairs (invariant 1a): a dry run
   computed from the data, a preview the user approves by its hash, the
   change made only after a verified checkpoint, re-planned to
   `needed: false` and a synced receipt so no other device runs it again.

   What counts as imported twice, read from the data alone: two imports
   (rows sharing a `batch`, from a CSV, with no `imp` identity and no import
   record) of at least MIN rows, where EVERY row of one has its own partner
   in the other on the same date, amount and kind. That one is the copy and
   goes; the other, which holds at least as many rows, stays. When each
   holds exactly the other's rows, the one with fewer payees goes (a tie:
   the earlier). A row of the copy that a recurring payment's Confirm points
   at, or that another import adopted, is never removed (it is named in the
   preview); a category or tag you gave a row of the copy moves to its
   partner when the partner still has none. No Governor traffic (5a). */
(function () {
  "use strict";
  var KOS = window.KOS = window.KOS || {};
  var ID = "money-mg90-double-import";
  var MIN = 10;
  var M = function () { return KOS.money; };

  function keyOf(t) { return t.date + "|" + t.minor + "|" + t.kind; }
  function edited(t) { return (t.updatedAt || 0) > (t.createdAt || 0) + 1000; }
  function isOther(c) { return !c || c === "other" || c === "other-in"; }

  /* the pure part: {drop: [{batch, keep, pairs: [[copyRow, partnerRow]], held: [row]}]} */
  function find(rows, records) {
    var onRecord = {};
    (records || []).forEach(function (r) { onRecord[r.id] = true; });
    var by = {};
    (rows || []).forEach(function (t) {
      if (!t.batch || t.src !== "csv" || t.imp || onRecord[t.batch]) return;
      (by[t.batch] = by[t.batch] || []).push(t);
    });
    var ids = Object.keys(by).filter(function (b) { return by[b].length >= MIN; });
    function payees(b) { return by[b].filter(function (t) { return t.payee; }).length; }
    function made(b) { return Math.min.apply(null, by[b].map(function (t) { return t.createdAt || 0; })); }
    /* every row of x has a partner of its own in y: the pairs, else null */
    function within(x, y) {
      var pool = {};
      by[y].forEach(function (t) { (pool[keyOf(t)] = pool[keyOf(t)] || []).push(t); });
      Object.keys(pool).forEach(function (k) { pool[k].sort(function (a, b) { return a.syncId < b.syncId ? -1 : 1; }); });
      var pairs = [];
      var rowsX = by[x].slice().sort(function (a, b) { return a.syncId < b.syncId ? -1 : 1; });
      for (var i = 0; i < rowsX.length; i++) {
        var c = pool[keyOf(rowsX[i])];
        if (!c || !c.length) return null;
        pairs.push([rowsX[i], c.shift()]);
      }
      return pairs;
    }
    var gone = {}, out = [];
    ids.sort().forEach(function (x) {
      if (gone[x]) return;
      ids.forEach(function (y) {
        if (x === y || gone[x] || gone[y]) return;
        var pairs = within(x, y);
        if (!pairs) return;
        if (by[x].length === by[y].length) {
          /* the same rows both ways: the one with fewer payees is the copy */
          var px = payees(x), py = payees(y);
          if (px > py || (px === py && made(x) > made(y))) return;   // y is the copy; met from its own side
        }
        gone[x] = true;
        var held = [], take = [];
        pairs.forEach(function (p) { if (p[0].rule || p[0].adopt) held.push(p[0]); else take.push(p); });
        /* (only rows a Confirm or another import holds are left: nothing to
           do, so the repair settles once it has run — Carbon, HOLD) */
        if (take.length) out.push({ batch: x, keep: y, pairs: take, held: held });
      });
    });
    return { drop: out };
  }

  function range(rows) {
    var d = rows.map(function (t) { return t.date; }).sort();
    return d.length ? { from: d[0], to: d[d.length - 1] } : { from: null, to: null };
  }
  function totals(rows) {
    var o = { out: 0, inn: 0 };
    rows.forEach(function (t) { if (t.kind === "in") o.inn += t.minor; else if (t.kind === "out") o.out += t.minor; });
    return o;
  }

  function plan() {
    if (!M() || !M().exportAll) return Promise.resolve({ needed: false, summary: { reason: "Money is not loaded" }, items: [] });
    return new Promise(function (res) {
      M().exportAll(function (err, all) {
        if (err || !all) { res({ needed: false, summary: { reason: "Money could not be read" }, items: [] }); return; }
        var rows = all.tx || [], f = find(rows, M().imports());
        if (!f.drop.length) { res({ needed: false, summary: { drop: 0 }, items: [] }); return; }
        var items = [], carry = [];
        var groups = f.drop.map(function (g) {
          var copy = g.pairs.map(function (p) { return p[0]; }), keep = rows.filter(function (t) { return t.batch === g.keep; });
          g.pairs.forEach(function (p) {
            var a = p[0], b = p[1];
            if (!edited(a)) return;
            var patch = {};
            if (!isOther(a.cat) && isOther(b.cat) && a.kind === b.kind) { patch.cat = a.cat; if (a.splits) patch.splits = a.splits; }
            var tags = (b.tags || []).concat((a.tags || []).filter(function (x) { return (b.tags || []).indexOf(x) === -1; }));
            if (tags.length !== (b.tags || []).length) patch.tags = tags;
            if (Object.keys(patch).length) carry.push({ to: b.syncId, from: a.syncId, patch: patch });
          });
          var r = range(copy), before = totals(rows.filter(function (t) { return t.date >= r.from && t.date <= r.to; }));
          var removed = totals(copy);
          items = items.concat(copy.map(function (t) { return { remove: t.syncId }; }));
          return { batch: g.batch, keep: g.keep, remove: copy.length, kept: keep.length, held: g.held.length,
            from: r.from, to: r.to, before: before, after: { out: before.out - removed.out, inn: before.inn - removed.inn } };
        });
        items = items.concat(carry.map(function (c) { return { carry: c.to, from: c.from, patch: c.patch }; }));
        res({
          needed: true,
          summary: { groups: groups, remove: groups.reduce(function (n, g) { return n + g.remove; }, 0),
            held: groups.reduce(function (n, g) { return n + g.held; }, 0), carried: carry.length },
          items: items,
          apply: function () {
            var steps = carry.map(function (c) {
              return function () { return new Promise(function (ok, no) { M().updateTx(c.to, c.patch, function (e) { e ? no(e) : ok(); }); }); };
            }).concat(items.filter(function (x) { return x.remove; }).map(function (x) {
              return function () { return new Promise(function (ok, no) { M().deleteTx(x.remove, function (e) { e ? no(e) : ok(); }); }); };
            }));
            return steps.reduce(function (p, s) { return p.then(s); }, Promise.resolve()).then(function () {
              return { removed: items.filter(function (x) { return x.remove; }).length, carried: carry.length };
            });
          }
        });
      });
    });
  }

  /* registered once KOS.repairs is there: at once on a lazy load (after
     boot), else as soon as the scripts after this one have run */
  var registered = false;
  function reg() {
    if (registered || !KOS.repairs) return !!registered;
    KOS.repairs.register(ID, { title: "Remove a statement imported twice (MG-90)", consent: true, plan: plan });
    return (registered = true);
  }
  if (!reg()) setTimeout(reg, 0);

  /* ---- the card, while the data needs it ---- */
  /* Shown on Transactions › Imports (in its side column) AND at the top of
     Money's Overview and Transactions: an account from before W4 has no
     import record, so it has no Imports view to find it on (Carbon, HOLD).
     Each draw asks afresh: a sync can bring the rows in after the first. */
  function card(side) { show(side, function (sec) { side.insertBefore(sec, side.firstChild); }); }
  function banner(page) { show(page, function (sec) { page.insertBefore(sec, page.firstChild); }); }
  function show(host, put) {
    if (!reg() || !KOS.repairs.preview) return;
    var U = KOS.ui, el = U.el;
    KOS.repairs.preview(ID).then(function (pv) {
      if (!pv.needed) return;
      if (!host.isConnected || host.querySelector('[data-ui="money.repair-mg90"]')) return;
      var s = pv.summary, fmt = function (v) { return M().format ? M().format(v) : String(v / 100); };
      var short = function (d) { return d ? new Date(d + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : ""; };
      var lines = s.groups.map(function (g) {
        return short(g.from) + " – " + short(g.to) + ": " + g.remove + " entries are a second copy of " + g.kept +
          " you also have. Out " + fmt(g.before.out) + " → " + fmt(g.after.out) + ", in " + fmt(g.before.inn) + " → " + fmt(g.after.inn) + ".";
      });
      var body = lines.join(" ") + (s.held ? " " + s.held + " of them stay, because a recurring payment's Confirm points at them." : "") +
        (s.carried ? " A category or tag you gave " + s.carried + " of them moves to its twin." : "") +
        " A verified checkpoint of this device is taken first (Backup & Restore lists it), and your other devices follow on their next sync.";
      put(el("section", { class: "k-card", "data-ui": "money.repair-mg90" }, [
        el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "A statement imported twice" })]),
        el("p", { class: "k-muted k-mn-small", text: s.remove + " entries were imported a second time before imports kept a record, so those months count them twice and there is no Undo." }),
        el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "money.repair-review", text: "Review the fix…", onclick: function () {
          U.confirm({ title: "Remove " + s.remove + " duplicate entries?", danger: true, confirm: "Remove " + s.remove, mark: "入", body: body }, function () {
            KOS.repairs.run(ID, { approved: pv.hash }).then(function (r) {
              if (!r.ok) { U.toast(r.reason || "Nothing was changed.", true); return; }
              if (KOS.a11y && KOS.a11y.announce) KOS.a11y.announce("Removed " + s.remove + " duplicate entries.");
              U.toast("Removed " + s.remove + " duplicate entries · a checkpoint was taken first");
              KOS.rerender();
            }, function (e) { U.toast(e && e.message ? e.message : "Nothing was changed.", true); });
          });
        } })
      ]));
    }, function () { /* a preview that cannot be made shows nothing */ });
  }

  KOS.moneyRepair = { ID: ID, find: find, plan: plan, card: card, banner: banner, register: reg };
})();
