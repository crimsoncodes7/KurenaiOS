/* Kurenai OS — core/desk.js · KOS.desk (wake lock during Focus + hold-⌘ shortcuts; never writes synced state) */
(function () {
  "use strict";
  window.KOS = window.KOS || {};
  function el() { return KOS.ui.el.apply(null, arguments); }

  /* ---------- the wake lock ---------- */
  var lock = null, asking = false;
  function wanted() {
    return KOS.store.state.ui.focusWake !== false && KOS.focus && KOS.focus.state && KOS.focus.state() === "running" &&
      document.visibilityState === "visible";
  }
  function sync() {
    if (!navigator.wakeLock || !navigator.wakeLock.request) return;
    if (wanted()) {
      if (lock || asking) return;
      asking = true;
      navigator.wakeLock.request("screen").then(function (l) {
        asking = false; lock = l;
        l.addEventListener("release", function () { if (lock === l) lock = null; });
      }, function () { asking = false; });
    } else if (lock) { var l = lock; lock = null; l.release().catch(function () {}); }
  }
  setInterval(sync, 4000);
  document.addEventListener("visibilitychange", sync);

  /* ---------- hold ⌘ for the shortcuts ---------- */
  var SHORTCUTS = [
    ["Anywhere", [["/", "Search"], ["⌘Z", "Undo the last change"], ["⌘[  ⌘]", "Back and forward"], ["⌥←  ⌥→", "Back and forward"]]],
    ["Ink", [["P · H · E", "Pen, highlighter, eraser"], ["L · S · R · T", "Lasso, shape, ruler, text"], ["⌘Z  ⇧⌘Z", "Undo, redo"], ["⌘V", "Paste a picture"]]],
    ["A PDF", [["Page Up / Down", "Turn the page"], ["Esc", "Close the viewer"]]],
    ["Flashcards", [["Space", "Flip"], ["1 – 4", "Again → Easy"]]]
  ];
  var PAGE_KEYS = {
    ref: [["[  ]", "Previous / next page"], ["←  →", "Switch tabs"]],
    money: [["←  →", "Move days"], ["↑  ↓", "Move rows"], ["Enter", "Open selected"]],
    focus: [["↑  ↓", "Adjust length"]],
    exams: [["Esc", "Pause / close"]]
  };
  var keysEl = null, holdT = null;
  function activeGroups() {
    var out = [SHORTCUTS[0]];
    if ((KOS.pdfView && KOS.pdfView.viewing && KOS.pdfView.viewing()) || document.querySelector("[data-ui~='pv.viewer']")) {
      out.push(SHORTCUTS[2]);
      return out;
    }
    var r = KOS.router && KOS.router.parse ? KOS.router.parse(location.hash) : null;
    var v = r && r.viewId;
    var pg = (v && (PAGE_KEYS[v] || (KOS.views && KOS.views[v] && KOS.views[v].keys))) || null;
    if (pg && pg.length) out.push(["This page", pg]);
    if (document.querySelector("[data-ui~='quiz.next']")) out.push(["Quiz", [["Enter  →", "Next question"]]]);
    if (v === "ink" || (v === "creatives" && r.arg && (r.arg.page === "sketch" || r.arg.page === "sketchbook")) || document.querySelector("[data-ui~='ink.toolbar']")) out.push(SHORTCUTS[1]);
    if (v === "review" || document.querySelector("[data-ui~='fc.card']")) out.push(SHORTCUTS[3]);
    return out;
  }
  function show() {
    if (keysEl) return;
    keysEl = el("aside", { class: "k-desk-keys", "data-ui": "desk.shortcuts", role: "note", "aria-label": "Keyboard shortcuts" },
      activeGroups().map(function (g) {
        return el("section", { class: "k-desk-keys-g" }, [el("h3", { class: "k-kicker", text: g[0] })].concat(g[1].map(function (k) {
          return el("div", { class: "k-desk-keys-row" }, [el("kbd", { class: "k-mono", text: k[0] }), el("span", { text: k[1] })]);
        })));
      }));
    document.body.appendChild(keysEl);
  }
  function hide() { clearTimeout(holdT); if (keysEl) { keysEl.remove(); keysEl = null; } }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Meta" && !e.repeat) { clearTimeout(holdT); holdT = setTimeout(show, 700); return; }
    hide();
  }, true);
  document.addEventListener("keyup", function (e) { if (e.key === "Meta") hide(); }, true);
  window.addEventListener("blur", hide);

  KOS.desk = { syncWake: sync, wakeHeld: function () { return !!lock; }, keys: function (v, k) { PAGE_KEYS[v] = k; }, shortcuts: activeGroups };
})();
