/* Kurenai OS — js/core/repair-themes-july.js
   SC-90 (December audit): the theme refund's second pass.

   The November refund (repair-themes.js, SC-22) gave back the 27 themes
   of the kos-integrity-9 catalogue. Four older recolour themes had left
   the catalogue in July (e240dee0, 140 gold each) with no refund at all:
   Kin, Shinku, Aoi and Sumi. They stay in `governor.owned`, unusable.

   This pass refunds those four, once each, the same way:
   - the plan reads the data: owned ids in JULY with no refund recorded in
     `governor.refunds` (the same keyed map as the November pass, so the
     two never pay one id twice);
   - the gold goes back through ONE `correction` entry marked `refund`
     (invariant 1);
   - an owned id stays owned (owned cosmetics union in the cloud merge).

   Unlike the November pass it is a CONSENT repair: nothing moves until the
   user approves the preview on the Shop's card. It runs through
   KOS.repairs (a verified checkpoint first; the receipt in state.repairs,
   synced, so no device runs it twice; invariant 1a). Loaded with the
   Governor page (page-governor), where its card is. */
(function () {
  "use strict";
  var KOS = window.KOS = window.KOS || {};
  var ID = "theme-refund-july";
  /* what each July-retired theme cost (the catalogue at e240dee0) */
  var JULY = { "theme-kin": 140, "theme-shinku": 140, "theme-aoi": 140, "theme-sumi": 140 };
  var NAMES = { "theme-kin": "Kin", "theme-shinku": "Shinku", "theme-aoi": "Aoi", "theme-sumi": "Sumi" };

  function G() { return KOS.store.state.governor; }
  function due() {
    var g = G(), done = g.refunds || {};
    return (g.owned || []).filter(function (id, i, a) { return JULY[id] && !done[id] && a.indexOf(id) === i; });
  }
  function plan() {
    var ids = due();
    var gold = ids.reduce(function (s, id) { return s + JULY[id]; }, 0);
    return Promise.resolve({
      needed: ids.length > 0,
      summary: { themes: ids.length, gold: gold },
      items: ids.map(function (id) { return { id: id, gold: JULY[id] }; }),
      apply: function () { return apply(ids, gold); }
    });
  }
  function apply(ids, gold) {
    var g = G(), day = new Date().toISOString().slice(0, 10);
    g.refunds = g.refunds || {};
    ids.forEach(function (id) { g.refunds[id] = { gold: JULY[id], at: day }; });
    KOS.sessions.log({ type: "correction", metrics: {
      refund: true, gold: gold, xp: 0, hp: 0,
      title: ids.length === 1 ? "Theme refunded" : ids.length + " themes refunded",
      note: "The July recolour themes were retired", themes: ids.slice()
    } });
    if (KOS.governor && KOS.governor.applyCosmetics) KOS.governor.applyCosmetics();
    return Promise.resolve({ refunded: ids.length, gold: gold });
  }

  var registered = false;
  function reg() {
    if (registered || !KOS.repairs) return registered;
    KOS.repairs.register(ID, {
      title: "Refund the four themes retired in July (SC-90)",
      consent: true, plan: plan,
      ready: function () { return !KOS.cloudsync || !KOS.cloudsync.settled || KOS.cloudsync.settled(); }
    });
    return (registered = true);
  }
  /* KOS.repairs loads after the page's bundle in an eager boot */
  if (!reg()) setTimeout(reg, 0);

  /* ---- the card at the top of the Shop, while the data needs it ---- */
  function banner(host) {
    if (!reg() || !KOS.repairs.preview) return;
    var U = KOS.ui, el = U.el;
    KOS.repairs.preview(ID).then(function (pv) {
      if (!pv.needed || !host.isConnected || host.querySelector("[data-ui~='gov.repair-themes']")) return;
      var s = pv.summary, names = pv.items.map(function (x) { return NAMES[x.id] || x.id; }).join(", ");
      var body = "Four recolour themes left the shop in July without a refund: " + names + ". " +
        "This gives back what they cost, " + s.gold + " gold, in one correction on your record. " +
        "A verified checkpoint of this device is taken first (Backup & Restore lists it), and your other devices follow on their next sync.";
      host.insertBefore(el("section", { class: "k-card", "data-ui": "gov.repair-themes" }, [
        el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "Themes retired in July were never refunded" })]),
        el("p", { class: "k-muted", text: names + " · " + s.gold + " gold to give back" }),
        el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "gov.repair-review", text: "Review the refund…", onclick: function () {
          U.confirm({ title: "Refund " + (s.themes === 1 ? "this theme" : "these " + s.themes + " themes") + "?", confirm: "Refund " + s.gold + " gold", body: body }, function () {
            KOS.repairs.run(ID, { approved: pv.hash }).then(function (r) {
              if (!r.ok) { U.toast(r.reason || "Nothing was changed.", true); return; }
              if (KOS.a11y && KOS.a11y.announce) KOS.a11y.announce(s.gold + " gold refunded.");
              U.toast(s.gold + " gold refunded · a checkpoint was taken first");
              if (KOS.refreshHUD) KOS.refreshHUD();
              KOS.rerender();
            }, function (e) { U.toast(e && e.message ? e.message : "Nothing was changed.", true); });
          });
        } })
      ]), host.firstChild);
    }, function () { /* a preview that cannot be made shows nothing */ });
  }

  KOS.repairThemesJuly = { ID: ID, JULY: JULY, plan: plan, due: due, banner: banner };
})();
