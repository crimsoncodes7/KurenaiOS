/* Kurenai OS — modules/connections.js · KOS.views.connections
   Settings › Connections (roadmap 5.15, docs/integrations-plan.md §6):
   Google Calendar, Google Tasks and Todoist.

     · Google: connect (one sign-in for Calendar and Tasks), two-way with
       the primary calendar, the one-way "KurenaiOS" calendar and what it
       carries, Google Tasks on or off, Sync now, the last cycle;
     · Todoist: connect, Sync now, the last cycle;
     · Reminders lists: each list (and the reminders with no list) linked
       to one Todoist project or one Google Tasks list, or to nothing;
     · "Needs a look", on a connected provider's card and only when there is
       something in it (KOS.ext.look): each change it refused, with why and
       "Try again", and the reminders still on one task twice (no backup
       could be verified for the automatic join), with "Join duplicates".

   The page only READS when drawn (KOS.ext.view, the kv); every change
   is a click. Titles are shown here and logged nowhere.                 */
(function () {
  "use strict";
  window.KOS = window.KOS || {};
  function el() { return KOS.ui.el.apply(null, arguments); }
  function X() { return KOS.ext; }
  function ago(ts) {
    if (!ts) return "";
    var m = Math.round((Date.now() - ts) / 60000);
    return m < 1 ? "just now" : m < 60 ? m + " min ago" : m < 1440 ? Math.round(m / 60) + " h ago" : Math.round(m / 1440) + " d ago";
  }
  function summary(st, twins) {
    if (!st) return "Not synced on this device yet.";
    if (!st.ok) return "Last try " + ago(st.at) + ": " + (st.why || "it didn't finish.");
    var c = st.counts || {}, n = { in: 0, out: 0 };
    Object.keys(c).forEach(function (k) { var x = c[k] || {}; n.in += (x.pulled || 0); n.out += (x.pushed || 0) + (x.created || 0) + (x.deleted || 0) + (x.exported || 0) + (x.unexported || 0); });
    /* DI-12, DI-08: what the provider would not take, and what lost its
       link because its copy there could not be found */
    var refused = 0, why = "", unlinked = 0, folded = 0, foldHeld = 0;
    Object.keys(c).forEach(function (k) { var x = c[k] || {}; refused += x.refused || 0; unlinked += x.unlinked || 0; folded += x.folded || 0; foldHeld += x.foldHeld || 0; if (!why && x.refusedWhy) why = x.refusedWhy; });
    if (!twins) foldHeld = 0;                          // joined since, by hand or from another device
    return "Synced " + ago(st.at) + (n.in || n.out ? " · " + [n.in ? n.in + " in" : null, n.out ? n.out + " out" : null].filter(Boolean).join(", ") : " · nothing new") +
      (refused ? " · " + refused + (refused === 1 ? " change" : " changes") + " refused" + (why ? " (" + why + ")" : "") : "") +
      (unlinked ? " · " + unlinked + " unlinked (not found there; kept here)" : "") +
      (folded ? " · " + folded + (folded === 1 ? " duplicate" : " duplicates") + " joined (a backup was taken first)" : "") +
      (foldHeld ? " · " + foldHeld + (foldHeld === 1 ? " duplicate" : " duplicates") + " left as they are (no backup could be verified)" : "");
  }

  /* the service a row is about, and its answer in plain words */
  var FROM = { todoist: "Todoist", tasks: "Google Tasks", calendar: "Google Calendar" };
  var SERVICE = { todoist: "todoist", tasks: "gtasks" };
  function whyLine(r) {
    var w = String(r.why || "").trim(), n = FROM[r.from];
    if (!w || / refused it$/.test(w)) return n + " refused it and gave no reason.";
    if (/^this Google account/.test(w)) return n + ": " + w + ".";
    return n + " said: “" + w.replace(/[.\s]+$/, "") + "”.";
  }
  function rowTitle(r) {
    if (r.kind !== "deletion") return r.title || "Untitled";
    return r.title ? "Delete “" + r.title + "”" : "Delete " + (r.what === "event" ? "an event" : "a reminder") + " there";
  }
  function openRecord(r) {
    /* found by uid at the press: a merge may have given its id to another record */
    function mine(list) { return list.filter(function (x) { return x.uid === r.uid; })[0]; }
    if (r.kind === "reminder") { var it = mine(KOS.reminders.all()); KOS.show("reminders", it ? { id: it.id, section: "all" } : undefined); return; }
    var ev = mine(KOS.store.state.calendar.events);
    KOS.show("calendar");
    if (ev && KOS.calendar.eventDetail) KOS.calendar.eventDetail(ev, ev.date, function () {});
  }
  var SHOW = 5;

  KOS.views.connections = function (main) {
    KOS.shell.tree("none");
    main.appendChild(KOS.ui.pageHeader({ kicker: "Settings · 繋", title: "Connections", sub: "Google Calendar, Google Tasks and Todoist, kept in step with Calendar and Reminders." }));
    var grid = el("div", { class: "k-st-grid", "data-ui": "cx.page" });
    main.appendChild(grid);
    var busy = {}, gen = 0;
    /* kept for the visit, through the redraw a finished sync asks for:
       "Show all" pressed (all["<provider>.<list>"]), and the card whose
       button was pressed, so the keyboard lands back in it */
    var memo = KOS.view.memo("cx", function () { return { all: {}, back: null }; }), all = memo.all;

    function card(title, hook, kids) {
      return el("section", { class: "k-card k-st-card", "data-ui": "cx." + hook, "aria-label": title }, [el("div", { class: "k-card-title", text: title })].concat(kids || []));
    }
    function sw(label, hook, checked, onchange, disabled) {
      var box = el("input", { type: "checkbox", class: "k-switch", "data-ui": "cx." + hook, "aria-label": label });
      box.checked = !!checked;
      box.disabled = !!disabled;
      box.addEventListener("change", function () { onchange(box.checked); });
      return el("label", { class: "k-card-row k-cx-toggle" }, [el("span", { class: "k-cx-toggle-t", text: label }), box]);
    }
    function setting(fn) {
      return function (v) { fn(X().S(), v); KOS.store.save(); X().noteLocal("settings"); paint(); };
    }
    function btn(text, hook, onclick, primary, disabled) {
      return el("button", { type: "button", class: "k-btn k-btn--sm" + (primary ? " k-btn--primary" : ""), "data-ui": "cx." + hook, text: text, disabled: disabled ? "" : null, onclick: onclick });
    }
    function connectBtn(p, on) {
      if (on) return btn("Disconnect", p + "-disconnect", function () {
        KOS.ui.confirm({ title: "Disconnect " + X().NAME[p] + "?", body: "Nothing is deleted on either side. Linked records keep their links, so connecting again carries on.", confirm: "Disconnect", danger: true, mark: "繋" }, function () {
          X().disconnect(p).then(function () { KOS.ui.toast(X().NAME[p] + " disconnected."); paint(); });
        });
      });
      return btn("Connect " + X().NAME[p], p + "-connect", function () {
        X().connect(p).then(function (r) { if (!r.ok) KOS.ui.toast(r.why, true); });
      }, true);
    }
    /* one cycle, asked for by a button; `said(r)` words a cycle that
       finished (or a promise of the words) */
    function syncNow(p, said) {
      busy[p] = true; repaint();
      var again = KOS.view.redrawIfStill();
      return X().syncProvider(p, "button").then(function (r) {
        return Promise.resolve(r.waiting || !r.ok || r.busy || !said ? null : said(r)).then(function (words) {
          busy[p] = false;
          KOS.ui.toast(words ? words.text : r.waiting || r.busy ? (r.busy ? "Another tab is syncing" : "Another device is syncing") + "; this one goes next." : r.ok ? X().NAME[p] + " is in step." : r.why || "It didn't finish.", words ? words.bad : !r.ok);
          again();
        });
      });
    }
    function syncBtn(p, on) {
      return btn(busy[p] ? "Syncing…" : "Sync now", p + "-sync", function () { syncNow(p); }, false, !on || busy[p]);
    }
    /* the status line and "Needs a look": both read, both filled in place */
    function live(p, line, host) {
      var g = gen;
      Promise.all([X().status(p), X().look(p)]).then(function (a) {
        if (g !== gen || !document.body.contains(grid)) return;
        line.textContent = summary(a[0], a[1].twins.length);
        KOS.view.keepFocus(function () { needsLook(p, a[1], host); });
        if (memo.back !== p || busy[p]) return;
        memo.back = null;
        var to = host.querySelector("button") || grid.querySelector("[data-ui~='cx." + p + "-sync']");
        if (to && (!document.activeElement || document.activeElement.contains(grid))) to.focus({ preventScroll: true });
      });
    }
    /* the first five, then all of them */
    function rows(p, list, hook, make) {
      var k = p + "." + hook, open = all[k] || list.length <= SHOW;
      return [el("ul", { class: "k-cx-links", "data-ui": "cx." + hook }, (open ? list : list.slice(0, SHOW)).map(make)),
        open ? null : el("button", { type: "button", class: "k-btn k-btn--sm k-cx-all", "data-ui": "cx." + hook + "-all", text: "Show all " + list.length, onclick: function () { all[k] = true; memo.back = p; repaint(); } })];
    }
    function needsLook(p, o, host) {
      host.innerHTML = "";
      host.hidden = !(o.refused.length || o.twins.length);
      if (host.hidden) return;
      var kids = [el("h3", { class: "k-kicker", text: "Needs a look" })];
      if (o.refused.length) kids = kids.concat(rows(p, o.refused, "refused", function (r) {
        var t = rowTitle(r);
        return el("li", { class: "k-cx-link k-cx-look-row", "data-key": r.key }, [
          el("div", { class: "k-cx-look-t" }, [
            r.kind === "deletion" ? el("span", { class: "k-cx-look-name", text: t }) :
              el("button", { type: "button", class: "k-cx-look-name", "data-ui": "cx.refused-open", "aria-label": "Open " + t, text: t, onclick: function () { openRecord(r); } }),
            el("span", { class: "k-st-note", "data-ui": "cx.refused-why", text: whyLine(r) })]),
          el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "cx.refused-retry", "aria-label": "Try again: " + t, text: "Try again", disabled: busy[p] ? "" : null, onclick: function () { tryAgain(p, r); } })
        ]);
      }));
      if (o.twins.length) {
        var n = o.twins.reduce(function (a, t) { return a + t.n - 1; }, 0);
        kids.push(el("p", { class: "k-st-note", text: "Here more than once for the same task. Joining them needs a verified backup first." }));
        kids = kids.concat(rows(p, o.twins, "twins", function (t) {
          return el("li", { class: "k-cx-link" }, [el("span", { class: "k-cx-link-t", text: t.title || "Untitled" }), el("span", { class: "k-st-note", text: t.n + " copies" })]);
        }));
        kids.push(el("div", { class: "k-cx-look-foot" }, [btn("Join duplicates", "twins-join", function () { joinTwins(p, o.twins, n); }, false, busy[p])]));
      }
      kids.forEach(function (k) { if (k) host.appendChild(k); });
    }
    function tryAgain(p, r) {
      memo.back = p;
      if (SERVICE[r.from]) KOS.extTasks.retry(SERVICE[r.from], r);
      syncNow(p, function (res) {
        var id = r.kind === "deletion" ? r.id : r.uid, c = (res.counts || {})[r.from] || {};
        if ((c.waitingItems || []).some(function (x) { return x.kind === r.kind && x.id === id; })) return { text: FROM[r.from] + " didn't take it this time. It is tried again at the next sync.", bad: true };
        return X().look(p).then(function (o) {
          var still = o.refused.filter(function (x) { return x.key === r.key && x.from === r.from; })[0];
          return still ? { text: "Refused again. " + whyLine(still), bad: true } : { text: "Sent." };
        });
      });
    }
    function joinTwins(p, twins, n) {
      var from = {};
      twins.forEach(function (t) { from[t.from] = true; });
      KOS.ui.confirm({ title: "Join " + n + (n === 1 ? " duplicate?" : " duplicates?"), mark: "繋", confirm: "Join duplicates",
        body: "A backup is taken first, and if it can't be verified nothing changes. One reminder of each is kept: it takes what it has none of (date, repeat, priority) from the other, and keeps both's notes, tags, alerts and sub-tasks. Nothing is deleted in " + X().NAME[p] + "."
      }, function () {
        busy[p] = true; memo.back = p; repaint();
        var again = KOS.view.redrawIfStill(), held = 0;
        Object.keys(from).reduce(function (chain, f) {
          return chain.then(function (a) { var c = {}; return KOS.extTasks.foldTwins(SERVICE[f], c).then(function (x) { held += c.foldHeld || 0; return a + x; }); });
        }, Promise.resolve(0)).then(function (done) {
          busy[p] = false;
          KOS.ui.toast(done ? done + (done === 1 ? " duplicate joined." : " duplicates joined.") + " A backup was taken first." + (held ? " " + held + " left: no backup could be verified for " + (held === 1 ? "it." : "them.") : "") :
            held ? "No backup could be verified, so nothing was joined." : "They were already joined.", held > 0);
          again();
        });
      });
    }
    function repaint() { KOS.view.keepFocus(paint); }

    function paint() {
      gen++;
      grid.innerHTML = "";
      var looks = { google: el("div", { class: "k-cx-look", "data-ui": "cx.google-look", role: "group", "aria-label": "Google: needs a look", hidden: "" }),
        todoist: el("div", { class: "k-cx-look", "data-ui": "cx.todoist-look", role: "group", "aria-label": "Todoist: needs a look", hidden: "" }) };
      function statusLine(p, node) { live(p, node, looks[p]); return node; }
      var v = X().view(), why = X().blocked();
      if (why) grid.appendChild(card("Before you connect", "blocked", [
        el("p", { class: "k-st-note", text: why === "file" ? "Open KurenaiOS from its web address: a sign-in can't come back to a file." : "Connections go through your cloud account, so sign in to cloud sync first." }),
        why === "signed-out" ? el("div", { class: "k-cx-btns" }, [btn("Open Backup & cloud", "cloud", function () { KOS.show("data"); }, true)]) : null
      ].filter(Boolean)));

      /* Google */
      var g = v.google;
      grid.appendChild(card("Google", "google", [
        el("p", { class: "k-st-big", "data-ui": "cx.google-who", text: g.on ? "Connected" + (g.account ? " as " + g.account : "") : "Not connected" }),
        g.on ? statusLine("google", el("p", { class: "k-st-note", "data-ui": "cx.google-status", text: "…" })) : el("p", { class: "k-st-note", text: "One sign-in for Calendar and Tasks." }),
        g.on ? looks.google : null,
        g.on ? sw("Two-way with my primary Google calendar", "google-cal", g.cal, setting(function (e, x) { e.google.cal = x; })) : null,
        g.on ? sw("Send deadlines, plan milestones and bills to a “KurenaiOS” calendar", "google-export", g.export.on, setting(function (e, x) { e.google.export.on = x; })) : null,
        g.on && g.export.on ? el("div", { class: "k-cx-kinds", "data-ui": "cx.google-kinds" }, [
          ["exams", "Exams and deadlines"], ["assignments", "Assignments due"], ["startby", "Start-by dates"],
          ["pacing", "Class milestones"], ["money", "Bills (no amounts)"], ["goals", "Goal deadlines"]
        ].map(function (k) {
          var box = el("input", { type: "checkbox", "data-ui": "cx.google-kind", "aria-label": k[1] });
          box.checked = g.export[k[0]] !== false;
          box.addEventListener("change", setting(function (e) { e.google.export[k[0]] = box.checked; }));
          return el("label", { class: "k-cx-kind" }, [box, el("span", { text: k[1] })]);
        })) : null,
        g.on ? sw("Google Tasks for Reminders", "google-tasks", g.tasks, setting(function (e, x) { e.google.tasks = x; })) : null,
        g.on ? null : el("ul", { class: "k-cx-facts" }, [
          "Your events two-way with your primary Google calendar",
          "Deadlines, plan milestones and bills in a “KurenaiOS” calendar",
          "Google Tasks for Reminders, if you want it"
        ].map(function (t) { return el("li", { text: t }); })),
        el("div", { class: "k-cx-btns" }, [connectBtn("google", g.on), syncBtn("google", g.on)])
      ].filter(Boolean)));

      /* Todoist */
      var t = v.todoist;
      grid.appendChild(card("Todoist", "todoist", [
        el("p", { class: "k-st-big", "data-ui": "cx.todoist-who", text: t.on ? "Connected" + (t.account ? " as " + t.account : "") : "Not connected" }),
        t.on ? statusLine("todoist", el("p", { class: "k-st-note", "data-ui": "cx.todoist-status", text: "…" })) : el("p", { class: "k-st-note", text: "Reminders lists linked to Todoist projects." }),
        t.on ? looks.todoist : null,
        el("ul", { class: "k-cx-facts" }, [
          "Title, notes, due date and time, and repeats",
          "Priority, labels and sub-tasks",
          "Ticked in Todoist counts as today's activity, without XP or gold"
        ].map(function (x) { return el("li", { text: x }); })),
        el("div", { class: "k-cx-btns" }, [connectBtn("todoist", t.on), syncBtn("todoist", t.on)])
      ].filter(Boolean)));

      /* Reminders lists */
      var linkCard = card("Reminders lists", "lists", [el("p", { class: "k-st-note", text: "Each list goes to one Todoist project or one Google Tasks list. Moving a reminder out of a linked list only unlinks it: its task stays there, and nothing is deleted." })]);
      linkCard.classList.add("k-cx-wide");
      grid.appendChild(linkCard);
      var services = [];
      if (t.on) services.push("todoist");
      if (g.on && g.tasks) services.push("gtasks");
      if (!services.length) { linkCard.appendChild(el("p", { class: "k-st-note", text: "Connect Todoist, or turn on Google Tasks, to link a list." })); return; }
      Promise.all([X().kv(X().key("todoist.lists")), X().kv(X().key("google.tasklists"))]).then(function (a) {
        var remote = { todoist: a[0] || [], gtasks: a[1] || [] };
        var rows = [{ id: null, name: "No list" }].concat(KOS.reminders.lists());
        var ul = el("ul", { class: "k-cx-links", "data-ui": "cx.links" });
        rows.forEach(function (l) {
          var cur = KOS.extTasks.linkOfList(l.id);
          var sel = el("select", { class: "k-pill-select", "data-ui": "cx.link", "aria-label": "Link " + l.name + " to" });
          sel.appendChild(el("option", { value: "", text: "Not linked" }));
          services.forEach(function (p) {
            var opts = remote[p].slice();
            if (cur && cur.p === p && !opts.some(function (o) { return String(o.id) === String(cur.id); })) opts.push({ id: cur.id, name: cur.name || "(linked)" });
            if (!opts.length) return;
            var grp = el("optgroup", { label: KOS.extTasks.LABEL[p] });
            opts.forEach(function (o) { grp.appendChild(el("option", { value: p + "|" + o.id, text: o.name })); });
            sel.appendChild(grp);
          });
          sel.value = cur ? cur.p + "|" + cur.id : "";
          sel.addEventListener("change", function () {
            if (!sel.value) { KOS.extTasks.link(l.id, null, null); paint(); return; }
            var i = sel.value.indexOf("|"), p = sel.value.slice(0, i), id = sel.value.slice(i + 1);
            var o = remote[p].filter(function (x) { return String(x.id) === id; })[0] || { id: id, name: "" };
            KOS.extTasks.link(l.id, p, o);
            KOS.ui.toast(l.name + " → " + KOS.extTasks.LABEL[p] + ": " + o.name + ". It syncs in a moment.");
            paint();
          });
          ul.appendChild(el("li", { class: "k-cx-link" }, [el("span", { class: "k-cx-link-t", text: l.name }), sel]));
        });
        linkCard.appendChild(ul);
        linkCard.appendChild(el("div", { class: "k-cx-btns" }, services.map(function (p) {
          return btn("Load " + KOS.extTasks.LABEL[p] + " lists", "load-" + p, function () {
            KOS.extTasks.remoteLists(p).then(function (r) { if (!r.ok) KOS.ui.toast(r.why, true); else paint(); });
          });
        })));
      });
    }
    paint();
    current = { grid: grid, paint: paint };
  };
  /* one listener for the page's whole life: a sync or sign-in redraws it */
  var current = null, queued = false;
  if (KOS.ext) KOS.ext.onChange(function () {
    if (queued || !current || !document.body.contains(current.grid)) return;
    queued = true;
    setTimeout(function () { queued = false; if (current && document.body.contains(current.grid)) KOS.view.keepFocus(current.paint); }, 50);
  });
})();
