/* Kurenai OS — modules/reminderspage.js
   The Reminders page (`#/reminders`), loaded on first use (page-reminders,
   1F). The one tick every checkbox uses (KOS.reminderTick, Home's too) and
   the small formatters stay at boot in js/modules/reminders.js. */
(function () {
  "use strict";
  var el = KOS.ui.el, R = function () { return KOS.reminders; };
  var tickItem = KOS.reminderTick, K = tickItem._k;
  var prefs = K.prefs, fmtDue = K.fmtDue, listHue = K.listHue, PRIO_TONE = K.PRIO_TONE;

  KOS.views.reminders = function (main, arg) {
    KOS.shell.tree("none");
    var p = prefs();
    if (arg && arg.section) { p.section = arg.section; p.listId = null; p.tag = null; }

    /* Phase F: global search opens a specific reminder. The section is
       widened to "all" by the caller so a completed or undated reminder is
       still in the list it is about to be selected in. */
    var selectedId = arg && arg.id != null ? arg.id : null;
    var alertsOpen = false;       /* the Alerts dropdown survives the redraw a tick causes */
    /* frame 15h: on a phone the detail is a tall sheet, and lists/tags and
       sort/priority each open in one — the same nodes, moved (invariant 58) */
    var phone = window.matchMedia ? window.matchMedia("(max-width: 700px)") : { matches: false };
    var compactInsp = window.matchMedia ? window.matchMedia("(max-width: 1240px)") : { matches: false };
    var inspSheet = null;
    function toSheet(opts) { return KOS.mobileShell && KOS.mobileShell.moveToSheet ? KOS.mobileShell.moveToSheet(opts) : null; }

    /* No in-page copy of the section nav. Reminders, Habits and Calendar
       are already the Productivity strip directly above this header. */
    main.appendChild(KOS.ui.pageHeader({ kicker: "祝 · The standing list", title: "Reminders",
      sub: "Everything you've promised yourself: scheduled, labelled and never farmed for XP." }));

    /* Graphite (frame 10c): sections, lists and tags on the left, the list
       grouped by when, and the selected reminder's detail on the right */
    var grid = el("div", { class: "k-rem", "data-ui": "rem.layout" });
    main.appendChild(grid);
    var side = el("nav", { class: "k-rem-side", "data-ui": "rem.side", "aria-label": "Sections, lists and tags" });
    var mid = el("section", { class: "k-rem-main", "aria-label": "Reminders" });
    var insp = el("aside", { class: "k-rem-insp", "data-ui": "rem.insp", "aria-label": "Reminder detail" });
    grid.appendChild(side);
    grid.appendChild(mid);
    grid.appendChild(insp);

    /* ---------------- sidebar ---------------- */
    function sideItem(opts) {
      return el("button", { type: "button", class: "k-rem-item", "data-ui": "rem.side-item", "data-section": opts.section || null,
        "data-tone": opts.tone || null, "aria-current": opts.on ? "true" : null, onclick: opts.onclick }, [
        el("span", { class: "k-rem-glyph", "aria-hidden": "true", text: opts.glyph }),
        el("span", { class: "k-rem-item-l", text: opts.label }),
        el("span", { class: "k-rem-n k-mono", "data-ui": "rem.section-count", text: opts.count ? String(opts.count) : "" })
      ]);
    }
    function renderSide() {
      side.innerHTML = "";
      var c = R().counts();

      var secWrap = el("div", { class: "k-rem-group k-rem-group--sections", "data-ui": "rem.side-group" }, [el("h3", { class: "k-kicker", text: "Smart sections" })]);
      R().SECTIONS.forEach(function (s) {
        var n = c.sections[s.id] || 0;
        secWrap.appendChild(sideItem({ section: s.id, glyph: s.glyph, label: s.label, count: n,
          tone: s.id === "overdue" && n ? "crimson" : null,
          on: p.section === s.id && p.listId == null && !p.tag,
          onclick: function () { p.section = s.id; p.listId = null; p.tag = null; KOS.store.save(); draw(); } }));
      });
      side.appendChild(secWrap);

      /* LISTS — containers. One per reminder. */
      var listWrap = el("div", { class: "k-rem-group", "data-ui": "rem.side-group" }, [
        el("h3", { class: "k-kicker k-rem-group-h" }, [
          el("span", { text: "Lists" }),
          el("button", { type: "button", class: "k-iconbtn k-iconbtn--sm", text: "＋", title: "New list", "aria-label": "New list",
            onclick: function () { promptList(); } })
        ])
      ]);
      var ls = R().lists();
      if (!ls.length) listWrap.appendChild(el("p", { class: "k-rem-hint", text: "A list is a container — Uni, Home, Errands." }));
      ls.forEach(function (l) {
        /* the row is a container: selecting, renaming and deleting are three
           sibling buttons (a button inside a button is invalid) */
        var main0 = sideItem({ glyph: "", label: l.name, count: c.lists[l.id] || 0, on: p.listId === l.id,
          onclick: function () { p.listId = l.id; p.tag = null; p.section = "all"; KOS.store.save(); draw(); } });
        main0.style.setProperty("--list-hue", listHue(l));
        KOS.ui.state(main0, "list", true);
        listWrap.appendChild(el("div", { class: "k-rem-list-row" }, [
          main0,
          el("span", { class: "k-rem-list-ctl" }, [
            el("button", { type: "button", class: "k-iconbtn k-iconbtn--sm", text: "✎", title: "Rename list", "aria-label": "Rename list " + l.name,
              onclick: function (ev) { ev.stopPropagation(); promptList(l); } }),
            el("button", { type: "button", class: "k-iconbtn k-iconbtn--sm", text: "✕", title: "Delete list", "aria-label": "Delete list " + l.name,
              onclick: function (ev) {
                ev.stopPropagation();
                KOS.ui.confirm({ title: "Delete this list?", danger: true, confirm: "Delete",
                  body: "“" + l.name + "” goes; its reminders stay and simply lose their list." }, function () {
                  R().deleteList(l.id);
                  if (p.listId === l.id) p.listId = null;
                  draw();
                });
              } })
          ])
        ]));
      });
      side.appendChild(listWrap);

      /* TAGS — cross-list labels. Many per reminder. */
      var tagWrap = el("div", { class: "k-rem-group", "data-ui": "rem.side-group" }, [el("h3", { class: "k-kicker", text: "Tags" })]);
      var ts = R().tags();
      if (!ts.length) tagWrap.appendChild(el("p", { class: "k-rem-hint", text: "A tag crosses lists — #urgent, #admin, #revision." }));
      var chips = el("div", { class: "k-cluster k-rem-tags" });
      ts.forEach(function (t) {
        chips.appendChild(el("button", { type: "button", class: "k-chip k-rem-tag", "data-ui": "rem.tag", "data-tone": "teal",
          "aria-pressed": String(p.tag === t.tag),
          onclick: function () { p.tag = p.tag === t.tag ? null : t.tag; p.listId = null; KOS.store.save(); draw(); } },
          ["#" + t.tag, el("span", { class: "k-mono", text: String(c.tags[t.tag] || 0) })]));
      });
      tagWrap.appendChild(chips);
      side.appendChild(tagWrap);
    }

    function promptList(existing) {
      var overlay = el("div", { class: "k-dialog-overlay" });
      overlay.close = function () { overlay.remove(); };
      var nameIn = el("input", { type: "text", class: "k-input", placeholder: "List name", "aria-label": "List name",
        onkeydown: function (e) { if (e.key === "Enter") save(); } });
      nameIn.value = existing ? existing.name : "";
      function save() {
        var v = nameIn.value.trim();
        if (!v) { KOS.ui.toast("A list needs a name.", true); return; }
        if (existing) R().renameList(existing.id, v); else R().addList(v);
        overlay.close(); draw();
      }
      overlay.appendChild(el("div", { class: "k-dialog", "data-ui": "ui.dialog" }, [
        el("div", { class: "k-dialog-head", "data-ui": "ui.dialog-head" }, [
          el("h2", { class: "k-dialog-title", "data-ui": "ui.dialog-title", text: existing ? "Rename list" : "New list" }),
          el("button", { type: "button", class: "k-iconbtn k-iconbtn--sm", "aria-label": "Close", text: "✕", onclick: function () { overlay.close(); } })
        ]),
        el("div", { class: "k-dialog-body" }, [
          el("label", { class: "k-field", "data-ui": "ui.field" }, [el("span", { class: "k-field-label", text: "Name" }), nameIn])
        ]),
        el("div", { class: "k-dialog-foot" }, [
          el("button", { type: "button", class: "k-btn k-spacer", text: "Cancel", onclick: function () { overlay.close(); } }),
          el("button", { type: "button", class: "k-btn k-btn--primary", text: "Save", onclick: save })
        ])
      ]));
      KOS.ui.openDialog(overlay);
      nameIn.focus();
    }

    /* ---------------- quick add + tools + list ---------------- */
    /* no in-page search (review A): the header's global search already
       finds and opens any reminder */
    var sortSel = el("select", { class: "k-pill-select", "data-ui": "ui.status-select", "aria-label": "Sort reminders" },
      R().SORTS.map(function (s) { return el("option", { value: s.v, text: "Sort: " + s.label.toLowerCase() }); }));
    var prioSel = el("select", { class: "k-pill-select", "data-ui": "ui.status-select", "aria-label": "Filter by priority" },
      [el("option", { value: "", text: "Any priority" })].concat(
        R().PRIORITIES.slice(1).map(function (x) { return el("option", { value: String(x.v), text: x.label }); })));
    sortSel.value = p.sort || "due";
    prioSel.value = p.priority || "";
    sortSel.addEventListener("change", function () { p.sort = sortSel.value; KOS.store.save(); renderList(); });
    prioSel.addEventListener("change", function () { p.priority = prioSel.value; KOS.store.save(); renderList(); });
    var sortBox = el("div", { class: "k-rem-sortbox", "data-ui": "rem.sort-box" }, [sortSel, prioSel]);
    var sortBtn = el("button", { type: "button", class: "k-btn k-rem-sortbtn", "data-ui": "rem.sort-open",
      "aria-haspopup": "dialog", "aria-expanded": "false",
      onclick: function () { toSheet({ node: sortBox, trigger: sortBtn, eyebrow: "Reminders", title: "Sort & priority", slot: "rem-sort" }); } });
    /* the tall taxonomy's disclosure (compact tiers): the page's own button,
       naming what is filtered on a phone, where the sections are the switch */
    var filterBtn = el("button", { type: "button", class: "k-btn k-disclosure k-rem-filter", "data-ui": "rem.disclosure-trigger",
      "aria-haspopup": "dialog", "aria-expanded": "false",
      onclick: function () {
        toSheet({ node: side, trigger: filterBtn, eyebrow: "Reminders", title: phone.matches ? "Lists & tags" : "Browse reminders", slot: "reminders" });
      } });
    function filterText() {
      return (p.section === "completed" ? "Completed · " : "") +
        (p.listId != null ? R().listName(p.listId) || "List" : "All lists") + " · " + (p.tag ? "#" + p.tag : "any tag");
    }

    var quickIn = el("input", { type: "text", class: "k-rem-quick-in",
      placeholder: "Add a reminder…",
      /* a placeholder is not a name: it disappears the moment there is
         text in the field, which is exactly when a name is needed */
      "aria-label": "New reminder",
      onkeydown: function (e) { if (e.key === "Enter") quickAdd(); } });
    var quickList = el("select", { class: "k-rem-quick-list k-mono", "aria-label": "File it in a list" });
    function fillQuickList() {
      quickList.innerHTML = "";
      quickList.appendChild(el("option", { value: "", text: "No list" }));
      R().lists().forEach(function (l) { quickList.appendChild(el("option", { value: String(l.id), text: l.name })); });
      quickList.value = p.listId != null ? String(p.listId) : "";
      quickList.hidden = !R().lists().length;
    }
    function quickAdd() {
      var v = quickIn.value.trim();
      if (!v) return;
      var patch = { title: v };
      /* adding while a list or a smart section is selected files it there —
         the obvious expectation, and it keeps the two concepts honest */
      if (quickList.value) patch.listId = KOS.store.idOf(quickList.value);
      else if (p.listId != null) patch.listId = p.listId;
      if (p.tag) patch.tags = [p.tag];
      if (p.section === "today") patch.due = KOS.srs.todayISO();
      if (p.section === "upcoming") patch.due = KOS.srs.addDays(KOS.srs.todayISO(), 1);
      var made = R().add(patch);
      quickIn.value = "";
      if (made) {
        selectedId = added = made.id; draw();
        quickIn.focus();             /* the redraw took the cursor out (#339) */
      }
    }
    /* #354: below 1240px the detail is a sheet and a new, undated row lands
       at the foot of a long list, so the box says what it just did and
       offers the next step */
    var added = null;
    function addedStrip() {
      var item = added != null && compactInsp.matches ? R().get(added) : null;
      if (!item || item.done) return null;
      function toRow() {
        var r = listHolder.querySelector("[data-ui~='rem.row'][data-id='" + item.id + "']");
        if (!r) return false;
        r.scrollIntoView({ block: "center" }); r.querySelector("[data-ui~='rem.open']").focus({ preventScroll: true });
        return true;
      }
      function due(d) { return function () { R().update(item.id, { due: d }); added = null; draw(); toRow(); KOS.ui.toast(item.title + " · " + fmtDue(R().get(item.id))); }; }
      function b(text, run) { return el("button", { type: "button", class: "k-btn k-btn--sm", text: text, onclick: run }); }
      var t = KOS.srs.todayISO();
      return el("div", { class: "k-rem-added", "data-ui": "rem.added" }, [
        el("span", { class: "k-rem-added-t", text: "Added “" + item.title + "”." + (item.due ? "" : " Set a date?") }),
        el("span", { class: "k-rem-added-acts" }, [
          item.due ? null : b("Today", due(t)),
          item.due ? null : b("Tomorrow", due(KOS.srs.addDays(t, 1))),
          item.due ? null : b("Pick a date", function () { added = null; renderMid(); select(item.id); }),
          b("Show it", function () {
            if (toRow()) return;
            /* a section or a priority hides it: All has it */
            p.section = "all"; p.priority = prioSel.value = ""; KOS.store.save(); draw(); toRow();
          })
        ].filter(Boolean))
      ]);
    }

    var listHolder = el("div", { class: "k-rem-items", "data-ui": "rem.items" });
    var countLine = el("p", { class: "k-rem-count", role: "status" });

    function heading() {
      if (p.listId != null) return R().listName(p.listId) || "List";
      if (p.tag) return "#" + p.tag;
      return R().section(p.section).label;
    }

    function renderMid() {
      mid.innerHTML = "";
      fillQuickList();
      mid.appendChild(el("h2", { class: "sr-only", text: heading() }));
      mid.appendChild(el("div", { class: "k-rem-quick" }, [
        el("button", { type: "button", class: "k-rem-quick-add", "data-ui": "rem.quick-add", "aria-label": "Add the reminder", text: "+", onclick: quickAdd }),
        quickIn, quickList
      ]));
      var strip = addedStrip();
      if (strip) mid.appendChild(strip);
      var c = R().counts();
      mid.appendChild(el("div", { class: "k-seg k-seg--grid k-rem-secs", "data-ui": "rem.sections", role: "group", "aria-label": "Smart sections" },
        ["today", "scheduled", "all", "overdue"].map(function (id) {
          var n = c.sections[id] || 0;
          return el("button", { type: "button", class: "k-seg-item", "data-ui": "rem.section", "data-section": id,
            "aria-pressed": String(p.section === id && p.listId == null && !p.tag),
            onclick: function () { p.section = id; p.listId = null; p.tag = null; added = null; KOS.store.save(); draw(); } },
            [R().section(id).label, n ? el("span", { class: "k-rem-n k-mono", "data-tone": id === "overdue" ? "crimson" : null, text: String(n) }) : null].filter(Boolean));
        })));
      filterBtn.innerHTML = "";
      filterBtn.appendChild(el("span", { class: "k-rem-filter-wide", text: "☷ Browse sections, lists & tags" }));
      filterBtn.appendChild(el("span", { class: "k-rem-filter-phone", text: filterText() + " ▾" }));
      mid.appendChild(el("div", { class: "k-cluster k-rem-tools", "data-ui": "rem.tools" }, [filterBtn, sortBox, sortBtn, countLine]));
      var done = c.sections.completed || 0;
      mid.appendChild(el("button", { type: "button", class: "k-btn k-rem-completed", "data-ui": "rem.completed", "data-phone-more": "",
        "aria-pressed": String(p.section === "completed" && p.listId == null && !p.tag),
        text: "Completed" + (done ? " · " + done : ""),
        onclick: function () { p.section = "completed"; p.listId = null; p.tag = null; KOS.store.save(); var o = KOS.ui.topDialog && KOS.ui.topDialog(); if (o && o.close) o.close(); draw(); } }));
      mid.appendChild(listHolder);
      renderList();
    }

    /* the list grouped by when, in date order; any other sort is one run */
    function groupOf(item) {
      var t = KOS.srs.todayISO();
      if (item.done) return "Completed";
      if (R().isOverdue(item)) return "Overdue";
      if (!item.due) return "No date";
      if (item.due === t) return "Today";
      return "Upcoming";
    }
    function renderList() {
      listHolder.innerHTML = "";
      var rows = R().query({
        section: p.section, listId: p.listId, tag: p.tag,
        priority: p.priority, search: "", sort: p.sort
      });
      var filtered = !!p.priority;
      countLine.textContent = filtered ? rows.length + (rows.length === 1 ? " match" : " matches") : "";
      var sortLabel = (R().SORTS.find(function (x) { return x.v === (p.sort || "due"); }) || R().SORTS[0]).label.toLowerCase();
      sortBtn.textContent = "Sort: " + sortLabel + (p.priority ? " · " + R().PRIORITIES[+p.priority].label : "") + " ▾";

      var plan = planRows();
      if (!rows.length && plan) { listHolder.appendChild(plan); return; }
      if (!rows.length) {
        listHolder.appendChild(KOS.ui.emptyState({ mark: "祝", compact: true,
          title: filtered ? "Nothing matches this filter."
            : p.section === "completed" ? "Nothing completed yet."
            : p.section === "overdue" ? "Nothing overdue — the list is under control."
            : "Nothing here yet. Add a reminder above." }));
        return;
      }
      var grouped = (p.sort || "due") === "due";
      var last = null;
      rows.forEach(function (item) {
        if (grouped) {
          var g = groupOf(item);
          if (g !== last) {
            listHolder.appendChild(el("h3", { class: "k-kicker k-rem-when", "data-tone": g === "Overdue" ? "crimson" : null, text: g }));
            last = g;
          }
        }
        listHolder.appendChild(row(item));
      });
      if (plan) listHolder.appendChild(plan);
    }

    /* roadmap 5.10 (frame 33v): this week's unticked rows of the personal
       plan, DERIVED here — never copied into a reminder. Ticking one ticks
       the plan row through its owner (logistics: it pays nothing). */
    function planRows() {
      if ((p.section !== "today" && p.section !== "scheduled") || p.listId != null || p.tag || p.priority || !KOS.pacing || !KOS.pacing.dueThisWeek) return null;
      var wk = KOS.pacing.dueThisWeek();
      var items = wk.carried.map(function (c) { return { e: c.entry, sub: "carried over · " + c.weeksLate + " wk" }; })
        .concat(wk.rows.map(function (e) { return { e: e, sub: "this week" }; }));
      if (!items.length) return null;
      var box = el("div", { class: "k-rem-plan", "data-ui": "rem.from-plan" }, [el("h3", { class: "k-kicker k-rem-when", text: "From your plan" })]);
      items.forEach(function (x) {
        box.appendChild(el("div", { class: "k-rem-row", "data-ui": "rem.plan-row" }, [
          el("button", { type: "button", class: "k-rem-check", "data-ui": "rem.plan-check", "aria-label": "Tick in your plan: " + x.e.title, onclick: function () {
            KOS.pacing.setDone(x.e.id, true);
            KOS.ui.toast(x.e.title + " · ticked in your plan", false, { label: "Undo", run: function () { KOS.pacing.setDone(x.e.id, false); draw(); } });
            draw();
          } }, [el("span", { class: "k-rem-check-dot", "aria-hidden": "true" })]),
          el("span", { class: "k-rem-row-body" }, [
            el("span", { class: "k-rem-title", text: x.e.title }),
            el("span", { class: "k-rem-meta" }, [el("span", { text: x.sub })])
          ]),
          el("button", { type: "button", class: "k-btn k-btn--quiet k-btn--sm", text: "Open plan", onclick: function () { KOS.show("pacing"); } })
        ]));
      });
      return box;
    }

    function row(item) {
      var overdue = R().isOverdue(item);
      var subs = item.subs || [];
      var doneSubs = subs.filter(function (s) { return s.done; }).length;
      var node = el("div", { class: "k-rem-row", "data-ui": "rem.row", "data-id": String(item.id),
        onclick: function (ev) {
          if (ev.target.closest("button")) return;
          select(item.id);
        } });
      if (item.done) KOS.ui.state(node, "done", true);
      if (overdue) KOS.ui.state(node, "overdue", true);
      if (selectedId === item.id) KOS.ui.state(node, "selected", true);

      var cb = el("button", { type: "button", class: "k-rem-check", "data-ui": "rem.check",
        "aria-pressed": String(!!item.done),
        "aria-label": item.done ? "Mark “" + item.title + "” not done" : "Complete “" + item.title + "”",
        onclick: function () {
          tickItem(item.id, !item.done, draw);
        } }, [el("span", { class: "k-rem-check-dot", "aria-hidden": "true", text: item.done ? "✓" : "" })]);
      if (item.priority === 3 && !item.done) KOS.ui.state(cb, "urgent", true);

      var meta = [];
      var dueTxt = fmtDue(item);
      if (dueTxt) meta.push(el("span", { class: "k-rem-due", "data-tone": overdue ? "crimson" : item.due === KOS.srs.todayISO() ? "amber" : null,
        text: overdue ? "Overdue · " + dueTxt : dueTxt }));
      if (item.recur) meta.push(el("span", { text: "⟳ " + (R().RECUR.find(function (r) { return r.v === item.recur; }) || {}).label }));
      if (item.listId != null && p.listId == null) {
        var ln = R().listName(item.listId);
        if (ln) meta.push(el("span", { text: ln }));
      }
      (item.tags || []).forEach(function (t) {
        if (p.tag === t) return;
        meta.push(el("span", { class: "k-rem-tagtext", text: "#" + t }));
      });
      if ((item.alerts || []).length) meta.push(el("span", { text: "🔔 " + item.alerts.length }));
      if (subs.length) meta.push(el("span", { class: "k-mono", text: doneSubs + "/" + subs.length }));
      if (item.notes) meta.push(el("span", { text: "note" }));

      var body = el("button", { type: "button", class: "k-rem-row-body", "data-ui": "rem.open",
        "aria-label": item.title + (dueTxt ? ", " + dueTxt : ""), "aria-expanded": String(selectedId === item.id),
        onclick: function () { select(item.id); } }, [
        el("span", { class: "k-rem-title", text: item.title }),
        meta.length ? el("span", { class: "k-rem-meta" }, meta.reduce(function (acc, m, i) {
          if (i) acc.push(el("span", { "aria-hidden": "true", text: "·" }));
          acc.push(m);
          return acc;
        }, [])) : null
      ].filter(Boolean));

      node.appendChild(cb);
      node.appendChild(body);
      if (item.priority) node.appendChild(el("span", { class: "k-chip", "data-tone": PRIO_TONE[item.priority] || null, text: R().PRIORITIES[item.priority].label }));
      if (overdue && !item.done) node.appendChild(el("button", { type: "button", class: "k-btn k-btn--quiet k-btn--sm", "data-ui": "rem.tomorrow",
        text: "Tomorrow", "aria-label": "Tomorrow: move “" + item.title + "” to tomorrow",
        onclick: function () {
          var prev = { due: item.due || null, dueTime: item.dueTime || null };
          R().update(item.id, { due: KOS.srs.addDays(KOS.srs.todayISO(), 1), dueTime: item.dueTime || null });
          KOS.ui.toast(item.title + " · moved to tomorrow", false, { label: "Undo", run: function () { R().update(item.id, prev); draw(); } });
          draw();
        } }));
      node.appendChild(el("button", { type: "button", class: "k-iconbtn k-iconbtn--sm k-rem-del", "data-ui": "rem.delete", text: "✕", "aria-label": "Delete “" + item.title + "”",
        onclick: function () {
          KOS.ui.confirm({ title: "Delete this reminder?", body: "“" + item.title + "” and its sub-tasks.", danger: true, confirm: "Delete" },
            function () { R().remove(item.id); if (selectedId === item.id) selectedId = null; draw(); });
        } }));
      return node;
    }
    function openInspSheet() {
      if (selectedId != null && R().get(selectedId) && compactInsp.matches && !inspSheet) {
        inspSheet = toSheet({ node: insp, eyebrow: "Reminders", title: "Reminder", slot: "rem-detail", tall: true, query: compactInsp,
          onClose: function () { inspSheet = null; if (selectedId != null) { selectedId = null; renderList(); renderInsp(); } } });
      }
    }
    function select(id) {
      selectedId = id; renderList(); renderInsp();
      openInspSheet();
    }

    function closeInsp() {
      var prevId = selectedId;
      selectedId = null; renderList(); renderInsp();
      if (prevId != null) {
        var btn = listHolder.querySelector("[data-ui~='rem.row'][data-id='" + prevId + "'] [data-ui~='rem.open']");
        if (btn) btn.focus();
      }
    }
    insp.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || e.defaultPrevented || selectedId == null || inspSheet) return;
      var openAlerts = insp.querySelector("[data-ui~='rem.alerts'][open]");
      if (openAlerts) { openAlerts.open = false; alertsOpen = false; e.preventDefault(); return; }
      e.preventDefault();
      closeInsp();
    });
    /* ---------------- the detail panel ---------------- */
    function field(label, control, wide) {
      return el("label", { class: "k-field" + (wide ? " k-rem-wide" : ""), "data-ui": "ui.field" }, [el("span", { class: "k-field-label", text: label }), control]);
    }
    function renderInsp() {
      insp.innerHTML = "";
      var item = selectedId != null ? R().get(selectedId) : null;
      KOS.ui.state(grid, "insp-open", !!item);
      KOS.ui.state(insp, "empty", !item);
      if (!item && inspSheet) { var sh = inspSheet; inspSheet = null; sh.close(); }
      if (!item) {
        insp.appendChild(KOS.ui.emptyState({ mark: "祝", compact: true,
          body: "Select a reminder to edit its date, priority, list, tags, notes, sub-tasks, repeat and alerts." }));
        return;
      }

      function commit(patch) {
        R().update(item.id, patch);
        renderSide(); renderList(); renderInsp();
      }

      var titleIn = el("textarea", { class: "k-rem-i-title", rows: "2", maxlength: "300",
        onkeydown: function (e) { if (e.key === "Enter") { e.preventDefault(); titleIn.blur(); } } });
      titleIn.value = item.title;
      titleIn.addEventListener("change", function () {
        if (!titleIn.value.trim()) { titleIn.value = item.title; KOS.ui.toast("A reminder needs some text.", true); return; }
        commit({ title: titleIn.value });
      });

      var dateIn = el("input", { type: "date", class: "k-input" });
      dateIn.value = item.due || "";
      var timeIn = el("input", { type: "time", class: "k-input" });
      timeIn.value = item.dueTime || "";
      timeIn.disabled = !item.due;
      dateIn.addEventListener("change", function () { commit({ due: dateIn.value || null, dueTime: dateIn.value ? item.dueTime : null }); });
      timeIn.addEventListener("change", function () { commit({ dueTime: timeIn.value || null }); });

      var prio = el("select", { class: "k-input" }, R().PRIORITIES.map(function (x) {
        return el("option", { value: String(x.v), text: x.label });
      }));
      prio.value = String(item.priority);
      prio.addEventListener("change", function () { commit({ priority: prio.value }); });

      var listSel = el("select", { class: "k-input" }, [el("option", { value: "", text: "No list" })].concat(
        R().lists().map(function (l) { return el("option", { value: String(l.id), text: l.name }); })));
      listSel.value = item.listId != null ? String(item.listId) : "";
      listSel.addEventListener("change", function () { commit({ listId: KOS.store.idOf(listSel.value) }); });

      var tagIn = el("input", { type: "text", class: "k-input", placeholder: "urgent, admin" });
      tagIn.value = (item.tags || []).join(", ");
      tagIn.addEventListener("change", function () { commit({ tags: tagIn.value.split(",") }); });

      var recurSel = el("select", { class: "k-input" }, R().RECUR.map(function (r) {
        return el("option", { value: r.v, text: r.v ? r.label : "Does not repeat" });
      }));
      recurSel.value = item.recur || "";
      recurSel.disabled = !item.due;
      recurSel.addEventListener("change", function () { commit({ recur: recurSel.value || null }); });

      var notesIn = el("textarea", { class: "k-input", rows: "3", placeholder: "Notes…" });
      notesIn.value = item.notes || "";
      notesIn.addEventListener("change", function () { commit({ notes: notesIn.value }); });

      /* alerts — a dropdown beside Repeat (review A: a row of eight pills).
         A reminder may carry several offsets, so the menu is a checklist;
         it only means something once a date exists */
      var ALERTS = R().ALERTS;
      function alertSummary() {
        var on = ALERTS.filter(function (a) { return (item.alerts || []).indexOf(a.v) !== -1; });
        return !item.due ? "Needs a date" : !on.length ? "None" : on.length === 1 ? on[0].label : on[0].label + " +" + (on.length - 1);
      }
      var alertBox = el("details", { class: "k-rem-alerts", "data-ui": "rem.alerts" });
      var alertSum = el("summary", { class: "k-input k-rem-alerts-sum", text: alertSummary() });
      alertBox.appendChild(alertSum);
      if (!item.due) KOS.ui.state(alertBox, "disabled", true);
      var alertList = el("div", { class: "k-rem-alerts-pop", role: "group", "aria-label": "Alerts" });
      ALERTS.forEach(function (a) {
        var cb = el("input", { type: "checkbox", class: "k-box", "data-ui": "rem.alert" });
        cb.checked = (item.alerts || []).indexOf(a.v) !== -1;
        cb.disabled = !item.due;
        cb.addEventListener("change", function () {
          var next = (item.alerts || []).slice();
          var i = next.indexOf(a.v);
          if (cb.checked && i === -1) next.push(a.v);
          if (!cb.checked && i !== -1) next.splice(i, 1);
          commit({ alerts: next });
        });
        alertList.appendChild(el("label", { class: "k-rem-alerts-opt" }, [cb, el("span", { text: a.label })]));
      });
      alertBox.appendChild(alertList);
      if (alertsOpen && item.due) alertBox.open = true;
      alertBox.addEventListener("toggle", function () { alertsOpen = alertBox.open; });
      alertSum.addEventListener("click", function (e) { if (!item.due) e.preventDefault(); });

      /* sub-tasks */
      var subWrap = el("div", { class: "k-rem-subs" });
      (item.subs || []).forEach(function (s) {
        var sub = el("div", { class: "k-rem-sub" }, [
          el("button", { type: "button", class: "k-rem-box", "aria-pressed": String(!!s.done),
            "aria-label": (s.done ? "Untick " : "Tick ") + s.text,
            onclick: function () { R().subToggle(item.id, s.id, !s.done); renderList(); renderInsp(); } },
            [el("span", { class: "k-rem-box-mark", "aria-hidden": "true", text: s.done ? "✓" : "" })]),
          el("span", { class: "k-rem-sub-t", text: s.text }),
          el("button", { type: "button", class: "k-iconbtn k-iconbtn--sm", text: "✕", "aria-label": "Delete sub-task",
            onclick: function () { R().subRemove(item.id, s.id); renderList(); renderInsp(); } })
        ]);
        if (s.done) KOS.ui.state(sub, "done", true);
        subWrap.appendChild(sub);
      });
      var subIn = el("input", { type: "text", class: "k-rem-sub-in", placeholder: "+ Add a sub-task…", "aria-label": "Add a sub-task",
        onkeydown: function (e) {
          if (e.key === "Enter" && subIn.value.trim()) {
            R().subAdd(item.id, subIn.value.trim()); renderList(); renderInsp();
            var again = insp.querySelector(".k-rem-sub-in");
            if (again) again.focus();
          }
        } });
      subWrap.appendChild(subIn);

      var rw = R().rewardState(item);
      var rewardNote = item.done ? null : el("p", { class: "k-rem-hint", text:
        rw.pays ? "Completing this pays the usual small trickle."
          : rw.reason === "daily-cap" ? "Today's reward cap is reached (" + R().REWARD_CAP + ") — completing still works, it just doesn't pay."
          : "Already paid for this one today — completing again doesn't pay." });

      var check = el("button", { type: "button", class: "k-rem-check", "data-ui": "rem.check", "aria-pressed": String(!!item.done),
        "aria-label": item.done ? "Mark “" + item.title + "” not done" : "Complete “" + item.title + "”",
        onclick: function () { tickItem(item.id, !item.done, draw); } }, [el("span", { class: "k-rem-check-dot", "aria-hidden": "true", text: item.done ? "✓" : "" })]);
      if (item.priority === 3 && !item.done) KOS.ui.state(check, "urgent", true);

      var actRow = null;
      if (!item.done) {
        var day = KOS.routines && KOS.routines.routineDay ? KOS.routines.routineDay() : KOS.srs.todayISO();
        var free = KOS.today && KOS.today.build ? (KOS.today.build(day).free || []) : [];
        var itemId = item.id;
        var refreshInsp = function () { if (insp.isConnected && selectedId === itemId) renderInsp(); };
        var placeBtn = KOS.reviewSheet && KOS.reviewSheet.placeControl
          ? KOS.reviewSheet.placeControl({ title: item.title, ref: { kind: "reminder", id: item.id } }, free,
              { day: day, onChange: refreshInsp, hook: "rem.place", placedHook: "rem.placed" })
          : null;
        var focusBtn = el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "rem.focus", text: "Focus on this",
          onclick: function () {
            if (inspSheet) { var sh = inspSheet; inspSheet = null; sh.close(); }
            KOS.show("focus", { objective: item.title });
          } });
        actRow = el("div", { class: "k-cluster k-rem-i-foot", "data-ui": "rem.insp-actions" }, [placeBtn, focusBtn].filter(Boolean));
      }

      insp.appendChild(el("div", { class: "k-rem-insp-head" }, [
        el("h2", { class: "k-kicker", text: "Reminder" }),
        el("button", { type: "button", class: "k-iconbtn k-iconbtn--sm", text: "✕", "aria-label": "Close detail",
          onclick: closeInsp })
      ]));
      insp.appendChild(el("div", { class: "k-rem-insp-body", "data-ui": "rem.insp-body" }, [
        el("div", { class: "k-rem-i-top" }, [check,
          el("label", { class: "k-field", "data-ui": "ui.field" }, [el("span", { class: "sr-only", text: "Reminder" }), titleIn])]),
        el("div", { class: "k-rem-fields" }, [
          field("Due date", dateIn), field("Time", timeIn),
          field("List", listSel), field("Priority", prio),
          field("Repeat", recurSel),
          el("div", { class: "k-field", "data-ui": "ui.field" }, [el("span", { class: "k-field-label", text: "Alerts" }), alertBox])
        ]),
        field("Tags (comma separated)", tagIn),
        field("Notes", notesIn),
        el("section", { class: "k-rem-block", "data-ui": "rem.i-block" }, [el("h3", { class: "k-field-label", text: "Sub-tasks" }), subWrap]),
        rewardNote,
        actRow,
        el("div", { class: "k-cluster k-rem-i-foot" }, [
          el("button", { type: "button", class: "k-btn k-btn--sm", text: item.done ? "↺ Mark not done" : "✓ Complete",
            onclick: function () { tickItem(item.id, !item.done, draw); } }),
          el("button", { type: "button", class: "k-btn k-btn--sm k-btn--danger", text: "Delete", onclick: function () {
            KOS.ui.confirm({ title: "Delete this reminder?", body: "“" + item.title + "” and its sub-tasks.", danger: true, confirm: "Delete" },
              function () { R().remove(item.id); selectedId = null; draw(); });
          } })
        ])
      ].filter(Boolean)));
    }

    function draw() { renderSide(); renderMid(); renderInsp(); }
    draw();
    if (arg && arg.id != null) openInspSheet();
  };

})();
