/* Kurenai OS — modules/games.js
   The Games module (Build 3e) — the last Collection Matrix placeholder made
   real. MANUAL-ENTRY ONLY, permanently and by design:
   - Steam's data API blocks browser CORS with no client-side workaround
     (established 3a), so there is no library pull and playtime is typed in.
   - Steam OpenID sign-in was attempted and tested live (2026-07-03) and
     abandoned: the check_authentication verification response carries no
     Access-Control-Allow-Origin header, so a browser page can send the
     verification POST but can never read is_valid — verification requires
     a server, which this app deliberately doesn't have. (Also: file://
     return URLs are blocked by browsers outright, and even an unverified
     claimed_id is only a bare SteamID64 — the display name would need the
     Steam Web API, which is CORS-blocked too.) See the Games panel on
     Sync & Import.
   The honest mitigation is the BULK PASTE-IN tool: paste titles one per
   line (Steam's own library page copy-pastes cleanly) and each becomes a
   planned draft to flesh out later — pure local text parsing, no network.

   Games-only axes on the shared schema: completionTier (finer than status —
   credits-rolled vs 100% vs platinum), platform, playtimeHours (manual;
   a game's progress DERIVES from it, unit "hr"), backlogPriority,
   publisher, hand-entered steamAppId (store link + future-proofing).

   Same scale rules as the other vaults: DB-index filters, lazy batch
   rendering, lazy covers. Governor contract unchanged: deliberate log
   actions → KOS.media.logActivity (+4 XP/+1 gold, 0 HP, rest streak only);
   the bulk paste logs ONE session for the whole paste — one deliberate act,
   never one per created row.                                              */
(function () {
  "use strict";
  var el = KOS.ui.el, store = KOS.store;

  var BATCH = 60;
  var STATUSES = ["inProgress", "planned", "onHold", "completed", "dropped"];

  /* read without creating: the prefs attach to the store the first time
     one actually changes (a render writes nothing, §0.2.3) */
  function prefs() {
    var m = store.state.media;
    return (m && m.game) || { layout: "grid", sort: "updated" };
  }
  function persist(p) {
    var m = store.state.media = store.state.media || {};
    m.game = p;
    store.save();
  }


  /* ================= domain helpers (exposed as KOS.games) ================= */
  function playtimeText(e) {
    if (e.playtimeHours == null) return null;
    var h = e.playtimeHours;
    return (h === Math.floor(h) ? String(h) : h.toFixed(1)) + " h";
  }
  function steamUrl(e) {
    var id = e.externalIds && e.externalIds.steamAppId;
    return id ? "https://store.steampowered.com/app/" + id + "/" : null;
  }

  /* Bulk paste-in parser — pure local text handling, exported for tests.
     One title per line; blanks, in-paste duplicates (case-insensitive) and
     titles already in the vault are skipped, never silently doubled.
     existingLower: Set-like object of vault titleLower values. */
  function parseBulkTitles(text, existingLower) {
    existingLower = existingLower || {};
    var out = { titles: [], blank: 0, dupPaste: 0, dupVault: 0 };
    var seen = {};
    String(text || "").split(/\r?\n/).forEach(function (line) {
      var t = line.trim();
      if (!t) { out.blank++; return; }
      if (t.length > 300) t = t.slice(0, 300);
      var low = t.toLowerCase();
      if (seen[low]) { out.dupPaste++; return; }
      if (existingLower[low]) { out.dupVault++; return; }
      seen[low] = true;
      out.titles.push(t);
    });
    return out;
  }

  /* Backlog burn-down series (Build 3e analytics) — the same sessions log
     that backs the rest streak, filtered to game entries: how many were
     ADDED vs how many REACHED a completion tier, per week. Growing or
     shrinking, honestly, from data that already exists. */
  function isGameSession(s) {
    return s.type === "media" && s.metrics && s.metrics.module === "game";
  }
  function backlogWeeks(nWeeks) {
    var today = KOS.srs.todayISO();
    var weeks = [];
    for (var i = nWeeks - 1; i >= 0; i--) {
      weeks.push({ start: KOS.srs.addDays(today, -(i * 7 + 6)), end: KOS.srs.addDays(today, -i * 7), added: 0, done: 0 });
    }
    KOS.sessions.all().forEach(function (s) {
      if (!isGameSession(s)) return;
      var a = s.metrics.action;
      var isAdd = a === "added" || a === "bulk-add";
      var isDone = a === "tier" || a === "completed";
      if (!isAdd && !isDone) return;
      weeks.forEach(function (w) {
        if (s.date >= w.start && s.date <= w.end) {
          if (isAdd) w.added += (a === "bulk-add" ? (s.metrics.count || 1) : 1);
          else w.done++;
        }
      });
    });
    return weeks;
  }

  /* ================= Steam library import (Build 4c) =================
     Applies a USER-REVIEWED selection of owned games to the vault. Rules,
     in order, per row:
     - a vault entry already carrying this steamAppId → gap-fill ONLY
       (playtimeHours if the entry has none); manually edited values are
       never overwritten by Steam metadata;
     - else an entry with the exact same title and NO steamAppId of its own
       → adopts the id (identity accretes, like XML→AniList) + same
       gap-fill; a different stored id blocks adoption (never clobber);
     - else a new Planned draft is created (syncSource "manual" — games
       never push anywhere; the app id also powers the store link).
     ONE governor session for the whole import (same law as bulk paste:
     one deliberate act), and only when something actually changed.
     cb(err, {added, updated, unchanged})                                  */
  function applySteamImport(rows, cb) {
    rows = (rows || []).filter(function (r) { return r && r.appId != null && r.title; });
    var report = { added: 0, updated: 0, unchanged: 0 };
    var i = 0;
    function finish() {
      if (report.added + report.updated > 0) {
        KOS.sessions.log({
          type: "media", subject: null, ref: null, dur: null,
          metrics: { module: "game", entryId: null,
            title: (report.added + report.updated) + " games from Steam",
            action: "steam-import", count: report.added + report.updated }
        });
      }
      cb && cb(null, report);
    }
    function gapFill(entry, row, adoptId, next) {
      var changed = false;
      if (adoptId && !(entry.externalIds && entry.externalIds.steamAppId)) {
        entry.externalIds = entry.externalIds || {};
        entry.externalIds.steamAppId = row.appId;
        changed = true;
      }
      if (entry.playtimeHours == null && row.playtimeHours > 0) {
        entry.playtimeHours = row.playtimeHours;
        changed = true;
      }
      if (!changed) { report.unchanged++; next(); return; }
      KOS.mediadb.put(entry, function (err) {
        if (!err) report.updated++;
        next();
      });
    }
    function step() {
      if (i >= rows.length) { finish(); return; }
      var row = rows[i++];
      KOS.mediadb.getByExternal("steam", row.appId, function (e0, byId) {
        if (byId) { gapFill(byId, row, false, step); return; }
        KOS.mediadb.query({ module: "game", search: row.title }, function (e1, cands) {
          var exact = (cands || []).find(function (c) {
            return c.titleLower === row.title.toLowerCase();
          });
          if (exact) {
            /* adopt only into an id-less entry — an entry that already
               carries a DIFFERENT appId is a different game or a manual
               choice; leave it alone entirely */
            if (exact.externalIds && exact.externalIds.steamAppId) { report.unchanged++; step(); return; }
            gapFill(exact, row, true, step);
            return;
          }
          KOS.mediadb.add({
            module: "game", title: row.title, status: "planned",
            playtimeHours: row.playtimeHours > 0 ? row.playtimeHours : null,
            externalIds: { steamAppId: row.appId },
            syncSource: "manual",
            extra: { steamImportedAt: Date.now() }
          }, function (e2) {
            if (!e2) report.added++;
            step();
          });
        });
      });
    }
    step();
  }

  /* The bulk paste-in DOMAIN path (extracted from the modal for Category 6
     so the assistant tool and the UI share one implementation): dedupe
     against the vault + within the paste, create Planned drafts, and log
     exactly ONE governor session for the whole act (invariant #5 — a no-op
     paste logs none). cb(err, {added, dupVault, dupPaste}). */
  function bulkAdd(text, cb) {
    if (!text || !String(text).trim()) { cb(new Error("Paste some titles first — one per line.")); return; }
    KOS.mediadb.query({ module: "game" }, function (err, rows) {
      if (err) { cb(new Error("Could not read the vault: " + err.message)); return; }
      var existing = {};
      (rows || []).forEach(function (r) { existing[r.titleLower] = true; });
      var parsed = parseBulkTitles(String(text), existing);
      if (!parsed.titles.length) {
        cb(null, { added: 0, dupVault: parsed.dupVault, dupPaste: parsed.dupPaste });
        return;
      }
      var i = 0;
      (function step() {
        if (i >= parsed.titles.length) {
          /* ONE session for the whole paste: it is one deliberate act.
             Logging per row would flood the log and mint gold — the same
             reason bulk sync/import never logs. */
          KOS.sessions.log({
            type: "media", subject: null, ref: null, dur: null,
            metrics: { module: "game", entryId: null,
              title: parsed.titles.length + " titles pasted in", action: "bulk-add",
              count: parsed.titles.length }
          });
          cb(null, { added: parsed.titles.length, dupVault: parsed.dupVault, dupPaste: parsed.dupPaste });
          return;
        }
        KOS.mediadb.add({ module: "game", title: parsed.titles[i++], status: "planned",
          syncSource: "manual" }, function (err2) {
          if (err2) { cb(new Error("Write failed at #" + i + ": " + err2.message)); return; }
          step();
        });
      })();
    });
  }

  KOS.games = {
    playtimeText: playtimeText,
    steamUrl: steamUrl,
    parseBulkTitles: parseBulkTitles,
    /* NOTE: the public name `KOS.games.bulkAdd` is the MODAL opener (set
       later, smoke8-asserted); the shared DOMAIN path is bulkAddTitles. */
    bulkAddTitles: bulkAdd,
    applySteamImport: applySteamImport,
    backlogWeeks: backlogWeeks
  };

  /* ================= little shared bits ================= */
  var mod = function () { return KOS.media.module("game"); };
  function cover(e) { return KOS.medview.cover(e, mod().kanji); }
  /* the games chips, toned by the stylesheet (tier / platform / priority) */
  function tierChip(e) {
    if (!e.completionTier || e.completionTier === "notStarted") return null;
    return KOS.medview.chip(KOS.media.TIER_LABEL[e.completionTier], "tier-" + e.completionTier, { "data-ui": "games.tier", title: "Completion tier" });
  }
  function platformChip(e) {
    return e.platform ? KOS.medview.chip(KOS.media.PLATFORM_LABEL[e.platform] || e.platform, "platform", { "data-ui": "games.platform" }) : null;
  }
  function priorityChip(e) {
    return e.backlogPriority ? KOS.medview.chip("▲ " + KOS.media.PRIORITY_LABEL[e.backlogPriority], "prio-" + e.backlogPriority,
      { "data-ui": "games.priority", title: "Backlog priority" }) : null;
  }
  function metaLine(e) {
    var bits = [];
    var pt = playtimeText(e);
    if (pt) bits.push(pt);
    if (e.developer) bits.push(e.developer);
    return bits.join(" · ");
  }

  /* +1 hour — the everyday logging action, mirroring anime's +1 ep. Hours
     are manual (nothing exists to pull them from), so the one-click bump is
     what keeps the number honest instead of abandoned. Shared bump, mode
     "hours": no total to complete against, never a push (games don't sync). */
  function bumpHour(e, done) { KOS.medview.bumpUnit(e, "hours", done); }

  /* ================= the editor modal (shared medview shell) ================= */
  function gamesEditor(entry, onSaved) {
    var mv = KOS.medview;
    var isNew = !entry || entry.id == null;
    var e = mv.editDraft(entry, "game");
    /* the shell's push wiring is a no-op here — games are never push-
       eligible (invariant #12) — but the snapshot keeps the ctx uniform */
    var pushBefore = KOS.mediapush.snapshot(e);
    var tierAtOpen = e.completionTier;
    var hoursAtOpen = e.playtimeHours || 0;
    var field = mv.field, splitList = mv.splitList;

    /* --- identity --- */
    var title = el("input", { type: "text", class: "k-input", "data-ui": "ui.quick-add", value: e.title === "Untitled" && isNew ? "" : e.title, placeholder: "Title" });
    var developer = el("input", { type: "text", class: "k-input", "data-ui": "ui.quick-add", value: e.developer, placeholder: "Developer" });
    var publisher = el("input", { type: "text", class: "k-input", "data-ui": "ui.quick-add", value: e.publisher, placeholder: "Publisher" });

    /* --- list state + games axes --- */
    var status = el("select", { class: "k-input", "data-ui": "ui.status-select" }, STATUSES.map(function (s) {
      return el("option", { value: s, text: KOS.media.STATUS_LABEL[s] });
    }));
    status.value = e.status;
    var tier = el("select", { class: "k-input", "data-ui": "ui.status-select", title: "Finer-grained than status: credits-rolled vs 100% vs platinum" },
      KOS.mediadb.TIERS.map(function (t) {
        return el("option", { value: t, text: KOS.media.TIER_LABEL[t] });
      }));
    tier.value = e.completionTier;
    /* light nudges, same spirit as the Books DNF box — the tier leads, the
       shared status follows unless the user overrides */
    tier.addEventListener("change", function () {
      if (tier.value === "abandoned" && status.value !== "completed") status.value = "dropped";
      if ((tier.value === "storyComplete" || tier.value === "fullCompletion" || tier.value === "platinum")) status.value = "completed";
    });
    var platform = el("select", { class: "k-input", "data-ui": "ui.status-select" }, KOS.mediadb.PLATFORMS.map(function (p2) {
      return el("option", { value: p2, text: KOS.media.PLATFORM_LABEL[p2] });
    }));
    platform.value = e.platform || "pc";
    var own = el("select", { class: "k-input", "data-ui": "ui.status-select" }, [["steam", "Steam"], ["digital", "Digital (other)"], ["physical", "Physical"], ["unset", "—"]].map(function (o) {
      return el("option", { value: o[0], text: o[1] });
    }));
    own.value = e.ownership;
    var hours = el("input", { type: "number", class: "k-input", "data-ui": "ui.quick-add vault.num", min: "0", step: "0.5",
      placeholder: "?", value: e.playtimeHours != null ? String(e.playtimeHours) : "",
      title: "Manual — no API exists to pull playtime from" });
    var scoreBox = isNew ? null : mv.scoreInput(e.score, "Score out of 10", { labeled: true });
    var score = scoreBox ? scoreBox.querySelector("input")
      : el("input", { type: "number", class: "k-input", "data-ui": "ui.quick-add vault.num vault.editor-score", min: "0", max: "10", step: "0.1", placeholder: "–", "aria-label": "Score out of 10" });
    if (!scoreBox && e.score) score.value = String(e.score);
    var prio = el("select", { class: "k-input", "data-ui": "ui.status-select", title: "Feeds the backlog analytics below the vault" }, [["", "—"]].concat(
      KOS.mediadb.PRIORITIES.map(function (p2) { return [p2, KOS.media.PRIORITY_LABEL[p2]]; })
    ).map(function (o) { return el("option", { value: o[0], text: o[1] }); }));
    prio.value = e.backlogPriority || "";
    var started = el("input", { type: "date", class: "k-input", "data-ui": "ui.quick-add", value: e.dates.started || "" });
    var finished = el("input", { type: "date", class: "k-input", "data-ui": "ui.quick-add", value: e.dates.finished || "" });
    var fav = el("input", { type: "checkbox", class: "k-box" });
    fav.checked = e.favourite;

    /* --- Steam app id: hand-entered, future-proofing + a store link.
       No fetch ever happens against it — Steam blocks browser CORS. --- */
    var steamId = el("input", { type: "text", class: "k-input", "data-ui": "ui.quick-add vault.num games.steamid", value: e.externalIds.steamAppId || "",
      placeholder: "e.g. 1091500", title: "The number from the store page URL — enables the store link; nothing is ever fetched (Steam blocks browsers)" });
    var steamLinkHolder = el("span", { class: "k-cluster", "data-ui": "games.steam-link" });
    function renderSteamLink() {
      steamLinkHolder.innerHTML = "";
      var id = steamId.value.trim().replace(/\D/g, "");
      if (id) {
        steamLinkHolder.appendChild(el("a", { class: "k-link", target: "_blank", rel: "noopener",
          href: "https://store.steampowered.com/app/" + id + "/", text: "View on Steam ↗" }));
      }
    }
    steamId.addEventListener("input", renderSteamLink);
    renderSteamLink();

    /* --- taxonomy + cover --- */
    var genres = el("input", { type: "text", class: "k-input", "data-ui": "ui.quick-add", value: e.genres.join(", "), placeholder: "RPG, Roguelike… (comma-separated, shared taxonomy)" });
    var tags = el("input", { type: "text", class: "k-input", "data-ui": "ui.quick-add", value: e.tags.join(", "), placeholder: "co-op, replay… (comma-separated)" });
    var coverU = el("input", { type: "url", class: "k-input", "data-ui": "ui.quick-add", value: e.coverUrl || "", placeholder: "https://… (or choose a local image in Position cover)" });
    var coverPosition = mv.coverPositionControl(e, coverU, { allowUpload: true, maskDataUrl: true });
    var notes = el("textarea", { class: "k-input", "data-ui": "ui.note-area", rows: 3, placeholder: "Notes…" });
    notes.value = e.notes || "";

    function save() {
      if (!title.value.trim()) { KOS.ui.toast("A title is needed.", true); return; }
      var oldStatus = e.status;
      e.title = title.value.trim();
      e.developer = developer.value.trim();
      e.publisher = publisher.value.trim();
      e.status = status.value;
      e.completionTier = tier.value;
      e.platform = platform.value;
      e.ownership = own.value;
      e.playtimeHours = hours.value === "" ? null : Math.max(0, parseFloat(hours.value) || 0);
      e.score = Math.max(0, Math.min(10, parseFloat(score.value) || 0));
      e.backlogPriority = prio.value || null;
      e.dates.started = started.value || null;
      e.dates.finished = finished.value || null;
      if (e.status === "completed" && !e.dates.finished) e.dates.finished = KOS.srs.todayISO();
      var sid = steamId.value.trim().replace(/\D/g, "");
      e.externalIds.steamAppId = sid ? parseInt(sid, 10) : null;
      e.genres = splitList(genres.value);
      e.tags = splitList(tags.value);
      e.coverUrl = coverPosition.sourceFor();
      e.coverCrop = coverPosition.cropFor(e.coverUrl);
      e.favourite = fav.checked;
      e.notes = notes.value;
      mv.saveEntry(e, {
        isNew: isNew, pushBefore: pushBefore,
        /* one deliberate act per save, most significant first */
        activity: function (rec) {
          if (rec.completionTier !== tierAtOpen && rec.completionTier !== "notStarted") return "tier";
          if (oldStatus !== rec.status) return "status";
          if ((rec.playtimeHours || 0) > hoursAtOpen) return "progress";
          if (rec.quotes.length > quotesAtOpen) return "quote";
          return null;
        },
        close: function () { overlay.close(); }, onSaved: onSaved
      });
    }

    var quotesAtOpen = e.quotes.length;
    function span2(node) { node.classList.add("k-medit-span2"); return node; }
    var tabs = [
      { label: "Play state", ids: ["progress", "dates"] },
      { label: "Your layer", ids: ["taxonomy", "lists", "notes"] },
      { label: "Quote log", ids: ["highlights"] },
      { label: "Record", ids: ["identity", "ownership"] }
    ];
    var overlay = mv.editorModal({
      isNew: isNew, label: "Games", hook: "games.editor",
      subtitle: "manual entry — games have no live sync (Steam blocks browsers); everything here is yours to keep",
      entry: e, altTitle: [e.developer, e.publisher].filter(Boolean).join(" · "),
      chips: [e.platform ? KOS.media.PLATFORM_LABEL[e.platform] : null,
        e.completionTier && e.completionTier !== "notStarted" ? KOS.media.TIER_LABEL[e.completionTier] : null,
        e.backlogPriority ? KOS.media.PRIORITY_LABEL[e.backlogPriority] + " priority" : null],
      bump: isNew ? null : { input: hours, label: function () { return "+1 hour played"; } },
      fav: isNew ? null : fav,
      score: scoreBox,
      /* a new record starts where a record starts: its title */
      tabs: isNew ? [tabs[3], tabs[0], tabs[1], tabs[2]] : tabs,
      form: [
        /* every tab fills its rows (review B): Record is the title and
           studio, where it lives, the Steam id beside the cover */
        mv.editorSection("identity", "Identity & artwork", "", [
          span2(field("Title", title)),
          field("Developer", developer),
          field("Publisher", publisher),
          field("Platform", platform),
          field("Ownership", own),
          field("Steam App ID", el("div", { class: "k-stack" }, [steamId, steamLinkHolder])),
          span2(field("Cover URL", el("div", { class: "k-medit-coverrow" }, [coverU, coverPosition.node])))
        ]),
        isNew ? mv.editorSection("ownership", "Shrine", "", [
          field("Favourite ♥", el("span", { class: "k-check" }, [fav]))
        ]) : null,
        mv.editorSection("progress", "Play state", "", [
          field("Status", status),
          field("Completion tier", tier),
          isNew ? field("Score /10", score) : null,
          field("Playtime (hours)", hours),
          field("Started", started),
          field("Finished", finished)
        ]),
        mv.editorSection("taxonomy", "Your layer", "", [
          field("Genres", genres),
          field("Tags", tags),
          field("Backlog priority", prio),
          field("Custom lists", mv.customListChips(e)),
          field("Notes", notes, "med-span-2")
        ], { cols: 2 }),
        mv.editorSection("highlights", "Quote log", "", [mv.quoteLog(e)], { raw: true })
      ],
      onSave: save,
      onDelete: function () {
        mv.deleteEntry(e, "Delete “" + e.title + "” from the collection?",
          function () { overlay.close(); }, onSaved);
      },
      focus: isNew ? title : status
    });
    return overlay;
  }
  KOS.gamesEditor = gamesEditor;

  /* The Shrine and Matrix open entries through KOS.mediaEditor — register
     with the dispatcher (core/media.js) */
  KOS.mediaEditors.game = gamesEditor;

  /* ================= bulk paste-in add (the "no API import" mitigation) ================= */
  function bulkAddModal(onDone) {
    var overlay = KOS.medview.modalOverlay();   // click-outside + Esc close
    var close = overlay.close;
    var ta = el("textarea", { class: "k-input", "data-ui": "ui.note-area games.bulk-in", rows: 12,
      placeholder: "Hades\nOuter Wilds\nDisco Elysium\n…one title per line. Steam's library page (steamcommunity.com/id/you/games) copy-pastes cleanly; so does any spreadsheet column." });
    var statusLine = el("p", { class: "k-muted", "data-ui": "part.sub", role: "status" });
    var createBtn = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", text: "Create drafts", onclick: function () {
      createBtn.disabled = true;
      statusLine.textContent = "Checking the vault for duplicates…";
      bulkAdd(ta.value, function (err, report) {
        if (err) { statusLine.textContent = err.message; createBtn.disabled = false; return; }
        if (!report.added) {
          statusLine.textContent = "Nothing new to add — " + report.dupVault + " already in the vault, " +
            report.dupPaste + " repeated in the paste.";
          createBtn.disabled = false;
          return;
        }
        var skipped = [];
        if (report.dupVault) skipped.push(report.dupVault + " already in the vault");
        if (report.dupPaste) skipped.push(report.dupPaste + " repeated in the paste");
        KOS.ui.toast("Added " + report.added + " draft" + (report.added === 1 ? "" : "s") +
          (skipped.length ? " (skipped " + skipped.join(", ") + ")" : "") + " — each opens for fleshing out like any entry.");
        close();
        onDone && onDone();
      });
    } });
    KOS.medview.dialogBox(overlay, "vault.dialog games.bulk", "Bulk add — paste a list of titles",
      "paste titles locally, or use Find new (IGDB) and Steam library when signed in",
      el("div", { class: "k-dialog-body", "data-ui": "ui.form" }, [
        ta,
        el("p", { class: "k-field-hint", text: "One title per line. Each becomes a Planned draft with just the title — status, platform, playtime and the rest are filled in per game whenever you open it. Blank lines, repeats and titles already in the vault are skipped." })
      ]),
      el("div", { class: "k-dialog-foot" }, [
        statusLine,
        el("button", { type: "button", class: "k-btn k-spacer", text: "Cancel", onclick: function () { close(); } }),
        createBtn
      ]), "k-mwide");
    KOS.ui.openDialog(overlay);
    ta.focus();
  }
  KOS.games.bulkAdd = bulkAddModal;

  /* ================= cards (the shared overlay card, frame 11b) ================= */
  function gridCard(e, rerender) {
    return KOS.medview.card(e, rerender, {
      hook: "games.card", kanji: mod().kanji,
      chips: [platformChip(e), tierChip(e), priorityChip(e)],
      prog: playtimeText(e) || "no hours logged",
      unit: "hr", bumpTitle: "Log another hour played",
      onBump: e.status === "inProgress" ? function () { bumpHour(e, rerender); } : null,
      open: function () { gamesEditor(e, rerender); }
    });
  }
  /* 11f: the list reads as a table — title with genre and priority, then
     status, completion, playtime, platform, score, +1h */
  var LIST_COLS = ["Completion", "Playtime", "Platform"];
  function listRow(e, rerender) {
    var prio = e.backlogPriority ? el("span", { class: "k-mrow-prio", "data-tone": "prio-" + e.backlogPriority,
      text: KOS.media.PRIORITY_LABEL[e.backlogPriority] + " priority" }) : null;
    var genres = e.genres.slice(0, 2).join(" · ");
    return KOS.medview.listRow(e, mod(), rerender, {
      hook: "games.card",
      subline: prio ? el("span", {}, [genres ? genres + " · " : "", prio]) : genres,
      cols: [
        e.completionTier && e.completionTier !== "notStarted" ? KOS.media.TIER_LABEL[e.completionTier] : null,
        playtimeText(e) ? el("span", { class: "k-mono", text: playtimeText(e) }) : null,
        e.platform ? KOS.media.PLATFORM_LABEL[e.platform] || e.platform : null
      ],
      unit: "h", bumpTitle: "Log another hour played",
      onBump: e.status === "inProgress" ? function () { bumpHour(e, rerender); } : null,
      open: function () { gamesEditor(e, rerender); }
    });
  }

  /* ================= the Games view ================= */
  /* ================= the Steam panel (Build 4c) =================
     Link (verified server-side via OpenID — the browser never supplies a
     SteamID), then import with a MANDATORY review/selection stage before
     anything is written. Requires the cloud session; without it, or with
     the server unconfigured, this panel explains and manual entry carries
     on untouched. */
  function steamModal(onDone) {
    var overlay = KOS.medview.modalOverlay();
    var close = overlay.close;
    var body = el("div", { class: "k-dialog-body k-gm-steam" });

    function note(text, bad) {
      body.innerHTML = "";
      body.appendChild(el("p", { class: "k-muted", "data-ui": "part.sub", "data-tone": bad ? "crimson" : null, text: text }));
    }

    function renderUnlinked() {
      body.innerHTML = "";
      body.appendChild(el("p", { class: "k-muted", "data-ui": "part.sub", text:
        "Link your Steam account to import your owned library. The sign-in happens on steamcommunity.com and is verified SERVER-side (Steam itself confirms the identity — the fix for the Build 3e dead end); Kurenai never sees your Steam password and never trusts a typed-in ID." }));
      var linkBtn = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", text: "Link Steam account…", onclick: function () {
        linkBtn.disabled = true;
        KOS.gameapi.steamBegin(function (err, data) {
          linkBtn.disabled = false;
          if (err || !data || !data.url) { note((err && err.message) || "Could not start the Steam link.", true); return; }
          window.open(data.url, "_blank", "noopener");
          note("Steam sign-in opened in a new tab. Finish it there, then press “Check link” below.");
          body.appendChild(el("button", { type: "button", class: "k-btn", text: "Check link", onclick: render }));
        });
      } });
      body.appendChild(linkBtn);
    }

    function renderReview(owned) {
      body.innerHTML = "";
      KOS.mediadb.query({ module: "game" }, function (e0, vault) {
        var byApp = {}, byTitle = {};
        (vault || []).forEach(function (v) {
          if (v.externalIds && v.externalIds.steamAppId) byApp[v.externalIds.steamAppId] = v;
          byTitle[v.titleLower] = v;
        });
        var boxes = [];
        body.appendChild(el("p", { class: "k-muted", "data-ui": "part.sub", text:
          owned.games.length + " games in the Steam library. NEW titles are pre-selected; titles already in the vault are unticked — selecting one only fills gaps (playtime if empty, the app id) and never overwrites anything you edited by hand. Nothing is written until you confirm." }));
        var controls = el("div", { class: "k-cluster" }, [
          el("button", { type: "button", class: "k-btn k-btn--sm", text: "Select all", onclick: function () { boxes.forEach(function (b) { b.el.checked = true; }); } }),
          el("button", { type: "button", class: "k-btn k-btn--sm", text: "Select none", onclick: function () { boxes.forEach(function (b) { b.el.checked = false; }); } })
        ]);
        body.appendChild(controls);
        var list = el("div", { class: "k-mpick" });
        owned.games.forEach(function (g) {
          var inVault = byApp[g.appId] || byTitle[g.title.toLowerCase()] || null;
          var cb = el("input", { type: "checkbox", class: "k-box" });
          cb.checked = !inVault;
          boxes.push({ el: cb, row: g });
          list.appendChild(el("label", { class: "k-mpick-row" }, [
            cb,
            el("span", { class: "k-mrow-title", text: g.title }),
            el("span", { class: "k-mrow-sub k-spacer", text: (g.playtimeHours ? g.playtimeHours + " h" : "unplayed") +
              (inVault ? " · in vault — gap-fill only" : "") })
          ]));
        });
        body.appendChild(list);
        var foot = el("div", { class: "k-dialog-foot" });
        var goBtn = el("button", { type: "button", class: "k-btn k-btn--primary k-spacer", "data-intent": "primary", text: "Import selected", onclick: function () {
          var chosen = boxes.filter(function (b) { return b.el.checked; }).map(function (b) { return b.row; });
          if (!chosen.length) { KOS.ui.toast("Nothing selected."); return; }
          goBtn.disabled = true;
          goBtn.textContent = "Importing…";
          applySteamImport(chosen, function (err, rep) {
            if (err) KOS.medview.failToast("import from Steam", err);
            else KOS.ui.toast("Steam import: " + rep.added + " added, " + rep.updated + " gap-filled, " + rep.unchanged + " left untouched.");
            close();
            onDone && onDone();
          });
        } });
        foot.appendChild(goBtn);
        body.appendChild(foot);
      });
    }

    function renderLinked(st) {
      body.innerHTML = "";
      body.appendChild(el("p", { class: "k-muted", "data-ui": "part.sub", text:
        "Linked to Steam account " + st.steamId + " (verified " + new Date(st.verifiedAt).toLocaleDateString("en-GB") + "). Importing fetches your owned library for review — nothing is added without your selection." }));
      var impBtn = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", text: "Import owned library…", onclick: function () {
        impBtn.disabled = true;
        impBtn.textContent = "Fetching library…";
        KOS.gameapi.steamOwnedGames(function (err, data) {
          impBtn.disabled = false;
          impBtn.textContent = "Import owned library…";
          if (err) { note(err.message, true); return; }
          if (data && data.kind === "private") { note(data.error, true); return; }
          if (!data || !data.games || !data.games.length) { note("Steam returned an empty library.", true); return; }
          renderReview(data);
        });
      } });
      var unlinkBtn = el("button", { type: "button", class: "k-btn", text: "Unlink", onclick: function () {
        KOS.gameapi.steamUnlink(function () { render(); });
      } });
      body.appendChild(el("div", { class: "k-cluster" }, [impBtn, unlinkBtn]));
    }

    function render() {
      if (!KOS.gameapi.ready()) {
        note("Steam import runs through your cloud account — sign in from Archive › Backup & Restore first. Manual entry and bulk paste keep working without it.");
        body.appendChild(el("div", { class: "k-cluster" }, [
          el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "games.steam-signin", text: "Sign in", onclick: function () {
            overlay.close();
            if (KOS.cloudui && KOS.cloudui.openSignIn) KOS.cloudui.openSignIn();
          } })
        ]));
        return;
      }
      note("Checking the Steam link…");
      KOS.gameapi.steamStatus(function (err, st) {
        if (err) { note(err.message, true); return; }
        if (st && st.linked) renderLinked(st);
        else renderUnlinked();
      });
    }

    KOS.medview.dialogBox(overlay, "vault.dialog games.steam", "Steam — verified link & library import",
      "identity is confirmed by Steam itself, server-side; the library import always shows a review stage first", body, null, "k-mwide");
    KOS.ui.openDialog(overlay);
    render();
  }

  KOS.views.game = function (main) {
    KOS.shell.tree("none");
    var p = prefs();
    var mv = KOS.medview;

    if (mv.unavailable(main)) return;

    var page = mv.vaultPage(main, { kicker: "Collection · 遊", title: "Games",
      sub: "The backlog, the hours, and what actually got finished." });

    /* toolbar — the shared pieces come from the medview toolkit */
    var search = mv.searchInput("Search game titles");
    var platSel = mv.facetSelect("Filter by platform");
    [["", "All platforms"]].concat(KOS.mediadb.PLATFORMS.map(function (x) { return [x, KOS.media.PLATFORM_LABEL[x]]; }))
      .forEach(function (o) { platSel.appendChild(el("option", { value: o[0], text: o[1] })); });
    var genreSel = mv.facetSelect("Filter by genre");
    var tierSel = mv.facetSelect("Filter by completion tier");
    [["", "All tiers"]].concat(KOS.mediadb.TIERS.map(function (x) { return [x, KOS.media.TIER_LABEL[x]]; }))
      .forEach(function (o) { tierSel.appendChild(el("option", { value: o[0], text: o[1] })); });
    var sortSel = mv.sortSelect(p.sort, { progress: "Playtime" });
    var layoutBtn = mv.layoutToggle(p, function () { persist(p); refresh(); });
    var rail = mv.filterRail("game", function () { refresh(); });

    /* the shared toolbar (Category 7 Phase D): Bulk add, Find new, Steam,
       Stats and Sync are commands, and they live in Actions ▾ */
    var bar = mv.toolbar({
      label: "Games vault controls",
      search: search, sort: sortSel, layout: layoutBtn,
      filters: [
        mv.selFacet("Platform", platSel, refresh),
        mv.selFacet("Genre", genreSel, refresh),
        mv.selFacet("Completion", tierSel, refresh)
      ],
      onClear: refresh,
      actions: [
        { heading: "Add to the vault" },
        { label: "Paste a list…", glyph: "▤", hint: "One title per line — each becomes a draft",
          onSelect: function () { bulkAddModal(refreshAll); } },
        { label: "Find new titles…", glyph: "⊕", hint: "Search IGDB (needs cloud sign-in)",
          onSelect: function () {
            if (!KOS.gameapi.ready()) {
              KOS.ui.toast("Game search runs through your cloud account — sign in from Archive › Backup & Restore first. Manual entry keeps working regardless.", true);
              return;
            }
            KOS.mediaSearch.open("game", refreshAll);
          } },
        { label: "Steam library…", glyph: "◆", hint: "Link Steam (verified server-side) and import what you own",
          onSelect: function () { steamModal(refreshAll); } },
        { heading: "This vault" },
        { label: "The numbers", glyph: "◫", hint: "Platforms, hours, completion",
          onSelect: function () { mv.statsModal("game", mod()); } },
        { label: "Sync & Import", glyph: "⇅", onSelect: function () { KOS.show("mediasync"); } }
      ],
      primary: mv.primaryButton("+ Add", null, function () { gamesEditor(null, refreshAll); })
    });
    page.setBar(bar);
    page.setRail(rail.root);

    function refreshAll() { rail.reload(); refresh(); }

    var area = mv.resultsArea(page.mainCol, function (e) {
      return p.layout === "list" ? listRow(e, refreshAll) : gridCard(e, refreshAll);
    }, { countHost: page.controls });

    /* genre facet from game rows only, with counts (audit VLT-8) */
    KOS.mediadb.query({ module: "game" }, function (err, rows) {
      if (err) return;
      mv.fillFacetSel(genreSel, mv.tallyFacet(rows, "genres"), "All genres");
    });

    function refresh(cleared) {
      bar.sync();
      /* claim the render generation before the query so a slow result for a
         filter you already left can never paint over the current one */
      var token = area.begin();
      KOS.mediadb.query({
        module: "game", status: rail.status() || undefined,
        customList: rail.customList() || undefined,
        platform: platSel.value || undefined,
        genre: genreSel.value || undefined,
        tier: tierSel.value || undefined,
        search: search.value.trim() || undefined, sort: sortSel.value
      }, function (err, rows) {
        if (!area.current(token)) return;
        area.layout(p.layout, LIST_COLS);
        if (err) {
          area.clear();
          if (typeof console !== "undefined" && console && console.warn) console.warn("[Collection] load games vault", err);
          area.countLine.textContent = "Couldn't load the vault. Try again.";
          return;
        }
        var filtered = rail.status() || rail.customList() || platSel.value || genreSel.value || tierSel.value || search.value;
        page.setEmpty(!rows.length && !filtered);
        area.countLine.textContent = rows.length + (rows.length === 1 ? " game" : " games") + (filtered ? " (filtered)" : "");
        if (!rows.length) {
          area.clear();
          area.holder.appendChild(mv.emptyState(
            filtered
              ? "Nothing matches this filter."
              : "The Games vault is empty. Paste your library in bulk, add games one at a time, or sign in to cloud sync to search IGDB and import your Steam library.",
            filtered ? [
              el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "vault.clear-filters", text: "Clear filters", onclick: function () {
                rail.clear(); platSel.value = ""; genreSel.value = ""; tierSel.value = ""; search.value = ""; bar.sync(); search.focus(); refresh(true);
              } })
            ] : [
              el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", text: "▤ Bulk add from a pasted list", onclick: function () { bulkAddModal(refreshAll); } }),
              el("button", { type: "button", class: "k-btn", text: "+ Add one game", onclick: function () { gamesEditor(null, refreshAll); } })
            ]));
          if (cleared === true) { search.focus(); KOS.a11y && KOS.a11y.announce && KOS.a11y.announce("Filters cleared · " + area.countLine.textContent); }
          return;
        }
        area.start(rows);
        if (cleared === true) { search.focus(); KOS.a11y && KOS.a11y.announce && KOS.a11y.announce("Filters cleared · " + area.countLine.textContent); }
      });
    }

    search.addEventListener("input", KOS.ui.debounce(refresh, 220));
    /* the facet selects are wired by mv.selFacet inside the toolbar */
    sortSel.addEventListener("change", function () { p.sort = sortSel.value; persist(p); refresh(); });

    function mountHero() { mv.heroCard(page.heroHolder, "game", mod(), function () { refreshAll(); mountHero(); }); }
    mountHero();
    refresh();
  };
})();
