/* Kurenai OS — js/modules/whatsnew.js · the note after an update
   (page-help bundle; the rows are js/data/changelog.js; invariant 169).

   ONCE A VERSION, ON EACH DEVICE, AND ONLY ON HOME. The bundle comes in with
   the idle warm-up after boot (js/core/lazy.js), so the note costs boot
   nothing; under Save-Data it comes when the guide is first opened. It waits
   for a calm moment on Home — so never over a page of work, a link you
   followed, Focus, a dialog or something half typed. The version last shown
   is per device (state.ui.whatsNew) and is written when the note opens. A
   device with nothing of yours on it is told nothing: it starts from today. */
(function () {
  "use strict";
  window.KOS = window.KOS || {};
  var el = KOS.ui.el, store = KOS.store;
  var LOG = window.KOS_CHANGELOG || [], MOST = 3, LOOK = 4000;
  var timer = null, shown = false;

  function ui() { return store.state.ui; }
  function current() { return LOG.length ? LOG[0].v[0] : ""; }
  /* a new device: the first open is still owed, or nothing here is yours
     (invariant 34's one definition of that) */
  function fresh() {
    if (KOS.welcome && KOS.welcome.pending && KOS.welcome.pending()) return true;
    var C = KOS.cloudsync;
    return !!(C && C.userData && !C.userData(Object.assign({}, store.state, { achievements: null })));
  }
  /* the releases since the one this device last showed (pure). None on
     record is a device from before there was a note: the latest alone. */
  function since(seen, log) {
    log = log || LOG;
    if (!seen) return log.slice(0, 1);
    var at = log.findIndex(function (r) { return r.v.indexOf(seen) !== -1; });
    return at < 0 ? log.slice(0, 1) : log.slice(0, at);
  }
  /* what is owed on this device, or [] (pure) */
  function due() {
    if (!LOG.length || (KOS.dataMode && KOS.dataMode.mode) || ui().whatsNew === current()) return [];
    return since(ui().whatsNew);
  }
  function mark() { ui().whatsNew = current(); store.save(); }

  /* only on Home, with nothing else going on */
  function calm() {
    var nav = KOS.currentNav && KOS.currentNav();
    if (!nav || nav.viewId !== "home" || document.visibilityState === "hidden") return false;
    if (KOS.ui.topDialog && KOS.ui.topDialog()) return false;
    if (KOS.view && KOS.view.dirty && KOS.view.dirty()) return false;
    if (KOS.focus && KOS.focus.state && KOS.focus.state() !== "idle") return false;
    if (KOS.cloudsync && KOS.cloudsync.awaiting && KOS.cloudsync.awaiting()) return false;
    var a = document.activeElement;
    return !(a && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)));
  }

  function open(rows) {
    if (shown || !rows.length) return null;
    shown = true;
    mark();
    var overlay = el("div", { class: "k-dialog-overlay", "data-ui": "whatsnew.overlay" });
    function leave(go) { overlay.remove(); if (go) go(); }
    var ok = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "whatsnew.close", text: "Got it", onclick: function () { leave(); } });
    var box = el("div", { class: "k-dialog k-wn", "data-ui": "whatsnew.dialog", "data-dialog-box": "" }, [
      el("div", { class: "k-kicker", text: "What's new" }),
      el("div", { class: "k-wn-list" }, rows.slice(0, MOST).map(function (r, i) {
        return el("section", { class: "k-wn-row", "data-ui": "whatsnew.release" }, [
          el("h2", { class: i ? "k-help-entry-h" : "k-dialog-title", "data-ui": i ? null : "ui.dialog-title", text: r.t }),
          KOS.help.bullets(r.p)
        ]);
      })),
      el("div", { class: "k-dialog-foot" }, [
        el("button", { type: "button", class: "k-btn k-btn--quiet", "data-ui": "whatsnew.all",
          text: rows.length > MOST ? "And " + (rows.length - MOST) + " more →" : "Every release →",
          onclick: function () { leave(function () { KOS.show("help", "changelog"); }); } }), ok])
    ]);
    overlay.appendChild(box);
    KOS.ui.openDialog(overlay, { box: box, initialFocus: ok });
    return overlay;
  }

  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  /* one look: true once there is nothing left to wait for */
  function look() {
    if (shown || !due().length) { stop(); return true; }
    if (!ui().whatsNew && fresh()) { mark(); stop(); return true; }
    if (!calm()) return false;
    open(due());
    stop();
    return true;
  }
  function start() { if (!timer && !look()) timer = setInterval(look, LOOK); }

  KOS.whatsNew = { current: current, since: since, due: due, calm: calm, look: look, open: open, start: start, stop: stop };
  /* by itself in a browser only; a test starts it by name */
  if (KOS.lazy && KOS.lazy.mode === "lazy" && !window.KOS_LAZY_HOOK) start();
})();
