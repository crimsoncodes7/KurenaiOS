/* Kurenai OS — core/aitools-collection.js
   The assistant's tools for the Collection.
   Shared helpers: aitoolkit.js; the contract every tool keeps: aitools.js. */
(function () {
  "use strict";
  var KOS = window.KOS, T = KOS.ai._kit;
  var MODULES = T.MODULES, def = T.def, fail = T.fail, sanEntry = T.sanEntry, putAndSync = T.putAndSync, validDate = T.validDate;

  /* ======================================================================
     COLLECTION MATRIX
     ====================================================================== */
  def("collection_list_entries", {
    desc: "Query one module's vault by real DB indexes. Paged (100); results are summaries — use collection_get_entry for detail.",
    category: "collection", tier: "read", read: true,
    params: {
      module: { type: "string", enum: MODULES, required: true },
      status: { type: "string", enum: ["planned", "inProgress", "onHold", "completed", "dropped"] },
      genre: { type: "string", maxLen: 60 },
      search: { type: "string", maxLen: 120 },
      favourite: { type: "boolean" },
      format: { type: "string", enum: ["manga", "lightNovel", "oneShot"] },
      platform: { type: "string", enum: ["pc", "playstation", "xbox", "switch", "other"] },
      tier: { type: "string", enum: ["notStarted", "storyComplete", "fullCompletion", "platinum", "abandoned"] },
      priority: { type: "string", enum: ["low", "medium", "high"] },
      shelf: { type: "string", maxLen: 60 },
      sort: { type: "string", enum: ["title", "updated", "score", "progress"] },
      offset: { type: "integer", min: 0 }
    },
    run: function (args, cb) {
      var q = { module: args.module };
      ["status", "genre", "search", "favourite", "format", "platform", "tier", "priority", "shelf", "sort"]
        .forEach(function (k) { if (args[k] !== undefined) q[k] = args[k]; });
      KOS.mediadb.query(q, function (err, rows) {
        if (err) { cb(err); return; }
        var off = args.offset || 0;
        cb(null, { total: rows.length, offset: off,
          entries: rows.slice(off, off + 100).map(function (e) { return sanEntry(e, false); }) });
      });
    }
  });

  def("collection_get_entry", {
    desc: "Vault entries in full (sanitized) detail, one or many, including module-specific axes.",
    category: "collection", tier: "read", read: true, ids: "entryId", idsMax: 25,
    params: { entryId: { type: "integer", required: true, min: 1 } },
    run: function (args, cb) {
      KOS.mediadb.get(args.entryId, function (err, e) {
        if (err || !e) { cb(fail("No collection entry with id " + args.entryId + ".")); return; }
        cb(null, sanEntry(e, true));
      });
    }
  });

  def("collection_get_stats", {
    desc: "Vault-wide statistics: totals per module, top genres, favourites.",
    category: "collection", tier: "read", read: true, params: {},
    run: function (args, cb) {
      KOS.mediadb.stats(function (err, agg) {
        if (err) { cb(err); return; }
        cb(null, agg);
      });
    }
  });

  var ADD_AXES = {
    author: { type: "string", maxLen: 200 },
    format: { type: "string", enum: ["manga", "lightNovel", "oneShot"] },
    developer: { type: "string", maxLen: 200 },
    publisher: { type: "string", maxLen: 200 },
    platform: { type: "string", enum: ["pc", "playstation", "xbox", "switch", "other"] },
    completionTier: { type: "string", enum: ["notStarted", "storyComplete", "fullCompletion", "platinum", "abandoned"] },
    playtimeHours: { type: "number", min: 0, max: 100000 },
    backlogPriority: { type: "string", enum: ["low", "medium", "high"] }
  };
  function axisAllowed(module, key) {
    var per = { author: ["books"], format: ["books"], developer: ["vn"],
      publisher: ["game"], platform: ["game"], completionTier: ["game"],
      playtimeHours: ["game"], backlogPriority: ["game"] };
    return !per[key] || per[key].indexOf(module) !== -1;
  }

  def("collection_add_entry", {
    desc: "Create manual vault entries, one or many (normalise is the schema gate). Anime and digital Books MIRROR AniList: a manual row there is removed by the next pull — use collection_search_external + collection_add_from_external so it is created on AniList first.",
    category: "collection", tier: "reversible", read: false, each: true,
    params: (function () {
      var p = {
        module: { type: "string", enum: MODULES, required: true },
        title: { type: "string", required: true, minLen: 1, maxLen: 300 },
        status: { type: "string", enum: ["planned", "inProgress", "onHold", "completed", "dropped"] },
        score: { type: "number", min: 0, max: 10 },
        notes: { type: "string", maxLen: 5000 },
        genres: { type: "array", maxLen: 10, items: { type: "string", maxLen: 60 } },
        progressCurrent: { type: "integer", min: 0, max: 100000 },
        progressTotal: { type: "integer", min: 0, max: 100000 }
      };
      Object.keys(ADD_AXES).forEach(function (k) { p[k] = ADD_AXES[k]; });
      return p;
    })(),
    run: function (args, cb, batch) {
      for (var k in ADD_AXES) {
        if (args[k] !== undefined && !axisAllowed(args.module, k)) {
          cb(fail("“" + k + "” doesn't apply to the " + args.module + " module.")); return;
        }
      }
      if (args.module === "vn" && (args.progressCurrent !== undefined || args.progressTotal !== undefined)) {
        cb(fail("VN progress derives from routes — add routes instead of setting progress.")); return;
      }
      if (args.module === "game" && (args.progressCurrent !== undefined || args.progressTotal !== undefined)) {
        cb(fail("Game progress derives from playtimeHours — set that instead.")); return;
      }
      KOS.mediadb.query({ module: args.module, search: args.title }, function (e0, rows) {
        var dup = (rows || []).find(function (r) { return r.titleLower === args.title.trim().toLowerCase(); });
        if (dup) { cb(fail("“" + dup.title + "” is already in the " + args.module + " vault (id " + dup.id + ") — update it instead.")); return; }
        var draft = { module: args.module, title: args.title.trim(), status: args.status || "planned",
          syncSource: "manual" };
        if (args.score !== undefined) draft.score = args.score;
        if (args.notes !== undefined) draft.notes = args.notes;
        if (args.genres !== undefined) draft.genres = args.genres;
        if (args.progressCurrent !== undefined || args.progressTotal !== undefined) {
          draft.progress = { current: args.progressCurrent || 0,
            total: args.progressTotal !== undefined ? args.progressTotal : null };
        }
        Object.keys(ADD_AXES).forEach(function (k2) { if (args[k2] !== undefined) draft[k2] = args[k2]; });
        KOS.mediadb.add(draft, function (err, rec) {
          if (err) { cb(err); return; }
          if (batch) batch.media.push([rec, "added"]); else KOS.media.logActivity(rec, "added");
          cb(null, Object.assign(sanEntry(rec, true), {
              mirrorNote: (rec.module === "anime" || rec.module === "books")
                ? "This vault mirrors AniList: the row stays until the next AniList pull, which removes what the list does not carry."
                : undefined }),
            { label: "remove the created entry", run: function (ucb) { KOS.mediadb.remove(rec.id, function () { ucb(null); }); } });
        });
      });
    }
  });

  def("collection_update_entry", {
    desc: "Update vault entries (status/progress/score/notes/module axes) through the same path as the in-app quick edit — push scheduling and reward accounting stay the domain layer's. The same changes to every id, or an item for each.",
    category: "collection", tier: "reversible", read: false, each: true, ids: "entryId",
    params: {
      entryId: { type: "integer", required: true, min: 1 },
      changes: { type: "object", required: true, props: (function () {
        var p = {
          status: { type: "string", enum: ["planned", "inProgress", "onHold", "completed", "dropped"] },
          score: { type: "number", min: 0, max: 10, desc: "0–10 with one decimal (x.x/10); 0 = unrated" },
          favourite: { type: "boolean" },
          notes: { type: "string", maxLen: 5000 },
          genres: { type: "array", maxLen: 10, items: { type: "string", maxLen: 60 } },
          progressCurrent: { type: "integer", min: 0, max: 100000 },
          progressVolumes: { type: "integer", min: 0, max: 10000 },
          mood: { type: "array", maxLen: 8, items: { type: "string", maxLen: 40 } },
          shelves: { type: "array", maxLen: 12, items: { type: "string", maxLen: 60 } },
          contentWarnings: { type: "array", maxLen: 12, items: { type: "string", maxLen: 80 } }
        };
        Object.keys(ADD_AXES).forEach(function (k) { p[k] = ADD_AXES[k]; });
        return p;
      })() }
    },
    run: function (args, cb, batch) {
      KOS.mediadb.get(args.entryId, function (err, entry) {
        if (err || !entry) { cb(fail("No collection entry with id " + args.entryId + ".")); return; }
        var ch = args.changes;
        for (var k in ADD_AXES) {
          if (ch[k] !== undefined && !axisAllowed(entry.module, k)) {
            cb(fail("“" + k + "” doesn't apply to a " + entry.module + " entry.")); return;
          }
        }
        if (ch.progressCurrent !== undefined && (entry.module === "vn" || entry.module === "game")) {
          cb(fail(entry.module === "vn" ? "VN progress derives from routes — use vn_update_routes."
            : "Game progress derives from playtimeHours — change that instead.")); return;
        }
        if (ch.progressVolumes !== undefined && entry.module !== "books") {
          cb(fail("progressVolumes is a books axis.")); return;
        }
        if (ch.mood !== undefined && entry.module !== "books") { cb(fail("mood is a books axis.")); return; }
        if (ch.shelves !== undefined && entry.module !== "books") { cb(fail("shelves is a books axis.")); return; }
        if (ch.contentWarnings !== undefined && entry.module !== "vn") { cb(fail("contentWarnings is a VN axis.")); return; }

        var snapshot = JSON.parse(JSON.stringify(entry));
        var wasCompleted = entry.status === "completed";
        var pushBefore = KOS.mediapush.snapshot(entry);
        if (ch.score !== undefined) ch.score = Math.round(ch.score * 10) / 10;
        Object.keys(ch).forEach(function (k2) {
          if (k2 === "progressCurrent") { entry.progress.current = ch[k2]; }
          else if (k2 === "progressVolumes") { entry.progress.volumes = ch[k2]; }
          else entry[k2] = ch[k2];
        });
        var action = null;
        if (ch.status === "completed" && !wasCompleted) action = "completed";
        else if (ch.progressCurrent !== undefined && ch.progressCurrent > (snapshot.progress.current || 0)) action = "progress";
        putAndSync(entry, pushBefore, action, function (err2, rec) {
          if (err2) { cb(err2); return; }
          cb(null, Object.assign(sanEntry(rec, true), { updated: Object.keys(ch), pushScheduled: !!(KOS.mediapush.eligible(rec)) }),
            { label: "restore previous values", run: function (ucb) {
              putAndSync(snapshot, KOS.mediapush.snapshot(rec), null, function () { ucb(null); });
            } });
        }, batch);
      });
    }
  });

  T.remover("collection_delete_entry", {
    desc: "Delete vault entries for good (each records a cloud tombstone): by ids, or every one of a module, status, or with words in the title. Titles that mirror AniList can't be deleted here.",
    category: "collection", noun: ["title", "titles"], ids: "entryId", idType: { type: "integer", min: 1 },
    filters: { module: { type: "string", enum: MODULES }, status: { type: "string", enum: ["planned", "inProgress", "onHold", "completed", "dropped"] }, search: { type: "string", maxLen: 120 } },
    match: function (args, cb) { KOS.mediadb.query(args, function (err, rows) { cb(err, rows); }); },
    get: function (id, cb) { KOS.mediadb.get(id, function (e, rec) { cb(rec || null); }); },
    name: function (e) { return e.title; },
    refuse: function (e) { return e.syncSource === "anilist" ? "“" + e.title + "” mirrors AniList — remove it from the AniList list and the next pull removes it here." : null; },
    remove: function (e, cb) { KOS.mediadb.remove(e.id, cb); }
  });

  def("collection_set_custom_lists", {
    desc: "Add/remove entries' custom-list memberships, one or many (the union axis every module shares).",
    category: "collection", tier: "reversible", read: false, ids: "entryId",
    params: {
      entryId: { type: "integer", required: true, min: 1 },
      add: { type: "array", maxLen: 6, items: { type: "string", minLen: 1, maxLen: 60 } },
      remove: { type: "array", maxLen: 6, items: { type: "string", minLen: 1, maxLen: 60 } }
    },
    run: function (args, cb) {
      if (!args.add && !args.remove) { cb(fail("Nothing to change — pass add and/or remove.")); return; }
      KOS.mediadb.get(args.entryId, function (err, entry) {
        if (err || !entry) { cb(fail("No collection entry with id " + args.entryId + ".")); return; }
        var prev = (entry.customLists || []).slice();
        entry.customLists = prev.slice();
        (args.add || []).forEach(function (n) {
          n = n.trim();
          if (n && entry.customLists.indexOf(n) === -1) entry.customLists.push(n);
        });
        (args.remove || []).forEach(function (n) {
          var i = entry.customLists.indexOf(n.trim());
          if (i !== -1) entry.customLists.splice(i, 1);
        });
        var regNext = function (i) {
          if (i >= (args.add || []).length) {
            KOS.mediadb.put(entry, function (err2, rec) {
              if (err2) { cb(err2); return; }
              cb(null, { id: rec.id, title: rec.title, module: rec.module, customLists: rec.customLists },
                { label: "restore previous lists", run: function (ucb) {
                  KOS.mediadb.get(args.entryId, function (e3, cur) {
                    if (!cur) { ucb(null); return; }
                    cur.customLists = prev;
                    KOS.mediadb.put(cur, function () { ucb(null); });
                  });
                } });
            });
            return;
          }
          KOS.media.registerList(entry.module, args.add[i], function () { regNext(i + 1); });
        };
        regNext(0);
      });
    }
  });

  def("collection_search_external", {
    desc: "Search the module's provider (AniList / VNDB / IGDB / Open Library) for titles to add. Read-only network on the user's request; results feed collection_add_from_external.",
    category: "collection", tier: "read", read: true,
    params: {
      module: { type: "string", enum: MODULES, required: true },
      query: { type: "string", required: true, minLen: 2, maxLen: 120 },
      platform: { type: "string", enum: ["pc", "playstation", "xbox", "switch"] }
    },
    run: function (args, cb) {
      if (args.module === "game") {
        KOS.gameapi.igdbSearch(args.query, args.platform || null, function (err, list) {
          if (err) { cb(err); return; }
          cb(null, { results: (list || []).slice(0, 15) });
        });
        return;
      }
      if (args.module === "vn") {
        KOS.vndb.getConnection(function (e0, conn) {
          if (e0 || !conn || !conn.token) { cb(fail("VNDB isn't connected — set it up in Sync & Import first.")); return; }
          KOS.vndb.searchVN(conn.token, args.query, function (err, list) {
            if (err) { cb(err); return; }
            cb(null, { results: (list || []).slice(0, 15) });
          });
        });
        return;
      }
      /* anime + books ride AniList search (books = manga there) */
      KOS.anilist.getConnection(function (e0, conn) {
        if (e0 || !conn || !conn.token) { cb(fail("AniList isn't connected — set it up in Sync & Import first.")); return; }
        KOS.anilist.searchMedia(conn.token, args.module, args.query, function (err, list) {
          if (err) { cb(err); return; }
          cb(null, { results: (list || []).slice(0, 15) });
        });
      });
    }
  });

  def("collection_add_from_external", {
    desc: "Add search results to the vault, one or many, via the create-then-mirror path (mirrors to AniList/VNDB when connected; IGDB adds stay local). Pass each candidate object exactly as returned by collection_search_external.",
    category: "collection", tier: "reversible", read: false, each: true,
    params: {
      module: { type: "string", enum: MODULES, required: true },
      candidate: { type: "object", required: true, desc: "one result object from collection_search_external, unmodified" },
      status: { type: "string", enum: ["planned", "inProgress", "onHold", "completed", "dropped"], required: true }
    },
    run: function (args, cb) {
      var c = args.candidate;
      var idField = args.module === "vn" ? "vndbId" : args.module === "game" ? "igdbId" : "anilistId";
      if (!c || typeof c.title !== "string" || (args.module !== "game" && !c[idField])) {
        cb(fail("The candidate must be an unmodified result from collection_search_external (missing " + idField + "/title).")); return;
      }
      KOS.mediaSearch.createFromResult(args.module, c, args.status, function (err, out) {
        if (err) { cb(err); return; }
        if (out.existing) {
          cb(null, { alreadyInVault: true, id: out.existing.id, title: out.existing.title, status: out.existing.status });
          return;
        }
        cb(null, Object.assign(sanEntry(out.rec, false), { mirroredRemotely: !!out.remote, note: out.note || null }),
          { label: "remove the created entry", run: function (ucb) { KOS.mediadb.remove(out.rec.id, function () { ucb(null); }); } });
      });
    }
  });

  /* the Games vault loads on first use (1F) */
  function vaultsFirst(run) {
    return function (args, cb) {
      if (KOS.games || !(KOS.lazy && KOS.lazy.need)) { run(args, cb); return; }
      KOS.lazy.need("page-vaults").then(function () { run(args, cb); }, function () { run(args, cb); });
    };
  }
  def("games_bulk_add", {
    desc: "Bulk-create Planned game drafts from a list of titles (dedupes against the vault and within the list; ONE governor session for the whole act).",
    category: "collection", tier: "consequential", read: false,
    params: { titles: { type: "array", required: true, minLen: 1, maxLen: 100, items: { type: "string", minLen: 1, maxLen: 200 } } },
    run: vaultsFirst(function (args, cb) {
      KOS.games.bulkAddTitles(args.titles.join("\n"), function (err, report) {
        if (err) { cb(err); return; }
        cb(null, report);
      });
    })
  });

  def("collection_sync_provider", {
    desc: "Run a manual provider pull now. AniList pulls MIRROR the list 1:1 (rows the list no longer carries are removed, the physical shelf excepted); VNDB pulls update-and-add. Rewards flow through the one watermark-filtered sync session.",
    category: "collection", tier: "consequential", read: false,
    params: {
      source: { type: "string", enum: ["anilist", "vndb"], required: true },
      module: { type: "string", enum: ["anime", "books", "vn"], required: true }
    },
    run: function (args, cb) {
      KOS.mediasync.run(args.source, args.module, { mode: "update" }, function (err, res) {
        if (err) { cb(err); return; }
        cb(null, { added: res.added, updated: res.updated, unchanged: res.unchanged || 0, removed: res.removed || 0,
          rewardedElsewhereProgress: (res.rewards || []).length });
      });
    }
  });

  def("collection_get_sync_health", {
    desc: "Provider connection + last-sync times, pending/failed pushes, autosync state.",
    category: "collection", tier: "read", read: true, params: {},
    run: function (args, cb) {
      KOS.mediadb.getKV("anilist.lastSync.anime", function (e1, a) {
        KOS.mediadb.getKV("anilist.lastSync.books", function (e2, b) {
          KOS.mediadb.getKV("vndb.lastSync", function (e3, v) {
            KOS.mediapush.getLog(function (e4, log) {
              KOS.autosync.enabled(function (e5, on) {
                cb(null, {
                  lastSync: { anilistAnime: a || null, anilistBooks: b || null, vndb: v || null },
                  autosyncEnabled: !!on,
                  autosyncLastRun: KOS.autosync.lastRun() || null,
                  /* push.log is newest-first (unshift) */
                  recentPushes: (log || []).slice(0, 10).map(function (p) {
                    return { title: p.title, service: p.service, ok: p.ok !== undefined ? p.ok : null, ts: p.ts };
                  })
                });
              });
            });
          });
        });
      });
    }
  });

  def("vn_add_quote", {
    desc: "Log a quote on a VN entry; optionally also make it a personal-deck flashcard (the existing quote→flashcard path).",
    category: "collection", tier: "reversible", read: false, each: true,
    params: {
      entryId: { type: "integer", required: true, min: 1 },
      text: { type: "string", required: true, minLen: 1, maxLen: 2000 },
      context: { type: "string", maxLen: 300 },
      asFlashcard: { type: "boolean" }
    },
    run: function (args, cb) {
      KOS.mediadb.get(args.entryId, function (err, entry) {
        if (err || !entry) { cb(fail("No collection entry with id " + args.entryId + ".")); return; }
        if (entry.module !== "vn") { cb(fail("“" + entry.title + "” isn't a visual novel.")); return; }
        entry.quotes = entry.quotes || [];
        var stamp = Date.now();
        entry.quotes.push({ text: args.text, context: args.context || "", loggedAt: stamp });
        var cardId = null;
        if (args.asFlashcard) {
          cardId = KOS.srs.addCustom(KOS.srs.PERSONAL_SID, "vn",
            args.text, args.context || entry.title,
            { src: { module: "vn", entryId: entry.id, title: entry.title } }).id;
        }
        KOS.mediadb.put(entry, function (err2, rec) {
          if (err2) { cb(err2); return; }
          cb(null, { id: rec.id, title: rec.title, text: args.text, context: args.context, quoteCount: rec.quotes.length, flashcardId: cardId },
            { label: "remove the quote" + (cardId ? " and card" : ""), run: function (ucb) {
              KOS.mediadb.get(args.entryId, function (e3, cur) {
                if (cur && cur.quotes) {
                  cur.quotes = cur.quotes.filter(function (q) { return !(q.text === args.text && q.loggedAt === stamp && q.context === (args.context || "")); });
                  KOS.mediadb.put(cur, function () {
                    if (cardId) KOS.srs.deleteCustom(cardId);
                    ucb(null);
                  });
                } else { if (cardId) KOS.srs.deleteCustom(cardId); ucb(null); }
              });
            } });
        });
      });
    }
  });

  def("vn_update_routes", {
    desc: "Add, clear/unclear or remove a VN's routes — progress re-derives from them (the domain rule).",
    category: "collection", tier: "reversible", read: false,
    params: {
      entryId: { type: "integer", required: true, min: 1 },
      add: { type: "array", maxLen: 20, items: { type: "string", minLen: 1, maxLen: 120 } },
      setCleared: { type: "array", maxLen: 20, items: { type: "object", props: {
        name: { type: "string", required: true, maxLen: 120 },
        cleared: { type: "boolean", required: true }
      } } },
      remove: { type: "array", maxLen: 20, items: { type: "string", minLen: 1, maxLen: 120 } }
    },
    run: function (args, cb) {
      if (!args.add && !args.setCleared && !args.remove) { cb(fail("Nothing to change.")); return; }
      KOS.mediadb.get(args.entryId, function (err, entry) {
        if (err || !entry) { cb(fail("No collection entry with id " + args.entryId + ".")); return; }
        if (entry.module !== "vn") { cb(fail("“" + entry.title + "” isn't a visual novel.")); return; }
        var prev = JSON.parse(JSON.stringify(entry.routes || []));
        var pushBefore = KOS.mediapush.snapshot(entry);
        /* a legacy {name, done: true} route reads cleared, and can be uncleared */
        entry.routes = (entry.routes || []).map(KOS.mediadb.normRoute);
        var missing = [];
        (args.add || []).forEach(function (n) {
          if (!entry.routes.some(function (r) { return r.name === n; })) {
            entry.routes.push(KOS.mediadb.normRoute({ name: n }));
          }
        });
        (args.setCleared || []).forEach(function (op) {
          var r = entry.routes.find(function (x) { return x.name === op.name; });
          if (!r) { missing.push(op.name); return; }
          if (!!r.cleared === op.cleared) return;
          var day = op.cleared ? KOS.srs.todayISO() : null;
          r.cleared = op.cleared; r.status = op.cleared ? "cleared" : "not_started";
          r.completedAt = r.finished = day;
        });
        (args.remove || []).forEach(function (n) {
          entry.routes = entry.routes.filter(function (r) { return r.name !== n; });
        });
        if (missing.length) { cb(fail("No route named: " + missing.join(", ") + ". Nothing was changed.")); return; }
        /* routes drive derived progress, so the pushable snapshot can move —
           mirror quickEdit: schedule only when it actually changed */
        putAndSync(entry, pushBefore, null, function (err2, rec) {
          if (err2) { cb(err2); return; }
          cb(null, { id: rec.id, title: rec.title, routes: rec.routes.map(function (r) { return { name: r.name, cleared: r.cleared }; }),
            progress: rec.progress },
            { label: "restore previous routes", run: function (ucb) {
              KOS.mediadb.get(args.entryId, function (e3, cur) {
                if (!cur) { ucb(null); return; }
                cur.routes = prev;
                KOS.mediadb.put(cur, function () { ucb(null); });
              });
            } });
        });
      });
    }
  });

  T.volumeOut = function (v) {
    return T.tidy({ number: v.number, condition: v.condition, price: v.price, purchaseDate: v.purchaseDate, status: v.status, chaptersRead: v.chaptersRead,
      chaptersTotal: v.chaptersTotal, pagesRead: v.pagesRead, pagesTotal: v.pagesTotal, score: v.score, started: v.started, finished: v.finished });
  };
  def("books_add_physical_volume", {
    desc: "Add physical volumes to a book entry's vault half, one or many (the manual layer that always survives sync).",
    category: "collection", tier: "reversible", read: false, each: true, ids: "number",
    params: {
      entryId: { type: "integer", required: true, min: 1 },
      number: { type: "integer", required: true, min: 1, max: 2000 },
      condition: { type: "string", enum: ["mint", "good", "worn", "damaged"] },
      price: { type: "number", min: 0, max: 100000 },
      purchaseDate: { type: "string", maxLen: 10 }
    },
    run: function (args, cb) {
      if (args.purchaseDate && !validDate(args.purchaseDate)) { cb(fail("purchaseDate must be a real YYYY-MM-DD date.")); return; }
      KOS.mediadb.get(args.entryId, function (err, entry) {
        if (err || !entry) { cb(fail("No collection entry with id " + args.entryId + ".")); return; }
        if (entry.module !== "books") { cb(fail("“" + entry.title + "” isn't a book entry.")); return; }
        entry.physical = entry.physical || { owned: false, volumes: [] };
        if (entry.physical.volumes.some(function (v) { return v.number === args.number; })) {
          cb(fail("Volume " + args.number + " is already in the physical vault for “" + entry.title + "”.")); return;
        }
        entry.physical.owned = true;
        entry.physical.volumes.push({ number: args.number, condition: args.condition || null,
          price: args.price != null ? args.price : null, purchaseDate: args.purchaseDate || null });
        KOS.mediadb.put(entry, function (err2, rec) {
          if (err2) { cb(err2); return; }
          cb(null, Object.assign(T.volumeOut(rec.physical.volumes.filter(function (v) { return v.number === args.number; })[0]), { id: rec.id, title: rec.title, volumeCount: rec.physical.volumes.length }),
            { label: "remove volume " + args.number, run: function (ucb) {
              KOS.mediadb.get(args.entryId, function (e3, cur) {
                if (cur && cur.physical) {
                  cur.physical.volumes = cur.physical.volumes.filter(function (v) { return v.number !== args.number; });
                  cur.physical.owned = cur.physical.volumes.length > 0 ? cur.physical.owned : false;
                  KOS.mediadb.put(cur, function () { ucb(null); });
                } else ucb(null);
              });
            } });
        });
      });
    }
  });
  def("books_remove_volumes", {
    desc: "Take physical volumes off a book entry's shelf, one or many; the entry itself stays.",
    category: "collection", tier: "consequential", read: false, noun: ["volume", "volumes"],
    params: { entryId: { type: "integer", required: true, min: 1 }, numbers: { type: "array", required: true, minLen: 1, maxLen: 500, items: { type: "number", min: 0, max: 9999 } } },
    target: function (args, cb) {
      KOS.mediadb.get(args.entryId, function (err, e) {
        cb(((e && e.physical && e.physical.volumes) || []).filter(function (v) { return args.numbers.indexOf(v.number) >= 0; }).map(function (v) { return { desc: e.title + " volume " + v.number, fp: JSON.stringify(v) }; }));
      });
    },
    run: function (args, cb) {
      KOS.mediadb.get(args.entryId, function (err, entry) {
        var was = entry && entry.physical && entry.physical.volumes, left = (was || []).filter(function (v) { return args.numbers.indexOf(v.number) < 0; });
        if (err || !entry) { cb(fail("No collection entry with id " + args.entryId + ".")); return; }
        if (!was || left.length === was.length) { cb(fail("“" + entry.title + "” has none of those volumes.")); return; }
        var owned = entry.physical.owned;
        entry.physical.volumes = left;
        if (!left.length) entry.physical.owned = false;
        KOS.mediadb.put(entry, function (err2, rec) {
          if (err2) { cb(err2); return; }
          cb(null, { id: rec.id, title: rec.title, deleted: was.length - left.length, volumeCount: left.length }, { label: "put the volumes back", run: function (ucb) {
            KOS.mediadb.get(args.entryId, function (e3, cur) {
              if (!cur) { ucb(null); return; }
              cur.physical = Object.assign({}, cur.physical, { owned: owned, volumes: T.giveBack(((cur.physical || {}).volumes || []), was.filter(function (v) { return left.indexOf(v) >= 0 || !((cur.physical || {}).volumes || []).some(function (x) { return x.number === v.number; }); }), left) });
              KOS.mediadb.put(cur, function () { ucb(null); });
            });
          } });
        });
      });
    }
  });
})();
