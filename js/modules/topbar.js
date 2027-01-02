/* Kurenai OS — modules/topbar.js: the bar once the page has scrolled.
   At the top of a page the bar holds the primary nav and the page shows its
   section's tabs. Once those tabs have gone under the bar, the bar takes them
   over: the nav folds into one "学 Study ▾" menu, and the page's Start focus
   is a quiet icon beside it. The tabs are MOVED, never copied (their counts
   have ids); an upright iPad has no room for them and names the current tab
   in a menu instead. A page with no tab row of its own (a topic, a Code task)
   starts this way; a page without tabs (Home) and the phone never do.
   State the styles read: #topbar[data-slim]. */
(function () {
  "use strict";
  var KOS = window.KOS, el = KOS.ui.el;
  var bar = document.getElementById("topbar"), stage = document.getElementById("stage"), head = document.getElementById("stage-head");
  var subnav = document.getElementById("subnav"), rail = document.getElementById("rail"), actions = document.getElementById("page-actions");
  if (!bar || !stage || !head || !subnav || !rail) return;
  function mq(q) { return window.matchMedia ? window.matchMedia(q) : { matches: false }; }
  var phone = mq("(max-width: 700px)"), narrow = mq("(max-width: 1080px)");

  var tabs = el("div", { class: "k-bar-tabs", "data-ui": "shell.bar-tabs" });
  var here = el("span", { class: "k-bar-here" }), sect = el("span", { class: "k-bar-sect" });
  var focus = el("button", { type: "button", class: "k-iconbtn k-bar-focus", "data-ui": "shell.bar-focus", "aria-label": "Start focus", title: "Start focus",
    onclick: function () { var b = startFocus(); if (b) b.click(); } }, [el("span", { "aria-hidden": "true", text: "◉" })]);
  var centre = rail.parentNode;
  [tabs, here, sect, focus].forEach(function (n) { n.hidden = true; centre.appendChild(n); });

  function startFocus() { return actions && !actions.hidden ? actions.querySelector("[aria-label='Start focus']") : null; }
  function words(b, sel) { return ((b.querySelector(sel) || b).textContent || "").trim(); }
  function items(list, sel, mark) {
    return list.map(function (b) {
      return { label: words(b, sel), glyph: mark ? words(b, mark) : null, className: b.getAttribute("aria-current") === "page" ? "k-menu-here" : "",
        onSelect: function () { b.click(); } };
    });
  }
  function fill(host, label, opts, hook, glyph) {
    var btn = KOS.ui.menu(opts);
    btn.setAttribute("data-ui", btn.getAttribute("data-ui") + " " + hook);
    btn.setAttribute("aria-label", label);
    if (glyph) btn.insertBefore(el("span", { class: "k-bar-k", lang: "ja", "aria-hidden": "true", text: glyph }), btn.firstChild);
    host.textContent = "";
    host.appendChild(btn);
  }
  function paintMenus() {
    var all = [].slice.call(rail.querySelectorAll("[data-ui~='shell.rail-item']"));
    var cur = all.filter(function (b) { return b.getAttribute("aria-current") === "page"; })[0];
    var name = cur ? words(cur, ".k-rail-label") : "Menu";
    fill(sect, name + ". Go to another section", { label: name, className: "k-bar-menu", items: items(all, ".k-rail-label", ".k-rail-tile") },
      "shell.bar-section", cur ? words(cur, ".k-rail-tile") : "");
    var rows = [].slice.call(subnav.querySelectorAll("[data-ui~='shell.subnav-item']"));
    var at = rows.filter(function (b) { return b.getAttribute("aria-current") === "page"; })[0] || rows[0];
    if (at) fill(here, words(at, "[data-ui~='part.text']") + ". Other pages in " + name, { label: words(at, "[data-ui~='part.text']"), align: "start", className: "k-bar-menu", items: items(rows, "[data-ui~='part.text']") }, "shell.bar-here");
  }

  /* the tab row's outer node: the strip, or the scroller round it */
  function strip() { var p = subnav.parentNode; return p && p.matches("[data-ui~='shell.subnav-scroller']") ? p : subnav; }
  function move(into) {
    var n = strip();
    if (n.parentNode === into) return false;
    /* the row keeps its height, so the page under the reader never shifts */
    head.style.minBlockSize = into === tabs && head.offsetHeight ? head.offsetHeight + "px" : "";
    into.insertBefore(n, into.firstChild);
    return true;
  }
  function wants(now) {
    if (phone.matches || subnav.hidden || !subnav.children.length) return false;
    if (stage.hasAttribute("data-bleed")) return true;
    /* over, then back a little earlier, so it never flickers at the edge */
    return stage.scrollTop > (now ? 24 : 56);
  }
  function put(n) { if (n) n.focus({ preventScroll: true }); }
  /* where the section's menu had been: its item, or the button that stands
     for it (the Assistant's emblem, Settings' account button) */
  function sectionHome() {
    var c = rail.querySelector("[aria-current='page']"), s = c && c.getAttribute("data-section");
    return s === "assistant" ? document.getElementById("assistant-trigger") : s === "settings" ? document.querySelector("#hud button") : c;
  }
  var painted = "";
  function sync() {
    var was = bar.hasAttribute("data-slim"), on = wants(was), up = narrow.matches, had = document.activeElement;
    var from = [subnav, rail, sect, here, focus].filter(function (n) { return had && n.contains(had); })[0];
    if (on) {
      /* an open menu keeps its button; counts are in no label */
      var key = location.hash + "|" + [].map.call(subnav.children, function (b) { return words(b, "[data-ui~='part.text']"); }).join() + "|" + up;
      if ((!was || key !== painted) && !KOS.ui.menuOpenIn(sect) && !KOS.ui.menuOpenIn(here)) { paintMenus(); painted = key; }
      bar.setAttribute("data-slim", "");
    } else bar.removeAttribute("data-slim");
    /* shown before the tabs move in, hidden after they move out: what is
       not on screen cannot hold the keyboard */
    if (on && !up) tabs.hidden = false;
    var moved = move(on && !up ? tabs : head);
    tabs.hidden = !on || up;
    here.hidden = !on || !up;
    sect.hidden = !on;
    focus.hidden = !on || !startFocus();
    /* its room has changed: the scroller's arrows come or go */
    if ((moved || on !== was) && KOS.mobileShell && KOS.mobileShell.fitSubnav) KOS.mobileShell.fitSubnav();
    /* the keyboard stays with the control it was on, or what replaced it */
    if (!from || (from.contains(document.activeElement) && on === was)) return;
    if (from === subnav) { if (document.activeElement !== had) put(had); }
    else if (on) put(from === rail || from === sect ? sect.firstChild : from === here && up ? here.firstChild : from === focus && focus.hidden ? sect.firstChild : null);
    else put(from === sect ? sectionHome() : from === here ? subnav.querySelector("[aria-current='page']") : from === focus ? startFocus() : null);
  }
  /* the bar stands outside the page's scroller, so a key that scrolls is
     passed on while the keyboard is up here */
  bar.addEventListener("keydown", function (e) {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || KOS.ui.menuOpenIn(bar) || e.target.getAttribute("aria-expanded") === "true") return;
    var page = stage.clientHeight * 0.9, by = { PageDown: page, PageUp: -page, ArrowDown: 60, ArrowUp: -60, End: stage.scrollHeight, Home: -stage.scrollHeight }[e.key];
    if (!by) return;
    e.preventDefault();
    stage.scrollBy({ top: by, behavior: KOS.ui.scrollBehavior() });
  });
  var queued = false;
  stage.addEventListener("scroll", function () {
    if (queued) return;
    queued = true;
    (window.requestAnimationFrame || setTimeout)(function () { queued = false; sync(); });
  }, { passive: true });
  if (window.MutationObserver) {
    var o = new MutationObserver(sync);
    o.observe(stage, { attributes: true, attributeFilter: ["data-bleed"] });
    o.observe(subnav, { childList: true, attributes: true, attributeFilter: ["hidden"] });
    o.observe(rail, { subtree: true, attributes: true, attributeFilter: ["aria-current"] });
    if (actions) o.observe(actions, { childList: true, attributes: true, attributeFilter: ["hidden"] });
  }
  [phone, narrow].forEach(function (q) { if (q.addEventListener) q.addEventListener("change", sync); });
  KOS.shell.syncBar = sync;
  sync();
})();
