/* Kurenai OS — core/studylock.js
   Prerequisite locks for the self-study spaces: Code, Japanese, Mind and
   Creatives (12 December 2026, invariant 2). A-levels never lock.

   Each space decides WHAT is locked, in its own pure read:
     lock(id) → null (open) | { after, need: [{ label, sub?, go? }] }
       after   the words after "Opens after", e.g. "U2" or "Unit 2"
       need    what is left to finish, nearest first; go() opens it
   A unit or track is open once the lessons and work of the one before it
   are finished — never waiting on a spaced review, which comes days
   later — and anything already started stays open.

   This file only DRAWS a lock, one way everywhere:
     KOS.studyLock.words(lock)        "Opens after U2"
     KOS.studyLock.foot(lock)         the line a locked card shows
     KOS.studyLock.open(o)            the dialog a locked card opens
                                      o = { title, lock }
     KOS.studyLock.panel(main, o)     what a deep link to a locked lesson
                                      draws instead of the lesson
                                      o = { kicker, title, lock, back? }
     KOS.studyLock.register(sid, fn)  a space's lesson-level read,
                                      fn(lessonRef) → lock | null
     KOS.studyLock.lockFor(sid, ref)  what the shared lesson page asks
   It reads and writes nothing. */
(function () {
  "use strict";
  window.KOS = window.KOS || {};
  var el = function () { return KOS.ui.el.apply(null, arguments); };

  function words(lock) { return lock ? "Opens after " + lock.after : ""; }
  /* a small padlock, drawn in the text colour (static markup) */
  var PAD = '<svg viewBox="0 0 16 16" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="7" width="10" height="7" rx="1.5"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/></svg>';
  function icon() { var s = el("span", { class: "k-lock-ic", "aria-hidden": "true" }); s.innerHTML = PAD; return s; }
  function foot(lock) {
    return el("span", { class: "k-lock-foot", "data-ui": "study.lock-foot" }, [icon(), words(lock)]);
  }
  /* what is left, as rows: a row with go() is a button that opens it */
  function needList(lock, close) {
    var need = (lock && lock.need) || [];
    var shown = need.slice(0, 6);
    var ul = el("ul", { class: "k-lock-need", "data-ui": "study.lock-need" }, shown.map(function (n) {
      var body = [el("span", { class: "k-lock-need-t", text: n.label }), n.sub ? el("small", { text: n.sub }) : null].filter(Boolean);
      return el("li", {}, [n.go
        ? el("button", { type: "button", class: "k-lock-row", onclick: function () { if (close) close(); n.go(); } }, body.concat([el("span", { class: "k-muted", "aria-hidden": "true", text: "→" })]))
        : el("span", { class: "k-lock-row" }, body)]);
    }));
    if (need.length > shown.length) ul.appendChild(el("li", { class: "k-muted", text: "and " + (need.length - shown.length) + " more" }));
    return ul;
  }
  function open(o) {
    o = o || {};
    var overlay = el("div", { class: "k-dialog-overlay", "data-ui": "ui.dialog-overlay study.lock-dialog",
      onclick: function (e) { if (e.target === overlay) close(); } });
    function close() { if (overlay.parentNode) overlay.remove(); if (o.onClose) o.onClose(); }
    overlay.close = close;
    var title = el("h2", { class: "k-dialog-title", "data-ui": "ui.dialog-title", text: o.title || "Not open yet" });
    var shut = el("button", { type: "button", class: "k-btn", "data-ui": "study.lock-close", text: "Close", onclick: close });
    var box = el("div", { class: "k-dialog", "data-ui": "ui.dialog" }, [
      el("div", { class: "k-dialog-mark", lang: "ja", "aria-hidden": "true", text: "鍵" }),
      title,
      el("p", { class: "k-dialog-body", text: words(o.lock) + ". Finish these first:" }),
      needList(o.lock, close),
      el("div", { class: "k-dialog-foot" }, [el("span"), shut])
    ]);
    overlay.appendChild(box);
    /* openDialog mounts it (smoke42) */
    KOS.ui.openDialog(overlay, { labelledBy: title, initialFocus: box.querySelector(".k-lock-row[type]") || shut });
    return overlay;
  }
  function panel(main, o) {
    o = o || {};
    var first = ((o.lock && o.lock.need) || []).filter(function (n) { return n.go; })[0];
    main.appendChild(el("section", { class: "k-card k-lock-panel", "data-ui": "study.lock-panel", "aria-label": o.title || "Not open yet" }, [
      o.kicker ? el("span", { class: "k-kicker", text: o.kicker }) : null,
      el("h1", { class: "k-lock-panel-t", text: o.title || "Not open yet" }),
      el("p", { class: "k-lock-panel-p", text: words(o.lock) + ". Finish these first:" }),
      needList(o.lock),
      el("div", { class: "k-lock-panel-go" }, [
        first ? el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "study.lock-go", text: "Go to " + first.label, onclick: first.go }) : null,
        o.back ? el("button", { type: "button", class: "k-btn", text: o.back.label, onclick: o.back.go }) : null
      ].filter(Boolean))
    ].filter(Boolean)));
  }
  /* each space registers its lesson-level read once: fn(lessonRef) → lock
     or null. The shared lesson page (js/modules/topic.js) asks before it
     draws, so a deep link, a search result or the Assistant reaches the
     panel instead of a locked lesson. A-level subjects never register */
  var REG = {};
  function register(sid, fn) { REG[sid] = fn; }
  function lockFor(sid, ref) { try { return REG[sid] ? REG[sid](ref) || null : null; } catch (e) { return null; } }
  KOS.studyLock = { words: words, foot: foot, icon: icon, open: open, panel: panel, register: register, lockFor: lockFor };
})();
