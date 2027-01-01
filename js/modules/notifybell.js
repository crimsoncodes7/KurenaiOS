/* Kurenai OS — modules/notifybell.js
   The notification centre's BELL in the global header (frame 14b2): a
   KOS.ui.menu popover with the five newest unread items, Mark all as
   read and the way through to the page — and the row both surfaces draw.

   At boot (CARBON-SWEEP2-4): the full feed (notifications.js) loads on
   first use, but the bell must be in the header from the first moment,
   under Save-Data and offline too (invariant 97). The page reads the row
   and its marks from KOS.notifyBell. Presentation only. */
(function () {
  "use strict";
  var el = KOS.ui.el;

  /* the section a kind belongs to, marked like the main rail */
  var SECTION_MARK = { study: "学", productivity: "整", life: "暮", collection: "蒐", assistant: "助", reports: "録", governor: "守" };
  var KIND_MARK = { wishlist: "願", focus: "集", goal: "標", money: "円", achievement: "章" };
  var KIND_TONE = { calendar: "amber", reminder: "amber", pacing: "amber", assignment: "teal", airing: "anime", wishlist: "books", focus: "amber", reports: "teal", goal: "teal", money: "amber", achievement: "amber" };
  var SECTION_LABEL = { study: "Study", productivity: "Productivity", life: "Life", collection: "Collection", assistant: "Assistant", reports: "Reports", governor: "Badges" };

  function clock(ts) {
    return new Date(ts).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  }

  /* ---------------- shared row ---------------- */
  function kindMark(item) {
    var k = KOS.notify.KINDS[item.kind] || {};
    if (item.cover) {
      return el("span", { class: "k-nt-mark", "data-tone": KIND_TONE[item.kind] || null }, [el("img", { src: item.cover, alt: "", loading: "lazy" })]);
    }
    return el("span", { class: "k-nt-mark", "data-tone": KIND_TONE[item.kind] || null, lang: "ja", "aria-hidden": "true",
      text: KIND_MARK[item.kind] || SECTION_MARK[k.section] || "•" });
  }
  function row(item, opts) {
    opts = opts || {};
    var unread = !KOS.notify.isRead(item);
    var k = KOS.notify.KINDS[item.kind] || {};
    var node = el("button", { type: "button", class: "k-nt-row", "data-ui": "notify.row",
      "aria-label": item.title + (unread ? " (unread)" : ""),
      onclick: function () { if (opts.before) opts.before(); KOS.notify.open(item); } }, [
      kindMark(item),
      el("span", { class: "k-nt-txt" }, [
        el("span", { class: "k-nt-title", text: item.title }),
        el("span", { class: "k-nt-meta", text: [item.body, k.label].filter(Boolean).join(" · ") })
      ]),
      el("span", { class: "k-nt-when" }, [
        el("time", { datetime: new Date(item.ts).toISOString(), title: KOS.notify.ago(item.ts),
          text: opts.compact ? KOS.notify.ago(item.ts) : clock(item.ts) }),
        unread ? el("span", { class: "k-nt-dot", "aria-hidden": "true" }) : null
      ].filter(Boolean))
    ]);
    if (unread) KOS.ui.state(node, "is-unread", true);
    if (opts.compact) node.setAttribute("data-size", "compact");
    return node;
  }

  /* ---------------- the bell (frame 14b2) ---------------- */
  function mountBell() {
    var mount = document.getElementById("notify-mount");
    if (!mount || mount.firstChild) return;
    var bell = KOS.ui.menu({ label: "Notifications", className: "k-iconbtn", panelClass: "k-nt-pop",
      hint: "Notifications", align: "end",
      render: function (panel, close) {
        panel.setAttribute("data-ui", (panel.getAttribute("data-ui") || "") + " notify.panel");
        /* the bell is an inbox: read items leave it (they stay in the
           full feed under Settings) — review A */
        var items = KOS.notify.all().filter(function (it) { return !KOS.notify.isRead(it); }).slice(0, 5);
        var unread = KOS.notify.unread();
        panel.appendChild(el("div", { class: "k-nt-pop-head" }, [
          el("b", { text: "Notifications" }),
          unread ? el("span", { class: "k-chip", "data-tone": "crimson", text: unread + " new" }) : null
        ].filter(Boolean)));
        if (!items.length) {
          panel.appendChild(el("p", { class: "k-nt-pop-empty", text: KOS.notify.all().length ? "You're all caught up." : "Nothing yet." }));
        } else {
          var list = el("div", { class: "k-nt-pop-list" });
          items.forEach(function (it) { list.appendChild(row(it, { compact: true, before: close })); });
          panel.appendChild(list);
        }
        /* Exam season's "Quiet the rest" (5.8): a quiet line says how many
           notices from outside study are waiting */
        var waiting = KOS.notify.held ? KOS.notify.held() : 0;
        if (waiting) panel.appendChild(el("p", { class: "k-nt-pop-empty", "data-ui": "notify.held", text: "Exam season · " + waiting + (waiting === 1 ? " notice waits" : " notices wait") + " until it ends." }));
        /* SH-26: last, so opening the bell never focuses it, and undoable */
        if (unread) panel.appendChild(el("button", { type: "button", class: "k-link k-nt-pop-mark", "data-ui": "notify.mark-all", text: "✓ Mark all as read",
          onclick: function () {
            var ids = KOS.notify.all().filter(function (it) { return !KOS.notify.isRead(it); }).map(function (it) { return it.id; });
            KOS.notify.markAllRead(); close();
            KOS.ui.toast("Marked " + ids.length + " as read.", false, { label: "Undo", run: function () { KOS.notify.markUnread(ids); } });
          } }));
        panel.appendChild(el("button", { type: "button", class: "k-nt-pop-all", text: "View all notifications →",
          onclick: function () { close(); KOS.show("notifications"); } }));
      } });
    /* an icon button: the primitive's label becomes the accessible name,
       the bell glyph is drawn, and the unread count rides a badge */
    bell.setAttribute("aria-label", "Notifications");
    bell.querySelector("[data-ui~='ui.menu-label']").classList.add("sr-only");
    bell.querySelector("[data-ui~='ui.menu-caret']").remove();
    bell.setAttribute("data-ui", (bell.getAttribute("data-ui") || "") + " notify.bell");
    bell.insertBefore(el("span", { class: "k-bell-glyph", "aria-hidden": "true" }, [
      (function () {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("width", "17"); svg.setAttribute("height", "17");
        var p = document.createElementNS("http://www.w3.org/2000/svg", "path");
        p.setAttribute("d", "M12 3a6 6 0 0 0-6 6v3.2c0 .6-.2 1.2-.6 1.7L4 16h16l-1.4-2.1a3 3 0 0 1-.6-1.7V9a6 6 0 0 0-6-6zm-2.5 15a2.5 2.5 0 0 0 5 0h-5z");
        p.setAttribute("fill", "currentColor");
        svg.appendChild(p);
        return svg;
      })()
    ]), bell.firstChild);
    var badge = el("span", { class: "k-dot k-bell-badge", "data-ui": "notify.badge", "aria-hidden": "true" });
    bell.appendChild(badge);
    function paint() {
      var n = KOS.notify.unread();
      badge.textContent = n > 9 ? "9+" : String(n);
      KOS.ui.state(badge, "is-on", n > 0);
      bell.setAttribute("aria-label", n ? "Notifications, " + n + " unread" : "Notifications");
      var tab = document.getElementById("pc-notify");      /* Settings' tab, whatever page is open (451) */
      if (tab) tab.textContent = n ? String(n) : "";
    }
    KOS.notify.onChange(paint);
    paint();
    mount.appendChild(bell);
  }

  KOS.notifyBell = { row: row, kindMark: kindMark, clock: clock, mount: mountBell,
    SECTION_MARK: SECTION_MARK, KIND_MARK: KIND_MARK, KIND_TONE: KIND_TONE, SECTION_LABEL: SECTION_LABEL };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountBell);
  else mountBell();
})();
