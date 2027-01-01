(function () {
  "use strict";
  var el = KOS.ui.el;
  var A = function () { return KOS.assignments; };

  function prefs() {
    var u = KOS.store.state.ui;
    u.assignments = u.assignments || { subject: "", status: "", due: "", sort: "due" };
    return u.assignments;
  }
  function subjName(sid) {
    return (sid && KOS.subjects.name(sid)) || "No subject";
  }
  function shortSubj(sid) {
    return (sid && KOS.subjects.short(sid)) || "No subject";
  }
  function fmtDue(a) {
    if (!a.due) return "No deadline";
    var t = KOS.srs.todayISO();
    var lbl;
    if (a.due === t) lbl = "Today";
    else if (a.due === KOS.srs.addDays(t, 1)) lbl = "Tomorrow";
    else {
      var p = a.due.split("-");
      lbl = new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
    }
    return lbl + (a.dueTime ? " · " + a.dueTime : "");
  }
  function fmtMins(m) {
    if (!m) return "—";
    var h = Math.floor(m / 60), r = m % 60;
    return h ? h + "h" + (r ? " " + r + "m" : "") : r + "m";
  }
  function relDue(iso, opts) {
    opts = opts || {};
    if (!iso) return opts.empty !== undefined ? opts.empty : "No deadline";
    var t = KOS.srs.todayISO(), d = KOS.srs.daysBetween(t, iso), tm = opts.time ? " · " + opts.time : "";
    if (opts.late != null ? opts.late : d < 0) {
      if (d >= 0) return opts.time ? "Overdue · since " + opts.time : "Late today";
      var n = -d; return n + (n === 1 ? " day overdue" : " days overdue");
    }
    if (d === 0) return "due today" + tm;
    if (d === 1) return "due tomorrow" + tm;
    if (d < 7) return "due in " + d + " days";
    return "due " + fmtDue({ due: iso, dueTime: opts.time });
  }
  function dueLine(a) {
    if (!a.due) return { text: "No deadline", late: false };
    var d = KOS.srs.daysBetween(KOS.srs.todayISO(), a.due), late = A().isOverdue(a);
    return { text: relDue(a.due, { time: a.dueTime, late: late }), late: late, soon: !late && (d === 0 || d === 1) };
  }
  function statusChip(a) {
    var s = A().STATUSES.find(function (x) { return x.v === a.status; }) || A().STATUSES[0];
    var late = A().isOverdue(a);
    var tone = late ? "danger" : a.status === "inProgress" ? "amber" : a.status === "blocked" ? "red" : (a.status === "complete" || a.status === "submitted") ? "green" : "muted";
    return el("span", { class: "k-chip", "data-ui": "asg.status", "data-tone": tone, text: late ? "Overdue" : s.label });
  }
  function progressBar(a) {
    return el("span", { class: "k-bar k-asg-track", "data-ui": "asg.track", role: "img", "aria-label": a.progress + "% done",
      style: "--p: " + a.progress + "%; --bar-c: " + HUE(a.subject) }, [el("i")]);
  }
  function HUE(sid) { return KOS.subjects.hue(sid); }

  function newBtn(hook) {
    return el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": hook || null, text: "＋ New assignment",
      onclick: function () { editModal(null, function (rec) { if (rec) { selectedId = rec.id; unhide(rec); } KOS.rerender(); }, { subject: prefs().subject }); } });
  }
  /* #332: a filter that would hide what was just saved is cleared, so it
     is on the list and open beside it */
  function unhide(rec) {
    var p = prefs(), was = [p.subject, p.status, p.due].join();
    if (p.subject && rec.subject !== p.subject) p.subject = "";
    if (p.status && rec.status !== p.status) p.status = "";
    if (p.due && !A().query({ due: p.due }).some(function (a) { return a.id === rec.id; })) p.due = "";
    if ([p.subject, p.status, p.due].join() !== was) KOS.store.save();
  }
  function finished(a) { return a.status === "complete" || a.status === "submitted"; }
  /* #333: one press hands it in — what it was, what it paid, and Undo, in
     the words a reminder's tick uses */
  function handIn(id, after, status) {
    var r = A().finish(id, status);
    if (!r) return null;
    var a = r.entry && KOS.governor && KOS.governor.lastAward ? KOS.governor.lastAward() : null, title = r.rec.title;
    KOS.ui.toast(title + (r.rec.status === "complete" ? " · complete" : " · handed in") + (a && (a.xp || a.gold) ? " · +" + a.xp + " XP · +" + a.gold + " gold" : ""), false,
      { label: "Undo", run: function () { r.undo(); KOS.ui.toast(title + " · undone"); if (after) after(); } });
    if (after) after();
    return r;
  }
  KOS.assignmentHandIn = handIn;
  var selectedId = null;
  KOS.views.assignments = function (main, arg) {
    KOS.shell.tree("none");
    var p = prefs();
    /* the address sets the filter once, on arrival: a redraw keeps the
       reader's own (#332) */
    if (KOS.ui.redrawing) arg = null;
    if (typeof arg === "string") p.subject = arg;
    else if (arg && arg.subject !== undefined) p.subject = arg.subject;
    if (arg && arg.id != null) selectedId = arg.id;

    var sub = el("span");
    var head = KOS.ui.pageHeader({ kicker: "課 · The work queue", title: "Assignments", sub: " ",
      actions: [newBtn()] });
    var subSlot = head.querySelector("[data-ui~='part.board']");
    if (subSlot) { subSlot.textContent = ""; subSlot.appendChild(sub); }

    function pillSelect(label, value, options, onchange) {
      var s = el("select", { class: "k-pill-select", "data-ui": "ui.status-select", "aria-label": label },
        options.map(function (o) { return el("option", { value: o[0], text: o[1] }); }));
      s.value = value;
      s.addEventListener("change", function () { onchange(s.value); KOS.store.save(); refresh(); });
      return s;
    }
    var tools = el("div", { class: "k-asg-tools", "data-ui": "asg.tools" }, [
      pillSelect("Filter by subject", p.subject || "", [["", "All subjects"]].concat(KOS.subjects.ids().map(function (sid) { return [sid, KOS.subjects.name(sid)]; })), function (v) { p.subject = v; }),
      pillSelect("Filter by status", p.status || "", [["", "Any status"]].concat(A().STATUSES.map(function (s) { return [s.v, s.label]; })), function (v) { p.status = v; }),
      pillSelect("Filter by deadline", p.due || "", A().DUE_FILTERS.map(function (d) { return [d.v, d.label]; }), function (v) { p.due = v; }),
      pillSelect("Sort", p.sort || "due", A().SORTS.map(function (s) { return [s.v, "Sort: " + s.label.toLowerCase()]; }), function (v) { p.sort = v; })
    ]);
    var listEl = el("div", { class: "k-asg-list", "data-ui": "asg.list" });
    var panel = el("aside", { class: "k-asg-panel", "data-ui": "asg.detail", "aria-label": "Assignment" });
    var wrap = el("div", { class: "k-asg" }, [
      el("div", { class: "k-asg-col" }, [head, tools, listEl]),
      panel
    ]);
    main.appendChild(wrap);

    function refresh() {
      var any = A().query({}).length > 0;
      tools.hidden = !any;
      panel.hidden = !any;
      KOS.ui.state(wrap, "empty", !any);
      var c = A().counts(p.subject || null);
      var rowsAll = A().query({ subject: p.subject || null, sort: p.sort });
      var week = rowsAll.filter(function (a) { return A().OPEN_STATUSES.indexOf(a.status) !== -1 && a.due && !A().isOverdue(a) && KOS.srs.daysBetween(KOS.srs.todayISO(), a.due) < 7; }).length;
      sub.textContent = [c.overdue ? c.overdue + " overdue" : null, week ? week + " due in the next week" : null].filter(Boolean).join(", ") ||
        (c.open ? c.open + " open, none due this week." : "Nothing open.");
      if (sub.textContent.slice(-1) !== ".") sub.textContent += ".";

      var rows = A().query({ subject: p.subject || null, status: p.status || null, due: p.due || null, sort: p.sort });
      var filtered = !!(p.subject || p.status || p.due);
      listEl.innerHTML = "";
      if (!rows.length) {
        listEl.appendChild(KOS.ui.emptyState({ compact: true, mark: "課",
          body: filtered && any ? "Nothing matches these filters."
            : "No assignments yet. Add the next thing that's due and it appears on the calendar, in your countdowns and on Home.",
          action: !any ? newBtn("asg.empty-new")
            : filtered ? el("button", { type: "button", class: "k-btn", text: "Clear filters", onclick: function () { p.subject = p.status = p.due = ""; KOS.store.save(); KOS.rerender(); } }) : null }));
        selectedId = null;
        paintPanel();
        return;
      }
      var today = KOS.srs.todayISO();
      var groups = [["Overdue", []], ["This week", []], ["Later", []], ["No deadline", []], ["Done", []]];
      rows.forEach(function (a) {
        if (a.status === "complete" || a.status === "submitted") groups[4][1].push(a);
        else if (A().isOverdue(a)) groups[0][1].push(a);
        else if (!a.due) groups[3][1].push(a);
        else if (KOS.srs.daysBetween(today, a.due) < 7) groups[1][1].push(a);
        else groups[2][1].push(a);
      });
      if (selectedId == null || !rows.some(function (a) { return a.id === selectedId; })) {
        var first = groups.filter(function (g) { return g[1].length; })[0];
        selectedId = first ? first[1][0].id : null;
      }
      groups.forEach(function (g, gi) {
        if (!g[1].length) return;
        listEl.appendChild(el("h2", { class: "k-asg-group", "data-state": gi === 0 ? "late" : null, text: g[0] + " · " + g[1].length }));
        g[1].forEach(function (a) { listEl.appendChild(row(a)); });
      });
      paintPanel();
    }

    function row(a) {
      var d = dueLine(a);
      var next = A().nextSubtask(a);
      var done = a.status === "complete" || a.status === "submitted";
      var node = el("div", { class: "k-asg-row", "data-ui": "asg.row", style: "--c: " + HUE(a.subject),
        "data-state": [a.id === selectedId ? "selected" : null, done ? "done" : null].filter(Boolean).join(" ") || null,
        onclick: function (ev) { if (!ev.target.closest("button, select")) select(a.id); } }, [
        el("span", { class: "k-asg-bar", "aria-hidden": "true" }),
        el("div", { class: "k-asg-main" }, [
          el("div", { class: "k-asg-titlerow" }, [
            a.priority ? el("span", { class: "k-asg-prio", "data-ui": "asg.priority", title: A().PRIORITIES[a.priority].label + " priority",
              text: A().PRIORITIES[a.priority].short }) : null,
            el("button", { type: "button", class: "k-asg-title", "data-ui": "asg.title", text: a.title, title: a.title,
              "aria-pressed": String(a.id === selectedId), onclick: function () { select(a.id); } }),
            A().isMajor(a) && !done ? el("span", { class: "k-asg-major", title: "Counts down", text: "◈" }) : null
          ].filter(Boolean)),
          el("div", { class: "k-asg-sub" }, [shortSubj(a.subject) + " · " + A().typeLabel(a.type).replace(" / NEA", "") +
            (next ? " · Next: " + next.text : "")])
        ]),
        el("div", { class: "k-asg-prog" }, [progressBar(a), el("span", { class: "k-mono k-muted", text: a.progress + "%" })]),
        el("span", { class: "k-asg-due", "data-state": done ? null : d.late ? "late" : d.soon ? "soon" : null, text: done ? A().STATUSES.find(function (x) { return x.v === a.status; }).label : d.text }),
        statusChip(a),
        el("button", { type: "button", class: "k-iconbtn k-iconbtn--sm k-asg-open", "aria-label": "Open", title: "Open " + a.title, text: "›",
          onclick: function () { select(a.id); } })
      ].filter(Boolean));
      return node;
    }
    function focusSel() {
      var b = !document.documentElement.hasAttribute("data-scroll-lock") && listEl.isConnected && listEl.querySelector('[data-state~="selected"] [data-ui~="asg.title"]');
      if (b) b.focus({ preventScroll: true });
    }
    function select(id) {
      selectedId = id; refresh();
      if (window.matchMedia && window.matchMedia("(max-width: 1240px)").matches) detailModal(id, function () { refresh(); focusSel(); }, focusSel);
    }
    function paintPanel() {
      panel.innerHTML = "";
      if (selectedId == null || !A().get(selectedId)) {
        panel.appendChild(KOS.ui.emptyState({ compact: true, body: "Select an assignment to see its brief, subtasks and progress." }));
        return;
      }
      detailBody(panel, selectedId, { onChange: refresh, onPick: select, onClose: function () { selectedId = null; paintPanel(); refresh(); } });
    }

    refresh();
  };

  function detailBody(host, id, o) {
    o = o || {};
    var held = A().get(id);
    function rid() { if (held && held.id != null && A().get(held.id) === held) id = held.id; return id; }
    function repaint() {
      var a = A().get(rid());
      host.innerHTML = "";
      if (!a) { if (o.onGone) o.onGone(); return; }
      var d = dueLine(a), fin = finished(a);
      host.appendChild(el("div", { class: "k-asg-dhead" }, [
        el("span", { class: "k-kanji", lang: "ja", "aria-hidden": "true", text: "課" }),
        el("span", { class: "k-kicker", text: "Assignment" }),
        el("span", { class: "k-spacer" }),
        el("button", { type: "button", class: "k-btn k-btn--sm", text: "✎ Edit", onclick: function () {
          if (o.beforeEdit) o.beforeEdit();
          editModal(rid(), function () { repaint(); o.onChange && o.onChange(); });
        } }),
        o.onClose ? el("button", { type: "button", class: "k-iconbtn k-iconbtn--sm", "aria-label": "Close", text: "✕", onclick: o.onClose }) : null
      ].filter(Boolean)));
      host.appendChild(el("div", {}, [
        el("h2", { class: "k-asg-dtitle", text: a.title }),
        el("div", { class: "k-asg-chips" }, [
          el("span", { class: "k-chip", style: "--chip-c: " + HUE(a.subject), text: subjName(a.subject) }),
          el("span", { class: "k-chip", "data-tone": "muted", text: A().typeLabel(a.type) }),
          a.priority ? el("span", { class: "k-chip", "data-tone": "amber", text: "Priority · " + A().PRIORITIES[a.priority].label }) : null,
          A().isMajor(a) && !fin ? el("span", { class: "k-chip", "data-tone": "crimson", text: a.countdown === "pin" ? "◆ pinned" : "◈ counts down" }) : null,
          el("span", { class: "k-chip", "data-tone": d.late ? "danger" : "muted", title: "Deadline: " + fmtDue(a), text: d.late ? d.text : "Deadline · " + fmtDue(a) })
        ].filter(Boolean))
      ]));
      /* #335: finished work counts down to nothing */
      if (a.due && !fin) {
        var major = A().isMajor(a);
        host.appendChild(el("div", { class: "k-cluster k-asg-pin", "data-ui": "asg.pin-row" }, [
          el("span", { class: "k-muted k-rt-small", text: major ? (a.countdown === "pin" ? "In countdowns · pinned" : "In countdowns · derived") : (a.countdown === "hide" ? "Not in countdowns · unpinned" : "Not in countdowns") }),
          el("span", { class: "k-spacer" }),
          el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "asg.pin", text: major ? "Unpin" : "◆ Pin to countdowns", onclick: function () {
            A().pinCountdown(rid(), !major);
            KOS.a11y.announce(major ? "Unpinned from countdowns." : "Pinned to countdowns.");
            repaint(); o.onChange && o.onChange();
          } }),
          (a.workOn || []).length ? el("span", { class: "k-muted k-rt-small", text: "Work on: " + a.workOn.map(function (d0) { return new Date(d0 + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric" }); }).join(", ") }) : null
        ].filter(Boolean)));
      }
      host.appendChild(el("div", { class: "k-asg-stats" }, [
        fin ? stat(a.submittedAt ? "Handed in" : "Finished", handedText(a)) : stat("Progress", a.progress + "%"),
        stat("Estimated", fmtMins(a.estimateMins)),
        stat("Actual", fmtMins(a.actualMins))
      ]));
      if (a.description) host.appendChild(block("Brief", el("p", { class: "k-asg-text", text: a.description })));

      var subs = a.subtasks || [];
      var subWrap = el("div", { class: "k-asg-subs" });
      subs.forEach(function (s, idx) {
        var cb = el("input", { type: "checkbox", class: "k-box", "aria-label": (s.done ? "Untick " : "Tick ") + s.text,
          onchange: function () { A().subToggle(rid(), s.id, cb.checked); repaint(); o.onChange && o.onChange(); } });
        cb.checked = !!s.done;
        subWrap.appendChild(el("div", { class: "k-asg-subtask", "data-state": s.done ? "done" : null }, [
          cb, el("span", { class: "k-asg-subtask-t", text: s.text }),
          el("button", { type: "button", class: "k-asg-x", "aria-label": "Delete subtask", text: "✕",
            onclick: function () {
              var snap = { id: s.id, text: s.text, done: !!s.done };
              A().subRemove(rid(), s.id); repaint(); o.onChange && o.onChange();
              KOS.ui.toast("Subtask deleted · " + snap.text, false, { label: "Undo", run: function () {
                var cur = A().get(rid()); if (!cur) return;
                var list = (cur.subtasks || []).slice();
                if (list.some(function (x) { return x && x.id === snap.id; })) return;
                list.splice(Math.min(idx, list.length), 0, snap);
                A().update(rid(), { subtasks: list, status: cur.status === "notStarted" && snap.done ? "inProgress" : cur.status });
                if (host.isConnected) repaint();
                o.onChange && o.onChange();
              } });
            } })
        ]));
      });
      var subIn = el("input", { type: "text", class: "k-asg-subin", "aria-label": "Add a subtask", placeholder: "+ Add a subtask…",
        onkeydown: function (e) {
          if (e.key === "Enter" && subIn.value.trim()) {
            A().subAdd(rid(), subIn.value.trim()); repaint(); o.onChange && o.onChange();
            /* the redraw replaced the box: keep typing (#339) */
            var again = host.querySelector(".k-asg-subin");
            if (again) again.focus();
          }
        } });
      subWrap.appendChild(subIn);
      host.appendChild(el("section", { class: "k-asg-block", "aria-label": "Subtasks" }, [
        el("div", { class: "k-asg-blockhead" }, [el("h3", { class: "k-kicker", text: "Subtasks" }),
          subs.length ? el("span", { class: "k-mono k-muted", text: subs.filter(function (s) { return s.done; }).length + " / " + subs.length }) : null].filter(Boolean)),
        subWrap
      ]));
      var linked = A().topicsOf(a);
      if (linked.length) {
        host.appendChild(block("Related topics", el("div", { class: "k-asg-chips" }, linked.map(function (t) {
          return el("button", { type: "button", class: "k-chip", "data-ui": "asg.topic", style: "--chip-c: " + HUE(t.subject),
            text: shortSubj(t.subject) + " " + t.ref, onclick: function () { if (o.onLeave) o.onLeave(); KOS.show("ref", { subject: t.subject, ref: t.ref }); } });
        }))));
      }
      var attWrap = el("div", { class: "k-asg-att" });
      host.appendChild(block("Attachments", attWrap));
      if (KOS.attach && KOS.attach.available && KOS.attach.available()) {
        var fileIn = el("input", { type: "file", class: "sr-only", tabindex: "-1", "aria-hidden": "true", onchange: function () {
          if (!fileIn.files[0]) return;
          KOS.attach.add(a.subject || "_", A().attachRef(a), fileIn.files[0], function (err) {
            if (err) { console.warn(err); KOS.ui.toast("Couldn't upload that file. Try again.", true); }
            else { KOS.ui.toast("Attached."); repaint(); }
            fileIn.value = "";
          });
        } });
        attWrap.appendChild(fileIn);
        A().attachmentsFor(a, function (err, rows) {
          (rows || []).forEach(function (r) {
            var kind = r.mime === "application/pdf" ? "PDF" : /^image\//.test(r.mime || "") ? "Image" : (r.name.split(".").pop() || "File").toUpperCase();
            var size = KOS.ui.bytes(r.size);
            attWrap.appendChild(el("div", { class: "k-asg-subtask k-asg-file", "data-ui": "asg.file" }, [
              el("button", { type: "button", class: "k-asg-file-open", "data-ui": "asg.file-open", "aria-label": "Open " + r.name,
                onclick: function () { if (KOS.files) KOS.files.openRec(r); else KOS.attach.openViewer(r); } }, [
                el("span", { class: "k-asg-file-kind", "aria-hidden": "true", text: kind }),
                el("span", { class: "k-asg-subtask-t", text: r.name }),
                el("span", { class: "k-asg-file-size k-mono", text: r.blob && r.blob.size ? size : "on another device" })]),
              r.blob && r.blob.size ? el("button", { type: "button", class: "k-btn k-btn--sm k-btn--quiet", "aria-label": "Download " + r.name, text: "⤓", onclick: function () {
                var go = function (blob, name) { var u = URL.createObjectURL(blob), dl = el("a", { href: u, download: name }); document.body.appendChild(dl); dl.click(); dl.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 30000); };
                if (KOS.files && KOS.files.withWriting) KOS.files.withWriting({ fileId: r.fileId || ("att" + r.id), name: r.name, mime: r.mime, store: "files" }, r.blob).then(function (x) { go(x.blob, x.name); });
                else go(r.blob, r.name);
              } }) : null,
              el("button", { type: "button", class: "k-asg-x", "aria-label": "Remove attachment", text: "✕",
                onclick: function () { if (KOS.files) KOS.files.detach(r, { kind: "assignment", id: String(a.id) }, function () { repaint(); }); else KOS.attach.remove(r.id, function () { repaint(); }); } })
            ].filter(Boolean)));
          });
          attWrap.appendChild(el("button", { type: "button", class: "k-link", text: "⇪ Attach a file…", title: "Or drop files here", onclick: function () { fileIn.click(); } }));
          /* the files land after the redraw and push the foot down: keep the focused button in view */
          var at = document.activeElement;
          if (at && at.scrollIntoView && host.contains(at) && at.closest(".k-asg-foot")) at.scrollIntoView({ block: "nearest" });
        });
        if (KOS.files) KOS.files.dropTarget(attWrap, { kind: "assignment", id: String(a.id) }, function () { repaint(); });
      } else {
        attWrap.appendChild(el("p", { class: "k-muted", text: "File attachments need IndexedDB, which this context doesn't provide." }));
      }
      if (a.notes) host.appendChild(block("Notes", el("p", { class: "k-asg-text", text: a.notes })));
      var actions = el("div", { class: "k-asg-actions", "data-ui": "asg.detail-actions" });
      function moved() {
        if (host.isConnected) repaint();
        o.onChange && o.onChange();
        /* the press was redrawn away: stay at the foot, not on the body */
        var at = document.activeElement, next = host.isConnected && (!at || at === document.body) && host.querySelector(".k-asg-foot button");
        if (next) { next.focus({ preventScroll: true }); if (next.scrollIntoView) next.scrollIntoView({ block: "nearest" }); }
      }
      function act(label, run) { actions.appendChild(el("button", { type: "button", class: "k-btn k-btn--sm", text: label, onclick: run })); }
      var ready = A().readyToHandIn(a), next = fin ? A().nextDue(a.id) : null;
      /* #333: Hand in finishes and pays, once; "Got it back" is a later,
         optional mark and pays nothing more */
      if (fin) {
        if (a.status === "submitted") act("✓ Got it back", function () { A().setStatus(rid(), "complete"); moved(); });
        act("↺ Reopen", function () { A().setStatus(rid(), a.progress > 0 ? "inProgress" : "notStarted"); moved(); });
      } else {
        A().OPEN_STATUSES.forEach(function (v) {
          if (v !== a.status) act(A().statusLabel(v), function () { A().setStatus(rid(), v); moved(); });
        });
        if (!ready) act("⇪ Hand in", function () { handIn(rid(), moved); });
      }
      var focusBtn = fin ? null : el("button", { type: "button", class: "k-btn" + (ready ? "" : " k-btn--primary"), "data-intent": ready ? null : "primary", text: "◉ Focus on this", onclick: function () {
        if (o.onLeave) o.onLeave();
        KOS.show("focus", { assignmentId: rid() });
      } });
      host.appendChild(el("div", { class: "k-asg-foot" }, [
        ready ? el("p", { class: "k-asg-ready", "data-ui": "asg.ready", text: "Everything is ticked. Ready to hand in?" }) : null,
        ready ? el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", text: "⇪ Hand in", onclick: function () { handIn(rid(), moved); } }) : null,
        focusBtn,
        next ? el("p", { class: "k-asg-ready", text: (dueLine(next).late ? "" : "Next deadline: ") + dueLine(next).text.replace(/^due /, "") }) : null,
        next ? el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "asg.next", title: "Next: " + next.title, onclick: function () {
          if (o.onPick) { o.onPick(next.id); return; }
          held = next; id = next.id; repaint(); host.scrollTop = 0;
        } }, [el("span", { class: "k-ellipsis", text: "Next: " + next.title })]) : null,
        fin ? null : KOS.askOutBtn("assignment", rid, "", { onDone: function (changed) { if (changed) { repaint(); if (o.onChange) o.onChange(); } } }),
        actions
      ].filter(Boolean)));
    }
    function handedText(a) {
      var at = a.submittedAt || a.completedAt;
      return at ? new Date(at).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "Done";
    }
    function stat(k, v) {
      return el("div", { class: "k-asg-stat" }, [el("span", { text: k }), el("b", { text: v })]);
    }
    function block(h, node) {
      return el("section", { class: "k-asg-block", "aria-label": h }, [el("h3", { class: "k-kicker", text: h }), node]);
    }
    repaint();
    return { repaint: repaint };
  }

  function editModal(id, done, pre) {
    var existing = id != null ? A().get(id) : null;
    var a = existing || A().normalise({ subject: (pre && pre.subject) || null, alerts: A().NEW_ALERTS });
    var overlay = el("div", { class: "k-dialog-overlay" });
    overlay.close = function () { overlay.remove(); };
    function f(label, control, wide, extra) {
      return el("label", { class: "k-field" + (wide ? " k-field--wide" : "") }, [el("span", { class: "k-field-label", text: label }), control, extra || null].filter(Boolean));
    }
    function input(type, value, attrs) {
      var i = el("input", Object.assign({ type: type, class: "k-input" }, attrs || {}));
      i.value = value == null ? "" : String(value);
      return i;
    }
    function select(options, value) {
      var s = el("select", { class: "k-input" }, options.map(function (o) { return el("option", { value: o[0], text: o[1] }); }));
      s.value = value;
      return s;
    }

    var title = input("text", a.title || "", { placeholder: "e.g. NEA writeup — analysis section" });
    var titleErr = el("span", { id: "asg-title-err", class: "k-field-err", "data-ui": "asg.title-err", role: "alert", hidden: "" });
    title.addEventListener("input", function () { if (title.value.trim()) { title.removeAttribute("aria-invalid"); title.removeAttribute("aria-describedby"); titleErr.hidden = true; } });
    var subj = select([["", "No subject"]].concat(KOS.subjects.ids().map(function (sid) { return [sid, KOS.subjects.name(sid)]; })), a.subject || "");
    var type = select(A().TYPES.map(function (t) { return [t.v, t.label]; }), a.type || "homework");
    var desc = el("textarea", { class: "k-input", rows: "2", placeholder: "What is actually being asked for?" });
    desc.value = a.description || "";
    var assigned = input("date", a.assigned || KOS.srs.todayISO());
    var due = input("date", a.due || "");
    var dueTime = input("time", a.dueTime || "");
    var status = select(A().STATUSES.map(function (s) { return [s.v, s.label]; }), a.status || "notStarted");
    var priority = select(A().PRIORITIES.map(function (x) { return [String(x.v), x.label]; }), String(a.priority || 0));
    var fromSubs = !!(existing && (a.subtasks || []).length);
    var progress = input("number", a.progress || 0, fromSubs ? { min: "0", max: "100", step: "5", readonly: "", "aria-readonly": "true", "data-ui": "asg.progress-derived" } : { min: "0", max: "100", step: "5" });
    var estimate = input("number", a.estimateMins || 0, { min: "0", step: "15", title: "Minutes" });
    var actual = input("number", a.actualMins || 0, { min: "0", step: "15", title: "Minutes" });
    var notes = el("textarea", { class: "k-input", rows: "3", placeholder: "Notes, feedback, what to fix…" });
    notes.value = a.notes || "";
    var whereNote = el("p", { class: "k-rt-where", "data-ui": "asg.where" });
    function paintWhere() {
      var probe = { type: type.value, priority: +priority.value, estimateMins: +estimate.value || 0, due: due.value || null, countdown: a.countdown || null };
      var major = A().isMajor(probe);
      var why = probe.countdown === "pin" ? "you pinned it" : probe.countdown === "hide" ? "" : ["coursework", "project"].indexOf(probe.type) !== -1 ? "it is " + A().typeLabel(probe.type).toLowerCase() : probe.priority === 3 ? "it is High priority" : probe.estimateMins >= 180 ? "it is 3 h or more" : "it is due within 3 days";
      whereNote.innerHTML = "";
      whereNote.appendChild(el("b", { text: "Where it shows · " }));
      whereNote.appendChild(document.createTextNode(probe.due
        ? "on the Calendar, in Today, the reviews, Home and search, because it has a due date." + (major ? " In Countdowns too: " + why + "." : " Not in Countdowns" + (probe.countdown === "hide" ? " (you unpinned it)." : "; pin it from its page if you want it there."))
        : "in Assignments and search; give it a due date and it joins the Calendar, Today and the reviews."));
    }
    [type, priority, estimate, due].forEach(function (x) { x.addEventListener("change", paintWhere); x.addEventListener("input", paintWhere); });
    paintWhere();

    var alertBox = el("div", { class: "k-asg-chips", role: "group", "aria-label": "Alerts" });
    var chosenAlerts = (a.alerts || []).slice();
    A().ALERTS.forEach(function (al) {
      var b = el("button", { type: "button", class: "k-qz-pill", "aria-pressed": String(chosenAlerts.indexOf(al.v) !== -1), text: al.label,
        onclick: function () {
          var i = chosenAlerts.indexOf(al.v);
          if (i === -1) chosenAlerts.push(al.v); else chosenAlerts.splice(i, 1);
          b.setAttribute("aria-pressed", String(chosenAlerts.indexOf(al.v) !== -1));
        } });
      alertBox.appendChild(b);
    });

    var subjTouched = !!a.subject;
    subj.addEventListener("change", function () { subjTouched = true; });
    var topics = KOS.topicPicker({ label: "Related topics", multi: true, value: A().refsOf(a),
      onChange: function (refs) {
        if (subjTouched || !refs.length) return;
        var s0 = KOS.spec.subjectsOf(refs)[0];
        if (s0) subj.value = s0;
      } });
    topics.el.classList.add("k-field--wide");

    function save() {
      if (!title.value.trim()) {
        title.setAttribute("aria-invalid", "true");
        title.setAttribute("aria-describedby", "asg-title-err");
        titleErr.textContent = "An assignment needs a title.";
        titleErr.hidden = false;
        title.focus();
        KOS.ui.toast("An assignment needs a title.", true);
        return;
      }
      var patch = {
        title: title.value, subject: subj.value || null, type: type.value,
        description: desc.value, assigned: assigned.value || null,
        due: due.value || null, dueTime: dueTime.value || null,
        status: status.value, priority: priority.value, progress: fromSubs ? undefined : progress.value,
        estimateMins: estimate.value, actualMins: actual.value,
        notes: notes.value, refs: topics.value(), alerts: chosenAlerts
      };
      var rec, said = false, saved = false;
      if (existing) {
        var wasStatus = existing.status;
        /* #336: a change of status goes through setStatus FROM the old one,
           which stamps, pays or — reopening — comes off 100%. A figure you
           typed yourself is kept. */
        var to = patch.status, typed = patch.progress;
        if (to !== wasStatus) {
          delete patch.status;
          if (finished(existing)) delete patch.progress;
        }
        rec = A().update(existing.id, patch);
        if (rec && to !== wasStatus) {
          var wasDone = finished(rec), nowDone = finished({ status: to });
          /* `done` runs once below; here it is Undo's redraw alone */
          if (nowDone && !wasDone) { said = true; handIn(rec.id, function () { if (saved && done) done(A().get(rec.id)); }, to); }
          else A().setStatus(rec.id, to);
          if (wasDone && !nowDone && typed != null && +typed < 100) A().update(rec.id, { progress: typed });
          rec = A().get(rec.id);
        }
      } else {
        rec = A().add(patch, { quietPast: true });
        if (rec && finished(rec)) A().setStatus(rec.id, rec.status);
      }
      if (!rec) { KOS.ui.toast("Could not save that assignment.", true); return; }
      overlay.close();
      saved = true;
      if (!said) KOS.ui.toast(existing ? "Assignment updated." : "Assignment added.");
      done && done(rec);
    }

    overlay.appendChild(el("div", { class: "k-dialog k-asg-form", "data-ui": "ui.dialog asg.modal" }, [
      el("div", { class: "k-dialog-head", "data-ui": "ui.dialog-head" }, [
        el("h2", { class: "k-dialog-title", "data-ui": "ui.dialog-title", text: existing ? "Edit assignment" : "New assignment" }),
        el("button", { type: "button", class: "k-iconbtn k-iconbtn--sm", "aria-label": "Close", text: "✕", onclick: overlay.close })
      ]),
      el("div", { class: "k-dialog-body k-asg-grid", "data-ui": "ui.form" }, [
        f("Title", title, true, titleErr),
        f("Subject", subj), f("Type", type),
        f("Description", desc, true),
        f("Assigned", assigned), f("Due date", due), f("Due time", dueTime),
        f("Status", status), f("Priority", priority), f(fromSubs ? "Progress % · from subtasks" : "Progress %", progress),
        f("Estimated effort (min)", estimate), f("Actual effort (min)", actual),
        topics.el,
        el("div", { class: "k-field k-field--wide" }, [el("span", { class: "k-field-label", text: "Alerts" }), alertBox]),
        el("div", { class: "k-field k-field--wide" }, [whereNote]),
        f("Notes", notes, true)
      ]),
      el("div", { class: "k-dialog-foot" }, [
        existing ? el("button", { type: "button", class: "k-btn k-btn--danger", "data-intent": "danger", text: "Delete", onclick: function () {
          A().soleFiles(existing.id, function (err, going) {
            var names = (going || []).map(function (r) { return "“" + r.name + "”"; });
            KOS.ui.confirm({ title: "Delete this assignment?", danger: true, confirm: "Delete",
              body: "“" + existing.title + "” and everything derived from it — its calendar entry, countdown and Home card — go with it." +
                (names.length ? " Its " + (names.length === 1 ? "file " : names.length + " files ") + names.slice(0, 4).join(", ") + (names.length > 4 ? " and " + (names.length - 4) + " more" : "") +
                  (names.length === 1 ? " is" : " are") + " deleted too: nothing else links " + (names.length === 1 ? "it" : "them") + "." : "") +
                " Files linked elsewhere stay." },
              function () {
                A().remove(existing.id, function () { overlay.close(); KOS.ui.toast("Assignment deleted."); done && done(null); });
              });
          });
        } }) : null,
        el("span", { class: "k-spacer" }),
        el("button", { type: "button", class: "k-btn", text: "Cancel", onclick: overlay.close }),
        el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", text: "Save", onclick: save })
      ].filter(Boolean))
    ]));
    KOS.ui.openDialog(overlay);
    title.focus();
    return overlay;
  }
  KOS.assignmentEditor = editModal;

  function detailModal(id, done, onClose) {
    if (!A().get(id)) return null;
    var overlay = el("div", { class: "k-dialog-overlay" });
    overlay.close = function () { overlay.remove(); };
    var box = el("div", { class: "k-dialog k-asg-dialog", "data-ui": "ui.dialog asg.detail-modal", "aria-label": "Assignment" });
    overlay.appendChild(box);
    KOS.ui.openDialog(overlay, { label: "Assignment", onClose: onClose });
    detailBody(box, id, {
      onChange: function () { done && done(); },
      onClose: overlay.close,
      onLeave: overlay.close,
      beforeEdit: overlay.close,
      onGone: function () { overlay.close(); done && done(); }
    });
    return overlay;
  }
  KOS.assignmentDetail = detailModal;
  KOS.relDue = relDue;

  function tick() {
    if (!KOS.assignments) return;
    KOS.assignments.checkAlerts().forEach(function (f) {
      var when = f.minutes === 0 ? "due now" : (A().ALERTS.find(function (x) { return x.v === f.minutes; }) || {}).label || "due soon";
      KOS.ui.toast("課 " + f.assignment.title + " — " + when, f.minutes === 0);
      if (KOS.notify) KOS.notify.push(A().notice(f.assignment, f.minutes));
    });
  }
  setTimeout(function () { tick(); setInterval(tick, 60000); }, 7000);
})();
