/* Kurenai OS — core/aitools.js (Category 6 Phase B)
   The explicit assistant tool registry: the public surface, loaded after
   aitoolkit.js (shared helpers) and the aitools-<area>.js files (the
   tools). ONLY tools defined there, or through define() below, can ever
   run — the orchestrator refuses everything else. Every tool:

   - wraps the EXISTING domain function the UI already uses (or the shared
     extraction made for it) — business rules are never reimplemented here;
   - validates its arguments against a strict schema BEFORE anything runs
     (types, enums, ranges, lengths, unknown-field rejection — no silent
     coercion), then revalidates its target against live state at execute
     time (a proposal-time id is never trusted);
   - declares its minimum autonomy tier: "read" (no confirmation),
     "reversible" (may auto-run under user permissions; supplies an undo
     where reliable), "consequential" (explicit confirmation, enforced by
     the orchestrator — deletions, gold, bulk mutations, manual syncs,
     purchases/budget);
   - returns a MINIMAL, serializable, sanitized result — never whole
     stores, data-URL images, tokens, or reward bookkeeping.

   Tool names use underscores (provider function-name constraint).
   run(args, cb) with cb(err, result, undo?) where undo = {label, run(cb)}.
   Governor invariants hold by construction: every write goes through the
   same path the UI uses, so session logging, the reward watermark, push
   scheduling and the planner's zero-governor/zero-network boundary are the
   domain layer's, not duplicated here.                                    */
(function () {
  "use strict";
  var KOS = window.KOS, T = KOS.ai._kit;
  var TOOLS = T.TOOLS, validate = T.validate, toSchema = T.toSchema, def = T.def, fail = T.fail;

  /* ================= local-model tool shortlisting =================
     A small local model (Ollama) has a tiny context window — sending all
     ~80 tool schemas overflows it (verified: 83 tools = 8832 tokens vs a
     4096 ctx). This picks a DETERMINISTIC, ≤max relevant subset from the
     request category + the live view, so the local model gets a focused
     toolset. The Phase C orchestrator still VALIDATES/GATES/EXECUTES the
     full registry — this only trims what the model is offered to choose
     from. Cloud models (Gemini/DeepSeek) get the full list unchanged. */
  var UNIVERSAL_TOOLS = ["app_get_context", "search_app"];
  /* each domain's most useful tools, in priority order (curated) */
  var DOMAIN_TOOLS = {
    study: ["study_search_spec", "study_get_topic", "study_read_notes", "labs_list", "exams_overview", "exam_detail", "exam_attempts",
      "study_propose_flashcards", "study_save_proposed", "study_add_flashcard",
      "study_generate_flashcards", "study_generate_quiz", "study_list_topics",
      "study_set_topic_status", "study_get_due_summary"],
    collection: ["collection_list_entries", "collection_get_entry", "collection_update_entry",
      "collection_add_entry", "collection_search_external", "collection_add_from_external",
      "media_log_activity", "collection_get_stats"],
    planner: ["todo_list", "todo_add_task", "todo_toggle_task", "calendar_list_events",
      "calendar_add_event", "assignments_list", "assignments_add", "pacing_get_week", "reminders_list",
      "assignments_update", "pacing_tick_row", "notifications_list", "wishlist_list", "wishlist_add_item",
      "goals_list", "goals_add", "money_overview", "money_add_transaction"],
    governor: ["governor_get_status", "governor_list_shop", "governor_buy_item",
      "focus_get_state", "focus_start_session", "focus_switch", "focus_end_session"],
    archive: ["archive_get_backup_info", "attachments_list", "attachments_set_note", "schedule_list", "schedule_add"],
    memory: ["memory_list", "memory_save"],
    sync: ["sync_cloud_status", "collection_get_sync_health", "collection_sync_provider"]
  };
  /* which domain the current view belongs to (live context) */
  function viewDomain(view) {
    if (!view) return null;
    if (/^(ref|subject|review|due|cardstats|tracker|personaldeck|worked|trace|oop|sims)$/.test(view)) return "study";
    if (/^(matrix|anime|books|vn|game|seasonal|mangaka|shrine|aniprofile|vndbprofile)$/.test(view)) return "collection";
    if (/^(wishlist|goals)$/.test(view)) return "planner";
    if (/^(calendar|tasks|reminders|assignments|pacing|notifications)$/.test(view)) return "planner";
    if (view === "focus") return "governor";
    if (view === "governor") return "governor";
    if (view === "data") return "archive";
    if (view === "mediasync") return "sync";
    return null;
  }
  /* ordered domain preference per request category */
  var CATEGORY_DOMAINS = {
    crud: ["planner", "collection", "study", "governor"],
    tutor: ["study", "collection", "planner"],
    generation: ["study"],
    complex: ["study", "collection", "planner", "governor", "sync", "archive", "memory"]
  };
  function shortlist(opts) {
    opts = opts || {};
    var max = opts.max || 12;
    var allowed = opts.allowed || null;   // Set of permitted names, or null = all
    function isAllowed(n) { return TOOLS[n] && (!allowed || allowed.has(n)); }
    var order = [], seen = {};
    function add(n) { if (order.length < max && isAllowed(n) && !seen[n]) { seen[n] = true; order.push(n); } }
    UNIVERSAL_TOOLS.forEach(add);
    /* live-context domain first, then the category's preferred domains */
    var domains = [];
    var vd = viewDomain(opts.view);
    if (vd) domains.push(vd);
    (CATEGORY_DOMAINS[opts.category] || CATEGORY_DOMAINS.complex).forEach(function (d) {
      if (domains.indexOf(d) === -1) domains.push(d);
    });
    domains.forEach(function (d) { (DOMAIN_TOOLS[d] || []).forEach(add); });
    return order;
  }

  /* ================= the public surface ================= */
  KOS.ai.tools = {
    shortlist: shortlist,
    /* pending generated-but-unsaved artifact ("add it"/"save that" target) */
    getPendingArtifact: T.pending.get,
    clearPendingArtifact: T.pending.clear,
    updatePendingArtifact: T.pending.update,
    names: function () { return Object.keys(TOOLS); },
    get: function (name) {
      var t = TOOLS[name];
      if (!t) return null;
      return { name: name, desc: t.desc, category: t.category, tier: t.tier, read: !!t.read };
    },
    list: function (opts) {
      opts = opts || {};
      return Object.keys(TOOLS).filter(function (n) {
        if (opts.category && TOOLS[n].category !== opts.category) return false;
        if (opts.tier && TOOLS[n].tier !== opts.tier) return false;
        return true;
      }).map(function (n) { return KOS.ai.tools.get(n); });
    },
    /* provider-facing definitions (real JSON Schemas) */
    schemas: function (names) {
      return (names || Object.keys(TOOLS)).filter(function (n) { return TOOLS[n]; })
        .map(function (n) {
          return { name: n, description: TOOLS[n].desc, parameters: toSchema(TOOLS[n].params) };
        });
    },
    validate: validate,
    /* a domain that switches on later (Routines, the Daily Review: roadmap
       5.10) registers its own tools then, under the same contract */
    define: function (name, spec) { if (!TOOLS[name]) def(name, spec); },
    /* execute = validate again + run. cb(err, result, undo|null).
       Tier GATING is the orchestrator's job (Phase C) — execute is the
       mechanism, never the policy. */
    execute: function (name, args, cb) {
      var v = validate(name, args);
      if (!v.ok) { cb(fail("Invalid arguments for " + name + ": " + v.errors.join("; "))); return; }
      try {
        TOOLS[name].run(v.args, function (err, result, undo) {
          cb(err || null, result, undo || null);
        });
      } catch (e) {
        cb(fail(name + " failed: " + (e && e.message ? e.message : String(e))));
      }
    }
  };
  delete KOS.ai._kit;   /* the registry is closed: define() above is the only way in */
  /* the domains that registered before this loaded (1F) */
  if (KOS.ai._toolsLoaded) KOS.ai._toolsLoaded();
})();
