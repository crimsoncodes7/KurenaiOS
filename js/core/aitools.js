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
     from. Online models use route() below. */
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

  /* ================= tool routing for the online models (171) =================
     156 schemas are some 18,000 tokens, sent with every turn; a request
     needs a handful. route() reads the request's own words (then the last
     few turns, for "and delete it"), picks the groups they name and offers
     those tools: at most ROUTE_MAX with the two below. A tool nobody
     offered is never out of reach: app_find_tools looks through the whole
     registry and app_run_tool runs what it found, by the same gates. The
     list of offered tools never changes inside a request, which is what
     lets a provider cache it. */
  var ROUTE_MAX = 14, ROUTE_MIN = 6;
  var META = [
    { name: "app_find_tools", description: "Only the tools most likely to fit this request are listed. Call this when none of them does what is needed: say in a few words what you want to do and it returns matching tools with their arguments, to run with app_run_tool.",
      parameters: { type: "object", properties: { query: { type: "string", description: "what you want to do, e.g. \"move a plan row to next week\"", maxLength: 200 } }, required: ["query"], additionalProperties: false } },
    { name: "app_run_tool", description: "Run a tool that app_find_tools returned (never one that is already listed: call that directly).",
      parameters: { type: "object", properties: { tool: { type: "string", description: "the tool's name", maxLength: 80 }, input: { type: "string", description: "its arguments as one JSON object, e.g. {\"id\": 4}", maxLength: 20000 } }, required: ["tool", "input"], additionalProperties: false } }
  ];
  var ALWAYS = ["app_get_context", "app_navigate", "search_app"];
  /* [the words that name it, its tools with the most useful first] */
  var GROUPS = {
    study: [/\b(explain|teach|topics?|notes?|spec|specification|syllabus|understand|what (is|are|does)|how (do|does)|why|revis\w+|study|maths?|computer science|cs|subject|chapter \d|learn)\b/i,
      ["study_search_spec", "study_get_topic", "study_read_notes", "study_list_topics", "study_set_topic_status", "study_set_topic_check", "study_spec_tree", "study_set_topic_note", "study_list_subjects", "study_get_study_stats"]],
    cards: [/\b(flash ?cards?|cards?|decks?|quiz(zes)?|question me|test me|reviews?|due)\b/i,
      ["study_propose_flashcards", "study_get_due_summary", "study_save_proposed", "study_add_flashcard", "study_propose_quiz", "study_list_flashcards", "study_generate_flashcards", "study_generate_quiz", "study_update_flashcard", "study_rate_flashcard", "study_delete_flashcard"]],
    material: [/\b(edit|rewrite|reword|spec tab|quick note|jot|append|(add|put|write)\b.{0,60}\bnotes?|reset (the|my) (topic|notes))\b/i,
      ["study_edit_append", "study_quick_note", "study_edit_row", "study_set_topic_note", "study_edit_move", "study_edit_reset", "study_set_spec_break"]],
    exams: [/\b(exams?|mocks?|papers?|readiness|grades?|marks|percent|tests?|assessments?)\b|\b\d+ ?(\/|out of) ?\d+\b/i,
      ["exams_overview", "exam_detail", "exam_attempts", "study_log_exam_result", "study_list_exam_results", "study_update_exam_result", "study_delete_exam_result", "calendar_list_events", "calendar_update_event"]],
    it: [/\b(it units?|f20\d|ums|nea|unit (marks?|grades?|results?)|distinction|merit)\b/i, ["it_units_get", "it_units_set", "it_units_set_target"]],
    mistakes: [/\b(error log|mistakes?|got (it |that )?wrong)\b/i, ["errorlog_add", "errorlog_list", "errorlog_resolve"]],
    reminders: [/\b(remind(ers?)?|to-?dos?|tasks?)\b/i, ["todo_add_task", "reminders_list", "todo_toggle_task", "todo_list", "todo_delete_task"]],
    habits: [/\b(habits?|routines?|rest day)\b/i, ["routines_list", "routine_tick_step", "routine_add", "routine_rest_day", "todo_tick_habit", "todo_add_habit"]],
    calendar: [/\b(calendar|events?|appointments?|meetings?|lessons?|book in|tomorrow|(mon|tues|wednes|thurs|fri|satur|sun)day|next week|at \d{1,2}([:.]\d\d)? ?(am|pm)?)\b/i,
      ["calendar_list_events", "calendar_add_event", "calendar_update_event", "calendar_delete_event"]],
    day: [/\b(today|tonight|this (morning|afternoon|evening)|my day|check-?in|daily review|what('s| is| should)? .{0,20}\b(next|now|first)|first task|top three)\b/i,
      ["today_overview", "review_today", "review_set_three", "review_set_first"]],
    assignments: [/\b(assignments?|homework|coursework|hand(ed)? in|deadlines?|sub-?tasks?|due)\b/i, ["assignments_list", "assignments_add", "assignments_update", "assignments_subtask"]],
    pacing: [/\b(pacing|weekly plan|(my|class|the) plan|plan (row|for)|braid|carr(y|ied)|(ahead|behind)|this week|row)\b/i,
      ["pacing_get_week", "pacing_add_row", "pacing_tick_row", "pacing_move_row", "pacing_tick_lesson", "pacing_list_weeks", "pacing_get_braid"]],
    goals: [/\b(goals?|targets?|aim)\b/i, ["goals_list", "goals_add", "goals_update", "goals_types", "goals_delete"]],
    money: [/\b(money|spen[dt]|spending|budgets?|bills?|subscriptions?|transactions?|income|wages?|savings?|pots?|afford|paid|cost)\b|[£€$]\s?\d/i,
      ["money_overview", "money_add_transaction", "money_transactions", "money_set_budget", "money_add_rule", "money_confirm_bill", "money_skip_bill", "money_add_pot", "money_transfer", "money_delete_transaction"]],
    wishlist: [/\b(wish ?list|buy(ing)?|bought|purchased?|pre-?order|budget planner)\b/i,
      ["wishlist_list", "wishlist_add_item", "wishlist_update_item", "wishlist_mark_purchased", "wishlist_set_status", "wishlist_set_budget", "wishlist_remove_item"]],
    collection: [/\b(anime|manga|books?|light novels?|vns?|visual novels?|games?|watch(ed|ing)?|played|playing|finished|episodes?|chapters?|volumes?|collection|vault|scores?|rat(e|ing)|anilist|vndb|favou?rites?|series|recommend\w*)\b/i,
      ["collection_list_entries", "collection_get_entry", "collection_update_entry", "collection_search_external", "collection_add_from_external", "media_log_activity", "collection_get_stats", "collection_add_entry", "collection_set_custom_lists", "collection_delete_entry"]],
    shrine: [/\b(shrine|tied)\b/i, ["shrine_get_order", "shrine_set_order"]],
    quotes: [/\bquotes?\b/i, ["collection_add_quote", "vn_add_quote", "collection_list_entries"]],
    vn: [/\b(vns?|visual novels?|routes?)\b/i, ["vn_update_routes", "vn_update_chapters", "vn_add_quote"]],
    volumes: [/\b(volumes?|physical|shelf|manga|light novels?)\b/i, ["books_update_volume", "books_add_physical_volume"]],
    games: [/\b(games|backlog|steam)\b/i, ["games_bulk_add"]],
    governor: [/\b(gold|xp|hp|levels?|shop|themes?|cosmetics?|seal|streaks?|unlock)\b/i,
      ["governor_get_status", "governor_list_shop", "governor_buy_item", "governor_set_cosmetic", "governor_get_session_log"]],
    focus: [/\b(focus|pomodoro|timer|stopwatch|sessions?|minutes?|mins?)\b/i, ["focus_start_session", "focus_get_state", "focus_pause_resume", "focus_end_session", "focus_switch", "governor_get_session_log"]],
    code: [/\b(code|c#|coding|program(ming)?|python|sql|daily 20)\b/i, ["code_overview", "code_lesson", "code_skills"]],
    mind: [/\b(mind|psychology|philosophy|concepts?)\b/i, ["mind_overview", "mind_concept"]],
    ja: [/\b(japanese|kana|kanji|hiragana|katakana)\b|[\u3040-\u30ff\u4e00-\u9faf]/i, ["ja_overview", "ja_lesson"]],
    creatives: [/\b(creatives?|art|drawing|sketch\w*|graphic design|writing|portfolio)\b/i, ["creatives_overview", "creatives_portfolio"]],
    labs: [/\b(labs?|simulations?|sims?|visuali[sz]e|trace|sandbox)\b/i, ["labs_list"]],
    files: [/\b(files?|pdfs?|attach(ed|ments?)|documents?|worksheets?|pages?)\b/i, ["files_list", "file_text", "attachments_list", "attachments_set_note", "attachments_delete"]],
    backup: [/\b(back ?ups?|export)\b/i, ["archive_get_backup_info", "archive_export_backup"]],
    sync: [/\b(sync\w*|cloud|anilist|vndb|connected|connection)\b/i, ["sync_cloud_status", "sync_cloud_sync_now", "collection_sync_provider", "collection_get_sync_health", "sync_retry_pushes", "sync_set_autosync"]],
    notifications: [/\b(notifications?|alerts?|bell|unread)\b/i, ["notifications_list", "notifications_mark_read"]],
    memory: [/\b(remember|forget|memor(y|ies)|about me)\b/i, ["memory_list", "memory_save", "memory_update", "memory_delete"]],
    scheduled: [/\b(scheduled? (a )?messages?|every (day|morning|evening|week|\w+day)|message me|send me)\b/i, ["schedule_list", "schedule_add", "schedule_remove"]]
  };
  var VIEW_GROUPS = [
    [/^(ref|subject|worked|trace|oop|sims|tracker)$/, ["study", "cards"]], [/^(review|due|cardstats|personaldeck)$/, ["cards", "study"]], [/^exam/, ["exams", "study"]],
    [/^(matrix|anime|books|vn|game|seasonal|mangaka|aniprofile|vndbprofile)$/, ["collection"]], [/^shrine$/, ["shrine", "collection"]], [/^wishlist$/, ["wishlist"]],
    [/^goals$/, ["goals"]], [/^money/, ["money"]], [/^calendar$/, ["calendar", "day"]], [/^(tasks|reminders)$/, ["reminders", "day"]], [/^(habits|routines)$/, ["habits"]],
    [/^assignments$/, ["assignments"]], [/^pacing$/, ["pacing"]], [/^notifications$/, ["notifications"]], [/^focus$/, ["focus"]], [/^governor$/, ["governor"]],
    [/^code/, ["code"]], [/^mind/, ["mind"]], [/^(ja|japanese)/, ["ja"]], [/^creatives?/, ["creatives"]], [/^files?$/, ["files"]], [/^data$/, ["backup", "sync"]], [/^mediasync$/, ["sync"]]
  ];
  /* what is being asked FOR: within a group the tools of that verb go first,
     so a cap never leaves out the one tool the request is about */
  var VERBS = [
    [/\b(delete|remove|undo|get rid of|clear|drop|cancel)\b/i, /_(delete|remove|reset|skip)/],
    [/\b(change|update|edit|move|reschedule|rename|correct|fix|set)\b/i, /_(update|move|edit|set|switch)/],
    [/\b(mark|done|complete[d]?|finish(ed)?|tick|confirm)\b/i, /_(set_topic_status|tick|toggle|update|log|confirm|mark|resolve|subtask|end)/],
    [/\b(add|new|create|make|log|record|save|put)\b/i, /_(add|log|propose|save)/]
  ];
  function byVerb(group, text) {
    var v = VERBS.filter(function (x) { return x[0].test(text || ""); })[0], tools = GROUPS[group][1];
    if (!v) return tools;
    /* the first of the group stays in front: it finds what the verb acts on */
    var hit = tools.filter(function (n) { return v[1].test(n); });
    return hit.slice(0, 1).concat(tools.slice(0, 1), hit.slice(1), tools).filter(function (n, i, a) { return a.indexOf(n) === i; });
  }
  function groupsIn(text) { return Object.keys(GROUPS).filter(function (g) { return GROUPS[g][0].test(text || ""); }); }
  function groupsOf(tools) {
    var out = [];
    Object.keys(GROUPS).forEach(function (g) { if ((tools || []).some(function (n) { return GROUPS[g][1].indexOf(n) >= 0; })) out.push(g); });
    return out;
  }
  /* opts: {text, recent (earlier words), used (tools run a moment ago), view,
     category, allowed (a Set-like), keep (what the last request offered)}.
     Returns {names, groups}: groups are those the request itself named. */
  function route(opts) {
    var order = [], seen = {}, max = ROUTE_MAX - META.length;
    function add(n) { if (order.length < max && !seen[n] && TOOLS[n] && (!opts.allowed || opts.allowed.has(n))) { seen[n] = 1; order.push(n); } }
    /* a turn from each in rotation, so no group crowds the others out */
    function deal(groups, upTo) {
      var lists = groups.map(function (g) { return byVerb(g, opts.text); });
      for (var i = 0, any = true; any && order.length < upTo; i++) {
        any = false;
        lists.forEach(function (l) { if (l[i]) { any = true; if (order.length < upTo) add(l[i]); } });
      }
    }
    var named = groupsIn(opts.text);
    ALWAYS.forEach(add);
    if (T.pending.get()) add("study_save_proposed");
    deal(named, max);
    var wanted = order.slice();
    /* short on words ("yes, do that one"): what was just being talked about */
    if (order.length < ALWAYS.length + ROUTE_MIN) deal(groupsOf(opts.used), max);
    if (order.length < ALWAYS.length + ROUTE_MIN) deal(groupsIn(opts.recent), max);
    if (order.length < ALWAYS.length + ROUTE_MIN) {
      VIEW_GROUPS.forEach(function (v) { if (v[0].test(opts.view || "")) deal(v[1], ALWAYS.length + ROUTE_MIN); });
      deal(opts.category === "crud" ? ["day", "reminders", "calendar"] : ["study", "day"], ALWAYS.length + ROUTE_MIN);
    }
    /* the last request's tools still cover this one: offer the same list,
       which the provider has already cached */
    if (opts.keep && opts.keep.length && wanted.concat(named.length ? [] : order).every(function (n) { return opts.keep.indexOf(n) >= 0; }) &&
      opts.keep.every(function (n) { return TOOLS[n] && (!opts.allowed || opts.allowed.has(n)); })) order = opts.keep.slice();
    var at = {}; Object.keys(TOOLS).forEach(function (n, i) { at[n] = i; });
    order.sort(function (a, b) { return at[a] - at[b]; });
    return { names: order, groups: named };
  }
  /* app_find_tools: the whole registry, best match first */
  var PLAIN = /^(the|and|for|with|from|into|that|this|user|users|want|need|tool|tools|about|their|what|which|have|has|can|you|all|any|one|new)$/;
  function find(query, allowed, max) {
    var words = String(query || "").toLowerCase().split(/[^a-z0-9#]+/).filter(function (w) { return w.length > 2 && !PLAIN.test(w); })
      .map(function (w) { return w.length > 4 ? w.replace(/(ing|ed|es|s)$/, "") : w; });
    var hot = {};
    groupsIn(query).forEach(function (g) { GROUPS[g][1].forEach(function (n) { hot[n] = 1; }); });
    return Object.keys(TOOLS).filter(function (n) { return !allowed || allowed.has(n); }).map(function (n) {
      var d = TOOLS[n].desc.toLowerCase(), score = hot[n] ? 2 : 0;
      if (String(query).toLowerCase().indexOf(n) >= 0) score += 20;
      words.forEach(function (w) { if (n.indexOf(w) >= 0) score += 3; if (d.indexOf(w) >= 0) score += 1; });
      return { n: n, s: score };
    }).filter(function (x) { return x.s > 0; }).sort(function (a, b) { return b.s - a.s; }).slice(0, max || 6).map(function (x) { return x.n; });
  }

  /* ================= the public surface ================= */
  KOS.ai.tools = {
    shortlist: shortlist,
    route: route,
    find: find,
    META: META,
    ROUTE_MAX: ROUTE_MAX,
    GROUPS: GROUPS,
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
