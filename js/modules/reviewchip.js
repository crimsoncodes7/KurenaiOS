/* KOS.reviewSheet — the Daily Review's chip in the header, its auto-open and
   the "Place in a free block" menu (invariants 144–146). They are here, at
   boot, because every page shows the chip; the sheet itself (dayreview.js,
   page-dayreview) loads the first time a review opens. */
(function () {
  "use strict";
  var el = KOS.ui.el, store = KOS.store;
  var V = function () { return KOS.dayReview; };
  var R = function () { return KOS.routines; };
  var U = function () { return KOS.rtUI; };
  var MARK = { morning: "朝", afternoon: "昼", evening: "夜" };
  function ui() { var s = store.state.ui; s.review = s.review && typeof s.review === "object" ? s.review : {}; return s.review; }
  function peekUi() { return (store.state.ui && store.state.ui.review) || {}; }

  /* ================= the sheet, on first use ================= */
  var sheet = null, want = null, loading = false;
  function current() { return sheet ? sheet.current() : null; }
  function openSheet(slot, opts, auto) {
    if (sheet) { sheet.open(slot, opts); return; }
    /* a press is never replaced by the auto-open; the newest press wins */
    if (!auto || !want) want = { slot: slot, opts: opts, auto: !!auto };
    if (loading) return;
    loading = true;
    KOS.lazy.need(["page-dayreview"]).then(function () {
      var w = want; want = null; loading = false;
      if (!sheet || !w) return;
      /* the auto-open asks every question again: a Focus session, a dialog
         or a task page may have begun while the sheet loaded */
      if (w.auto) maybeOpen(); else sheet.open(w.slot, w.opts);
    }, function () {
      var w = want; want = null; loading = false;
      if (w && !w.auto) KOS.ui.toast("The review could not load. Check the connection and try again.", true);
    });
  }

  /* ================= place in a free block ================= */
  function placeControl(x, free, opts) {
    opts = opts || {};
    var day = opts.day || (R() ? R().routineDay() : KOS.srs.todayISO());
    var placed = (KOS.calendar && KOS.calendar.eventsOn ? KOS.calendar.eventsOn(day) : []).filter(function (ev) {
      if (ev.type !== "study") return false;
      if (x.ref && x.ref.kind === "assignment" && ev.assignmentId != null) return String(ev.assignmentId) === String(x.ref.id);
      return ev.title === x.title;
    })[0] || null;
    if (placed) return el("span", { class: "k-chip", "data-ui": opts.placedHook || "review.placed", text: "Placed " + placed.time });
    var need = Math.min(90, x.estimateMins || 45);
    var fits = (free || []).filter(function (b) { return b.mins >= Math.min(need, 25); });
    if (!fits.length) return null;
    var after = opts.onChange || function () {};
    var btn = KOS.ui.menu({ label: "Place in a free block", className: "k-btn--sm", hint: "Make a study block", items: fits.map(function (b) {
      var len = Math.min(need, b.mins), e = U().mins(b.from) + len;
      var end = [Math.floor(e / 60), e % 60].map(function (n) { return String(n).padStart(2, "0"); }).join(":");
      return { label: b.from + "–" + end, hint: (U() ? U().hmText(b.mins) : b.mins + " m") + " free", onSelect: function () {
        var ev = KOS.calendar.addEvent({ type: "study", title: x.title, date: day, time: b.from, durationMins: len, subject: x.subject || null,
          assignmentId: x.ref && x.ref.kind === "assignment" ? x.ref.id : null });
        if (!ev) { KOS.ui.toast("Couldn't place it.", true); return; }
        KOS.ui.toast("Study block " + ev.time + " · " + x.title, false, { label: "Undo", run: function () { KOS.calendar.deleteEvent(ev.id); after(); } });
        after();
      } };
    }) });
    if (opts.hook) btn.setAttribute("data-ui", (btn.getAttribute("data-ui") ? btn.getAttribute("data-ui") + " " : "") + opts.hook);
    return btn;
  }

  /* ================= the chip (33i) ================= */
  var chipMount = null;
  function chipState() {
    if (!V().enabled()) return null;
    var d = V().due();
    if (!d) {
      var p = V().recent();
      return p ? { slot: p.slot, sub: p.state === "done" ? "· done" : "· skipped", past: true } : null;
    }
    var mini = peekUi().minimised;
    var sub = mini && mini.slot === d.slot && mini.day === d.day ? "· " + Math.max(1, (current() ? current().steps.length : 3) - mini.step) + " steps left"
      : KOS.focus && KOS.focus.state && KOS.focus.state() !== "idle" ? "· after Focus" : "· ready";
    if (mini && mini.slot === d.slot && mini.day === d.day) { var c = V().content(d.slot); sub = "· " + Math.max(1, c.steps.length - mini.step) + " steps left"; }
    return { slot: d.slot, sub: sub };
  }
  function paintChip() {
    if (!chipMount) {
      var bell = document.getElementById("notify-mount");
      if (!bell || !bell.parentNode) return;
      chipMount = el("span", { class: "k-dr-chipmount", "data-ui": "review.chip-mount" });
      bell.parentNode.insertBefore(chipMount, bell);
    }
    chipMount.innerHTML = "";
    var c = chipState();
    if (!c || current()) return;
    /* SH-12: the items name the review (the header shows the chip's
       mark alone), and a Skip can be undone */
    var name = V().LABEL[c.slot], low = name.charAt(0).toLowerCase() + name.slice(1);
    function redraw() { paintChip(); KOS.rerender({ background: "soft", changed: ["dayReview"] }); }
    var btn = KOS.ui.menu({ label: name + " " + c.sub, className: "k-dr-chip", hint: name, items: c.past ? [
      { label: "Open the " + low + " again", hint: "tick, pick or change anything in it", onSelect: function () { openSheet(c.slot); } }
    ] : [
      { label: (peekUi().minimised ? "Resume the " : "Open the ") + low, hint: c.sub.replace("· ", ""), onSelect: function () { openSheet(c.slot); } },
      { label: "Skip the " + low, hint: "nothing else changes", onSelect: function () {
        V().finish(c.slot, "skipped"); delete ui().minimised; store.save(); redraw();
        KOS.ui.toast(name + " skipped.", false, { label: "Undo", run: function () { if (V().unskip(c.slot)) redraw(); } });
      } }
    ] });
    if (c.past) KOS.ui.state(btn, "past", true);
    btn.setAttribute("data-ui", (btn.getAttribute("data-ui") || "") + " review.chip");
    btn.setAttribute("data-slot", c.slot);
    btn.setAttribute("aria-label", name + " " + c.sub);
    btn.title = name + " " + c.sub;
    btn.insertBefore(el("span", { class: "k-dr-chip-k", lang: "ja", "aria-hidden": "true", text: MARK[c.slot] }), btn.firstChild);
    chipMount.appendChild(btn);
  }

  /* auto-open (inv. 145): first open in slot, never over Focus/dialogs/Exam Room */
  var bootHash = null, held = {};        // reviews held to the chip this session (a deep link, Focus…)
  function blocked() {
    if (KOS.focus && KOS.focus.state && KOS.focus.state() !== "idle") return true;
    if (KOS.ui.topDialog && KOS.ui.topDialog()) return true;
    var h = location.hash || "";
    if (/^#\/exams\/[^/]+\/room/.test(h)) return true;
    if (bootHash && !/^#\/?(home)?$/.test(bootHash)) return true;
    /* never auto-open over task views */
    var nav = KOS.currentNav && KOS.currentNav();
    if (nav && KOS.changes && KOS.changes.isTask(nav.viewId)) return true;
    return false;
  }
  function maybeOpen() {
    if (!V().enabled()) return;
    paintChip();
    var d = V().due();
    if (!d || current()) return;
    if (!V().cfg().autoOpen) return;
    /* wait for initial cloud sync copy */
    if (!synced()) return;
    /* auto-open only after at least one review has been opened */
    var rec = store.state.dayReview;
    if (!rec || !rec.days || !Object.keys(rec.days).length) return;
    var seen = (peekUi().lastShown || {})[d.day + "|" + d.slot];
    if (seen || peekUi().minimised || held[d.day + "|" + d.slot]) return;
    if (blocked()) { held[d.day + "|" + d.slot] = true; return; }
    openSheet(d.slot, null, true);
  }
  var waitedOut = false;
  function synced() {
    return waitedOut || !KOS.cloudsync || !KOS.cloudsync.awaiting || !KOS.cloudsync.awaiting();
  }
  /* sync change from another device/tab */
  function onChange(changed, source) {
    if (source === "local" || (changed && changed.indexOf("dayReview") === -1 && changed.indexOf("*") === -1)) return;
    if (V().heal) V().heal();
    var open = current();
    if (open && !open.again && V().stateOf && V().stateOf(open.slot) === "done") {
      sheet.close(true);
      delete ui().minimised;
      store.save();
      KOS.ui.toast("That review was finished on another device.");
    }
    paintChip();
    if (!current()) setTimeout(maybeOpen, 0);
  }
  function start() {
    bootHash = location.hash || "";
    if (V().heal) V().heal();
    if (KOS.changes && KOS.changes.on) KOS.changes.on(onChange);
    setTimeout(function () { maybeOpen(); if (synced()) bootHash = null; }, 1500);
    /* offline or slow: after 20 s the review stops waiting for the account */
    setTimeout(function () { if (!waitedOut) { waitedOut = true; maybeOpen(); bootHash = null; } }, 20000);
    setInterval(function () { if (!current()) paintChip(); }, 30000);
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") setTimeout(maybeOpen, 600); });
  }

  KOS.reviewSheet = {
    open: function (slot, opts) { openSheet(slot, opts); },
    close: function (silent) { if (sheet) sheet.close(silent); },
    chip: paintChip, maybeOpen: maybeOpen, start: start,
    isOpen: function () { return !!current(); },
    slot: function () { return current() && current().slot; },
    placeControl: placeControl,
    mount: function (s) { sheet = s; }      /* dayreview.js, when it loads */
  };
})();
