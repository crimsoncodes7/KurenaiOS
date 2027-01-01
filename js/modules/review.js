/* Kurenai OS — modules/review.js
   Study's review desk: Due Today and Card Stats under one header switcher. */
(function () {
  "use strict";
  var el = KOS.ui.el;

  function panelFor(arg, fallback) {
    var panel = arg && arg.tab;
    return panel === "stats" || panel === "due" ? panel : fallback;
  }

  function renderReview(main, arg, fallback) {
    var panel = panelFor(arg, fallback || "due");
    var copy = panel === "due"
      ? ["The queue", "Clear the cards that are ready now, then use the ledger to see how the schedule is holding up."]
      : ["The memory ledger", "Inspect review volume, scheduling health, and where the lapses live."];

    KOS.shell.tree("none");
    var tabs = KOS.workspaceTabs([
      ["Due today", "review", { tab: "due" }, "due"],
      ["Card stats", "review", { tab: "stats" }, "stats"]
    ], panel, "Review pages");
    tabs.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest("[aria-selected='true']")) {
        e.stopPropagation();
        var go = function () { KOS.show("review", { tab: panel }, { _nav: true }); };
        if (KOS.view && KOS.view.keepFocus) KOS.view.keepFocus(go); else go();
      }
    }, true);
    tabs.setAttribute("data-ui", (tabs.getAttribute("data-ui") || "") + " review.tabs");

    main.appendChild(KOS.ui.pageHeader({ kicker: copy[0], title: "Review", sub: copy[1], actions: [tabs] }));

    var body = el("section", { class: "k-review", "data-ui": "review.workspace", "aria-label": panel === "due" ? "Due today" : "Card stats" });
    main.appendChild(body);
    /* Card stats (cardstats.js) loads on first use: page-cardstats */
    if (panel === "stats") {
      if (KOS.review && KOS.review.renderStats) KOS.review.renderStats(body, arg && arg.stats, { embedded: true });
      else KOS.lazy.placeholder(body, ["page-cardstats"], function () { body.textContent = ""; KOS.review.renderStats(body, arg && arg.stats, { embedded: true }); }, "page:cardstats");
    }
    /* the queue (due.js) too: page-due */
    else if (KOS.review && KOS.review.renderDue) KOS.review.renderDue(body, { embedded: true, run: arg && arg.run });
    else KOS.lazy.placeholder(body, ["page-due", "ui-finish"], function () { body.textContent = ""; KOS.review.renderDue(body, { embedded: true, run: arg && arg.run }); }, "page:due");
  }

  KOS.views.review = function (main, arg) { renderReview(main, arg, "due"); };

  /* Compatibility routes: existing launches from Home, the focus timer and
     the help guide keep their view id and browser-style history entry. */
  KOS.views.due = function (main) { renderReview(main, { tab: "due", run: "all" }, "due"); };
  KOS.views.cardstats = function (main, arg) {
    renderReview(main, { tab: "stats", stats: arg }, "stats");
  };
})();
