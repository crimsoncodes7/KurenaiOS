/* Kurenai OS — modules/notifications.js
   The notification centre's two surfaces over core/notify.js:
   - the BELL in the global header: a KOS.ui.menu popover with the five
     most recent items, Mark as read, and the way through to the page;
   - the PAGE, under Archive: the whole feed grouped by day, filtered by
     section, with the device-alert opt-in and the housekeeping actions.
   Both read the same ledger and repaint on KOS.notify.onChange, so a
   reminder read in the popover is read on the page and on every synced
   device. Presentation only — nothing here decides what is due.

   The bell and the shared row are at boot in notifybell.js; this file,
   the page, loads on first use (page-notifications).

   Graphite step 8 (frames 14b, 14b2); review B brought the frame's side
   column back: Notification filters (a filtered kind leaves the feed, the
   bell and device alerts but stays in the ledger) and Quiet hours on the
   device-alert card (they hold device alerts only). Governor events are
   not notifications. */
(function () {
  "use strict";
  var el = KOS.ui.el;

  /* the row, its marks and the bell live at boot in notifybell.js
     (CARBON-SWEEP2-4); the page draws with the same ones */
  var NB = KOS.notifyBell, row = NB.row, SECTION_LABEL = NB.SECTION_LABEL;

  /* ---------------- the page (frame 14b) ---------------- */
  /* frame 16k: the Focus kind has its own chip, between Productivity and
     Collection */
  var FILTERS = [["all", "All"], ["unread", "Unread"], ["study", "Study"], ["exam", "Exams"], ["productivity", "Productivity"], ["focus", "Focus"], ["goal", "Goals"], ["money", "Money"], ["collection", "Collection"], ["assistant", "Assistant"], ["reports", "Reports"], ["achievement", "Badges"]];
  function matches(filter, it) {
    if (filter === "all") return true;
    if (filter === "unread") return !KOS.notify.isRead(it);
    if (filter === "focus" || filter === "goal" || filter === "money" || filter === "exam" || filter === "achievement") return it.kind === filter;
    return (KOS.notify.KINDS[it.kind] || {}).section === filter;
  }
  KOS.views.notifications = function (main, arg) {
    KOS.shell.tree("none");
    /* SY-22: the filter is this visit's (a background redraw keeps Unread);
       an argument given picks it */
    var NM = KOS.view ? KOS.view.memo("notify.filter", { f: null }) : { f: null };
    var filter = arg && typeof arg === "string" && FILTERS.some(function (f) { return f[0] === arg; }) ? arg : NM.f || "all";

    /* 15m: on a phone Mark all as read is the ✓ beside the title, and the
       alert settings wait in the title bar's ⋯ */
    var markAll = el("button", { type: "button", class: "k-btn", "data-phone-action": "", title: "Mark all as read", onclick: function () { KOS.notify.markAllRead(); } },
      [el("span", { "aria-hidden": "true", text: "✓" }), el("span", { class: "k-btn-label", text: " Mark all as read" })]);
    main.appendChild(KOS.ui.pageHeader({
      kicker: "The archive · 通",
      title: "Notifications",
      sub: "Everything the app would have tapped you on the shoulder for. Reading one here reads it on every device.",
      actions: [markAll]
    }));

    var feed = el("div", { class: "k-nt-feed" });
    var side = el("aside", { class: "k-nt-side", "aria-label": "Alerts", "data-phone-more": "" });
    main.appendChild(el("div", { class: "k-nt", "data-ui": "notify.page" }, [feed, side]));

    /* filter tabs + the list */
    var tabWrap = el("div", { class: "k-nt-tabs" });
    var list = el("div", { class: "k-nt-list", "data-ui": "notify.list" });
    feed.appendChild(tabWrap);
    feed.appendChild(list);
    function buildTabs() {
      var items = KOS.notify.all();
      return KOS.ui.tabs(FILTERS.filter(function (f) {
        /* no assessments and no exam notice: no Exams chip (29w) */
        /* Badges, like Exams, only once there is one to show */
        if (f[0] === "achievement") return filter === "achievement" || items.some(function (it) { return it.kind === "achievement"; });
        return f[0] !== "exam" || filter === "exam" || items.some(function (it) { return it.kind === "exam"; }) || (KOS.exams && KOS.exams.all().length);
      }).map(function (f) {
        var n = items.filter(function (it) { return matches(f[0], it); }).length;
        return { label: f[1], count: n || null, countTone: f[0] === "unread" ? null : "neutral", active: filter === f[0], onSelect: function () {
          if (filter === f[0]) return;
          filter = NM.f = f[0];
          paintTabs();
          paintList();
        } };
      }), { variant: "workspace", label: "Notification filters", className: "k-nt-tablist", edge: true });
    }
    function paintTabs() {
      tabWrap.innerHTML = "";
      /* an edge track: nine filters outrun an iPad in portrait */
      var tabs = buildTabs(), strip = tabs.querySelector("[role='tablist']") || tabs;
      strip.setAttribute("data-ui", (strip.getAttribute("data-ui") || "") + " notify.tabs");
      tabWrap.appendChild(tabs);
    }
    function dayLabel(d) {
      var key = d.toDateString(), today = new Date(), y = new Date(); y.setDate(y.getDate() - 1);
      if (key === today.toDateString()) return "Today";
      if (key === y.toDateString()) return "Yesterday";
      return d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
    }
    function paintList() {
      list.innerHTML = "";
      var items = KOS.notify.all().filter(function (it) { return matches(filter, it); });
      markAll.disabled = !KOS.notify.unread();
      if (!items.length) {
        list.appendChild(KOS.ui.emptyState({
          compact: true, mark: "通", art: filter === "unread" ? "quiet" : "bell",
          title: filter === "all" ? "Nothing yet" : filter === "unread" ? "All caught up" : "Nothing in " + (SECTION_LABEL[filter] || filter).toLowerCase(),
          body: "Calendar and assignment alerts, reminders, an episode airing for a title you're watching and a Planner release day all land here as they happen."
        }));
        return;
      }
      /* grouped by day, newest first */
      var groups = [], byKey = {};
      items.forEach(function (it) {
        var d = new Date(it.ts), key = d.toDateString();
        if (!byKey[key]) { byKey[key] = { label: dayLabel(d), rows: el("div", { class: "k-nt-day-rows" }) }; groups.push(byKey[key]); }
        byKey[key].rows.appendChild(row(it));
      });
      groups.forEach(function (g) {
        list.appendChild(el("h3", { class: "k-nt-day", "data-ui": "notify.day", text: g.label }));
        list.appendChild(g.rows);
      });
    }

    /* device alerts: the per-device opt-in, stated honestly */
    var nat = KOS.notify.native;
    var device = el("section", { class: "k-card k-nt-card", "aria-label": "Device alerts" });
    function paintDevice() {
      device.innerHTML = "";
      var perm = nat.permission(), on = nat.enabled();
      var what = KOS.ui.device().name;
      device.appendChild(el("div", { class: "k-card-title", text: "Device alerts" }));
      /* one line (review A); invariant 98: these fire while the page is
         open — the card below is the closed-app path */
      device.appendChild(el("p", { class: "k-nt-card-p", text: perm === "unsupported" ? "Not supported in this browser."
        : perm === "denied" ? "Blocked in this site's browser settings."
        : "While Kurenai is open." }));
      var sw = el("input", { type: "checkbox", role: "switch", class: "k-switch", "data-ui": "notify.device-toggle",
        "aria-label": "Device alerts on this " + what });
      sw.checked = on;
      sw.disabled = perm === "unsupported" || perm === "denied";
      sw.addEventListener("change", function () {
        if (!sw.checked) { nat.setEnabled(false); return; }
        if (perm === "granted") { nat.setEnabled(true); return; }
        nat.request(function (ok) {
          if (!ok) { KOS.ui.toast("Notifications were not allowed.", true); sw.checked = false; }
        });
      });
      device.appendChild(el("label", { class: "k-nt-switch-row" }, [el("span", { text: "This " + what }), sw]));
      /* quiet hours: a switch, then the window it keeps */
      var q = KOS.notify.quiet();
      var qsw = el("input", { type: "checkbox", role: "switch", class: "k-switch", "data-ui": "notify.quiet-toggle", "aria-label": "Quiet hours" });
      qsw.checked = q.on;
      qsw.addEventListener("change", function () { KOS.notify.setQuiet({ on: qsw.checked }); });
      function time(key, label) {
        var t = el("input", { type: "time", class: "k-input k-nt-time", "data-ui": "notify.quiet-" + key, "aria-label": label });
        t.value = q[key];
        t.disabled = !q.on;
        t.addEventListener("change", function () { if (t.value) { var p = {}; p[key] = t.value; KOS.notify.setQuiet(p); } });
        return t;
      }
      device.appendChild(el("label", { class: "k-nt-switch-row" }, [el("span", { text: "Quiet hours" }), qsw]));
      device.appendChild(el("div", { class: "k-nt-quiet", "data-state": q.on ? null : "off" }, [
        time("from", "Quiet hours start"), el("span", { class: "k-muted", text: "to" }), time("to", "Quiet hours end")
      ]));
    }
    /* closed-app delivery (roadmap 5.7, docs/server-runner-plan.md): the
       device publishes its outlook and the runner pushes it while no
       device is open. This device's switch is its subscription; the
       schedules switch is the account's (synced). */
    var closed = el("section", { class: "k-card k-nt-card", "aria-label": "When the app is closed", "data-ui": "notify.closed" });
    function paintClosed() {
      closed.innerHTML = "";
      if (!KOS.push) return;
      var P = KOS.push, why = P.blocked(), c = P.config();
      var dev = KOS.ui.device(), what = dev.name, ios = dev.ios;
      closed.appendChild(el("div", { class: "k-card-title", text: "When the app is closed" }));
      closed.appendChild(el("p", { class: "k-nt-card-p", "data-ui": "notify.closed-why", text:
        why === "unconfigured" ? "Not set up on this server yet."
        : why === "signed-out" ? "Sign in to cloud sync to use it."
        : why === "review" ? "Off while you look at the empty or sample app."
        : why === "unsupported" ? (ios ? "On " + what + ", add Kurenai to the Home Screen first." : "This browser cannot receive push.")
        : "Alerts for the next 7 days reach you as notifications. They wait while Kurenai is open." }));
      var sw = el("input", { type: "checkbox", role: "switch", class: "k-switch", "data-ui": "notify.closed-toggle",
        "aria-label": "Notifications on this " + what + " when the app is closed" });
      sw.disabled = !!why;
      P.subscribed(function (on) { sw.checked = on; });
      sw.addEventListener("change", function () {
        sw.disabled = true;
        (sw.checked ? P.subscribe : P.unsubscribe)(function (err) {
          sw.disabled = false;
          if (err) {
            sw.checked = !sw.checked;
            KOS.ui.toast(err.message === "permission" ? "Notifications were not allowed." : "That didn't work — " + err.message, true);
            return;
          }
          KOS.a11y.announce(sw.checked ? "This " + what + " will get notifications when Kurenai is closed." : "This " + what + " won't get them any more.");
          paintClosed();
        });
      });
      closed.appendChild(el("label", { class: "k-nt-switch-row" }, [el("span", { text: "This " + what }), sw]));
      var runs = el("input", { type: "checkbox", role: "switch", class: "k-switch", "data-ui": "notify.server-runs",
        "aria-label": "Scheduled messages sent from the server" });
      runs.checked = !!(c.on && c.serverRuns);
      runs.disabled = !!why || !c.on;
      runs.addEventListener("change", function () { P.setServerRuns(runs.checked); paintClosed(); });
      closed.appendChild(el("label", { class: "k-nt-switch-row" }, [el("span", { text: "Scheduled messages from the server" }), runs]));
      if (c.on && !why) {
        closed.appendChild(el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "notify.closed-test", text: "Send a test", onclick: function () {
          P.test(function (err, r) {
            if (err || !r || !r.published) { KOS.ui.toast("The test couldn't be sent — " + (err ? err.message : "sync is off."), true); return; }
            KOS.ui.toast("A test is on its way to every device switched on here. It arrives within five minutes.");
          });
        } }));
        closed.appendChild(el("button", { type: "button", class: "k-link", "data-ui": "notify.closed-off", text: "Turn off on every device…", onclick: function () {
          KOS.ui.confirm({ title: "Turn off closed-app notifications?", confirm: "Turn off",
            body: "The server stops sending them to every device, and scheduled messages run in the app again." },
            function () { P.turnOff(function () { paintClosed(); }); });
        } }));
      }
    }
    /* the frame's filters: one switch per kind */
    var FILTER_LABEL = { calendar: "Calendar", reminder: "Reminders", assignment: "Assignments", airing: "Airing episodes", wishlist: "Release days", pacing: "Weekly plan", focus: "Focus idle watch", exam: "Exams: start-by, milestones, tests", achievement: "Badges earned" };
    var lands = el("section", { class: "k-card k-nt-card", "aria-label": "Notification filters", "data-ui": "notify.filters" });
    function paintLands() {
      lands.innerHTML = "";
      var K = KOS.notify.KINDS;
      lands.appendChild(el("div", { class: "k-card-title", text: "Notification filters" }));
      Object.keys(K).forEach(function (kind) {
        var sw = el("input", { type: "checkbox", role: "switch", class: "k-switch", "data-ui": "notify.filter", "data-kind": kind,
          "aria-label": (FILTER_LABEL[kind] || K[kind].label) + " notifications" });
        sw.checked = !KOS.notify.isMuted(kind);
        sw.addEventListener("change", function () { KOS.notify.setMuted(kind, !sw.checked); });
        lands.appendChild(el("label", { class: "k-nt-switch-row" }, [el("span", { text: FILTER_LABEL[kind] || K[kind].label }), sw]));
      });
    }
    side.appendChild(device);
    side.appendChild(closed);
    side.appendChild(lands);
    side.appendChild(el("button", { type: "button", class: "k-link k-nt-clear", text: "Clear the feed…", onclick: function () {
      KOS.ui.confirm({ title: "Clear every notification?", danger: true, confirm: "Clear",
        body: "The feed empties on every synced device. Nothing else changes: reminders, events and assignments stay exactly as they are." },
        function () { KOS.notify.clear(); });
    } }));

    paintTabs();
    paintList();
    paintDevice();
    paintClosed();
    paintLands();
    /* js/env.local.js is deferred: a first draw during boot runs before it,
       so the closed-app card reads the VAPID key again once it has loaded */
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", paintClosed, { once: true });

    /* repaint while mounted; the listener unhooks itself once the view is
       gone, so a hundred visits do not leave a hundred listeners */
    var off = KOS.notify.onChange(function () {
      if (!document.body.contains(list)) { off(); return; }
      paintTabs(); paintList(); paintDevice(); paintLands();
      /* the section tab's own count, which only a navigation redrew (451) */
      if (KOS.refreshRailCounters) KOS.refreshRailCounters();
    });
  };

})();
