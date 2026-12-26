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
      "assignments_update", "pacing_tick_row", "pacing_delete_rows", "todo_update_task", "notifications_list", "wishlist_list", "wishlist_add_item",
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
      ["exams_overview", "exam_detail", "exam_attempts", "study_log_exam_result", "study_list_exam_results", "study_update_exam_result", "study_delete_exam_result", "exam_add", "exam_update", "exam_set_scope", "exam_delete"]],
    it: [/\b(it units?|f20\d|ums|nea|unit (marks?|grades?|results?)|distinction|merit)\b/i, ["it_units_get", "it_units_set", "it_units_set_target"]],
    mistakes: [/\b(error log|mistakes?|got (it |that )?wrong)\b/i, ["errorlog_add", "errorlog_list", "errorlog_resolve", "errorlog_update", "errorlog_delete"]],
    reminders: [/\b(remind(ers?)?|to-?dos?|tasks?)\b/i, ["todo_add_task", "reminders_list", "todo_toggle_task", "todo_update_task", "todo_delete_task", "todo_list", "todo_edit_lists"]],
    habits: [/\b(habits?|routines?|rest day)\b/i, ["routines_list", "routine_tick_step", "routine_add", "routine_update", "routine_delete", "routine_rest_day", "todo_tick_habit", "todo_add_habit"]],
    calendar: [/\b(calendar|events?|appointments?|meetings?|lessons?|book in|tomorrow|(mon|tues|wednes|thurs|fri|satur|sun)day|next week|at \d{1,2}([:.]\d\d)? ?(am|pm)?)\b/i,
      ["calendar_list_events", "calendar_add_event", "calendar_update_event", "calendar_delete_event"]],
    day: [/\b(today|tonight|this (morning|afternoon|evening)|my day|check-?in|daily review|what('s| is| should)? .{0,20}\b(next|now|first)|first task|top three)\b/i,
      ["today_overview", "review_today", "review_set_three", "review_set_first"]],
    assignments: [/\b(assignments?|homework|coursework|hand(ed)? in|deadlines?|sub-?tasks?|due)\b/i, ["assignments_list", "assignments_add", "assignments_update", "assignments_subtask", "assignments_delete"]],
    pacing: [/\b(pacing|weekly plan|(my|class|the|whole|entire) plan|plan (rows?|for|weeks?)|braid|carr(y|ied)|(ahead|behind)|this week|row)\b/i,
      ["pacing_get_week", "pacing_list_rows", "pacing_add_row", "pacing_update_row", "pacing_tick_row", "pacing_move_row", "pacing_delete_rows", "pacing_tick_lesson", "pacing_list_weeks", "pacing_set_week", "pacing_delete_weeks", "pacing_get_braid"]],
    goals: [/\b(goals?|targets?|aim)\b/i, ["goals_list", "goals_add", "goals_update", "goals_types", "goals_delete"]],
    money: [/\b(money|spen[dt]|spending|budgets?|bills?|subscriptions?|transactions?|income|wages?|savings?|pots?|afford|paid|cost)\b|[£€$]\s?\d/i,
      ["money_overview", "money_add_transaction", "money_transactions", "money_set_budget", "money_add_rule", "money_confirm_bill", "money_skip_bill", "money_add_pot", "money_transfer", "money_update_transaction", "money_delete_transaction", "money_rules", "money_update_rule", "money_delete_rule", "money_update_pot", "money_edit_category"]],
    wishlist: [/\b(wish ?list|buy(ing)?|bought|purchased?|pre-?order|budget planner)\b/i,
      ["wishlist_list", "wishlist_add_item", "wishlist_update_item", "wishlist_mark_purchased", "wishlist_set_status", "wishlist_set_budget", "wishlist_remove_item"]],
    collection: [/\b(anime|manga|books?|light novels?|vns?|visual novels?|games?|watch(ed|ing)?|played|playing|finished|episodes?|chapters?|volumes?|collection|vault|scores?|rat(e|ing)|anilist|vndb|favou?rites?|series|recommend\w*)\b/i,
      ["collection_list_entries", "collection_get_entry", "collection_update_entry", "collection_search_external", "collection_add_from_external", "media_log_activity", "collection_get_stats", "collection_add_entry", "collection_set_custom_lists", "collection_delete_entry"]],
    shrine: [/\b(shrine|tied)\b/i, ["shrine_get_order", "shrine_set_order"]],
    quotes: [/\bquotes?\b/i, ["collection_list_quotes", "collection_add_quote", "vn_add_quote", "collection_delete_quotes", "collection_list_entries"]],
    vn: [/\b(vns?|visual novels?|routes?)\b/i, ["vn_update_routes", "vn_update_chapters", "vn_add_quote"]],
    volumes: [/\b(volumes?|physical|shelf|manga|light novels?)\b/i, ["books_update_volume", "books_add_physical_volume", "books_remove_volumes"]],
    games: [/\b(games|backlog|steam)\b/i, ["games_bulk_add"]],
    governor: [/\b(gold|xp|hp|levels?|shop|themes?|cosmetics?|seal|streaks?|unlock)\b/i,
      ["governor_get_status", "governor_list_shop", "governor_buy_item", "governor_set_cosmetic", "governor_get_session_log"]],
    focus: [/\b(focus|pomodoro|timer|stopwatch|sessions?|minutes?|mins?)\b/i, ["focus_start_session", "focus_get_state", "focus_pause_resume", "focus_end_session", "focus_switch", "governor_get_session_log"]],
    code: [/\b(code|c#|coding|program(ming)?|python|sql|daily 20)\b/i, ["code_overview", "code_lesson", "code_skills"]],
    mind: [/\b(mind|psychology|philosophy|concepts?)\b/i, ["mind_overview", "mind_concept"]],
    ja: [/\b(japanese|kana|kanji|hiragana|katakana)\b|[\u3040-\u30ff\u4e00-\u9faf]/i, ["ja_overview", "ja_lesson"]],
    creatives: [/\b(creatives?|art|drawing|sketch\w*|graphic design|writing|portfolio)\b/i, ["creatives_overview", "creatives_portfolio"]],
    labs: [/\b(labs?|simulations?|sims?|visuali[sz]e|trace|sandbox)\b/i, ["labs_list"]],
    files: [/\b(files?|folders?|pdfs?|attach(ed|ments?)|documents?|worksheets?|pages?)\b/i, ["files_list", "file_text", "file_update", "files_folders", "attachments_list", "attachments_set_note", "attachments_delete"]],
    backup: [/\b(back ?ups?|export)\b/i, ["archive_get_backup_info", "archive_export_backup"]],
    sync: [/\b(sync\w*|cloud|anilist|vndb|connected|connection)\b/i, ["sync_cloud_status", "sync_cloud_sync_now", "collection_sync_provider", "collection_get_sync_health", "sync_retry_pushes", "sync_set_autosync"]],
    notifications: [/\b(notifications?|alerts?|bell|unread)\b/i, ["notifications_list", "notifications_mark_read", "notifications_clear"]],
    memory: [/\b(remember|forget|memor(y|ies)|about me)\b/i, ["memory_list", "memory_save", "memory_update", "memory_delete"]],
    scheduled: [/\b(scheduled? (a )?messages?|every (day|morning|evening|week|\w+day)|message me|send me)\b/i, ["schedule_list", "schedule_add", "schedule_update", "schedule_remove"]],
    reports: [/\b(reports?|weekly review|last (week|month|term|year))\b/i, ["reports_list", "report_get"]],
    badges: [/\b(badges?|achievements?|badge wall)\b/i, ["achievements_list"]]
  };
  var VIEW_GROUPS = [
    [/^(ref|subject|worked|trace|oop|sims|tracker)$/, ["study", "cards"]], [/^(review|due|cardstats|personaldeck)$/, ["cards", "study"]], [/^exam/, ["exams", "study"]],
    [/^(matrix|anime|books|vn|game|seasonal|mangaka|aniprofile|vndbprofile)$/, ["collection"]], [/^shrine$/, ["shrine", "collection"]], [/^wishlist$/, ["wishlist"]],
    [/^goals$/, ["goals"]], [/^money/, ["money"]], [/^calendar$/, ["calendar", "day"]], [/^(tasks|reminders)$/, ["reminders", "day"]], [/^(habits|routines)$/, ["habits"]],
    [/^assignments$/, ["assignments"]], [/^pacing$/, ["pacing"]], [/^notifications$/, ["notifications"]], [/^focus$/, ["focus"]], [/^governor$/, ["governor"]],
    [/^code/, ["code"]], [/^mind/, ["mind"]], [/^(ja|japanese)/, ["ja"]], [/^creatives?/, ["creatives"]], [/^files?$/, ["files"]], [/^data$/, ["backup", "sync"]], [/^mediasync$/, ["sync"]],
    [/^reports$/, ["reports"]], [/^achievements$/, ["badges", "governor"]], [/^errorlog$/, ["mistakes"]]
  ];
  /* what is being asked FOR: within a group the tools of that verb go first,
     so a cap never leaves out the one tool the request is about */
  var VERBS = [
    [/\b(delete|remove|undo|get rid of|clear|drop|cancel)\b/i, /_(delete|remove|reset|skip|clear)/],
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

  /* what each tool does, said to the user (the Permissions list): never the
     description written for the model */
  var BLURBS = {
    study_list_subjects: "List your subjects with topic counts and overall progress.",
    study_list_topics: "List specification topics for a subject, filtered by status.",
    study_get_topic: "Read a topic's specification points, progress, checklist, and notes.",
    study_read_notes: "Read the revision notes for a topic.",
    study_search_spec: "Search the specification index across your subjects.",
    study_set_topic_status: "Update a topic's completion status.",
    study_set_topic_check: "Tick or untick one of a topic's four checklist boxes.",
    study_set_topic_note: "Replace your personal note on a topic.",
    study_list_flashcards: "List flashcards for a topic or your personal deck.",
    study_add_flashcard: "Add a custom flashcard to a topic or your personal deck.",
    study_update_flashcard: "Edit a custom flashcard's question or answer.",
    study_delete_flashcard: "Permanently delete a custom flashcard and its review history.",
    study_rate_flashcard: "Rate a flashcard during review to update its FSRS schedule.",
    study_get_due_summary: "See how many flashcards are due today and which topics are heaviest.",
    study_get_study_stats: "View study streaks, flashcard and quiz tallies, and session counts.",
    study_log_exam_result: "Log a completed exam-question set or past paper.",
    study_list_exam_results: "List your logged exam and past-paper results.",
    study_update_exam_result: "Edit details on a logged exam or past-paper result.",
    study_delete_exam_result: "Permanently delete a logged exam or past-paper result.",
    study_generate_flashcards: "Generate grounded flashcards from a topic's notes and save them.",
    study_propose_flashcards: "Draft flashcards from a topic's notes for your review before saving.",
    study_generate_quiz: "Generate multiple-choice quiz questions from a topic's notes and save them.",
    study_propose_quiz: "Draft quiz questions from a topic's notes for your review before saving.",
    study_save_proposed: "Save the flashcards or quiz questions you just reviewed.",
    creatives_overview: "Check your Creatives spaces, Daily Creative, projects, and Portfolio size.",
    creatives_portfolio: "View pieces in your Creatives Portfolio (and Practice Log titles if asked).",
    code_overview: "Check your Code progress, Daily 20, skills proven, tasks, and capstones.",
    code_lesson: "Read one Code lesson's evidence checks, concepts, and tasks.",
    code_skills: "View your Code skill map and when concepts were last proven.",
    mind_overview: "Check your Mind progress, Daily 15, concept rungs, and Journal counts.",
    mind_concept: "Read one Mind concept's gist, key points, and current mastery rung.",
    ja_overview: "Check your Japanese progress, kana/kanji, reviews due, and reading timeline.",
    ja_lesson: "Read one Japanese lesson's checks, vocabulary, and grammar points.",
    governor_get_status: "Check your HP, gold, XP, level, streaks, and due-queue pressure.",
    governor_list_shop: "Browse the gold shop catalog and see what you already own.",
    governor_buy_item: "Spend gold to unlock an item in the shop.",
    governor_set_cosmetic: "Apply an owned theme, seal, shelf skin, or shrine style.",
    governor_get_session_log: "View recent study and activity entries in the session log.",
    focus_get_state: "Check the focus or reading timer's current state.",
    focus_start_session: "Start a focus or reading timer session.",
    focus_pause_resume: "Pause or resume the active focus session.",
    focus_switch: "Switch the subject, topics, or assignment of a running focus session.",
    focus_end_session: "End the active focus session and record its time.",
    media_log_activity: "Log a leisure session on a Collection entry.",
    collection_list_entries: "Browse entries in one of your Collection vaults.",
    collection_get_entry: "Read full details for a single Collection entry.",
    collection_get_stats: "View Collection totals, top genres, and favourites.",
    collection_add_entry: "Add a manual entry to a Collection vault.",
    collection_update_entry: "Update a Collection entry's status, progress, score, or notes.",
    collection_delete_entry: "Permanently delete a Collection entry.",
    collection_set_custom_lists: "Add or remove a Collection entry from your custom lists.",
    collection_search_external: "Search AniList, VNDB, IGDB, or Open Library for titles.",
    collection_add_from_external: "Add a title from an external search result to your Collection.",
    games_bulk_add: "Add multiple planned games to your Games vault at once.",
    collection_sync_provider: "Run a manual sync with AniList or VNDB.",
    collection_get_sync_health: "Check provider connection status, last sync times, and pending pushes.",
    vn_add_quote: "Save a quote on a Visual Novel entry (and optionally make it a flashcard).",
    vn_update_routes: "Add, clear, or remove routes on a Visual Novel entry.",
    books_add_physical_volume: "Add an owned physical volume to a Books entry.",
    calendar_list_events: "List calendar events within a date range or by type.",
    calendar_add_event: "Add an event to your calendar.",
    calendar_update_event: "Edit an existing calendar event.",
    calendar_delete_event: "Permanently delete a calendar event.",
    todo_list: "View today's due items, reminders, and habits with streaks.",
    todo_add_task: "Add a new reminder.",
    todo_toggle_task: "Mark a reminder complete or reopen it.",
    todo_delete_task: "Permanently delete a reminder.",
    todo_add_habit: "Add a new daily habit.",
    todo_tick_habit: "Tick or untick a daily habit for today.",
    wishlist_list: "View your Wishlist items and monthly budget ledger.",
    wishlist_add_item: "Add an item to your Wishlist.",
    wishlist_update_item: "Edit a Wishlist item's details.",
    wishlist_set_status: "Change a Wishlist item's status between want, waiting, or cancelled.",
    wishlist_mark_purchased: "Mark a Wishlist item purchased, record the spend, and add it to Collection.",
    wishlist_remove_item: "Permanently remove an item from your Wishlist.",
    wishlist_set_budget: "Update your shared monthly Collection budget.",
    goals_list: "List your goals with live progress and pace.",
    goals_types: "List the available goal types and what each measures.",
    goals_add: "Create a new goal.",
    goals_update: "Edit a goal's details or manual progress.",
    goals_delete: "Permanently delete a goal.",
    exams_overview: "View upcoming exams and assessments with readiness bands.",
    exam_detail: "Inspect one assessment's readiness signals and scope.",
    exam_attempts: "View logged papers and marks for an assessment.",
    money_overview: "View a month's income, spending, budgets, bills, and savings pots.",
    money_transactions: "List recent individual Money transactions.",
    money_add_transaction: "Record an outgoing, income, or refund in Money.",
    money_delete_transaction: "Permanently delete a Money transaction.",
    money_set_budget: "Set or clear a monthly budget for a Money category.",
    money_add_rule: "Add a recurring payment, subscription, or income rule.",
    money_confirm_bill: "Confirm a recurring bill or income occurrence as paid.",
    money_skip_bill: "Skip one occurrence of a recurring bill or income rule.",
    money_add_pot: "Create a new savings pot.",
    money_transfer: "Move money into or out of a savings pot.",
    archive_get_backup_info: "Check what a full local backup would include right now.",
    archive_export_backup: "Download a full local backup file.",
    attachments_list: "List document attachments and their metadata.",
    attachments_set_note: "Update your note on an attachment.",
    attachments_delete: "Permanently delete an attachment.",
    search_app: "Search across topics, Collection, Wishlist, goals, calendar, and reminders.",
    sync_cloud_status: "Check your cloud sync account and sync status.",
    sync_cloud_sync_now: "Run a full cloud sync cycle now.",
    sync_retry_pushes: "Retry any failed AniList, VNDB, or cloud sync pushes.",
    sync_set_autosync: "Turn 15-minute provider autosync on or off.",
    app_navigate: "Open a specific page, subject, topic, or lab in the app.",
    labs_list: "List available interactive labs and simulations.",
    schedule_list: "List your scheduled assistant prompts.",
    schedule_add: "Schedule a recurring assistant prompt.",
    schedule_remove: "Delete a scheduled assistant prompt.",
    memory_list: "List your saved assistant memories.",
    memory_save: "Propose saving a new note to assistant memory for your approval.",
    memory_update: "Propose editing an existing assistant memory for your approval.",
    memory_delete: "Propose deleting a saved assistant memory for your approval.",
    app_get_context: "Check which view, subject, or topic you currently have open.",
    study_spec_tree: "Browse a subject's specification tree by unit and section.",
    it_units_get: "View your IT unit marks, UMS, grades, and target progress.",
    it_units_set: "Record an IT unit's marks, status, or exam date.",
    it_units_set_target: "Set your target overall IT grade.",
    study_edit_append: "Add custom notes, guidance, or flashcards to a topic (requires approval).",
    study_edit_row: "Edit or delete a custom topic block or flashcard (requires approval).",
    study_edit_move: "Reorder a block in a topic's notes or specification tab (requires approval).",
    study_set_spec_break: "Set where the second column begins on a topic's specification tab.",
    study_edit_reset: "Reset your custom edits on a topic back to the shipped material.",
    study_quick_note: "File a dated quick note onto a topic's specification tab.",
    pacing_get_week: "View your weekly study plan and class alignment for a week.",
    pacing_list_weeks: "List every week in the term plan.",
    pacing_get_braid: "Compare your study plan against class pacing for a subject.",
    pacing_tick_row: "Tick or untick one of your personal plan rows for the week.",
    pacing_tick_lesson: "Tick or untick a class lesson in the weekly plan.",
    pacing_move_row: "Move a plan row to another week.",
    pacing_add_row: "Add a new row to your personal or class weekly plan.",
    reminders_list: "List reminders by smart section, list, or tag.",
    assignments_list: "List your assignments, filtered by subject, status, or deadline.",
    assignments_add: "Add a new assignment with optional subtasks and topics.",
    assignments_update: "Update an assignment's details or status.",
    assignments_subtask: "Add, tick, or remove a subtask on an assignment.",
    notifications_list: "Read your recent notifications.",
    notifications_mark_read: "Mark one or all notifications as read.",
    shrine_get_order: "View tied score tiers in your Shrine.",
    shrine_set_order: "Reorder favourite titles that share a score in your Shrine.",
    collection_add_quote: "Log a quote on any Collection entry.",
    vn_update_chapters: "Add, update, or remove chapters on a Visual Novel entry.",
    books_update_volume: "Update reading progress, score, and dates on an owned book volume.",
    files_list: "List your files by name, kind, and where each is linked, never their content.",
    file_text: "Read the text of a few pages of one of your PDF files.",
    routines_list: "List your routines and habits with today's ticks, schedule, and streak.",
    routine_add: "Make a new routine from a template or your own steps.",
    routine_tick_step: "Tick or untick one step of a routine for today.",
    routine_rest_day: "Plan or cancel today's rest day for a routine.",
    today_overview: "Read your day: timeline, what is due, goals, free time, and what to do next.",
    review_today: "Read today's Daily Review: which reviews are done, today's three, and the first task.",
    review_set_three: "Set today's three tasks for Home.",
    review_set_first: "Set the first task and its two-minute first step for today or tomorrow.",
    errorlog_list: "List the mistakes in your Error Log with the rule to remember.",
    errorlog_add: "Log a mistake in your Error Log with the rule to remember.",
    errorlog_resolve: "Mark a logged mistake resolved, or reopen it.",
    exam_add: "Add an exam, mock, test, quiz or deadline, one or many.",
    exam_update: "Edit an exam or assessment's details.",
    exam_set_scope: "Change the topics an exam covers (requires approval).",
    exam_delete: "Permanently delete exams or assessments.",
    errorlog_update: "Edit a logged mistake.",
    errorlog_delete: "Permanently delete logged mistakes.",
    todo_update_task: "Edit reminders: text, date, time, list, tags, repeat or subtasks.",
    todo_edit_lists: "Add, rename or remove a reminder list.",
    money_rules: "List your recurring payments and income.",
    money_update_rule: "Edit a recurring payment or income rule.",
    money_delete_rule: "Permanently delete a recurring payment or income rule.",
    money_update_pot: "Edit a savings pot.",
    money_edit_category: "Add, edit or remove a Money category.",
    money_update_transaction: "Edit a Money transaction.",
    pacing_list_rows: "List plan rows across every week.",
    pacing_update_row: "Edit rows of your weekly plan.",
    pacing_delete_rows: "Permanently delete plan rows, from a few to every one.",
    pacing_set_week: "Add a week to the plan or edit its label and notes.",
    pacing_delete_weeks: "Permanently delete whole weeks of the plan.",
    assignments_delete: "Permanently delete assignments and their files.",
    notifications_clear: "Clear every notification from the feed.",
    collection_list_quotes: "List the quotes saved on your Collection.",
    collection_delete_quotes: "Delete quotes from a Collection entry.",
    books_remove_volumes: "Take owned volumes off a Books entry.",
    file_update: "Rename a file, or change its kind, note or folder.",
    files_folders: "List, add, rename or delete folders on the Files page.",
    routine_update: "Edit a routine or habit, or put it away.",
    routine_delete: "Permanently delete routines or habits.",
    reports_list: "List your saved weekly, monthly, term and yearly reports.",
    report_get: "Read the facts in one saved report.",
    achievements_list: "View your badges and progress to the next tier.",
    schedule_update: "Edit a scheduled prompt, or switch it on or off."
  };

  /* ================= the public surface ================= */
  KOS.ai.tools = {
    shortlist: shortlist,
    route: route,
    find: find,
    META: META,
    ROUTE_MAX: ROUTE_MAX,
    GROUPS: GROUPS,
    BLURBS: BLURBS,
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
          return { name: n, description: TOOLS[n].desc, parameters: toSchema(T.offered(TOOLS[n])) };
        });
    },
    validate: validate,
    /* a domain that switches on later (Routines, the Daily Review: roadmap
       5.10) registers its own tools then, under the same contract */
    define: function (name, spec) { if (!TOOLS[name]) def(name, spec); },
    defineRemover: function (name, spec) { if (!TOOLS[name]) T.remover(name, spec); },
    tidy: T.tidy,
    /* what a call would act on, for the approval card: [{desc, fp}], [] when
       nothing is left to act on, null when the tool names no target */
    targets: function (name, args, cb, by) {
      var t = TOOLS[name], v = t && validate(name, JSON.parse(JSON.stringify(args || {}))), out = [], bad = null;
      if (!v || !v.ok) { cb(v ? [] : null, null, v && fail(v.errors.join("; "))); return; }
      var look = t.target || (by && by(v.list[0]));
      if (!look) { cb(null); return; }
      (function next(i) {
        if (i >= v.list.length) { cb(out, t.noun, bad); return; }
        look(v.list[i], function (x, err) { out = out.concat(x || []); bad = bad || err || null; next(i + 1); });
      })(0);
    },
    /* execute = validate again + run. cb(err, result, undo|null).
       Tier GATING is the orchestrator's job (Phase C) — execute is the
       mechanism, never the policy. */
    execute: function (name, args, cb) {
      var v = validate(name, args);
      if (!v.ok) { cb(fail("Invalid arguments for " + name + ": " + v.errors.join("; "))); return; }
      T.runList(TOOLS[name], v.list, function (err, result, undo) { cb(err || null, result, undo || null); });
    }
  };
  delete KOS.ai._kit;   /* the registry is closed: define() above is the only way in */
  /* the domains that registered before this loaded (1F) */
  if (KOS.ai._toolsLoaded) KOS.ai._toolsLoaded();
})();
