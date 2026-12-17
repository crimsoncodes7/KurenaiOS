/* Kurenai OS — modules/mediasearch.js
   Search-and-add (Build 3d): find something NEW in the external database
   — deliberately a different surface from the vault filter search, which
   only looks through what you already track. One shared modal, configured
   per module: Anime/Books query AniList's Media search, VN queries VNDB's
   /vn search filter (both query shapes verified live 2026-07-03).

   The add flow is create-then-mirror, NOT the debounced push mechanism:
   picking a status is one deliberate act, so it calls the write API once,
   and only a CONFIRMED remote create produces a local entry with
   syncSource set and lastSyncedAt = now. When the remote create can't
   happen (no connection, or VNDB's CORS wall blocking browser writes),
   the entry is still added LOCALLY with syncSource "manual" — the
   external id is kept, so a later pull sync matches it instead of
   duplicating — and the toast says exactly which of the two happened.

   Governor: a successful add logs through KOS.media.logActivity("added")
   like every other entry creation — same trickle, same rest streak,
   HP untouched.                                                          */
(function () {
  "use strict";
  var el = KOS.ui.el;

  var SEARCH_DEBOUNCE = 220;   // the vault views' search-input interval

  /* per-module wording for the status picker (shared status ids) */
  var STATUS_WORDS = {
    anime: { planned: "Plan to watch", inProgress: "Watching", onHold: "On hold", completed: "Completed", dropped: "Dropped" },
    books: { planned: "Plan to read", inProgress: "Reading", onHold: "On hold", completed: "Completed", dropped: "Dropped" },
    vn: { planned: "Wishlist", inProgress: "Playing", onHold: "Stalled", completed: "Finished", dropped: "Dropped" },
    game: { planned: "Planned", inProgress: "Playing", onHold: "On hold", completed: "Completed", dropped: "Dropped" }
  };
  var STATUS_ORDER = ["planned", "inProgress", "completed", "onHold", "dropped"];

  /* ---------------- result → local entry mapping ---------------- */
  function localFromAniList(r, module, status) {
    var entry = {
      module: module, title: r.title, status: status,
      progress: { current: 0, total: r.total },
      score: 0, genres: r.genres || [],
      externalIds: { anilistId: r.anilistId, malId: r.malId },
      coverUrl: r.coverUrl,
      extra: { format: r.format, seasonYear: r.year, titleEnglish: r.titleEnglish,
               titleRomaji: r.titleRomaji || null, volumes: r.volumes }
    };
    if (module === "books") {
      entry.progress.totalVolumes = r.volumes || null;
      entry.format = KOS.anilist.bookFormat(r.format);
    }
    return entry;
  }
  /* Build 4c — IGDB result → local game entry. Games have no list service
     to mirror to, so the entry is local-only (syncSource "manual") and every
     field stays hand-editable; the IGDB id rides in `extra` purely so a
     repeat add can be recognised. */
  function localFromIgdb(r, status) {
    return {
      module: "game", title: r.title, status: status,
      progress: { current: 0, total: null },
      score: 0, genres: r.genres || [],
      coverUrl: r.coverUrl || null,
      publisher: r.publisher || "",
      platform: r.platformGuess || null,
      syncSource: "manual",
      extra: { igdbId: r.igdbId || null, released: r.releaseDate || null,
               platforms: (r.platforms || []).slice(0, 6) }
    };
  }
  function localFromVndb(r, status) {
    return {
      module: "vn", title: r.title, status: status,
      progress: { current: 0, total: null },
      score: 0, genres: r.genres || [],
      externalIds: { vndbId: r.vndbId },
      coverUrl: r.coverUrl, developer: r.developer || "",
      extra: r.extra || {}
    };
  }

  /* ---------------- the remote create (one deliberate act) ---------------- */
  /* cb(remoteOk, failureNote) — the entry is added locally either way. */
  function remoteCreate(module, result, status, cb) {
    if (module === "vn") {
      KOS.vndb.getConnection(function (err, conn) {
        if (err || !conn.token) { cb(false, "VNDB isn't connected — added locally only."); return; }
        KOS.vndb.setUlist(conn.token, result.vndbId, { status: status }, function (err2) {
          if (err2) { cb(false, err2.message); return; }
          cb(true, null);
        });
      });
    } else {
      KOS.anilist.getConnection(function (err, conn) {
        if (err || !conn.token) { cb(false, "AniList isn't connected.");   /* CL-27: the mirror adds nothing without it */ return; }
        KOS.anilist.saveListEntry(conn.token, { mediaId: result.anilistId, status: status }, function (err2) {
          if (err2) { cb(false, err2.message); return; }
          cb(true, null);
        });
      });
    }
  }

  /* ---------------- the add flow (domain) ----------------
     Extracted DOM-free for Category 6 so the assistant tool and the modal
     share ONE create-then-mirror implementation. cb(err, out) where out =
     { existing }                     — already in the vault, nothing done
     { rec, remote, note }           — created; remote=true means mirrored
                                       to AniList/VNDB, note explains a
                                       local-only fallback.               */
  function createFromResult(module, result, status, cb) {
    /* Build 4c — games: LOCAL add only (no remote list exists). Dedupe by
       the IGDB id kept in extra, then by exact title. */
    if (module === "game") {
      KOS.mediadb.query({ module: "game", search: result.title }, function (e0, rows) {
        var existing = (rows || []).find(function (r2) {
          return (result.igdbId && r2.extra && r2.extra.igdbId === result.igdbId) ||
            r2.titleLower === String(result.title).toLowerCase();
        });
        if (existing) { cb(null, { existing: existing }); return; }
        KOS.mediadb.add(localFromIgdb(result, status), function (err, rec) {
          if (err) { cb(err); return; }
          KOS.media.logActivity(rec, "added");
          cb(null, { rec: rec, remote: false,
            note: "IGDB holds no personal list, so everything stays local and editable." });
        });
      });
      return;
    }
    var idIndex = module === "vn" ? "vndb" : "anilist";
    var idValue = module === "vn" ? result.vndbId : result.anilistId;
    KOS.mediadb.getByExternal(idIndex, idValue, function (e0, existing) {
      if (existing) { cb(null, { existing: existing }); return; }
      remoteCreate(module, result, status, function (remoteOk, failNote) {
        /* Anime and digital Books mirror AniList 1:1 — a title that could
           not be created THERE is not added here (the next pull would only
           remove it again). VN keeps the local fallback: VNDB's CORS wall
           blocks every browser write, so local-first is its only path. */
        if (!remoteOk && module !== "vn") {
          cb(new Error((failNote || "AniList did not accept the entry.") +
            " Nothing was added — the vault mirrors your AniList list, so add it there or reconnect and retry."));
          return;
        }
        var entry = module === "vn" ? localFromVndb(result, status) : localFromAniList(result, module, status);
        if (remoteOk) {
          entry.syncSource = module === "vn" ? "vndb" : "anilist";
          entry.lastSyncedAt = Date.now();
        } else {
          entry.syncSource = "manual";   // the kept external id lets a later pull sync claim it
        }
        KOS.mediadb.add(entry, function (err, rec) {
          if (err) { cb(err); return; }
          KOS.media.logActivity(rec, "added");
          cb(null, { rec: rec, remote: remoteOk, note: remoteOk ? null : (failNote || "Added locally.") });
        });
      });
    });
  }

  /* the modal's wrapper: same domain path + the toasts/status line */
  function addResult(module, result, status, statusNote, onAdded) {
    if (module !== "game") statusNote.textContent = "Creating on " + (module === "vn" ? "VNDB" : "AniList") + "…";
    createFromResult(module, result, status, function (err, out) {
      if (err) { statusNote.textContent = err.message; KOS.ui.toast(err.message, true); return; }
      statusNote.textContent = "";
      if (out.existing) {
        KOS.ui.toast("“" + out.existing.title + "” is already in your vault (" + KOS.media.STATUS_LABEL[out.existing.status] + ").");
        return;
      }
      var rec = out.rec;
      if (module === "game") {
        KOS.ui.toast("“" + rec.title + "” added to your vault — " + out.note);
      } else {
        KOS.ui.toast(out.remote
          ? "“" + rec.title + "” added — created on " + (module === "vn" ? "VNDB" : "AniList") + " and mirrored here."
          : "“" + rec.title + "” added locally. " + (out.note || ""), !out.remote);
      }
      onAdded && onAdded(rec);
    });
  }

  /* ---------------- the dialog ---------------- */
  function open(module, onAdded) {
    var mod = KOS.media.module(module);
    var serviceName = module === "vn" ? "VNDB" : module === "game" ? "IGDB" : "AniList";

    var overlay = KOS.medview.modalOverlay();   // click-outside + Esc close

    var input = el("input", { type: "search", class: "k-msearch k-fs-in", "data-ui": "msearch.input",
      placeholder: "⌕ Search all of " + serviceName + "…",
      "aria-label": "Search " + serviceName });
    var statusNote = el("p", { class: "k-sy-status", "data-ui": "msearch.note", "aria-live": "polite" });
    var results = el("div", { class: "k-fs-results", "data-ui": "msearch.results" });
    var noAni = false;   /* CL-27: Anime/Books add only through AniList, so say so first */

    function render(list) {
      results.innerHTML = "";
      if (!list.length) {
        if (input.value.trim()) results.appendChild(KOS.ui.emptyState({ compact: true, body: "No matches on " + serviceName + "." }));
        return;
      }
      list.forEach(function (r) {
        var pickerHolder = el("div", { class: "k-fs-picker", "data-ui": "msearch.picker", role: "group", "aria-label": "Add as" });
        var addBtn = el("button", { type: "button", class: "k-btn k-btn--sm k-btn--primary", "data-ui": "msearch.add", text: "+ Add", onclick: function () {
          if (pickerHolder.childNodes.length) { pickerHolder.innerHTML = ""; return; }
          STATUS_ORDER.forEach(function (s) {
            var b = el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "msearch.status", "data-status": s,
              text: STATUS_WORDS[module][s],
              onclick: function () {
                pickerHolder.innerHTML = "";
                addResult(module, r, s, statusNote, function (rec) {
                  KOS.ui.state(row, "msch-added", true);
                  addBtn.textContent = "✓ In vault";
                  addBtn.disabled = true;
                  if (onAdded) onAdded(rec);
                });
              } });
            pickerHolder.appendChild(b);
          });
        } });
        var metaBits = [];
        if (r.format) metaBits.push(r.format);
        if (r.year) metaBits.push(String(r.year));
        if (r.released) metaBits.push(r.released.slice(0, 4));
        if (r.total) metaBits.push(r.total + " " + mod.unit + (r.total === 1 ? "" : "s"));
        if (r.developer) metaBits.push(r.developer);
        var row = el("div", { class: "k-fs-row", "data-ui": "msearch.row" }, [
          el("span", { class: "k-fs-cover" }, [KOS.medview.cover({ title: r.title, coverUrl: r.coverUrl || "" }, mod.kanji)]),
          el("div", { class: "k-fs-body" }, [
            el("div", { class: "k-fs-title", text: r.title }),
            el("div", { class: "k-muted k-fs-meta", text: metaBits.join(" · ") })
          ]),
          el("div", { class: "k-fs-act" }, [addBtn, pickerHolder])
        ]);
        addBtn.disabled = noAni;
        results.appendChild(row);
      });
    }

    var seq = 0;
    function runSearch() {
      var term = input.value.trim();
      if (term.length < 2) { render([]); return; }
      var mySeq = ++seq;
      statusNote.textContent = "Searching " + serviceName + "…";
      function handle(err, list) {
        if (mySeq !== seq) return;   // a newer keystroke superseded this one
        statusNote.textContent = err ? err.message : "";
        render(err ? [] : list);
      }
      if (module === "game") {
        KOS.gameapi.igdbSearch(term, null, function (err, list) {
          handle(err, (list || []).map(function (r) {
            /* map onto the shared row fields — released/developer/format
               drive the meta line */
            r.released = r.releaseDate;
            r.developer = r.publisher;
            r.format = (r.platforms || []).slice(0, 3).join(" / ");
            return r;
          }));
        });
      } else if (module === "vn") KOS.vndb.searchVN(term, handle);
      else KOS.anilist.searchMedia(term, module, handle);
    }
    input.addEventListener("input", KOS.ui.debounce(runSearch, SEARCH_DEBOUNCE));

    KOS.medview.dialogBox(overlay, "msearch.dialog", mod.kanji + " Find new — " + serviceName,
      "This searches the whole " + serviceName + " database, not your vault. Picking a status " +
        (module === "game"
          ? "adds the entry locally (IGDB holds no personal list; everything stays hand-editable)."
          : "creates the entry " + (module === "vn" ? "on VNDB (through the cloud relay when you're signed in — browser writes are currently blocked by VNDB's CORS policy — else it falls back to a local add)" : "on your AniList") + " and mirrors it here."),
      el("div", { class: "k-dialog-body k-fs" }, [input, statusNote, results]), null, "k-fs-dialog");
    KOS.ui.openDialog(overlay);
    input.focus();
    if (serviceName === "AniList") KOS.anilist.getConnection(function (e, c) {
      if (c && c.token) return;
      noAni = true;
      results.parentNode.insertBefore(el("p", { class: "k-sy-status", "data-ui": "msearch.connect" }, ["Connect AniList to add titles here. ",
        el("button", { type: "button", class: "k-link", text: "Sync & Import ›", onclick: function () { overlay.close(); KOS.show("mediasync"); } })]), results);
      [].forEach.call(results.querySelectorAll("[data-ui~='msearch.add']"), function (b) { b.disabled = true; });
    });
  }

  KOS.mediaSearch = { open: open, createFromResult: createFromResult, STATUS_WORDS: STATUS_WORDS };
})();
