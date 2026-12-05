/* Kurenai OS — js/core/repair-routes.js
   AG-36's clean-up: Route master tiers earned by visual novels whose
   progress is not routes (December audit, Phase 3 Wave 1).

   Until AG-36 the Route master badge ("Visual-novel routes cleared", 10 and
   50) added up every VN's progress figure, whatever its unit — a VN counted
   by hours, percent or chapters added its hours, percent or chapters as
   "routes" (invariant 10 says a VN's progress has ONE source). The badge
   now counts routes only from a VN counted by its routes; this repair
   offers to take back the tiers the old sum earned and the real count does
   not reach, and to take the badge off the showcase if no tier is left.

   The SECOND recorded exception to invariant 162 (an earned tier is never
   taken back), after `goal-getter-whole-vault` (js/core/repair-goals.js).
   Unlike that one it is a CONSENT repair: the badge may sit in the user's
   showcase, so nothing changes until they approve the preview. It runs
   through KOS.repairs (a verified checkpoint first; the receipt in
   state.repairs, synced, so no device runs it twice) and the lowered tier
   reaches the other devices by the three-way merge, since only this side
   moved it. Loaded with the Wall (page-achievements), where its card is. */
(function () {
  "use strict";
  var KOS = window.KOS = window.KOS || {};
  var ID = "route-master-units", BADGE = "route-master";

  function st() { return KOS.store.state; }
  function A() { return KOS.achievements; }
  function tierFor(n) {
    var d = A() && A().def ? A().def(BADGE) : null;
    var ths = (d && d.tiers) || [10, 50], t = 0;
    ths.forEach(function (x) { if (typeof x === "number" && n >= x) t++; });
    return t;
  }
  /* the badge's own measure, as the Wall reads it (routes-mode VNs only) */
  function routes() {
    return new Promise(function (res) {
      if (!A() || !A().list) { res(null); return; }
      A().list(function (views) {
        var v = (views || []).filter(function (x) { return x.id === BADGE; })[0];
        res(v && v.value != null ? +v.value : null);
      });
    });
  }

  function plan() {
    var had = (((st().achievements || {}).earned || {})[BADGE] || {}).tier || 0;
    if (!had) return Promise.resolve({ needed: false, summary: { before: 0, after: 0 }, items: [] });
    return routes().then(function (n) {
      if (n == null) return { needed: false, summary: { reason: "the vault could not be read" }, items: [] };
      var keep = Math.min(had, tierFor(n));
      var inShowcase = (st().achievements.showcase || []).indexOf(BADGE) !== -1;
      return {
        needed: had > keep,
        summary: { routes: n, tierBefore: had, tierAfter: keep, offShowcase: !keep && inShowcase },
        items: had > keep ? [{ badge: BADGE, from: had, to: keep }] : [],
        apply: function () { return apply(keep); }
      };
    });
  }

  function apply(keep) {
    var S = st().achievements, e = S && S.earned && S.earned[BADGE];
    if (e && e.tier > keep) {
      if (!keep) delete S.earned[BADGE];
      else {
        e.tier = keep;
        Object.keys(e.t || {}).forEach(function (k) { if (+k > keep) delete e.t[k]; });
      }
      if (Array.isArray(S.showcase) && !S.earned[BADGE]) S.showcase = S.showcase.filter(function (x) { return x !== BADGE; });
    }
    KOS.store.save();
    return Promise.resolve({ routeMaster: keep });
  }

  var registered = false;
  function reg() {
    if (registered || !KOS.repairs) return registered;
    KOS.repairs.register(ID, {
      title: "Take back Route master tiers counted from hours, percent or chapters (AG-36)",
      consent: true, plan: plan,
      ready: function () { return !KOS.cloudsync || !KOS.cloudsync.settled || KOS.cloudsync.settled(); }
    });
    return (registered = true);
  }
  /* KOS.repairs loads after the Wall's bundle in an eager boot */
  if (!reg()) setTimeout(reg, 0);

  /* ---- the card on the Wall, while the data needs it ---- */
  function roman(n) { return ["", "I", "II", "III", "IV", "V"][n] || String(n); }
  function banner(host) {
    if (!reg() || !KOS.repairs.preview) return;
    var U = KOS.ui, el = U.el;
    KOS.repairs.preview(ID).then(function (pv) {
      if (!pv.needed || !host.isConnected || host.querySelector("[data-ui~='ach.repair-routes']")) return;
      var s = pv.summary;
      var what = s.tierAfter ? "Route master " + roman(s.tierBefore) + " becomes Route master " + roman(s.tierAfter) + "."
        : "Route master goes back to not yet earned" + (s.offShowcase ? " and comes off your showcase." : ".");
      var body = "Route master used to add up every visual novel's progress, so hours, percent and chapters counted as routes. " +
        "Counting only the novels you track by route, you have cleared " + s.routes + (s.routes === 1 ? " route. " : " routes. ") + what +
        " A verified checkpoint of this device is taken first (Backup & Restore lists it), and your other devices follow on their next sync.";
      host.insertBefore(el("section", { class: "k-card", "data-ui": "ach.repair-routes" }, [
        el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "Route master was over-counted" })]),
        el("p", { class: "k-muted", text: "It counted hours, percent and chapters as routes cleared. You have cleared " + s.routes + (s.routes === 1 ? " route." : " routes.") }),
        el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "ach.repair-review", text: "Review the fix…", onclick: function () {
          U.confirm({ title: "Correct Route master?", danger: true, confirm: "Correct it", mark: "路", body: body }, function () {
            KOS.repairs.run(ID, { approved: pv.hash }).then(function (r) {
              if (!r.ok) { U.toast(r.reason || "Nothing was changed.", true); return; }
              if (KOS.a11y && KOS.a11y.announce) KOS.a11y.announce("Route master corrected.");
              U.toast("Route master corrected · a checkpoint was taken first");
              KOS.rerender();
            }, function (e) { U.toast(e && e.message ? e.message : "Nothing was changed.", true); });
          });
        } })
      ]), host.firstChild);
    }, function () { /* a preview that cannot be made shows nothing */ });
  }

  KOS.repairRoutes = { ID: ID, plan: plan, banner: banner };
})();
