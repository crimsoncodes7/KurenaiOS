/* Kurenai OS — modules/assistantpage.js
   The Assistant's own page (frames 13a, 13c–13f): conversations, projects,
   the workspace settings and the activity log, loaded on first use
   (page-assistant, 1F) with the tools it shows ("ai"). The drawer, the
   controller, KOS.assistant.ask and the character stay at boot in
   js/modules/assistant.js. */
(function () {
  "use strict";
  var el = KOS.ui.el, K = KOS.assistant._k;
  var EMBLEM = K.EMBLEM, titleWords = K.titleWords, toolDisplayName = K.toolDisplayName, tierLabel = K.tierLabel, providerName = K.providerName, routeLabel = K.routeLabel, workspaceCfg = K.workspaceCfg, saveWorkspace = K.saveWorkspace, conversationKey = K.conversationKey, projectFor = K.projectFor, assignProject = K.assignProject, togglePin = K.togglePin, S = K.S, notify = K.notify, stopAudio = K.stopAudio, playStateCue = K.playStateCue, mascotNode = K.mascotNode, canPersist = K.canPersist, newConversation = K.newConversation, openConversation = K.openConversation, clampText = K.clampText, assistantRichText = K.assistantRichText, buildThreadArea = K.buildThreadArea, ask = K.ask, loadAudit = K.loadAudit;

  /* ================= the dedicated page (frames 13a, 13c–13f) =========
     A second sidebar beside the page: New chat and search, the six pages
     in two groups with kanji tiles that follow the main rail, projects,
     recent chats with times, and the routing pinned at the foot. The page
     takes the whole stage (KOS.shell.bleed). */
  var PAGE_TABS = [
    ["Chat", "assistant", { tab: "chat" }, "chat"],
    ["History", "assistant", { tab: "history" }, "history"],
    ["Settings", "assistant", { tab: "settings" }, "settings"],
    ["Memory", "assistant", { tab: "memory" }, "memory"],
    ["Scheduled", "assistant", { tab: "scheduled" }, "scheduled"],
    ["Permissions", "assistant", { tab: "permissions" }, "permissions"],
    ["Activity", "assistant", { tab: "activity" }, "activity"]
  ];
  var TAB_KANJI = { chat: "話", history: "歴", settings: "設", memory: "憶", scheduled: "時", permissions: "許", activity: "録" };
  /* the tool areas of js/core/aitools.js, marked like the main rail */
  var AREA_KANJI = { app: "灯", archive: "蔵", collection: "蒐", governor: "守", memory: "憶",
    planner: "整", search: "索", study: "学", sync: "同" };

  /* User-facing descriptions for #/assistant/permissions (AA-37) — never show raw model-facing prompts. */
  var TOOL_BLURBS = {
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
    errorlog_resolve: "Mark a logged mistake resolved, or reopen it."
  };
  function toolBlurb(t) {
    return TOOL_BLURBS[t.name] || ("Assistant action in " + titleWords(t.category || "app").toLowerCase() + ".");
  }

  function relTime(ts) {
    if (!ts) return "";
    var t = typeof ts === "number" ? ts : Date.parse(ts);
    if (!t) return "";
    var diff = Date.now() - t;
    if (diff < 90e3) return "now";
    if (diff < 36e5) return Math.round(diff / 6e4) + "m";
    if (diff < 864e5) return Math.round(diff / 36e5) + "h";
    if (diff < 864e5 * 6) return new Date(t).toLocaleDateString("en-GB", { weekday: "short" });
    return new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  }
  /* the routing as configured, read without creating it (KOS.ai.routing) */
  function routingNow() {
    return (KOS.ai && KOS.ai.routing) ? KOS.ai.routing() : {};
  }

  function createProject(name) {
    name = clampText(String(name || "").trim(), 48);
    if (!name) return null;
    var ws = workspaceCfg(true);
    var project = { id: "p-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 5), name: name, createdAt: Date.now() };
    ws.projects.push(project);
    ws.projectFilter = project.id;
    assignProject(project.id);
    saveWorkspace();
    return project;
  }

  function removeProject(project) {
    KOS.ui.confirm({ title: "Delete this project?", danger: true, confirm: "Delete project",
      body: "“" + project.name + "” is removed. Its conversations stay in History." }, function () {
      var ws = workspaceCfg(true);
      ws.projects = ws.projects.filter(function (p) { return p.id !== project.id; });
      Object.keys(ws.conversationProjects).forEach(function (key) {
        if (ws.conversationProjects[key] === project.id) delete ws.conversationProjects[key];
      });
      if (ws.projectFilter === project.id) ws.projectFilter = "";
      saveWorkspace();
      var view = (KOS.store.state.ui || {}).view;
      if (view === "assistant") KOS.show("assistant", { tab: "chat" });
    });
  }

  function projectPicker() {
    var ws = workspaceCfg();
    var selected = projectFor();
    var select = el("select", { class: "k-asst-chip-select", "data-ui": "asst.project-picker", "aria-label": "Conversation project", title: "Organise this conversation in a project" }, [
      el("option", { value: "", text: "Project · none" })
    ].concat(ws.projects.map(function (p) {
      var option = el("option", { value: p.id, text: p.name });
      if (p.id === selected) option.selected = true;
      return option;
    })));
    select.addEventListener("change", function () { assignProject(select.value); notify(); });
    return select;
  }

  function assistantTabs(active) {
    var ws = workspaceCfg();
    var nav = el("aside", { class: "k-asst-nav", "data-ui": "asst.nav", "aria-label": "Assistant navigation and conversations" });
    if (ws.sidebarCollapsed) KOS.ui.state(nav, "is-collapsed", true);
    var collapse = el("button", { class: "k-iconbtn k-asst-collapse", "data-ui": "asst.nav-collapse", type: "button",
      text: ws.sidebarCollapsed ? "›" : "‹", "aria-label": ws.sidebarCollapsed ? "Expand assistant sidebar" : "Collapse assistant sidebar",
      title: ws.sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar", onclick: function () {
        var w = workspaceCfg(true);
        w.sidebarCollapsed = !w.sidebarCollapsed; saveWorkspace();
        KOS.show("assistant", { tab: active });
      } });
    nav.appendChild(el("div", { class: "k-asst-brand" }, [
      el("img", { class: "k-asst-emblem", src: EMBLEM, alt: "" }),
      el("div", { class: "k-asst-brand-txt" }, [
        el("div", { class: "k-asst-bloom-k", text: "Whispering Bloom" }),
        el("h1", { id: "asst-page-title", class: "k-asst-brand-name", tabindex: "-1", text: "Kurenai Assistant" })
      ])
    ]));

    /* New chat, and a filter over the conversations listed below */
    var filter = el("input", { class: "k-input k-asst-filter", type: "search", placeholder: "Filter chats…",
      "aria-label": "Filter conversations", hidden: "" });
    var searchBtn = el("button", { class: "k-iconbtn k-asst-search", type: "button", text: "⌕", "aria-label": "Filter conversations",
      "aria-pressed": "false", title: "Filter conversations", onclick: function () {
        var on = filter.hidden;
        filter.hidden = !on;
        searchBtn.setAttribute("aria-pressed", String(on));
        if (on) filter.focus(); else { filter.value = ""; applyFilter(); }
      } });
    nav.appendChild(el("div", { class: "k-asst-nav-acts" }, [
      el("button", { class: "k-asst-new", type: "button", "aria-label": "New conversation", title: "New conversation",
        onclick: function () { newConversation(); KOS.show("assistant", { tab: "chat" }); } }, [
        el("span", { "aria-hidden": "true", text: "＋" }), el("span", { class: "k-asst-new-l", text: " New chat" })
      ]),
      searchBtn,
      collapse
    ]));
    nav.appendChild(filter);

    var tablist = el("div", { class: "k-asst-tabs", role: "tablist", "aria-orientation": "vertical", "aria-label": "Kurenai Assistant pages" });
    [["Conversation", PAGE_TABS.slice(0, 2)], ["Control", PAGE_TABS.slice(2)]].forEach(function (group) {
      tablist.appendChild(el("div", { class: "k-asst-nav-label", role: "presentation", text: group[0] }));
      group[1].forEach(function (tab) {
        var selected = tab[3] === active;
        var btn = el("button", { class: "k-asst-tab", "data-ui": "ui.tab", type: "button", "data-tab": tab[3],
          role: "tab", "aria-selected": selected ? "true" : "false", "aria-controls": "asst-page-panel",
          tabindex: selected ? "0" : "-1", "aria-label": tab[0], title: tab[0],
          onclick: function () { KOS.show(tab[1], tab[2]); } }, [
          el("span", { class: "k-asst-tab-tile", lang: "ja", "aria-hidden": "true", text: TAB_KANJI[tab[3]] || "·" }),
          el("span", { class: "k-asst-tab-l", text: tab[0] }),
          tab[3] === "activity" && S.pending ? el("span", { class: "k-asst-tab-dot", title: "An action is waiting for your approval" }) : null
        ].filter(Boolean));
        if (selected) KOS.ui.state(btn, "active", true);
        tablist.appendChild(btn);
      });
    });
    nav.appendChild(tablist);

    /* projects */
    var projectList = el("div", { class: "k-asst-list" });
    var addProject = el("button", { class: "k-asst-add", "data-ui": "asst.nav-add", type: "button", text: "＋", "aria-label": "Create project", title: "Create project" });
    addProject.addEventListener("click", function () {
      if (projectList.querySelector("[data-ui~='asst.project-new']")) return;
      var input = el("input", { class: "k-input k-asst-filter", "data-ui": "asst.project-new", type: "text", maxlength: "48", placeholder: "Project name", "aria-label": "Project name" });
      function commit() {
        if (!createProject(input.value)) return;
        KOS.show("assistant", { tab: active });
      }
      input.addEventListener("keydown", function (e) { if (e.key === "Enter") commit(); else if (e.key === "Escape") input.remove(); });
      input.addEventListener("blur", function () { if (!input.value.trim()) input.remove(); });
      projectList.insertBefore(input, projectList.firstChild); input.focus();
    });
    nav.appendChild(el("div", { class: "k-asst-nav-sec" }, [
      el("div", { class: "k-asst-nav-label" }, [el("span", { text: "Projects" }), addProject]), projectList
    ]));
    var projectCounts = {};
    Object.keys(ws.conversationProjects).forEach(function (key) {
      var id = ws.conversationProjects[key]; projectCounts[id] = (projectCounts[id] || 0) + 1;
    });
    ws.projects.forEach(function (project, pi) {
      var current = ws.projectFilter === project.id;
      projectList.appendChild(el("div", { class: "k-asst-proj", "data-state": current ? "active" : null }, [
        el("button", { class: "k-asst-proj-open", "data-ui": "asst.project-open", type: "button", "aria-pressed": current ? "true" : "false",
          title: current ? "Show every chat" : "Show this project's chats", onclick: function () {
            var w = workspaceCfg(true);
            w.projectFilter = current ? "" : project.id; saveWorkspace(); KOS.show("assistant", { tab: active });
          } }, [el("span", { class: "k-asst-proj-dot", "data-hue": String(pi % 7), "aria-hidden": "true" }),
          el("span", { class: "k-asst-proj-name", text: project.name }),
          projectCounts[project.id] ? el("small", { class: "k-asst-count", text: String(projectCounts[project.id]) }) : null].filter(Boolean)),
        el("button", { class: "k-asst-x", type: "button", text: "×", "aria-label": "Delete project " + project.name,
          onclick: function () { removeProject(project); } })
      ]));
    });
    if (!ws.projects.length) projectList.appendChild(el("p", { class: "k-asst-nav-empty", text: "Group chats by subject or goal." }));

    /* recent chats */
    var recents = el("div", { class: "k-asst-list" }, [el("p", { class: "k-asst-nav-empty", text: canPersist() ? "Loading…" : "Sign in to keep recent chats." })]);
    nav.appendChild(el("div", { class: "k-asst-nav-sec k-asst-recents" }, [
      el("div", { class: "k-asst-nav-label" }, [el("span", { text: ws.projectFilter ? "Project chats" : "Recent" })]), recents
    ]));
    function recentRow(o) {
      return el("div", { class: "k-asst-recent", "data-state": o.current ? "current" : null, "data-title": o.title.toLowerCase() }, [
        el("button", { class: "k-asst-recent-open", type: "button", title: o.title, onclick: o.open }, [
          o.pinned ? el("span", { class: "k-asst-recent-pin", "aria-hidden": "true", text: "◆" }) : null,
          el("span", { class: "k-asst-recent-t", text: o.title }),
          o.meta ? el("span", { class: "k-asst-recent-m", text: o.meta }) : null
        ].filter(Boolean)),
        el("button", { class: "k-asst-x", type: "button", text: o.pinned ? "◆" : "◇",
          "aria-label": o.pinLabel, "aria-pressed": o.pinned ? "true" : "false", title: o.pinned ? "Unpin" : "Pin",
          onclick: o.pin })
      ]);
    }
    function applyFilter() {
      var q = filter.value.trim().toLowerCase();
      recents.querySelectorAll("[data-title]").forEach(function (r) { r.hidden = !!q && r.getAttribute("data-title").indexOf(q) === -1; });
    }
    filter.addEventListener("input", applyFilter);
    if (canPersist()) KOS.ai.convo.list(function (err, rows) {
      if (!recents.isConnected) return;
      recents.innerHTML = "";
      if (err) { recents.appendChild(el("p", { class: "k-asst-nav-empty", text: "History unavailable." })); return; }
      if (ws.projectFilter) rows = rows.filter(function (c) { return projectFor(c.id) === ws.projectFilter; });
      rows.sort(function (a, b) {
        var ap = ws.pins.indexOf(a.id) >= 0, bp = ws.pins.indexOf(b.id) >= 0;
        return ap === bp ? 0 : ap ? -1 : 1;
      });
      rows.slice(0, 8).forEach(function (c) {
        var pinned = ws.pins.indexOf(c.id) >= 0;
        recents.appendChild(recentRow({ title: c.title, current: c.id === S.conversationId, pinned: pinned,
          meta: relTime(c.updatedAt),
          open: function () { openConversation(c.id, function (e) { if (!e) KOS.show("assistant", { tab: "chat" }); }); },
          pinLabel: (pinned ? "Unpin " : "Pin ") + c.title,
          pin: function () { togglePin(c.id); KOS.show("assistant", { tab: active }); } }));
      });
      if (!rows.length) recents.appendChild(el("p", { class: "k-asst-nav-empty", text: ws.projectFilter ? "No chats in this project yet." : "No conversations yet." }));
      applyFilter();
    });
    else {
      recents.innerHTML = "";
      var localPinned = ws.pins.indexOf(S.localId) >= 0;
      recents.appendChild(recentRow({ title: S.conversationTitle || "Current conversation", current: true, pinned: localPinned,
        meta: projectFor(S.localId) ? "this device" : "",
        open: function () { KOS.show("assistant", { tab: "chat" }); },
        pinLabel: localPinned ? "Unpin current conversation" : "Pin current conversation",
        pin: function () { togglePin(S.localId); KOS.show("assistant", { tab: active }); } }));
      recents.appendChild(el("p", { class: "k-asst-nav-empty", text: "Sign in to keep more chats across sessions." }));
    }

    /* the routing, pinned at the foot: which model answers what */
    var routing = routingNow(), seen = {}, foot = el("div", { class: "k-asst-models", "aria-label": "Model routing" });
    Object.keys(routing).forEach(function (cat) {
      var r = routing[cat];
      /* AA-18: nothing asks for "crud", so its route is no status to show */
      if (!r || cat === "crud" || seen[r.provider]) return;
      seen[r.provider] = true;
      foot.appendChild(el("div", { class: "k-asst-model", "data-provider": r.provider }, [
        el("span", { class: "k-asst-model-dot", "aria-hidden": "true" }),
        el("span", { text: providerName(r.provider) + (r.provider === "ollama" ? " · local" : "") }),
        el("span", { class: "k-asst-model-id", text: r.provider === "auto" ? (KOS.ai.lead() ? clampText(KOS.ai.modelName(KOS.ai.lead()), 18) : "add a key") : r.model ? clampText(r.model, 18) : "no model set" })
      ]));
    });
    if (foot.children.length) nav.appendChild(foot);

    nav.addEventListener("keydown", function (e) {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End"].indexOf(e.key) < 0) return;
      var tabs = Array.prototype.slice.call(nav.querySelectorAll("[data-ui~='ui.tab']"));
      var current = tabs.indexOf(document.activeElement);
      if (current < 0) return;
      e.preventDefault();
      var next = e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1
        : (e.key === "ArrowUp" || e.key === "ArrowLeft") ? (current - 1 + tabs.length) % tabs.length
        : (current + 1) % tabs.length;
      tabs[next].focus();
    });
    return nav;
  }

  /* one intro for the control pages: kicker, heading, one line */
  function sectionIntro(body, kicker, title, copy) {
    body.appendChild(el("header", { class: "k-asst-head" }, [
      el("div", { class: "k-kicker", text: kicker }),
      el("h2", { class: "k-asst-head-h", text: title }),
      copy ? el("p", { class: "k-asst-head-p", text: copy }) : null
    ].filter(Boolean)));
  }
  function card(title, meta, kids, extra) {
    return el("section", { class: "k-card k-asst-block", "aria-label": title }, [
      el("div", { class: "k-card-head" }, [
        el("span", { class: "k-card-title", text: title }),
        meta ? el("span", { class: "k-card-meta", text: meta }) : null,
        extra ? el("span", { class: "k-asst-block-end" }, [extra]) : null
      ].filter(Boolean))
    ].concat(kids));
  }

  function pageChat(body) {
    var ws = workspaceCfg();
    var currentPinned = ws.pins.indexOf(conversationKey()) >= 0;
    var route = routingNow().complex;
    var conversation = el("div", { class: "k-asst-chatcol", "data-ui": "asst.chat-main" }, [
      el("div", { class: "k-asst-toolbar" }, [
        el("h2", { class: "k-asst-title", text: S.conversationTitle || "A fresh thread" }),
        projectPicker(),
        el("span", { class: "k-asst-toolbar-end" }, [
          el("button", { class: "k-asst-chip-btn k-asst-pin", type: "button", text: currentPinned ? "◆ Pinned" : "◇ Pin",
            "aria-label": currentPinned ? "Unpin current conversation" : "Pin current conversation", title: currentPinned ? "Unpin conversation" : "Pin conversation",
            "aria-pressed": currentPinned ? "true" : "false",
            onclick: function () { togglePin(); KOS.show("assistant", { tab: "chat" }); } }),
          route ? el("span", { class: "k-chip", "data-tone": "muted", title: "Each kind of request is routed to its own model (Settings)",
            text: routeLabel(route) }) : null,
          el("button", { class: "k-iconbtn k-iconbtn--sm", type: "button", text: "＋", "aria-label": "New conversation", title: "New conversation", onclick: function () {
            newConversation(); KOS.show("assistant", { tab: "chat" });
          } })
        ].filter(Boolean))
      ]),
      buildThreadArea(false)
    ]);
    /* Hide (34d, per device): the thread takes the full width. Toggle in place
       so keyboard focus moves to the counterpart button instead of <body>. */
    var hidden = !!(KOS.store.state.ui && KOS.store.state.ui.kurenaiHidden);
    var toolbarEnd = conversation.querySelector(".k-asst-toolbar-end");
    var showBtn = el("button", { class: "k-asst-chip-btn", "data-ui": "asst.show-kurenai", type: "button",
      text: "◐ Show Kurenai", onclick: function () { setHidden(false); } });
    var hideBtn = el("button", { class: "k-asst-chip-btn", "data-ui": "asst.hide-kurenai", type: "button", text: "Hide",
      "aria-label": "Hide Kurenai", onclick: function () { setHidden(true); } });
    var voiceBtn = el("button", { class: "k-asst-chip-btn", "data-ui": "asst.voice-toggle", type: "button", text: "♪ Voice",
      "aria-pressed": ws.characterAudio.enabled ? "true" : "false", onclick: function () {
        var w = workspaceCfg(true);
        w.characterAudio.enabled = !w.characterAudio.enabled; saveWorkspace();
        voiceBtn.setAttribute("aria-pressed", w.characterAudio.enabled ? "true" : "false");
        if (w.characterAudio.enabled) playStateCue("idle", true); else stopAudio();
        if (KOS.a11y && KOS.a11y.announce) KOS.a11y.announce(w.characterAudio.enabled ? "Kurenai voice on." : "Kurenai voice off.");
      } });
    var presence = el("aside", { class: "k-asst-presence", "data-ui": "asst.presence", "aria-label": "Kurenai status" }, [
      el("div", { class: "k-asst-presence-head" }, [
        el("span", { class: "k-asst-live-dot", "aria-hidden": "true" }),
        el("b", { text: "Kurenai is with you" }),
        hideBtn,
        voiceBtn
      ]),
      el("div", { class: "k-asst-stage" }, [mascotNode("large")]),
      el("div", { class: "k-asst-note" }, [el("p", { text: "Hover, or tap her flower, tablet or portrait." }),
        el("p", { class: "k-asst-muted", text: canPersist() ? "Cloud history is on for this session." : "Signed out · this conversation stays on this device." })])
    ]);
    function setHidden(v) {
      var st = KOS.store.state; st.ui = st.ui || {}; st.ui.kurenaiHidden = v; KOS.store.save();
      KOS.ui.state(body, "kurenai-hidden", v);
      if (v) {
        if (presence.parentNode) presence.remove();
        if (!showBtn.parentNode) toolbarEnd.appendChild(showBtn);
        showBtn.focus();
      } else {
        if (showBtn.parentNode) showBtn.remove();
        if (!presence.parentNode) body.appendChild(presence);
        hideBtn.focus();
      }
      if (KOS.a11y && KOS.a11y.announce) KOS.a11y.announce(v ? "Kurenai hidden." : "Kurenai shown.");
    }
    body.appendChild(conversation);
    if (hidden) {
      toolbarEnd.appendChild(showBtn);
      KOS.ui.state(body, "kurenai-hidden", true);
    } else {
      body.appendChild(presence);
    }
  }

  function pageHistory(body) {
    sectionIntro(body, "Conversation", "History", "Return to an earlier thread; the drawer and this page share it.");
    if (!canPersist()) {
      body.appendChild(KOS.ui.emptyState({ mark: "歴", title: "History is kept after cloud sign-in",
        body: "The current conversation still works on this device; it is simply not added to the cloud archive.",
        action: el("button", { class: "k-btn", type: "button", "data-ui": "asst.sign-in", text: "Sign in", onclick: function () { KOS.cloudui.openSignIn(); } }) }));
      return;
    }
    var list = el("div", { class: "k-card k-asst-list-card", "data-ui": "asst.history" });
    body.appendChild(list);
    function render() {
      list.innerHTML = "";
      list.appendChild(el("p", { class: "k-asst-muted", text: "Loading…" }));
      KOS.ai.convo.list(function (err, rows) {
        list.innerHTML = "";
        if (err) { list.appendChild(el("p", { class: "k-asst-error-line", text: "Couldn't load history: " + err.message })); return; }
        if (!rows.length) { list.appendChild(el("p", { class: "k-asst-muted", text: "No conversations yet — start one in Chat." })); return; }
        rows.forEach(function (c) {
          var titleSpan = el("b", { class: "k-asst-line-t", text: c.title });
          list.appendChild(el("div", { class: "k-asst-line", "data-ui": "asst.history-row", "data-state": c.id === S.conversationId ? "current" : null }, [
            el("span", { class: "k-asst-line-mark", lang: "ja", "aria-hidden": "true", text: "話" }),
            el("div", { class: "k-asst-line-txt" }, [
              titleSpan,
              el("span", { class: "k-asst-line-m", text: c.updatedAt ? new Date(c.updatedAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "" })
            ]),
            el("button", { class: "k-link", type: "button", text: "Open", onclick: function () {
              openConversation(c.id, function (err2) { if (!err2) KOS.show("assistant", { tab: "chat" }); });
            } }),
            el("button", { class: "k-link", type: "button", text: "Rename", "aria-label": "Rename conversation", onclick: function () {
              var input = el("input", { type: "text", class: "k-input", value: c.title, "aria-label": "New title" });
              var row = el("div", { class: "k-asst-inline-edit", "data-ui": "asst.history-rename" }, [input,
                el("button", { class: "k-btn k-btn--sm", type: "button", text: "Save", onclick: function () {
                  KOS.ai.convo.rename(c.id, input.value, function (err2) {
                    if (err2) { KOS.ui.toast(err2.message, true); return; }
                    if (c.id === S.conversationId) S.conversationTitle = input.value;
                    render();
                  });
                } })]);
              titleSpan.replaceWith(row);
              input.focus();
            } }),
            el("button", { class: "k-link k-asst-danger", type: "button", text: "Delete", "aria-label": "Delete conversation", onclick: function () {
              KOS.ui.confirm({ title: "Delete this conversation?", danger: true, confirm: "Delete",
                body: "“" + c.title + "” and its messages are removed from history. Actions it ran are NOT undone (see Activity)." },
                function () {
                  KOS.ai.convo.remove(c.id, function (err2) {
                    if (err2) { KOS.ui.toast(err2.message, true); return; }
                    var ws = workspaceCfg(true);
                    delete ws.conversationProjects[c.id];
                    ws.pins = ws.pins.filter(function (id) { return id !== c.id; });
                    saveWorkspace();
                    if (c.id === S.conversationId) newConversation();
                    render();
                  });
                });
            } })
          ]));
        });
      });
    }
    render();
  }

  /* the user's own model keys (invariant 171): typed here, kept in this
     device's kv store, never shown again */
  var KEYS = [
    { id: "anthropic", name: "Anthropic", use: "Claude Haiku 5.5, asked first", ph: "Paste the key", at: "platform.claude.com → API keys", href: "https://platform.claude.com/settings/keys" },
    { id: "gemini", name: "Google AI Studio", use: "Gemini Helium, then 3.5 Flash-Lite", ph: "Paste the key", at: "aistudio.google.com → Get API key", href: "https://aistudio.google.com/apikey" }
  ];
  function keysCard(changed) {
    var box = el("div", { class: "k-asst-keys", "data-ui": "asst.keys" });
    function row(k, saved) {
      var msg = el("p", { class: "k-asst-muted", role: "status", "data-ui": "asst.key-status" });
      function say(t, bad) { msg.textContent = t; msg.setAttribute("data-tone", bad ? "red" : "muted"); }
      function check() {
        say("Checking…");
        KOS.ai.keys.check(k.id, function (r) {
          say(r.ok ? "The key works." : r.refused ? r.why : (r.why || "It couldn't be checked.") + " The key is kept.", !r.ok);
        });
      }
      var acts;
      if (saved) {
        acts = el("div", { class: "k-asst-key-act" }, [
          el("span", { class: "k-chip", "data-tone": "green", text: "Saved on this device" }),
          el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "asst.key-check", text: "Check", "aria-label": "Check the " + k.name + " key", onclick: check }),
          el("button", { type: "button", class: "k-btn k-btn--sm k-btn--quiet", "data-ui": "asst.key-remove", text: "Remove", "aria-label": "Remove the " + k.name + " key", onclick: function () {
            KOS.ai.keys.remove(k.id, function (err) {
              if (err) { say(err, true); return; }
              KOS.a11y.announce("The " + k.name + " key was removed from this device.");
              draw(k.id); changed();
            });
          } })
        ]);
      } else {
        var input = el("input", { type: "password", class: "k-input k-asst-mono", "data-ui": "asst.key-input", placeholder: k.ph, autocomplete: "off", autocapitalize: "off", spellcheck: "false", "aria-label": k.name + " API key" });
        var save = el("button", { type: "submit", class: "k-btn k-btn--sm", "data-ui": "asst.key-save", text: "Save", "aria-label": "Save the " + k.name + " key" });
        acts = el("form", { class: "k-asst-key-act", onsubmit: function (e) {
          e.preventDefault();
          var v = input.value;
          input.value = "";
          save.disabled = true;
          KOS.ai.keys.set(k.id, v, function (err) {
            save.disabled = false;
            if (err) { say(err, true); input.focus(); return; }
            KOS.a11y.announce("The " + k.name + " key is saved on this device.");
            draw(k.id, true); changed();
          });
        } }, [input, save]);
      }
      var node = el("div", { class: "k-asst-key", "data-ui": "asst.key-row", "data-key": k.id }, [
        el("div", { class: "k-asst-route-k" }, [el("b", { text: k.name }), el("span", { class: "k-asst-muted", text: k.use })]),
        acts,
        saved ? null : el("a", { class: "k-link k-asst-key-at", href: k.href, target: "_blank", rel: "noopener noreferrer", text: k.at }),
        msg
      ].filter(Boolean));
      node._check = check;
      return node;
    }
    function draw(focus, check) {
      KOS.ai.keys.saved(function (h) {
        box.innerHTML = "";
        KEYS.forEach(function (k) { box.appendChild(row(k, h[k.id])); });
        var at = focus && box.querySelector("[data-key='" + focus + "']");
        if (at) { var f = at.querySelector("input, button"); if (f) f.focus(); if (check) at._check(); }
      });
    }
    draw();
    return card("Your model keys", "on this device only", [
      el("p", { class: "k-asst-muted", text: "A key goes only to its own service. It stays on this device: never in a backup, your cloud copy or a log. Add it again on your other devices." }),
      box,
      el("p", { class: "k-asst-muted", text: "Haiku is billed to your Anthropic account, so set a spending limit there. Google may use what you send on its free tier to improve its products, except in the UK, the EEA and Switzerland." })
    ]);
  }

  function pageSettings(body) {
    var CATS = [
      ["tutor", "Explanations & tutoring"],
      ["generation", "Flashcard / quiz generation"],
      ["complex", "Multi-step requests"]
    ];
    /* the legend under the table says which is local and which is billed */
    var PROVIDERS = [["auto", "Automatic"], ["anthropic", "Claude"], ["gemini", "Gemini"], ["ollama", "Ollama"], ["deepseek", "DeepSeek"]];
    var cfg = KOS.ai.config();
    sectionIntro(body, "Control room", "Settings", "Which model answers each kind of request. Safety tiers and approvals do not change with the provider.");

    /* model control: routing by task type */
    var health = el("div", { class: "k-asst-health", role: "status" });
    /* one button, two states: a second press clears the readout (review A) */
    var checkBtn = el("button", { class: "k-btn k-btn--sm", type: "button", text: "Check availability & usage", "aria-expanded": "false", onclick: function () {
      if (checkBtn.getAttribute("aria-expanded") === "true") {
        health.innerHTML = "";
        checkBtn.setAttribute("aria-expanded", "false");
        checkBtn.textContent = "Check availability & usage";
        return;
      }
      checkBtn.setAttribute("aria-expanded", "true");
      checkBtn.textContent = "Hide availability";
      health.innerHTML = "";
      health.appendChild(el("p", { class: "k-asst-muted", text: "Checking…" }));
      var out = [];
      var todo = 4;
      ["anthropic", "gemini", "ollama", "deepseek"].forEach(function (p) {
        KOS.ai.health(p, function (e, h) {
          out.push(h || { provider: p, available: false, reason: "no answer" });
          if (--todo === 0) {
            health.innerHTML = "";
            out.forEach(function (h2) {
              /* the models the key can call: how many, and any routed
                 model the provider no longer offers (the 3.5 Flash lesson) */
              var routed = CATS.map(function (c) { return cfg.routing[c[0]]; })
                .filter(function (r) { return r && r.provider === h2.provider && r.model; })
                .map(function (r) { return r.model; });
              var missing = h2.models ? routed.filter(function (m, i) { return routed.indexOf(m) === i && h2.models.indexOf(m) === -1; }) : [];
              health.appendChild(el("p", { class: "k-asst-health-line", "data-ok": h2.available && !missing.length ? "" : null }, [
                el("span", { class: "k-asst-model-dot", "aria-hidden": "true" }),
                el("b", { text: providerName(h2.provider) + " " }),
                h2.available
                  ? "available" + (h2.used != null ? " · " + h2.used + "/" + (h2.cap || "?") + " requests today" : "") +
                    (h2.models ? " · " + h2.models.length + " models" : "") +
                    (missing.length ? " · not offered any more: " + missing.join(", ") : "")
                  : "unavailable · " + (h2.reason || "unknown")
              ]));
              /* the model fields suggest what the provider really offers */
              if (h2.models) {
                var dl = document.getElementById("asst-models-" + h2.provider) || el("datalist", { id: "asst-models-" + h2.provider });
                dl.innerHTML = "";
                h2.models.forEach(function (m) { dl.appendChild(el("option", { value: m })); });
                if (!dl.parentNode) health.appendChild(dl);
              }
            });
          }
        });
      });
    } });
    var grid = el("div", { class: "k-asst-routes", role: "table", "aria-label": "Routing by task type" }, [
      el("div", { class: "k-asst-routes-head", role: "row" }, ["Task", "Primary provider", "Model", "Fallback"].map(function (h) {
        return el("span", { role: "columnheader", text: h });
      }))
    ]);
    CATS.forEach(function (cat) {
      var route = cfg.routing[cat[0]];
      var provSel = el("select", { class: "k-input", "aria-label": cat[1] + " provider" }, PROVIDERS.map(function (p) {
        var o = el("option", { value: p[0], text: p[1] });
        if (route.provider === p[0]) o.selected = true;
        return o;
      }));
      var modelIn = el("input", { type: "text", class: "k-input", value: route.model || "",
        placeholder: "model id (e.g. " + KOS.ai.DEFAULT_MODEL.gemini + ")", "aria-label": cat[1] + " model id",
        list: "asst-models-" + route.provider });
      function paintAuto() {
        var auto = provSel.value === "auto";
        modelIn.disabled = auto; fbSel.disabled = auto;
        modelIn.placeholder = auto ? "chosen for you" : "model id (e.g. " + (KOS.ai.DEFAULT_MODEL[provSel.value] || "qwen3:8b") + ")";
        fbSel.options[0].text = auto ? "Built in" : "No fallback";
        if (auto) fbSel.value = "";
      }
      function save() {
        if (!KOS.ai.setRouting(cat[0], provSel.value, modelIn.value)) KOS.ui.toast("That routing isn't valid.", true);
      }
      provSel.addEventListener("change", function () {
        modelIn.value = KOS.ai.DEFAULT_MODEL[provSel.value] || "";   // the last one's id means nothing here
        modelIn.setAttribute("list", "asst-models-" + provSel.value);
        paintAuto();
        save();
      });
      /* persist on every keystroke (input), not just blur (change): a typed
         model that never blurs — because the user switches tab or submits —
         would otherwise be discarded when KOS.show destroys this input,
         leaving the model empty at request time. `change` is kept as a
         belt-and-braces final save. */
      modelIn.addEventListener("input", save);
      modelIn.addEventListener("change", save);
      var fb = cfg.fallback[cat[0]];
      var fbSel = el("select", { class: "k-input", "aria-label": cat[1] + " fallback" }, [
        el("option", { value: "", text: "No fallback" })
      ].concat(PROVIDERS.map(function (p) {
        var o = el("option", { value: p[0], text: "Fall back to " + providerName(p[0]) });
        if (fb && fb.provider === p[0]) o.selected = true;
        return o;
      })));
      fbSel.addEventListener("change", function () {
        var v = fbSel.value;
        if (!v) { KOS.ai.setFallback(cat[0], null); return; }
        var model = KOS.ai.DEFAULT_MODEL[v] || (cfg.routing.crud.model || "");
        KOS.ai.setFallback(cat[0], { provider: v, model: model });
        KOS.ui.toast("Fallback enabled for " + cat[1] + " — switches are always labelled, never silent.");
      });
      paintAuto();
      grid.appendChild(el("div", { class: "k-asst-route", "data-ui": "asst.route-row", role: "row" }, [
        el("span", { class: "k-asst-route-k", role: "rowheader" }, [el("b", { text: cat[1] }), el("span", { class: "k-asst-id", text: cat[0] + " requests" })]),
        el("span", { role: "cell" }, [provSel]),
        el("span", { role: "cell" }, [modelIn]),
        el("span", { role: "cell" }, [fbSel])
      ]));
    });
    /* a new key changes what the foot of the sidebar can say */
    body.appendChild(keysCard(function () {
      var id = document.querySelector("[data-provider='auto'] > .k-asst-model-id"), m = KOS.ai.lead();
      if (id) id.textContent = m ? clampText(KOS.ai.modelName(m), 18) : "add a key";
    }));
    body.appendChild(card("Model control", "routing by task type", [
      grid,
      el("div", { class: "k-asst-legend" }, [
        el("span", { "data-provider": "auto" }, [el("span", { class: "k-asst-model-dot", "aria-hidden": "true" }), el("b", { text: "Automatic" }), " " + KOS.ai.CHAIN.map(function (c) { return KOS.ai.modelName(c.model); }).join(", then ")]),
        el("span", { "data-provider": "ollama" }, [el("span", { class: "k-asst-model-dot", "aria-hidden": "true" }), el("b", { text: "Ollama" }), " local, free"])
      ]),
      el("p", { class: "k-asst-muted", text: "Automatic moves on when a model is busy, over its limit or has no key, and the reply says which one answered. Without a Gemini key on this device, Gemini goes through your cloud account and its daily cap." }),
      health
    ], checkBtn));

    /* the local connection and the voice, side by side */
    var ollamaIn = el("input", { type: "text", class: "k-input k-asst-mono", value: cfg.ollama.url, "aria-label": "Ollama endpoint" });
    /* same reasoning as the model input — persist on input so a typed
       endpoint survives tab navigation */
    ollamaIn.addEventListener("input", function () { KOS.ai.setOllamaUrl(ollamaIn.value); });
    ollamaIn.addEventListener("change", function () { KOS.ai.setOllamaUrl(ollamaIn.value); });
    var local = card("Local connection", null, [
      el("label", { class: "k-field", "data-ui": "asst.route-row" }, [el("span", { class: "k-field-label", text: "Ollama endpoint URL" }), ollamaIn]),
      el("p", { class: "k-asst-muted", text: "Start Ollama with OLLAMA_ORIGINS allowing this app's origin." })
    ]);

    var ws = workspaceCfg();
    var voiceToggle = el("input", { type: "checkbox", role: "switch", class: "k-switch", "aria-label": "Play short state and interaction lines" });
    voiceToggle.checked = ws.characterAudio.enabled;
    var volume = el("input", { type: "range", class: "k-asst-range", min: "0", max: "100", step: "1", value: String(Math.round(ws.characterAudio.volume * 100)),
      "aria-label": "Kurenai voice volume" });
    voiceToggle.addEventListener("change", function () {
      var w = workspaceCfg(true);
      w.characterAudio.enabled = voiceToggle.checked; saveWorkspace();
      if (w.characterAudio.enabled) playStateCue("idle", true); else stopAudio();
    });
    volume.addEventListener("input", function () {
      var w = workspaceCfg(true);
      w.characterAudio.volume = Math.max(0, Math.min(1, Number(volume.value) / 100));
      if (K.audio()) K.audio().volume = w.characterAudio.volume;
      saveWorkspace();
    });
    var voice = card("Kurenai voice", null, [
      el("label", { class: "k-asst-switch-row", "data-ui": "asst.voice-row" }, [voiceToggle, el("span", { text: "Play short state and interaction lines" })]),
      el("div", { class: "k-asst-volume" }, [
        el("span", { class: "k-asst-muted", text: "Volume" }), volume,
        el("button", { class: "k-btn k-btn--sm", type: "button", text: "▶ Preview", onclick: function () { playStateCue("working", true); } })
      ]),
      /* the free tier asks for the credit; the rest lives in Help (review A) */
      el("p", { class: "k-asst-muted" }, [
        document.createTextNode("Voice by "),
        el("a", { class: "k-link", href: "https://elevenlabs.io", target: "_blank", rel: "noopener noreferrer", text: "ElevenLabs" })
      ])
    ]);
    body.appendChild(el("div", { class: "k-asst-pair" }, [local, voice]));
  }

  function pageMemory(body) {
    sectionIntro(body, "User-controlled context", "Memory", "What Kurenai keeps between conversations. You can edit or forget any of it.");
    if (!KOS.ai.memory.available().persist) {
      body.appendChild(KOS.ui.emptyState({ mark: "憶", title: "Memory needs a cloud sign-in",
        body: "Every memory is one you asked for or approved; secrets and keys are always refused.",
        action: el("button", { class: "k-btn", type: "button", "data-ui": "asst.sign-in", text: "Sign in", onclick: function () { KOS.cloudui.openSignIn(); } }) }));
      return;
    }
    var list = el("div", { class: "k-card k-asst-list-card", "data-ui": "asst.memory" });
    var addIn = el("textarea", { class: "k-asst-input", rows: "1", placeholder: "Add a note for Kurenai to remember…", "aria-label": "New memory" });
    body.appendChild(el("div", { class: "k-asst-composer", "data-ui": "asst.memory-add" }, [addIn,
      el("button", { class: "k-btn k-btn--primary", type: "button", text: "＋ New memory", onclick: function () {
        KOS.ai.memory.add(addIn.value, "user", function (err) {
          if (err) { KOS.ui.toast(err.message, true); return; }
          addIn.value = "";
          render();
        });
      } })]));
    body.appendChild(list);
    function render() {
      list.innerHTML = "";
      KOS.ai.memory.list(function (err, rows) {
        if (err) { list.appendChild(el("p", { class: "k-asst-error-line", text: err.message })); return; }
        if (!rows.length) { list.appendChild(el("p", { class: "k-asst-muted", text: "No memories yet. Every memory is one you asked for or approved." })); return; }
        rows.forEach(function (m) {
          var content = el("div", { class: "k-asst-line-t", text: m.content });
          list.appendChild(el("div", { class: "k-asst-line", "data-ui": "asst.memory-row" }, [
            el("span", { class: "k-asst-line-mark", "aria-hidden": "true", text: "◇" }),
            el("div", { class: "k-asst-line-txt" }, [
              content,
              el("span", { class: "k-asst-line-m", text: (m.origin === "user" ? "you asked" : "you approved") +
                (m.updatedAt ? " · " + new Date(m.updatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "") })
            ]),
            el("button", { class: "k-link", type: "button", text: "Edit", "aria-label": "Edit memory", onclick: function () {
              var ta = el("textarea", { class: "k-input", rows: "2" }); ta.value = m.content;
              var save = el("button", { class: "k-btn k-btn--sm", type: "button", text: "Save", onclick: function () {
                KOS.ai.memory.update(m.id, ta.value, function (err2) {
                  if (err2) { KOS.ui.toast(err2.message, true); return; }
                  render();
                });
              } });
              content.replaceWith(el("div", { class: "k-asst-inline-edit", "data-ui": "asst.memory-edit" }, [ta, save]));
              ta.focus();
            } }),
            el("button", { class: "k-link k-asst-danger", type: "button", text: "Forget", "aria-label": "Delete memory", onclick: function () {
              KOS.ui.confirm({ title: "Forget this?", danger: true, confirm: "Forget",
                body: "“" + clampText(m.content, 120) + "” is removed permanently." },
                function () { KOS.ai.memory.remove(m.id, function () { render(); }); });
            } })
          ]));
        });
      });
    }
    render();
  }

  /* Scheduled prompts (core/aischedule.js): a message Kurenai sends for
     the user at a time — sent while the app is open, or on the first open
     later that day — answered read-only into its own conversation and the
     notification centre. `focusId` is the schedule a notification opened. */
  var DAY_ABBR = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];
  function daysText(days) {
    var d = (days || []).slice().sort().join(",");
    if (d === "0,1,2,3,4,5,6") return "every day";
    if (d === "1,2,3,4,5") return "weekdays";
    if (d === "0,6") return "weekends";
    return DAY_ORDER.filter(function (x) { return days.indexOf(x) !== -1; }).map(function (x) { return DAY_ABBR[x]; }).join(" ");
  }
  function whenText(ts) {
    if (!ts) return "not scheduled";
    var d = new Date(ts), now = new Date();
    var day = KOS.ai.schedule.today(d) === KOS.ai.schedule.today(now) ? "today"
      : KOS.ai.schedule.today(d) === KOS.ai.schedule.today(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)) ? "tomorrow"
      : d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
    return day + " at " + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  }
  function dayPicker(initial) {
    var on = (initial || [0, 1, 2, 3, 4, 5, 6]).slice();
    var btns = [];
    var wrap = el("div", { class: "k-asst-days", role: "group", "aria-label": "Days" });
    DAY_ORDER.forEach(function (d) {
      var b = el("button", { type: "button", class: "k-asst-day", "data-ui": "asst.schedule-day", "aria-pressed": String(on.indexOf(d) !== -1),
        "aria-label": ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][d], text: DAY_ABBR[d].charAt(0) });
      b.addEventListener("click", function () {
        var i = on.indexOf(d);
        if (i === -1) on.push(d); else on.splice(i, 1);
        b.setAttribute("aria-pressed", String(i === -1));
      });
      btns.push([d, b]);
      wrap.appendChild(b);
    });
    wrap.value = function () { return on.slice(); };
    wrap.set = function (arr) {
      on = (arr || []).slice();
      btns.forEach(function (pair) { pair[1].setAttribute("aria-pressed", String(on.indexOf(pair[0]) !== -1)); });
    };
    return wrap;
  }
  function pageScheduled(body, focusId) {
    var SCH = KOS.ai.schedule;
    var editingId = null;
    sectionIntro(body, "Kurenai, on a timer", "Scheduled", "Messages Kurenai sends for you at a time; the reply arrives as a notification.");
    var nameIn = el("input", { type: "text", class: "k-input", maxlength: "60", placeholder: "Name (optional) — e.g. Morning plan", "aria-label": "Schedule name" });
    var promptIn = el("textarea", { class: "k-asst-input", rows: "2", placeholder: "What should Kurenai answer? e.g. Tell me the plan for today", "aria-label": "Scheduled message" });
    var timeIn = el("input", { type: "time", class: "k-input k-asst-time", "aria-label": "Time" });
    timeIn.value = "07:00";
    var days = dayPicker();
    var cancelBtn = el("button", { class: "k-btn k-btn--sm", type: "button", "data-ui": "asst.schedule-cancel", text: "Cancel", hidden: "", onclick: resetForm });
    var submitBtn = el("button", { class: "k-btn k-btn--primary", type: "button", "data-ui": "asst.schedule-create", text: "＋ Schedule", onclick: function () {
      if (!promptIn.value.trim()) { KOS.ui.toast("Write a message for Kurenai to send.", true); promptIn.focus(); return; }
      var payload = { name: nameIn.value, prompt: promptIn.value, time: timeIn.value, days: days.value() };
      var r = editingId ? SCH.update(editingId, payload) : SCH.add(payload);
      if (!r.ok) { KOS.ui.toast(r.error, true); return; }
      KOS.ui.toast(editingId ? "Schedule updated." : "Scheduled — next " + whenText(SCH.nextAt(r.schedule)) + ".");
      resetForm();
      render();
    } });
    function resetForm() {
      editingId = null;
      nameIn.value = ""; promptIn.value = ""; timeIn.value = "07:00";
      days.set([0, 1, 2, 3, 4, 5, 6]);
      submitBtn.textContent = "＋ Schedule";
      cancelBtn.hidden = true;
    }
    body.appendChild(el("section", { class: "k-card k-asst-block k-asst-sched-add", "data-ui": "asst.schedule-add", "aria-label": "New scheduled message" }, [
      nameIn, promptIn,
      el("div", { class: "k-asst-sched-when" }, [
        el("label", { class: "k-asst-sched-at" }, [el("span", { class: "k-asst-muted", text: "At" }), timeIn]),
        days,
        cancelBtn,
        submitBtn
      ]),
      el("p", { class: "k-asst-muted", text: "Sent while KurenaiOS is open, or the first time you open it later that day. Kurenai only reads when it runs — it never changes anything unattended." })
    ]));
    /* the device alert is what makes "notified when it responds" reach a
       phone in a pocket — offer it here, from a click (a user gesture) */
    var N = KOS.notify && KOS.notify.native;
    if (N && N.supported() && !N.enabled()) {
      var denied = N.permission && N.permission() === "denied";
      body.appendChild(el("p", { class: "k-asst-sched-alert", "data-ui": "asst.schedule-alerts" }, denied ? [
        el("span", { class: "k-asst-muted", text: "Blocked in this browser's settings." })
      ] : [
        el("span", { class: "k-asst-muted", text: "Device alerts are off, so a reply only shows in the bell." }),
        el("button", { class: "k-btn k-btn--sm", type: "button", text: "Alert me on this device", onclick: function () {
          N.request(function (ok) { KOS.ui.toast(ok ? "Alerts on for this device." : "The browser didn't allow alerts.", !ok); render(); });
        } })
      ]));
    }
    var list = el("div", { class: "k-card k-asst-list-card", "data-ui": "asst.schedules" });
    body.appendChild(list);
    var off = SCH.onChange(function () { if (!list.isConnected) { off(); return; } render(); });
    function render() {
      list.innerHTML = "";
      var rows = SCH.list(), live = SCH.running();
      if (!rows.length) {
        list.appendChild(el("p", { class: "k-asst-muted", text: "Nothing scheduled yet." }));
        return;
      }
      rows.sort(function (a, b) { return a.time < b.time ? -1 : a.time > b.time ? 1 : 0; }).forEach(function (sc) {
        var isLive = live && live.id === sc.id && !live.syncing;
        var toggle = el("input", { type: "checkbox", role: "switch", class: "k-switch", "aria-label": "Send " + (sc.name || "this message") + " on schedule" });
        toggle.checked = !!sc.enabled;
        toggle.addEventListener("change", function () { SCH.update(sc.id, { enabled: toggle.checked }); });
        var last = sc.last;
        var result = null;
        if (last) {
          var open = focusId === sc.id;
          result = el("details", { class: "k-asst-sched-last", "data-ui": "asst.schedule-last", open: open ? "" : null }, [
            el("summary", { text: (last.ok ? "Last reply · " : "Last attempt failed · ") + whenText(last.at) }),
            last.ok ? assistantRichText(last.text) : el("p", { class: "k-asst-error-line", text: last.text }),
            last.conversationId ? el("button", { class: "k-link", type: "button", text: "Open the conversation →", onclick: function () {
              KOS.assistant.openConversation(last.conversationId, function (err) { if (!err) KOS.show("assistant", { tab: "chat" }); });
            } }) : null
          ].filter(Boolean));
          if (open && last.ok && KOS.notify) KOS.notify.markRead("asst:" + sc.id + ":" + last.date);
        }
        list.appendChild(el("div", { class: "k-asst-line k-asst-sched", "data-ui": "asst.schedule-row", "data-state": focusId === sc.id ? "focus" : null }, [
          el("span", { class: "k-asst-line-mark k-mono", "aria-hidden": "true", text: sc.time }),
          el("div", { class: "k-asst-line-txt" }, [
            sc.name ? el("b", { text: sc.name }) : null,
            el("div", { class: "k-asst-line-t", text: sc.prompt }),
            el("span", { class: "k-asst-line-m", text: daysText(sc.days) + " · " +
              (isLive ? "sending now…" : sc.enabled ? "next " + whenText(SCH.nextAt(sc)) : "paused") }),
            result
          ].filter(Boolean)),
          el("label", { class: "k-asst-sched-on" }, [toggle, el("span", { text: "On" })]),
          el("button", { class: "k-link", type: "button", "data-ui": "asst.schedule-edit", text: "Edit",
            "aria-label": "Edit " + (sc.name || "this scheduled message"), onclick: function () {
              editingId = sc.id;
              nameIn.value = sc.name || "";
              promptIn.value = sc.prompt || "";
              timeIn.value = sc.time || "07:00";
              days.set(sc.days);
              submitBtn.textContent = "Save changes";
              cancelBtn.hidden = false;
              promptIn.focus();
            } }),
          el("button", { class: "k-link", type: "button", text: isLive ? "Sending…" : "Run now", disabled: live ? "" : null,
            "aria-label": "Run " + (sc.name || "this message") + " now", onclick: function () {
              SCH.run(sc.id, function (err) { if (err) KOS.ui.toast(err.message, true); });
              render();
            } }),
          el("button", { class: "k-link k-asst-danger", type: "button", text: "Delete", "aria-label": "Delete " + (sc.name || "this scheduled message"), onclick: function () {
            KOS.ui.confirm({ title: "Delete this schedule?", danger: true, confirm: "Delete",
              body: "“" + clampText(sc.name || sc.prompt, 120) + "” stops being sent. Past replies stay in History." },
              function () { if (editingId === sc.id) resetForm(); SCH.remove(sc.id); });
          } })
        ]));
      });
    }
    render();
    if (focusId) window.requestAnimationFrame(function () {
      var row = list.querySelector("[data-state~='focus']");
      if (row && row.scrollIntoView) row.scrollIntoView({ block: "center" });
    });
  }

  var TIER_TONE = { read: "teal", reversible: "amber", consequential: "crimson", undo: "muted" };
  function tierChip(tier) {
    return el("span", { class: "k-chip", "data-tone": TIER_TONE[tier] || "teal", text: tierLabel(tier) });
  }

  /* Permissions (frame 13e): grouped by area as in aitools.js, one open;
     each group counts its tiers and its changed rows. A consequential row
     can be blocked but never loosened — it always asks. */
  function pagePermissions(body) {
    sectionIntro(body, "Autonomy controls", "Permissions", "Decide what Kurenai may read or do automatically. Consequential actions always keep their approval floor.");
    var tools = KOS.ai.tools.list();
    var perTool = function () { return (KOS.ai.config().permissions || { perTool: {} }).perTool || {}; };
    var cats = {};
    tools.forEach(function (t) { (cats[t.category] = cats[t.category] || []).push(t); });
    var areas = Object.keys(cats).sort();
    var filterIn = el("input", { class: "k-input k-asst-filter", type: "search", placeholder: "⌕ Filter tools or tier", "aria-label": "Filter tools or tier" });
    var reset = el("button", { class: "k-btn k-btn--sm", type: "button", text: "Reset to defaults", onclick: function () {
      var changed = Object.keys(perTool()).filter(function (n) { return perTool()[n]; });
      if (!changed.length) { KOS.ui.toast("Every tool is already on its default."); return; }
      KOS.ui.confirm({ title: "Reset every permission?", confirm: "Reset " + changed.length,
        body: changed.length + " tool" + (changed.length === 1 ? " goes" : "s go") + " back to its default. Consequential actions keep asking either way." }, function () {
        changed.forEach(function (n) { KOS.ai.orchestrator.setPermission(n, null); });
        KOS.show("assistant", { tab: "permissions" });
      });
    } });
    body.appendChild(el("div", { class: "k-asst-permbar" }, [
      tierChip("read"), tierChip("reversible"), tierChip("consequential"),
      el("span", { class: "k-asst-muted", text: tools.length + " tools in " + areas.length + " areas" }),
      el("span", { class: "k-asst-permbar-end" }, [filterIn, reset])
    ]));
    var groups = el("div", { class: "k-asst-perm-groups" });
    areas.forEach(function (cat, catIndex) {
      var rows = el("div", { class: "k-asst-perm-rows" });
      var tiers = { read: 0, reversible: 0, consequential: 0 }, changed = 0;
      cats[cat].forEach(function (t) {
        tiers[t.tier] = (tiers[t.tier] || 0) + 1;
        var userMode = perTool()[t.name] || "";
        if (userMode) changed++;
        var opts = [];
        if (t.tier !== "consequential") opts.push(["", "Default · " + (t.tier === "read" ? "runs freely" : "runs, undoable")], ["ask", "Ask first"]);
        else opts.push(["", "Always asks (fixed)"]);
        opts.push(["never", "Blocked"]);
        var sel = el("select", { class: "k-input", "aria-label": "Permission for " + t.name }, opts.map(function (o) {
          var opt = el("option", { value: o[0], text: o[1] });
          if (userMode === o[0]) opt.selected = true;
          return opt;
        }));
        sel.addEventListener("change", function () {
          var r = KOS.ai.orchestrator.setPermission(t.name, sel.value === "" ? null : sel.value);
          if (!r.ok) { KOS.ui.toast(r.msg, true); sel.value = ""; }
        });
        rows.appendChild(el("div", { class: "k-asst-perm", "data-ui": "asst.perm-row", "data-name": (toolDisplayName(t.name) + " " + t.name).toLowerCase(),
          "data-tier": (t.tier + " " + tierLabel(t.tier)).toLowerCase() }, [
          el("div", { class: "k-asst-perm-txt" }, [
            el("div", { class: "k-asst-perm-t", text: toolDisplayName(t.name) }),
            el("div", { class: "k-asst-perm-d", text: toolBlurb(t) }),
            el("code", { class: "k-asst-id", "data-ui": "asst.technical-id", text: t.name })
          ]),
          tierChip(t.tier),
          sel
        ]));
      });
      var counts = el("span", { class: "k-asst-tiers", "aria-label": "By tier" });
      ["read", "reversible", "consequential"].forEach(function (tier) {
        if (tiers[tier]) counts.appendChild(el("span", { "data-tone": TIER_TONE[tier], title: tierLabel(tier) }, [
          el("span", { class: "k-asst-model-dot", "aria-hidden": "true" }), String(tiers[tier])
        ]));
      });
      var details = el("details", { class: "k-asst-perm-group", "data-ui": "asst.perm-group" }, [
        el("summary", {}, [
          el("span", { class: "k-asst-perm-tile", lang: "ja", "aria-hidden": "true", text: AREA_KANJI[cat] || "·" }),
          el("span", { class: "k-asst-perm-area", text: titleWords(cat) }),
          el("span", { class: "k-asst-muted", text: cats[cat].length + " tool" + (cats[cat].length === 1 ? "" : "s") }),
          counts,
          changed ? el("span", { class: "k-chip", "data-tone": "bloom", text: changed + " changed" }) : null,
          el("span", { class: "k-asst-chev", "aria-hidden": "true" })
        ].filter(Boolean)),
        rows
      ]);
      if (catIndex === 0) details.open = true;
      groups.appendChild(details);
    });
    body.appendChild(groups);
    filterIn.addEventListener("input", function () {
      var q = filterIn.value.trim().toLowerCase();
      groups.querySelectorAll("[data-ui~='asst.perm-group']").forEach(function (g) {
        var hits = 0;
        g.querySelectorAll("[data-ui~='asst.perm-row']").forEach(function (r) {
          var sel = r.querySelector("select"), opt = sel && sel.options[sel.selectedIndex];
          var hay = ((r.getAttribute("data-name") || "") + " " + (r.getAttribute("data-tier") || "") + " " +
            (sel ? sel.value : "") + " " + (opt ? opt.textContent : "")).toLowerCase();
          var on = !q || hay.indexOf(q) !== -1;
          r.hidden = !on; if (on) hits++;
        });
        g.hidden = !!q && !hits;
        if (q && hits) g.open = true;
      });
    });
  }


  /* Activity (frame 13f): the record, read-only. Each row is when, what
     happened, the action and its target, its tier and the outcome; the
     raw tool id and status stay beside it for diagnosis. */
  /* the orchestrator's audit statuses (aiorchestrator.js auditStatus) */
  var AUDIT_PHASE = { proposed: "Proposed", awaiting_confirmation: "Proposed", confirmed: "Approved",
    executed: "Ran", rejected: "Declined", cancelled: "Cancelled", failed: "Failed" };
  var AUDIT_OUTCOME = { proposed: ["Started", "muted"], awaiting_confirmation: ["Waiting", "amber"],
    confirmed: ["Running", "teal"], executed: ["Done", "green"], rejected: ["Declined", "muted"],
    cancelled: ["Cancelled", "muted"], failed: ["Failed", "red"] };
  var AUDIT_FILTERS = [["all", "All"], ["waiting", "Waiting"], ["ran", "Ran"], ["declined", "Declined"], ["failed", "Failed"]];
  function auditBucket(status) {
    return status === "awaiting_confirmation" ? "waiting" : status === "executed" || status === "confirmed" ? "ran"
      : status === "rejected" || status === "cancelled" ? "declined" : status === "failed" ? "failed" : "other";
  }
  function pageActivity(body) {
    sectionIntro(body, "Immutable record", "Activity", "Every proposed or executed action and its real outcome. Deliberately read-only, so the record stays honest.");
    var areaOf = {};
    KOS.ai.tools.list().forEach(function (t) { areaOf[t.name] = t.category; });
    var status = "all", area = "all", rows = [];
    var bar = el("div", { class: "k-asst-permbar" });
    var count = el("span", { class: "k-asst-permbar-end k-asst-muted", role: "status" });
    var list = el("div", { class: "k-card k-asst-list-card", "data-ui": "asst.audit" });
    body.appendChild(bar);
    body.appendChild(list);
    function seg(items, cur, pick, label) {
      return KOS.ui.tabs(items.map(function (it) {
        return { label: it[1], active: it[0] === cur, onSelect: function () { pick(it[0]); } };
      }), { variant: "card", label: label });
    }
    function paintBar() {
      bar.innerHTML = "";
      var waiting = rows.filter(function (r) { return auditBucket(r.status || "proposed") === "waiting"; }).length;
      bar.appendChild(seg(AUDIT_FILTERS.map(function (f) { return f[0] === "waiting" && waiting ? [f[0], f[1] + " · " + waiting] : f; }),
        status, function (v) { status = v; paintBar(); draw(); }, "Filter by outcome"));
      var areas = Object.keys(rows.reduce(function (a, r) { if (areaOf[r.tool]) a[areaOf[r.tool]] = 1; return a; }, {})).sort();
      if (areas.length > 1) bar.appendChild(seg([["all", "All areas"]].concat(areas.map(function (a) { return [a, titleWords(a)]; })),
        area, function (v) { area = v; paintBar(); draw(); }, "Filter by area"));
      bar.appendChild(count);
    }
    function draw() {
      list.innerHTML = "";
      var shown = rows.filter(function (r) {
        return (status === "all" || auditBucket(r.status || "proposed") === status) && (area === "all" || areaOf[r.tool] === area);
      });
      count.textContent = rows.length ? (shown.length === rows.length ? rows.length + " action" + (rows.length === 1 ? "" : "s") : shown.length + " of " + rows.length) : "";
      if (!shown.length) { list.appendChild(el("p", { class: "k-asst-muted", text: rows.length ? "Nothing matches these filters." : "No assistant actions yet." })); return; }
      shown.forEach(function (r) {
        var st = r.status || "proposed", out = r.tier === "undo" ? ["Undone", "muted"] : AUDIT_OUTCOME[st] || [titleWords(st), "muted"];
        var when = r.created_at ? new Date(r.created_at) : null;
        var detail = [r.target, r.result_summary ? clampText(r.result_summary, 120) : null].filter(Boolean).join(" · ");
        list.appendChild(el("div", { class: "k-asst-audit", "data-ui": "asst.audit-row", "data-status": st }, [
          el("time", { class: "k-asst-audit-when", datetime: r.created_at || null,
            text: when ? (when.toDateString() === new Date().toDateString() ? when.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
              : when.toLocaleDateString("en-GB", { day: "numeric", month: "short" })) : "" }),
          el("span", { class: "k-asst-audit-phase", text: AUDIT_PHASE[st] || titleWords(st) }),
          el("div", { class: "k-asst-audit-txt" }, [
            el("div", { class: "k-asst-audit-t", text: toolDisplayName(r.tool) }),
            detail ? el("div", { class: "k-asst-audit-d", text: detail }) : null,
            r.error_summary ? el("div", { class: "k-asst-error-line", text: clampText(r.error_summary, 120) }) : null,
            el("code", { class: "k-asst-id", "data-ui": "asst.technical-id", text: r.tool + " · " + st })
          ].filter(Boolean)),
          tierChip(r.tier || "read"),
          el("span", { class: "k-asst-outcome", "data-tone": out[1] }, [el("span", { class: "k-asst-model-dot", "aria-hidden": "true" }), out[0]])
        ]));
      });
    }
    list.appendChild(el("p", { class: "k-asst-muted", text: "Loading…" }));
    loadAudit(function (err, got, source) {
      list.innerHTML = "";
      if (err) { list.appendChild(el("p", { class: "k-asst-error-line", text: "Couldn't load the action history: " + err.message })); return; }
      rows = got || [];
      if (source === "queued") body.insertBefore(el("p", { class: "k-asst-muted", text: "Signed out · showing actions queued on this device; they upload on sign-in." }), bar);
      paintBar();
      draw();
    });
  }

  KOS.views.assistant = function (main, arg) {
    KOS.shell.tree("none");
    KOS.shell.bleed(true);
    var tab = (arg && arg.tab) || "chat";
    if (!PAGE_TABS.some(function (t) { return t[3] === tab; })) tab = "chat";
    var tabs = assistantTabs(tab);
    var body = el("section", { id: "asst-page-panel", class: "k-asst-page", "data-ui": "asst.page", "data-tab": tab,
      role: "tabpanel", "aria-label": "Assistant " + tab });
    /* frame 15l: on a phone the page is one chat under one header — back,
       the title over its model, "+" and ⋯ — and ⋯ lends the navigation
       column, the project and the pin to one sheet (the same nodes) */
    var route = routingNow().complex;
    var pageName = (PAGE_TABS.filter(function (t) { return t[3] === tab; })[0] || PAGE_TABS[0])[0];
    var more = el("button", { class: "k-iconbtn", "data-ui": "asst.phone-more", type: "button", text: "⋯",
      "aria-label": "Assistant pages and conversations", "aria-haspopup": "dialog", "aria-expanded": "false",
      onclick: function () {
        if (!KOS.mobileShell || !KOS.mobileShell.moveToSheet) return;
        KOS.mobileShell.moveToSheet({ nodes: [tabs, body.querySelector(".k-asst-chip-select"), body.querySelector(".k-asst-pin")],
          trigger: more, eyebrow: "Kurenai", title: "Assistant", slot: "asst-nav", tall: true });
      } });
    var phead = el("div", { class: "k-asst-phead", "data-ui": "asst.phone-head" }, [
      el("button", { class: "k-iconbtn", type: "button", text: "‹", "aria-label": "Back",
        onclick: function () { if (window.history.length > 1) window.history.back(); else KOS.show("home"); } }),
      el("div", { class: "k-asst-phead-t" }, [
        el("b", { text: tab === "chat" ? (S.conversationTitle || "A fresh thread") : pageName }),
        route ? el("span", { text: routeLabel(route) }) : null
      ].filter(Boolean)),
      el("button", { class: "k-iconbtn", type: "button", text: "＋", "aria-label": "New conversation",
        onclick: function () { newConversation(); KOS.show("assistant", { tab: "chat" }); } }),
      more
    ]);
    var shell = el("div", { class: "k-asst", "data-ui": "asst.shell" }, [phead, tabs, body]);
    if (workspaceCfg().sidebarCollapsed) KOS.ui.state(shell, "is-side-collapsed", true);
    main.appendChild(shell);
    if (tab === "chat") pageChat(body);
    else if (tab === "history") pageHistory(body);
    else if (tab === "settings") pageSettings(body);
    else if (tab === "memory") pageMemory(body);
    else if (tab === "scheduled") pageScheduled(body, arg && arg.run);
    else if (tab === "permissions") pagePermissions(body);
    else if (tab === "activity") pageActivity(body);
    var heading = document.getElementById("asst-page-title");
    window.requestAnimationFrame(function () { if (heading && heading.isConnected) heading.focus({ preventScroll: true }); });
  };

})();
