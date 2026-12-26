/* Kurenai OS — core/media.js
   Collection Matrix domain layer (Build 3a): the module registry, the
   MAL-format XML import (fallback path), activity logging and the rest
   streak.

   Governor contract for this whole module:
   - logging consumption feeds a small XP/gold trickle via the normal
     sessions pipeline (type "media");
   - HP is NEVER touched in either direction — media sessions are excluded
     from the HP day-drain's activity check and award 0 HP;
   - media activity keeps its own "rest streak", fully independent of the
     study streak (sessions.js owns both derivations).
   Bulk sync/import NEVER logs sessions — only deliberate user actions do,
   otherwise importing 650 shows would flood the log and mint gold.        */
(function () {
  "use strict";
  window.KOS = window.KOS || {};

  /* ---------------- module registry ----------------
     Anime (3a), Books (3b — manga, light novels, one-shots in one module),
     Visual Novels (3c — VNDB-synced metadata + manual routes/CG/quotes) and
     Games (3e — manual-entry by design: Steam's data API blocks browser
     CORS, and Steam OpenID sign-in was tested live and abandoned; the bulk
     paste-in tool is the quick-start path instead). All four are real. */
  var MODULES = [
    { id: "anime", label: "Anime", kanji: "映", unit: "ep",
      unitName: "episodes", real: true, accent: "var(--anime)",
      desc: "Watching, planned, completed — synced from AniList or tracked by hand." },
    { id: "books", label: "Books", kanji: "本", unit: "ch",
      unitName: "chapters", real: true, accent: "var(--books)",
      desc: "Manga & light novels — digital tracking and the physical vault on one entry: what you read via AniList, what you own volume by volume." },
    { id: "vn", label: "Visual Novels", kanji: "選", unit: "route",
      unitName: "routes", real: true, accent: "var(--vn)",
      desc: "VNDB-synced metadata; routes, CG counter, content warnings and the quote log are yours to build." },
    { id: "game", label: "Games", kanji: "遊", unit: "hr",
      unitName: "hours", real: true, accent: "var(--games)",
      desc: "Manual-first, permanently: completion tiers, platforms, playtime, backlog priority — pasted in bulk or added one by one; no API exists that a browser may use." }
  ];
  function module_(id) {
    if (id === "manga" || id === "ln") id = "books";   // pre-v3 rows
    return MODULES.find(function (m) { return m.id === id; }) || MODULES[0];
  }
  var FORMAT_LABEL = { manga: "Manga", lightNovel: "Light Novel", oneShot: "One-shot" };
  var CONDITION_LABEL = { mint: "Mint", good: "Good", worn: "Worn", damaged: "Damaged" };
  var CONDITION_COLOR = { mint: "#6F9A5E", good: "#5F7FBF", worn: "#C0912F", damaged: "#B5573F" };
  var STATUS_LABEL = {
    planned: "Planned", inProgress: "In progress", onHold: "On hold",
    completed: "Completed", dropped: "Dropped"
  };
  var STATUS_COLOR = {
    planned: "#5F7FBF", inProgress: "#6F9A5E", onHold: "#C0912F",
    completed: "#8A63A8", dropped: "#9A8F7B"
  };
  /* Build 3e — Games label maps (enums live in mediadb) */
  var TIER_LABEL = {
    notStarted: "Not started", storyComplete: "Story complete",
    fullCompletion: "Full completion", platinum: "Platinum / 100%",
    abandoned: "Abandoned"
  };
  var TIER_COLOR = {
    notStarted: "#6f6488", storyComplete: "#45d6a8",
    fullCompletion: "#7b9ef8", platinum: "#F2C46D", abandoned: "#FF2E44"
  };
  var PLATFORM_LABEL = {
    pc: "PC", playstation: "PlayStation", xbox: "Xbox", switch: "Switch", other: "Other"
  };
  var PRIORITY_LABEL = { low: "Low", medium: "Medium", high: "High" };
  var PRIORITY_COLOR = { low: "#7E899A", medium: "#F2C46D", high: "#FF2E44" };

  /* ---------------- XML import (fallback path) ----------------
     AniList's MAL-compatible export. Structure confirmed from a real file:
     <myanimelist><anime>…</anime></myanimelist> (or <manga> — same pattern
     with chapter/volume fields).

     ID SEMANTICS (verified live, 2026-07-02): series_animedb_id is the MAL
     id. It merely LOOKS like an AniList id on old titles because the two
     sites share ids below ~22000 (e.g. CLANNAD AS = 4181 on both); modern
     entries diverge completely ([Oshi no Ko] = MAL 52034 / AniList 150672),
     and the export's own comments show entries with no MAL mapping are
     skipped. So imports store malId; enrichment queries idMal_in and
     backfills the AniList id from the response, which is what lets a later
     authenticated sync match these rows instead of duplicating them.
     Gives skeleton data only — no cover, no genres; enrichment fills those. */
  var XML_STATUS = {
    "watching": "inProgress", "reading": "inProgress",
    "completed": "completed",
    "on-hold": "onHold", "onhold": "onHold",
    "dropped": "dropped",
    "plan to watch": "planned", "plan to read": "planned", "planning": "planned"
  };
  function xmlDate(s) {
    /* 0000-00-00 is the export's unset-date sentinel */
    if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s) || s === "0000-00-00") return null;
    return s;
  }
  function textOf(node, tag) {
    var n = node.getElementsByTagName(tag)[0];
    return n ? (n.textContent || "").trim() : "";   // textContent unwraps CDATA
  }
  function parseXML(text) {
    var doc = new DOMParser().parseFromString(text, "text/xml");
    if (doc.getElementsByTagName("parsererror").length) {
      return { error: "That file isn't readable XML — export it again from AniList (Settings → Apps → Export)." };
    }
    var root = doc.getElementsByTagName("myanimelist")[0];
    if (!root) return { error: "No <myanimelist> root — this doesn't look like an AniList/MAL export." };

    /* <manga> tags land in the Books module (3b). Their field pattern
       (series_mangadb_id / series_chapters / my_read_chapters + the volume
       twins) follows the MAL export format by analogy with the verified
       anime shape — it has NOT yet been checked against a real AniList
       manga export file; the volume/series_type reads are defensive so an
       absent tag costs nothing. The MAL-id semantics ARE applied from the
       start (same discovery as anime — see the block comment above). */
    var kinds = [["anime", "anime"], ["manga", "books"]];
    var entries = [], module = null;
    kinds.forEach(function (k) {
      var nodes = root.getElementsByTagName(k[0]);
      if (!nodes.length) return;
      module = module || k[1];
      Array.prototype.forEach.call(nodes, function (n) {
        var isAnime = k[1] === "anime";
        var id = parseInt(textOf(n, isAnime ? "series_animedb_id" : "series_mangadb_id"), 10);
        var total = parseInt(textOf(n, isAnime ? "series_episodes" : "series_chapters"), 10);
        var cur = parseInt(textOf(n, isAnime ? "my_watched_episodes" : "my_read_chapters"), 10);
        var score = parseFloat(textOf(n, "my_score"));
        var status = XML_STATUS[textOf(n, "my_status").toLowerCase()] || "planned";
        var entry = {
          module: k[1],
          title: textOf(n, "series_title") || "Untitled",
          status: status,
          progress: { current: isNaN(cur) ? 0 : cur, total: !total ? null : total },
          score: isNaN(score) ? 0 : score,
          dates: { started: xmlDate(textOf(n, "my_start_date")),
                   finished: xmlDate(textOf(n, "my_finish_date")) },
          externalIds: { malId: isNaN(id) ? null : id },
          notes: textOf(n, "my_comments"),
          syncSource: "import",
          lastSyncedAt: null
        };
        if (!isAnime) {
          var volsRead = parseInt(textOf(n, "my_read_volumes"), 10);
          var volsTotal = parseInt(textOf(n, "series_volumes"), 10);
          entry.progress.volumes = isNaN(volsRead) ? null : volsRead;
          entry.progress.totalVolumes = !volsTotal ? null : volsTotal;
          var st = textOf(n, "series_type").toLowerCase();
          entry.format = /light.?novel|novel/.test(st) ? "lightNovel"
            : /one.?shot/.test(st) ? "oneShot" : "manga";
        }
        entries.push(entry);
      });
    });
    if (!entries.length) return { error: "The file parsed but held no <anime>/<manga> entries." };
    return { module: module, entries: entries, userName: textOf(root, "user_name") || null };
  }

  /* ---------------- activity logging (governor trickle) ----------------
     One session entry per deliberate act of tracking: +1 episode, a status
     change, a manual add, a score. subject/ref stay null — this is rest,
     not study, and the RAG/streak/HP machinery must never see it as study. */
  function logActivity(entry, action) {
    return KOS.sessions.log({
      type: "media",
      subject: null, ref: null, dur: null,
      metrics: {
        module: entry.module, entryId: entry.id || null,
        title: entry.title, action: action
      }
    });
  }

  /* one instruction that moved several titles on: one act, one session (invariant 5) */
  function logActivityBatch(acts) {
    if (acts.length === 1) return logActivity(acts[0][0], acts[0][1]);
    return KOS.sessions.log({ type: "media", subject: null, ref: null, dur: null,
      metrics: { module: acts[0][0].module, action: "bulk-update", count: acts.length, title: acts.length + " titles",
        titles: acts.slice(0, 5).map(function (a) { return a[0].title; }) } });
  }

  /* Reward-on-sync (Build 3j): a pull that discovered progress made
     elsewhere (mal-sync bumping AniList, edits on the sites) logs exactly
     ONE session per sync, proportional to what was discovered — the same
     one-deliberate-act shape as the games bulk paste-in, so a sync can
     never flood the log. bulkUpsert supplies the events (already filtered
     through the per-entry watermark); this just turns them into the
     session the governor prices. Returns the session or null. */
  /* bk:collection#2: what a provider pull changed, kept per source and
     module so Sync & Import can say it later (counts only; per device) */
  function noteSyncResult(source, module, res) {
    if (!res || !KOS.mediadb) return;
    KOS.mediadb.setKV("sync.result." + source + "." + module, { at: Date.now(), added: res.added || 0, updated: res.updated || 0,
      removed: res.removed || 0, unchanged: res.unchanged || 0, kept: res.kept || 0 }, function () {});
  }
  function logSyncRewards(module, events) {
    if (!events || !events.length) return null;
    var units = events.reduce(function (a, ev) { return a + (ev.units || 0); }, 0);
    var advances = events.filter(function (ev) { return ev.statusAdvanced; }).length;
    return KOS.sessions.log({
      type: "media", subject: null, ref: null, dur: null,
      metrics: {
        module: module, action: "sync-reward",
        entries: events.length, units: units, advances: advances,
        titles: events.slice(0, 5).map(function (ev) { return ev.title; })
      }
    });
  }

  /* An autonomous cycle can reconcile several providers at once. Keep that
     deliberate background work to one Governor ledger entry rather than one
     entry per provider/module. Manual provider syncs still use the singular
     helper above because each button press is a separate user action. */
  function logSyncRewardBatch(groups) {
    groups = (groups || []).filter(function (g) { return g && g.events && g.events.length; });
    if (!groups.length) return null;
    if (groups.length === 1) return logSyncRewards(groups[0].module, groups[0].events);
    var events = groups.reduce(function (all, g) { return all.concat(g.events); }, []);
    var units = events.reduce(function (a, ev) { return a + (ev.units || 0); }, 0);
    var advances = events.filter(function (ev) { return ev.statusAdvanced; }).length;
    return KOS.sessions.log({
      type: "media", subject: null, ref: null, dur: null,
      metrics: {
        module: "integrations", modules: groups.map(function (g) { return g.module; }),
        action: "sync-reward", entries: events.length, units: units, advances: advances,
        titles: events.slice(0, 5).map(function (ev) { return ev.title; })
      }
    });
  }

  /* ---------------- vault dedup (Build 3h) ----------------
     One-time repair for the VNDB duplication bug (synced rows landed with
     vndbId null, so every re-sync inserted the list fresh), kept around
     because it is safe to re-run: it only ever merges rows that are
     unambiguously the same thing.

     Clustering, per module: rows sharing the module's primary external id
     merge; a row with NO id joins a cluster only when exactly ONE
     id-bearing cluster shares its title (case-insensitive) — with zero it
     merges with same-title id-less rows, with several it is left alone.
     Merging keeps the UNION of the manual layer across all copies
     (routes by name, quotes by text, CG counter maxima, warnings/tags/
     genres/mood/shelves, notes concatenated, favourite, physical,
     external ids) and takes list state from the most recently synced/
     edited copy. cb(err, {merged, removed, titles}).                     */
  function dedupKey(e) {
    var x = e.externalIds || {};
    if (e.module === "vn") return x.vndbId != null ? "v:" + x.vndbId : null;
    if (e.module === "game") return x.steamAppId != null ? "s:" + x.steamAppId : null;
    return x.anilistId != null ? "a:" + x.anilistId
      : x.malId != null ? "m:" + x.malId : null;
  }
  var RT_RANK = { not_started: 0, playing: 1, cleared: 2 };
  function mergeCluster(rows) {
    rows = rows.slice().sort(function (a, b) { return (a.createdAt || 0) - (b.createdAt || 0); });
    var keeper = rows.find(function (e) { return dedupKey(e) != null; }) || rows[0];
    var freshest = rows.slice().sort(function (a, b) {
      return (b.lastSyncedAt || b.updatedAt || 0) - (a.lastSyncedAt || a.updatedAt || 0);
    })[0];
    var out = JSON.parse(JSON.stringify(keeper)), nr = KOS.mediadb.normRoute;
    out.routes = (out.routes || []).map(nr);
    rows.forEach(function (r) {
      if (r === keeper) return;
      Object.keys(r.externalIds || {}).forEach(function (k) {
        if (out.externalIds[k] == null && r.externalIds[k] != null) out.externalIds[k] = r.externalIds[k];
      });
      (r.routes || []).map(nr).forEach(function (rt) {
        var hit = (out.routes || []).find(function (x) { return x.name.toLowerCase() === rt.name.toLowerCase(); });
        if (!hit) { out.routes.push(rt); return; }
        /* the further status wins with its dates; the rest fills gaps */
        if ((RT_RANK[rt.status] || 0) > (RT_RANK[hit.status] || 0)) {
          ["status", "cleared", "completedAt", "finished"].forEach(function (k) { hit[k] = rt[k] != null ? rt[k] : null; });
        }
        ["ending", "score", "started", "finished", "notes"].forEach(function (k) { if (!hit[k] && rt[k]) hit[k] = rt[k]; });
        if (rt.hours > (hit.hours || 0)) hit.hours = rt.hours;
        if (!hit.coverUrl && rt.coverUrl) { hit.coverUrl = rt.coverUrl; hit.coverCrop = rt.coverCrop || null; }
        if (hit.cleared) hit.completedAt = hit.finished;
      });
      (r.chapters || []).forEach(function (ch) {
        var hitC = (out.chapters || []).find(function (x) { return x.name.toLowerCase() === ch.name.toLowerCase(); });
        if (!hitC) { out.chapters.push(ch); return; }
        if ((KOS.mediadb.STATUS_RANK[ch.status] || 0) > (KOS.mediadb.STATUS_RANK[hitC.status] || 0)) hitC.status = ch.status;
        if (!hitC.code && ch.code) hitC.code = ch.code;
      });
      (r.quotes || []).forEach(function (q) {
        if (!(out.quotes || []).some(function (x) { return x.text === q.text; })) out.quotes.push(q);
      });
      /* the VN progress source: a chosen mode survives, the higher
         percentage wins (like the CG counter) */
      if (out.progressMode == null && r.progressMode) out.progressMode = r.progressMode;
      if (out.chapterMode == null && r.chapterMode) out.chapterMode = r.chapterMode;
      if (r.progressPercent != null && (out.progressPercent == null || r.progressPercent > out.progressPercent)) {
        out.progressPercent = r.progressPercent;
      }
      if (r.module === "vn" && r.playtimeHours != null && (out.playtimeHours == null || r.playtimeHours > out.playtimeHours)) {
        out.playtimeHours = r.playtimeHours;
      }
      ["contentWarnings", "tags", "genres", "mood", "shelves"].forEach(function (k) {
        (r[k] || []).forEach(function (v) { if (out[k].indexOf(v) === -1) out[k].push(v); });
      });
      if (r.cgGallery) {
        if (r.cgGallery.totalKnown != null &&
            (out.cgGallery.totalKnown == null || r.cgGallery.totalKnown > out.cgGallery.totalKnown)) {
          out.cgGallery.totalKnown = r.cgGallery.totalKnown;
        }
        if ((r.cgGallery.unlockedCount || 0) > (out.cgGallery.unlockedCount || 0)) {
          out.cgGallery.unlockedCount = r.cgGallery.unlockedCount;
        }
      }
      if (r.notes && String(r.notes).trim() && out.notes.indexOf(r.notes) === -1) {
        out.notes = out.notes ? out.notes + "\n\n" + r.notes : r.notes;
      }
      out.favourite = out.favourite || !!r.favourite;
      if (!out.watchUrl && r.watchUrl) { out.watchUrl = r.watchUrl; out.watchLabel = r.watchLabel || null; }
      if (!out.physical && r.physical) out.physical = r.physical;
      else if (out.physical && r.physical &&
               (r.physical.volumes || []).length > (out.physical.volumes || []).length) out.physical = r.physical;
      if (r.dnf && r.dnf.isDnf && !(out.dnf && out.dnf.isDnf)) out.dnf = r.dnf;
      /* one title, one history: both copies' journals (Reports 5.1) */
      out.journal = KOS.mediadb.unionJournal(out.journal, r.journal);
      out.activityAt = Math.max(out.activityAt || 0, r.activityAt || 0) || null;
      ["developer", "author", "publisher"].forEach(function (k) { if (!out[k] && r[k]) out[k] = r[k]; });
      if (!out.coverUrl && r.coverUrl) {
        out.coverUrl = r.coverUrl;
        out.coverCrop = r.coverCrop || null;
        out.coverCropSource = r.coverCropSource || (r.coverCrop ? r.coverUrl : null);
      } else if (!out.coverCrop && r.coverCrop && r.coverUrl === out.coverUrl) {
        out.coverCrop = r.coverCrop;
        out.coverCropSource = r.coverCropSource || r.coverUrl;
      }
      Object.keys(r.extra || {}).forEach(function (k) {
        if (out.extra[k] == null && r.extra[k] != null) out.extra[k] = r.extra[k];
      });
      out.createdAt = Math.min(out.createdAt || Date.now(), r.createdAt || Date.now());
    });
    /* list state follows the freshest copy; an unrated freshest never
       erases a rating another copy holds (same rule as the push payload) */
    out.status = freshest.status;
    out.score = freshest.score || Math.max.apply(null, rows.map(function (r) { return r.score || 0; }));
    out.dates = freshest.dates;
    out.syncSource = freshest.syncSource;
    out.lastSyncedAt = freshest.lastSyncedAt;
    out.progress = freshest.progress;   // vn/game re-derive in normalise anyway
    return out;
  }
  function dedupeVault(module, cb) {
    KOS.mediadb.query({ module: module }, function (err, all) {
      if (err) { cb(err); return; }
      var clusters = [], byId = {}, byTitleNull = {}, titleClusters = {};
      all.forEach(function (e) {
        var key = dedupKey(e);
        if (key == null) return;   // id-less rows placed in the 2nd pass
        if (byId[key] != null) { clusters[byId[key]].push(e); return; }
        byId[key] = clusters.length;
        (titleClusters[e.titleLower] = titleClusters[e.titleLower] || []).push(clusters.length);
        clusters.push([e]);
      });
      all.forEach(function (e) {
        if (dedupKey(e) != null) return;
        var hits = titleClusters[e.titleLower] || [];
        if (hits.length === 1) { clusters[hits[0]].push(e); return; }
        if (hits.length > 1) return;   // ambiguous — leave the row alone
        if (byTitleNull[e.titleLower] != null) { clusters[byTitleNull[e.titleLower]].push(e); return; }
        byTitleNull[e.titleLower] = clusters.length;
        clusters.push([e]);
      });
      var dupes = clusters.filter(function (c) { return c.length > 1; });
      var report = { merged: dupes.length, removed: 0, titles: [] };
      var ci = 0;
      (function next(err2) {
        if (err2) { cb(err2, report); return; }
        if (ci >= dupes.length) { cb(null, report); return; }
        var rows = dupes[ci++];
        var merged = mergeCluster(rows);
        report.titles.push(merged.title + " (×" + rows.length + ")");
        KOS.mediadb.put(merged, function (err3) {
          if (err3) { next(err3); return; }
          var losers = rows.filter(function (r) { return r.id !== merged.id; });
          /* GO-29 / CL-90: a goal or Wishlist link to a folded row follows the row kept */
          if (KOS.mediaLink) losers.forEach(function (l) { KOS.mediaLink.repoint(l, merged); });
          var li = 0;
          (function del(err4) {
            if (err4) { next(err4); return; }
            if (li >= losers.length) { next(null); return; }
            report.removed++;
            KOS.mediadb.remove(losers[li++].id, del);
          })(null);
        });
      })(null);
    });
  }

  /* the AniList contract: Anime and the digital half of Books MIRROR the
     AniList list on every pull — manual "Sync now" and the autosync cycle
     alike. There is no mode to pick: what AniList no longer carries goes,
     duplicates fold into one row, and only the physical shelf is outside
     its reach (mediadb.bulkUpsert, replace.mirror). */
  function mirrorOpts(module, listNames) {
    /* CL-37: the lists AniList holds, so Manage lists leaves them to AniList */
    if (Array.isArray(listNames)) KOS.mediadb.setKV("aniLists." + module, listNames, function () {});
    return { replace: { module: module, source: "anilist", mirror: true,
      lists: Array.isArray(listNames) ? listNames : null,
      protect: protectedCardIds(module) } };
  }

  /* entry ids referenced by personal flashcards (quote→card, 3c) — the
     replace-mode wipe must never delete an entry a card points back to */
  function protectedCardIds(module) {
    var out = [];
    ((KOS.store.state.custom || {}).cards || []).forEach(function (c) {
      if (c.src && c.src.module === module && c.src.entryId != null) out.push(c.src.entryId);
    });
    return out;
  }

  /* ---------------- the editor registry ----------------
     Replaces the pre-refactor monkey-patch chain (each vault module used
     to wrap KOS.mediaEditor, so routing depended purely on script-tag
     order — the old invariant #28 / rough edge R8). Now: each vault view
     registers its editor under its module id at load time
     (KOS.mediaEditors.anime = …), and this dispatcher routes on
     entry.module, falling back to the anime editor (the generic base).
     Editors return their overlay element; KOS.mediaEditorHooks run after
     the modal is in the DOM with (entry, overlayEl) — wishlist's
     "on your wishlist" banner registers here. Script-tag order between
     the vault modules no longer matters. */
  KOS.mediaEditors = {};
  KOS.mediaEditorHooks = [];
  KOS.mediaEditor = function (entry, onSaved) {
    /* the editors ride the vaults' bundle (1F): from search, the Shrine or
       the Matrix, load it first and then open (callers need no overlay back) */
    if (!KOS.mediaEditors.anime && KOS.lazy && KOS.lazy.need) {
      KOS.lazy.need("page-vaults").then(function () { if (KOS.mediaEditors.anime) KOS.mediaEditor(entry, onSaved); });
      return null;
    }
    var id = entry && entry.module;
    if (id === "manga" || id === "ln") id = "books";   // pre-v3 rows
    var editor = (id && KOS.mediaEditors[id]) || KOS.mediaEditors.anime;
    var overlay = editor(entry, onSaved);
    KOS.mediaEditorHooks.forEach(function (hook) { hook(entry, overlay || null); });
    return overlay;
  };

  /* ---------------- custom lists (Build 3k) ----------------
     A membership axis EVERY module shares (VN/games finally get lists too).
     Names registered in media kv (`customLists.<module>`) so a freshly-made,
     still-empty list persists; the live set is the union of that registry
     with names actually in use across the vault. AniList-synced lists appear
     automatically because normalise/bulkUpsert carry entry.customLists. */
  function listKey(module) { return "customLists." + module; }
  function customLists(module, cb) {
    KOS.mediadb.getKV(listKey(module), function (e0, reg) {
      var set = {};
      (Array.isArray(reg) ? reg : []).forEach(function (n) { if (n) set[n] = true; });
      KOS.mediadb.query({ module: module }, function (err, rows) {
        if (!err) (rows || []).forEach(function (e) {
          (e.customLists || []).forEach(function (n) { if (n) set[n] = true; });
        });
        cb(null, Object.keys(set).sort(function (a, b) { return a.toLowerCase() < b.toLowerCase() ? -1 : 1; }));
      });
    });
  }
  function registerList(module, name, cb) {
    name = String(name || "").trim();
    if (!name) { cb && cb(null); return; }
    KOS.mediadb.getKV(listKey(module), function (e0, reg) {
      reg = Array.isArray(reg) ? reg : [];
      if (reg.indexOf(name) === -1) reg.push(name);
      KOS.mediadb.setKV(listKey(module), reg, function () { cb && cb(null, name); });
    });
  }
  /* rename/delete rewrite membership across every entry that holds the name,
     then update the kv registry. cb(err, touchedCount). */
  function rewriteLists(module, from, to, cb) {
    KOS.mediadb.query({ module: module, customList: from }, function (err, rows) {
      if (err) { cb && cb(err); return; }
      var i = 0, touched = 0;
      (function step() {
        if (i >= rows.length) {
          KOS.mediadb.getKV(listKey(module), function (e0, reg) {
            reg = (Array.isArray(reg) ? reg : []).filter(function (n) { return n !== from; });
            if (to && reg.indexOf(to) === -1) reg.push(to);
            KOS.mediadb.setKV(listKey(module), reg, function () { cb && cb(null, touched); });
          });
          return;
        }
        var e = rows[i++];
        e.customLists = (e.customLists || []).filter(function (n) { return n !== from; });
        if (to && e.customLists.indexOf(to) === -1) e.customLists.push(to);
        touched++;
        KOS.mediadb.put(e, step);
      })();
    });
  }
  function renameList(module, from, to, cb) { rewriteLists(module, from, String(to || "").trim(), cb); }
  function deleteList(module, name, cb) { rewriteLists(module, name, null, cb); }

  /* ---------------- progress, said one way (audit MTX-6 / U-30) ----------------
     The same quantity was printed four ways on one page: "69 / 76",
     "13 ch", "7/8 vol", "14 / 26 ch". One helper, one grammar:

       total known    →  "36 / 96 ch"
       total unknown  →  "36 ch"
       games          →  "71 hr"          (playtime is the progress axis)
       VN percentage  →  "40%"            (unit "%" — a set figure, not a count)
       VN time        →  "12 / ~40 hr"     (hours against VNDB's length estimate)
       nothing yet    →  ""               (callers decide what absence means)

     `long: true` spells the unit out for prose ("36 of 96 chapters"). This
     is display formatting only — it reads the entry, never writes it, and
     every surface that shows progress goes through it so two cards can
     never disagree about spacing again. */
  var LONG_UNIT = { ep: "episodes", ch: "chapters", route: "routes", hr: "hours" };
  var LONG_ONE = { episodes: "episode", chapters: "chapter", routes: "route", hours: "hour" };
  function progressText(e, opts) {
    opts = opts || {};
    if (!e) return "";
    var mod = module_(e.module);
    if (e.module === "game") {
      if (e.playtimeHours == null) return "";
      return opts.long
        ? e.playtimeHours + " " + (e.playtimeHours === 1 ? "hour" : "hours") + " played"
        : e.playtimeHours + " hr";
    }
    var p = e.progress || {};
    var cur = p.current || 0, total = p.total || null;
    if (p.unit === "%") return cur ? (opts.long ? cur + "% through" : cur + "%") : "";
    /* the entry's own unit when it carries one (a VN counting chapters),
       else the module's */
    var unit = p.unit || mod.unit;
    if (opts.long) {
      unit = LONG_UNIT[unit] || mod.unitName || unit;
      /* "1 of 1 route", "1 hour" (audit CL-28): the count it is read
         against decides the number */
      if ((total || cur) === 1 && LONG_ONE[unit]) unit = LONG_ONE[unit];
    }
    /* "ep" / "ch" / "hr" are abbreviations and never take an s; "route" is
       a whole word and "2 / 2 route" is simply wrong */
    else if (unit.length > 3 && (total || cur) !== 1) unit = LONG_UNIT[unit] || unit;
    if (!cur && !total) return "";
    var tot = total ? (p.estimate ? "~" : "") + total : null;
    if (opts.long) return total ? cur + " of " + tot + " " + unit : cur + " " + unit;
    return total ? cur + " / " + tot + " " + unit : cur + " " + unit;
  }
  /* the 0–100 completion of an entry, or null where there is nothing to
     complete against (a game, or a series with no known total) */
  function progressPct(e) {
    if (!e || e.module === "game") return null;
    var p = e.progress || {};
    if (!p.total) return null;
    return Math.max(0, Math.min(100, Math.round(100 * (p.current || 0) / p.total)));
  }
  /* what a progress BAR should show: {pct, open} or null for no bar.
     A known total gives the honest fraction. A series still releasing has
     no total to count against, yet "36 ep in" is progress the card should
     not hide — so the bar sits half full, flagged `open` (the fill fades
     at its end instead of stopping) and its title says why. Nothing
     started → no bar. One rule so anime, books, VN, the hero and the
     rows can never disagree about it. */
  function progressFill(e) {
    if (!e || e.module === "game") return null;
    var p = e.progress || {};
    var pct = progressPct(e);
    if (pct !== null) return { pct: pct, open: false, title: progressText(e) };
    /* Books read by the VOLUME (light novels): no chapter count, but
       volumes read are the progress — against the series' volume count
       when AniList knows it, half full and open when it doesn't */
    if (e.module === "books" && !(p.current > 0) && p.volumes > 0) {
      var tv = p.totalVolumes || (e.extra && e.extra.volumes) || null;
      var vt = p.volumes + (tv ? " / " + tv : "") + " vol";
      if (tv) return { pct: Math.max(0, Math.min(100, Math.round(100 * p.volumes / tv))), open: false, title: vt };
      return { pct: 50, open: true, title: vt + " — still releasing, no final count yet" };
    }
    if (!(p.current > 0)) return null;
    var why = p.unit === "hr" ? " — VNDB has no length estimate to compare against yet" : " — still releasing, no final count yet";
    return { pct: 50, open: true, title: progressText(e) + why };
  }
  /* the bar itself, in the shared .subj-track grammar; cls is the
     placement class (med-track on a card, vh-track on the hero) */
  /* the one card bar (invariant 63), on the shared k-bar: the fill width
     rides --p, and an open bar (a series still releasing) is half-full */
  function progressBar(e, cls) {
    var f = progressFill(e);
    if (!f) return null;
    var bar = KOS.ui.el("div", { class: "k-bar k-mbar" + (cls ? " " + cls : ""), "data-ui": "media.bar media.bar-track",
      title: f.title, role: "img", "aria-label": f.title }, [
      KOS.ui.el("i", { "data-ui": "media.bar-fill" })
    ]);
    bar.style.setProperty("--p", f.pct + "%");
    if (f.open) KOS.ui.state(bar, "open", true);
    return bar;
  }

  var store = KOS.store;

  /* ---------------- the Shrine's order for tied scores (roadmap 1.5) ----------------
     When several favourites share a score, the user sets their order. It
     is stored per score in the SYNCED state document,
     state.media.shrine.order["<score>"] = [syncId, …] (syncId is the
     cross-device identity, invariant 32), next to the hall note — the
     Shrine's module/sort filters stay per device. The cloud merge takes an
     order list whole (it is an ordering, not a set: an element-wise merge
     could double or lose a title). Ranking by score reads it: listed titles
     first in the stored order, then any title that joined the tier later,
     in the incoming order — so a newly tied title joins the end. */
  function scoreKey(score) {
    var n = Number(score);
    if (!isFinite(n) || n <= 0) return null;          // unrated titles have no tier
    return String(Math.round(Math.min(10, n) * 10) / 10);
  }
  function entryKey(e) {
    return e && e.syncId ? String(e.syncId) : (e && e.id != null ? "id:" + e.id : null);
  }
  function orderRoot() {
    var sh = store.state.media && store.state.media.shrine;
    return sh && sh.order && typeof sh.order === "object" ? sh.order : null;
  }
  function tierOrder(score) {
    var k = scoreKey(score), o = orderRoot();
    var list = k && o && Array.isArray(o[k]) ? o[k] : [];
    return list.filter(function (x, i) { return typeof x === "string" && x && list.indexOf(x) === i; });
  }
  /* setTierOrder(score, ids) — ids are syncIds (or entries). An empty list
     removes the tier's order. Returns the stored list, or null for an
     unrated score. */
  function setTierOrder(score, ids) {
    var k = scoreKey(score);
    if (!k) return null;
    var clean = [];
    (Array.isArray(ids) ? ids : []).forEach(function (x) {
      var id = x && typeof x === "object" ? entryKey(x) : (x == null ? null : String(x));
      if (id && clean.indexOf(id) === -1 && clean.length < 500) clean.push(id);
    });
    store.state.media = store.state.media || {};
    var sh = store.state.media.shrine = store.state.media.shrine || { module: "", sort: "score", description: "" };
    sh.order = sh.order && typeof sh.order === "object" ? sh.order : {};
    if (clean.length) sh.order[k] = clean; else delete sh.order[k];
    store.save();
    return clean;
  }
  /* apply the stored orders to entries already ranked by score (best
     first). Pure: a new array, nothing written. Only runs of EQUAL score
     move, so the score ranking itself can never change. */
  function applyTierOrder(entries) {
    var out = [], i = 0, list = entries || [];
    while (i < list.length) {
      var k = scoreKey(list[i] && list[i].score), j = i + 1;
      while (j < list.length && k && scoreKey(list[j] && list[j].score) === k) j++;
      var run = list.slice(i, j);
      if (k && run.length > 1) {
        var order = tierOrder(k), rank = {};
        order.forEach(function (id, n) { rank[id] = n; });
        run = run.map(function (e, n) { return { e: e, n: n, r: rank[entryKey(e)] }; })
          .sort(function (a, b) {
            var ra = a.r == null ? Infinity : a.r, rb = b.r == null ? Infinity : b.r;
            return ra - rb || a.n - b.n;
          })
          .map(function (x) { return x.e; });
      }
      Array.prototype.push.apply(out, run);
      i = j;
    }
    return out;
  }
  /* the tied tiers of a ranked list — every score two or more titles share
     — for the "Set order" control: [{score, key, entries}] best first */
  function tiedTiers(entries) {
    var ranked = applyTierOrder(entries), tiers = [], cur = null;
    ranked.forEach(function (e) {
      var k = scoreKey(e && e.score);
      if (!k) { cur = null; return; }
      if (!cur || cur.key !== k) { cur = { score: Number(k), key: k, entries: [] }; tiers.push(cur); }
      cur.entries.push(e);
    });
    return tiers.filter(function (t) { return t.entries.length > 1; });
  }

  KOS.media = {
    MODULES: MODULES,
    module: module_,
    progressText: progressText,
    progressPct: progressPct,
    progressFill: progressFill,
    progressBar: progressBar,
    customLists: customLists,
    registerList: registerList,
    renameList: renameList,
    deleteList: deleteList,
    STATUS_LABEL: STATUS_LABEL,
    STATUS_COLOR: STATUS_COLOR,
    TIER_LABEL: TIER_LABEL,
    TIER_COLOR: TIER_COLOR,
    PLATFORM_LABEL: PLATFORM_LABEL,
    PRIORITY_LABEL: PRIORITY_LABEL,
    PRIORITY_COLOR: PRIORITY_COLOR,
    FORMAT_LABEL: FORMAT_LABEL,
    CONDITION_LABEL: CONDITION_LABEL,
    CONDITION_COLOR: CONDITION_COLOR,
    parseXML: parseXML,
    logActivity: logActivity, logActivityBatch: logActivityBatch,
    logSyncRewards: logSyncRewards, noteSyncResult: noteSyncResult,
    logSyncRewardBatch: logSyncRewardBatch,
    dedupeVault: dedupeVault,
    mergeRows: mergeCluster,
    mirrorOpts: mirrorOpts,
    protectedCardIds: protectedCardIds,
    /* 1.5 the Shrine's order for tied scores */
    shrineOrder: {
      scoreKey: scoreKey,
      entryKey: entryKey,
      get: tierOrder,
      set: setTierOrder,
      apply: applyTierOrder,
      tiers: tiedTiers
    }
  };
})();
