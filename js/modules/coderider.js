/* Kurenai OS — modules/coderider.js
   A Rider project's hub (frame 26m) and its report import (26n):
   #/code/project/<id>. Overview (the brief and each milestone's state and
   evidence), Setup (export the zip, open it in Rider, the validate
   command), Validation (bring in a report: drop or choose the file, a
   preview, then Import) and History (every report imported). The page
   only READS when drawn (invariant 108); Export and Import are clicks.
   Checking a report is KOS.codeProject.check (pure); applying it is
   KOS.code.recordReport, the one gate to evidence.                        */
(function () {
  "use strict";
  window.KOS = window.KOS || {};
  var el = KOS.ui.el;
  var SID = "code";
  /* "Capstone 4", or "Track T2 capstone" for a track's own */
  function capName(id) { var c = (window.KOS_CODE.CAPSTONES || {})[id]; return c && c.track ? "Track " + c.track + " capstone" : "Capstone " + String(id).slice(1); }
  function capRef(id) { var c = (window.KOS_CODE.CAPSTONES || {})[id]; return (c && c.track ? "the " : "") + capName(id); }
  function C() { return KOS.code; }
  function announce(m) { if (KOS.a11y && KOS.a11y.announce) KOS.a11y.announce(m); }
  function day(ts) { return new Date(ts).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }); }
  function levelText(l) { return l === "ci" ? "◆ CI-verified" : l === "app" ? "✓ In-app" : "◐ Self-run"; }
  var CHECK = { build: "builds", tests: "tests", run: "scripted run", package: "package", git: "committed", owntests: "your own tests", source: "source check", warnings: "no warnings", mutants: "planted bugs caught" };

  function page(main, id, arg) {
    var v = C().projectView(id);
    if (!v) {
      if (KOS.ui && KOS.ui.toast) KOS.ui.toast("That Rider project was not found.");
      Promise.resolve().then(function () {
        var cur = KOS.currentNav && KOS.currentNav();
        if (cur && cur.viewId === "code" && cur.arg && cur.arg.page === "project" && (cur.arg.id || null) === (id || null)) {
          KOS.show("code", { page: "map" }, { _nav: true, _route: true });
        }
      });
      return;
    }
    var p = v.spec, tab = (arg && arg.tab) || "overview", flash = null;
    var body = el("div", { class: "k-cx-rp", "data-ui": "code.project" });
    main.appendChild(KOS.ui.pageHeader({ kicker: "Code · " + (p.capstone ? capName(p.capstone) : /^U\d+$/.test(p.unit) ? "Unit " + p.unit.slice(1) : KOS.code.branch(p.unit) ? KOS.code.branchName(p.unit) + " · " + p.unit : "Bridge " + p.unit) + " · Rider project", title: p.title, sub: p.summary,
      actions: [el("span", { class: "k-cx-chip", text: "⌘ Rider" }),
        el("button", { type: "button", class: "k-btn" + (v.payAt ? "" : " k-btn--primary"), "data-ui": "code.project-bring", text: "Bring in a report", onclick: function () { tab = "validation"; draw(); pick(); } })] }));
    main.appendChild(body);
    /* on a phone the page header gives way to the subject's: name the project */
    var mini = el("p", { class: "k-cx-capmini", "aria-hidden": "true" }, [el("span", { class: "k-mono", text: "Rider project · " }), el("b", { text: p.title })]);
    var TABS = [["overview", "Overview"], ["setup", "Setup"], ["validation", "Validation"], ["history", "History"]];
    function draw() {
      v = C().projectView(id);
      body.innerHTML = "";
      body.appendChild(mini);
      var bar = el("div", { class: "k-seg k-cx-rp-tabs", role: "tablist", "aria-label": "Project" }, TABS.map(function (t) {
        return el("button", { type: "button", class: "k-seg-item", role: "tab", "data-tab": t[0], "aria-selected": String(t[0] === tab),
          onclick: function () { tab = t[0]; flash = null; draw(); var h = body.querySelector("h2"); if (h) h.focus(); } }, [t[1] + (t[0] === "history" && v.reports.length ? " · " + v.reports.length : "")]);
      }));
      body.appendChild(bar);
      if (flash) body.appendChild(flash);
      ({ overview: overview, setup: setup, validation: validation, history: history })[tab]();
    }
    function grid(mainCol, side) {
      return el("div", { class: "k-cx-capgrid" }, [el("div", { class: "k-cx-capmain" }, mainCol.filter(Boolean)), el("aside", { class: "k-cx-capside" }, side.filter(Boolean))]);
    }
    function card(title, meta, kids, ui) {
      return el("section", { class: "k-card k-cx-capcard", "data-ui": ui || null }, [el("div", { class: "k-card-head" }, [el("h2", { class: "k-card-title", tabindex: "-1", text: title }), meta ? el("span", { class: "k-card-meta", text: meta }) : null].filter(Boolean))].concat(kids.filter(Boolean)));
    }
    function facts() {
      return card("This project", null, [el("ul", { class: "k-insp-list" }, [
        li("Where it runs", "Rider · " + p.sdk),
        li("Milestones", v.done + " of " + v.total),
        li("Last report", v.last ? day(v.last.importedAt) + " · " + levelText(v.last.level) : "none yet"),
        li("Exported here", v.exportedAt ? day(v.exportedAt) : "not yet"),
        li("Reward", p.capstone ? "with " + capRef(p.capstone) + ", when it is submitted" : v.payAt ? "paid " + day(v.payAt) : "+" + p.reward.xp + " XP · +" + p.reward.gold + " gold · +" + p.reward.hp + " HP, once")
      ])]);
    }
    function li(k, val) { return el("li", {}, [el("span", { text: k }), el("strong", { text: val })]); }
    function lessons() {
      /* a capstone's project proves the capstone, not single lessons */
      if (p.capstone) return card(capName(p.capstone), null, [
        el("p", { class: "k-cx-note", text: "These milestones are the capstone's build. The quiz, rubric, review, write-up and result are on its page." }),
        el("button", { type: "button", class: "k-btn", "data-ui": "code.project-capstone", text: "Open " + capRef(p.capstone) + " ›", onclick: function () { KOS.show("code", { page: "capstone", id: p.capstone }); } })]);
      var refs = [];
      p.milestones.forEach(function (m) { (m.lessons || []).forEach(function (r) { if (refs.indexOf(r) < 0) refs.push(r); }); });
      var order = {};
      C().lessons().forEach(function (l, idx) { order[l.ref] = idx; });
      function parseRefParts(ref) {
        return String(ref).split(".").map(function (seg) {
          var m = seg.match(/^([A-Za-z]*)(\d+)(.*)$/);
          return m ? [m[1], parseInt(m[2], 10), m[3]] : [seg, -1, ""];
        });
      }
      refs.sort(function (a, b) {
        var ia = Object.prototype.hasOwnProperty.call(order, a) ? order[a] : -1;
        var ib = Object.prototype.hasOwnProperty.call(order, b) ? order[b] : -1;
        if (ia >= 0 && ib >= 0) return ia - ib;
        if (ia >= 0) return -1;
        if (ib >= 0) return 1;
        var pa = parseRefParts(a), pb = parseRefParts(b);
        for (var i = 0; i < Math.max(pa.length, pb.length); i++) {
          if (!pa[i]) return -1;
          if (!pb[i]) return 1;
          if (pa[i][0] !== pb[i][0]) return pa[i][0] < pb[i][0] ? -1 : 1;
          if (pa[i][1] !== pb[i][1]) return pa[i][1] - pb[i][1];
          if (pa[i][2] !== pb[i][2]) return pa[i][2] < pb[i][2] ? -1 : 1;
        }
        return 0;
      });
      return card("Lessons it proves", null, [el("ul", { class: "k-cx-rp-lessons" }, refs.map(function (r) {
        var l = C().lesson(r);
        return el("li", {}, [el("button", { type: "button", class: "k-link", text: r + " " + (l ? l.title : ""), onclick: function () { KOS.show("ref", { subject: SID, ref: r }); } })]);
      }))]);
    }

    /* ── Overview ── */
    function overview() {
      var ms = el("div", { class: "k-cx-rp-ms", "data-ui": "code.project-ms" }, v.milestones.map(function (m, i) {
        var spec = p.milestones[i];
        var badge = m.passedAt ? levelText(m.level) : m.state === "failing" ? "✗ failing in the last report" : m.state === "passed-practice" ? "passes · practice only" : "not validated";
        return el("article", { class: "k-cx-rp-m", "data-state": m.passedAt ? "pass" : m.state === "failing" ? "fail" : null }, [
          el("div", { class: "k-cx-rp-mh" }, [el("b", { class: "k-mono", text: m.id.toUpperCase() }), el("span", { text: m.title }), el("span", { class: "k-cx-rp-badge", "data-ui": "code.project-badge", text: badge })]),
          el("p", { class: "k-cx-note", text: spec.about }),
          el("ul", { class: "k-cx-rp-checks" }, spec.checks.map(function (c, j) {
            var got = m.last && m.last.checks[j];
            return el("li", { "data-state": got ? (got.ok ? "pass" : "fail") : null }, [
              el("span", { "aria-hidden": "true", text: got ? (got.ok ? "✓" : "✗") : "○" }),
              el("span", { text: (CHECK[c.type] || c.type) + (c.class ? " · " + c.class : c.package ? " · " + c.package : "") }),
              el("small", { text: got && got.note ? got.note + " · Automated" : "Automated" })
            ]);
          }))
        ]);
      }));
      if (v.payAt) { finished(ms); return; }
      /* full width, one under the other: a brief beside the side cards left
         whichever was shorter hollow (invariant 50d) */
      [facts(), card("Brief", null, [el("div", { class: "k-prose", html: KOS.content.renderBlocks(p.brief) })]),
        card("Milestones", v.done + " of " + v.total + " passed", [ms, el("p", { class: "k-cx-note", text: "Every check is Automated: the validation script decides. Each milestone keeps the evidence level of the report that passed it." })]),
        lessons()].forEach(function (c, i) { c.setAttribute("data-part", ["facts", "brief", "milestones", "lessons"][i]); body.appendChild(c); });
    }

    /* ── finished (297) ── the same order as a finished weekend project: the
       result, what it proved and what next, feedback, then the milestones and
       the brief folded away */
    function finished(ms) {
      var passes = v.milestones.map(function (m) { return m.passedAt; }).filter(Boolean).sort();
      var refs = [], names = [];
      p.milestones.forEach(function (m) { (m.lessons || []).forEach(function (r) { if (refs.indexOf(r) < 0) refs.push(r); }); });
      refs.forEach(function (r) { C().conceptsOf(r).forEach(function (c) { if (C().state().proven[c.id] && names.indexOf(c.name) < 0) names.push(c.name); }); });
      var checks = p.milestones.reduce(function (a, m) { return a + m.checks.length; }, 0);
      var paid = p.capstone ? "its reward comes with " + capRef(p.capstone) : KOS.codeUI.payText(p.reward || {}) + " paid";
      body.appendChild(el("section", { class: "k-card k-cx-done", "data-ui": "code.project-done", "data-part": "done" }, [
        el("div", { class: "k-cx-done-msg" }, [el("span", { class: "k-cx-done-mark", "aria-hidden": "true", text: "✓" }), el("div", {}, [
          el("p", { class: "k-cx-done-kicker", text: "Project complete" }),
          el("h2", { class: "k-cx-done-title", tabindex: "-1", text: "Built in Rider, every milestone passed." }),
          el("p", { class: "k-cx-done-body", text: p.title + " builds, and the validator's checks pass on your own code." }),
          el("p", { class: "k-cx-note", "data-ui": "code.project-paid", text: "Finished " + day(v.payAt) + " · " + paid })])]),
        el("div", { class: "k-cx-done-stats" }, [
          KOS.ui.statTile({ label: "Milestones", value: v.done + " / " + v.total, sub: "all passed" }),
          KOS.ui.statTile({ label: "Checks", value: checks, sub: "run by the validator" }),
          KOS.ui.statTile({ label: "Reports", value: v.reports.length, sub: v.last ? "last " + day(v.last.importedAt) : "none kept" }),
          KOS.ui.statTile({ label: "First pass", value: passes[0] ? new Date(passes[0]).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "—", sub: "of a milestone" })])
      ]));
      var left = C().projects().filter(function (x) { return x.id !== id && !x.capstone && !C().projectView(x.id).payAt; })[0];
      var wk = C().weekendNext(); if (wk && (wk.done || !wk.open)) wk = null;
      var nexts = [
        p.capstone ? el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "code.project-capstone", text: "Open " + capRef(p.capstone) + " →", onclick: function () { KOS.show("code", { page: "capstone", id: p.capstone }); } }) : null,
        left ? el("button", { type: "button", class: "k-btn" + (p.capstone ? "" : " k-btn--primary"), "data-intent": p.capstone ? null : "primary", "data-ui": "code.project-next", text: "Next in Rider · " + left.title + " →", onclick: function () { KOS.show("code", { page: "project", id: left.id }); } }) : null,
        wk ? el("button", { type: "button", class: "k-btn", text: "In the app · " + wk.title + " →", onclick: function () { KOS.show("code", { page: "weekend", id: wk.id }); } }) : null,
        el("button", { type: "button", class: "k-btn k-btn--quiet", text: "All projects", onclick: function () { KOS.show("code", { page: "weekend" }); } })
      ].filter(Boolean);
      var proved = card("What it proved", names.length ? names.length + (names.length === 1 ? " skill" : " skills") : null, [
        names.length ? el("span", { class: "k-cx-cchips" }, names.map(function (n) { return el("span", { class: "k-cx-cchip k-mono", text: n }); }))
          : el("p", { class: "k-cx-note", text: "A capstone's project proves the capstone, not single skills." }),
        refs.length ? el("p", { class: "k-cx-note", text: "From lessons " + refs.join(", ") + ". Their retrievals come due as usual." }) : null], "code.project-proved");
      body.appendChild(el("div", { class: "k-cx-rp-two" }, [proved, card("What next", null, [el("div", { class: "k-cx-done-next" }, nexts)], "code.project-whatnext")]));
      body.appendChild(feedback());
      body.appendChild(fold("Milestones", v.done + " of " + v.total + " passed", [ms], "milestones"));
      body.appendChild(fold("The brief", "what it asked for", [el("div", { class: "k-prose", html: KOS.content.renderBlocks(p.brief) })], "brief"));
      if (refs.length) { var ls = lessons(); ls.setAttribute("data-part", "lessons"); body.appendChild(ls); }
    }
    function fold(title, meta, kids, part) {
      return el("details", { class: "k-card k-cx-capcard k-cx-rp-fold", "data-part": part, "data-ui": "code.project-fold" }, [
        el("summary", {}, [el("h2", { class: "k-card-title", text: title }), el("span", { class: "k-card-meta", text: meta }), el("span", { class: "k-cx-acc-chev", "aria-hidden": "true", text: "⌄" })])].concat(kids));
    }
    /* the code is in Rider, so the copy holds what the app knows; the files
       are added by hand. The app sends nothing */
    function feedback() {
      var b = el("button", { type: "button", class: "k-btn", "data-ui": "code.project-pack-copy", text: "Copy for Claude or Gemini", onclick: function () {
        var done = function () { b.textContent = "✓ Copied"; announce("Copied: the brief, the milestones and the last report."); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(packText()).then(done, function () { b.textContent = "Could not copy"; announce("It could not be copied."); });
        else { b.textContent = "Could not copy"; announce("It could not be copied."); }
      } });
      return card("Feedback", "from Claude or Gemini, by your copy and paste", [
        el("p", { class: "k-cx-note", text: "Copy the brief, the milestones and your last report into a chat, then add the .cs files you want read. Ask what is clear, what is not, and what to practise next." }),
        el("div", { class: "k-cx-capacts" }, [b, el("span", { class: "k-cx-note", text: "⊘ The app sends nothing." })])], "code.project-feedback");
    }
    function packText() {
      var tmp = el("div", { html: KOS.content.renderBlocks(p.brief) });
      return ["I finished a C# project in Rider. I am an A-level student. Read the files I add to this chat and give me feedback: what is clear, what could be clearer (with the smallest change that would help), and two skills to practise next. Do not rewrite it for me.", "",
        "# " + p.title, tmp.textContent.trim(), "", "# Milestones"].concat(v.milestones.map(function (m, i) {
        return "- " + m.title + ": " + p.milestones[i].about + (m.last ? " Last report: " + m.last.checks.map(function (c, j) { var k = p.milestones[i].checks[j]; return ((k && (CHECK[k.type] || k.type)) || "check") + " " + (c.ok ? "passed" : "failed") + (c.note ? " (" + c.note + ")" : ""); }).join("; ") + "." : "");
      })).join("\n");
    }

    /* ── Setup ── */
    function copyField(text) {
      var b = el("button", { type: "button", class: "k-btn k-btn--sm", text: "Copy", onclick: function () {
        var done = function () { b.textContent = "Copied"; announce("Copied."); setTimeout(function () { b.textContent = "Copy"; }, 1400); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { /* no clipboard */ }); else done();
      } });
      return el("div", { class: "k-cx-rp-copy" }, [el("code", { class: "k-mono", text: text }), b]);
    }
    function setup() {
      var status = el("p", { class: "k-cx-note", "data-ui": "code.project-export-status", role: "status" });
      var exp = el("button", { type: "button", class: "k-btn k-btn--primary", "data-ui": "code.project-export", text: "↓ Export zip", onclick: function () {
        exp.disabled = true; status.textContent = "Building the zip…";
        KOS.codeProject.download(id).then(function (z) { exp.disabled = false; status.textContent = "Zip ready: " + z.name + " (" + z.files.length + " files)."; announce("Zip ready: " + z.name + "."); },
          function (e) { exp.disabled = false; status.textContent = "The zip could not be made: " + (e && e.message || e) + ". Try again."; });
      } });
      var steps = [
        ["Get the project", [el("p", {}, ["A zip made on this device, nothing sent anywhere."]), el("div", { class: "k-cx-q-row" }, [exp]), status]],
        ["Open it in Rider", [el("p", {}, ["Unzip it and open ", el("code", { text: p.solution }), ". Rider restores the packages on first open."])]],
        ["Work on a milestone, then validate", [el("p", {}, ["Run the shared ", el("b", { text: "Kurenai Validate" }), " configuration in Rider's toolbar, or from a terminal in the project folder:"]), copyField("dotnet run .kurenai/validate.cs")]],
        ["Bring the report in", [el("p", {}, ["It writes ", el("code", { text: ".kurenai/reports/<date>.json" }), ". Bring the newest one in on the Validation tab."])]]
      ];
      body.appendChild(grid([card("Setup", "four steps", [el("ol", { class: "k-cx-rp-steps" }, steps.map(function (s, i) {
        return el("li", {}, [el("span", { class: "k-cx-rp-n", text: String(i + 1) }), el("div", {}, [el("h3", { text: s[0] })].concat(s[1]))]);
      }))]), card("What the zip holds", null, [el("ul", { class: "k-cx-rp-zip" }, [
        [p.solution, "the solution"], ["src/", "your code"], ["tests/", "xUnit acceptance tests · protected"], ["Directory.Build.props", "shared settings · protected"],
        [".kurenai/validate.cs", "the validator · protected"], [".run/Kurenai Validate", "the Rider run configuration"], ["README.md · BRIEF.md", "how to build it, and the milestones"], [".gitignore", "bin/, obj/ left out"]
      ].map(function (x) { return el("li", {}, [el("code", { text: x[0] }), el("span", { text: x[1] })]); })),
        el("p", { class: "k-cx-note", text: "Nullable reference types are off until unit 7, as in the lessons." })])], [facts(), lessons()]));
    }

    /* ── Validation ── */
    var input = null;
    function pick() { if (input) input.click(); }
    function validation() {
      input = el("input", { type: "file", accept: ".json,application/json", class: "sr-only", "data-ui": "code.project-file", "aria-label": "Choose a report file",
        onchange: function () { if (input.files && input.files[0]) readFile(input.files[0]); } });
      var drop = el("div", { class: "k-cx-rp-drop", "data-ui": "code.project-drop" }, [
        el("b", { text: "Drop report.json here" }), el("span", { class: "k-cx-note", text: "from .kurenai/reports/ in the project folder" }),
        el("button", { type: "button", class: "k-btn", "data-ui": "code.project-choose", text: "Choose a file", onclick: pick }), input
      ]);
      drop.addEventListener("dragover", function (e) { e.preventDefault(); drop.setAttribute("data-state", "over"); });
      drop.addEventListener("dragleave", function () { drop.removeAttribute("data-state"); });
      drop.addEventListener("drop", function (e) { e.preventDefault(); drop.removeAttribute("data-state"); var f = e.dataTransfer && e.dataTransfer.files[0]; if (f) readFile(f); });
      body.appendChild(grid([card("Bring in a report", null, [drop, el("p", { class: "k-cx-note", text: "Nothing changes until you press Import in the preview." })]),
        card("What the script checks", "on your machine", [el("ul", { class: "k-cx-rp-zip" }, [
          ["Build", "compiler diagnostics, from SARIF"], ["Tests", "the xUnit results, from TRX"], ["Scripted runs", "input in, output compared"], ["Protected files", "tests/, the settings and the validator unchanged"]
        ].map(function (x) { return el("li", {}, [el("b", { text: x[0] }), el("span", { text: x[1] })]); })),
          el("p", { class: "k-cx-note", text: "A report from your machine counts as ◐ Self-run. The same script run by GitHub Actions on a pushed commit counts as ◆ CI-verified." })]),
        ciCard()],
      [facts(), lessons()]));
    }
    /* ◆ CI-VERIFIED (docs/github-app-plan.md §7): the workflow in your
       repository runs the validator on each push; the report it posts as
       a check run is read back here and checked exactly like one you bring
       in. Nothing changes until Import. */
    function ciCard() {
      var G = KOS.codeGit, c = G ? G.cfg() : null;
      if (!G || !c.repo) return card("From GitHub Actions", "◆ CI-verified", [el("p", { class: "k-cx-note", text: "Connect your repository in Code › Settings › GitHub, and the validator can run on GitHub for every push you make from Rider." })]);
      var out = el("p", { class: "k-cx-note", "aria-live": "polite", "data-ui": "code.ci-status" });
      var check = el("button", { type: "button", class: "k-btn k-btn--primary", "data-ui": "code.ci-check", text: "Check GitHub", onclick: function () {
        check.disabled = true; out.textContent = "Reading the latest check on " + c.branch + "…";
        G.ciReport(id).then(function (r) {
          check.disabled = false;
          if (!r.ok) { out.textContent = r.why; return; }
          out.textContent = "Found a " + (r.conclusion === "success" ? "passing" : "failing") + " run on " + String(r.sha || "").slice(0, 7) + ".";
          show(KOS.codeProject.check(r.text, { expectId: id }), "ci");
        });
      } });
      var add = el("button", { type: "button", class: "k-btn", "data-ui": "code.ci-workflow", text: "Add the workflow", onclick: function () {
        add.disabled = true; out.textContent = "Committing " + G.WORKFLOW + "…";
        G.installWorkflow().then(function (r) {
          add.disabled = false;
          out.textContent = r.ok ? "Added. Each push that touches a project now runs the validator on GitHub." : r.why;
        });
      } });
      var copy = el("button", { type: "button", class: "k-btn k-btn--quiet", "data-ui": "code.ci-copy", text: "Copy the workflow", onclick: function () {
        (navigator.clipboard ? navigator.clipboard.writeText(G.workflow()) : Promise.reject()).then(function () { out.textContent = "Copied. Save it as " + G.WORKFLOW + " in your repository."; }, function () { out.textContent = "Copying isn't allowed here."; });
      } });
      return card("From GitHub Actions", "◆ CI-verified", [
        el("ol", { class: "k-cx-rp-steps k-cx-ci-steps" }, [
          el("li", {}, [el("span", { class: "k-cx-rp-n", text: "1" }), el("div", {}, [el("p", { text: "Add the workflow to " + c.repo + " (once)." }), el("div", { class: "k-cluster" }, [add, copy])])]),
          el("li", {}, [el("span", { class: "k-cx-rp-n", text: "2" }), el("div", {}, [el("p", {}, ["Keep this project in that repository under ", el("code", { text: "projects/" + id + "/" }), " and push from Rider."])])]),
          el("li", {}, [el("span", { class: "k-cx-rp-n", text: "3" }), el("div", {}, [el("p", { text: "When the run has finished, bring its report in." }), check])])
        ]),
        out,
        el("p", { class: "k-cx-note", text: "Needs Checks: read (and Workflows: read and write to add the file) on your token, or on the KurenaiOS App's permissions." })
      ]);
    }
    function readFile(f) {
      if (f.size > 256 * 1024) { show(KOS.codeProject.check("x".repeat(256 * 1024 + 1))); return; }
      var r = new window.FileReader();
      r.onload = function () { show(KOS.codeProject.check(String(r.result), { expectId: id })); };
      r.onerror = function () { banner("bad", "✕ Rejected · not a valid report", "The file could not be read."); };
      r.readAsText(f);
    }
    function show(promise, level) {
      Promise.resolve(promise).then(function (res) {
        if (res.outcome === "rejected") { banner("bad", "✕ Rejected · " + ({ size: "too large", json: "not a valid report", shape: "not a valid report", project: "not one of your projects", scaffold: "unknown scaffold version", validator: "validator too old", future: "dated in the future", before: "older than the export" }[res.code] || "not accepted"), res.msg); announce("Rejected: " + res.msg); return; }
        if (res.outcome === "duplicate") { banner("mute", "= Already imported", res.msg); announce("Already imported. Nothing changed."); return; }
        announce("Report read. Preview open.");
        preview(res, level);
      });
    }
    function banner(tone, title, msg, extra) {
      flash = el("div", { class: "k-cx-rp-banner", "data-tone": tone, role: "status", "data-ui": "code.project-outcome" }, [el("b", { text: title }), el("p", { text: msg })].concat(extra || []));
      draw();
    }
    function preview(res, level) {
      var lv = level === "ci" ? "ci" : "self";
      var rep = res.report, st = function (sid) { return rep.steps.filter(function (s) { return s.id === sid; })[0] || {}; };
      var b = st("build"), t = st("test");
      var overlay = el("div", { class: "k-dialog-overlay" });
      var cancel = el("button", { type: "button", class: "k-btn", "data-ui": "ui.dialog-close", text: "Cancel", onclick: function () { overlay.remove(); } });
      var go = el("button", { type: "button", class: "k-btn k-btn--primary", "data-ui": "code.project-import", text: "Import", onclick: function () {
        overlay.remove();
        var out = KOS.codeProject.apply(res, { level: lv });
        if (!out || out.duplicate) { banner("mute", "= Already imported", "Nothing changed."); return; }
        if (res.practice) { banner("warn", "◐ Practice only", "The shipped tests were changed (" + res.mismatched.length + " file" + (res.mismatched.length === 1 ? "" : "s") + "), so milestones are not marked.", [el("p", { class: "k-mono", text: res.mismatched.join(" · ") })]); announce("Practice only."); return; }
        var said = out.newly.length ? out.newly.map(function (m) { return "Milestone " + m.slice(1); }).join(", ") + " passed · " + levelText(lv).slice(2) + "." : lv === "ci" ? "Recorded as CI-verified; no new milestone passed this time." : "No new milestone passed this time.";
        banner("ok", "✓ Accepted", said, out.pay ? [KOS.codeUI.reward({ pay: out.pay }, "the project is complete")] : [el("p", { class: "k-cx-note", text: p.capstone && out.all ? "Every milestone passes: finish " + capRef(p.capstone) + " on its page." : v.payAt || out.all ? "" : (v.total - C().projectView(id).done) + " milestone(s) to go." })]);
        announce("Accepted. " + said);
      } });
      var rows = [["Evidence", levelText(lv)], ["Project", p.title], ["Scaffold", "v" + rep.project.scaffoldVersion], ["Validator", rep.validator.version], ["Machine", [rep.env.os, rep.env.arch].filter(Boolean).join(" · ")], ["SDK", ".NET " + (rep.env.sdk || "?")]];
      var stepRows = [
        ["Build", b.ran ? (b.exit === 0 ? "✓ exit 0" : "✗ " + b.errors + " error(s)") : "not run"],
        ["Tests", t.ran ? "✓ " + t.passed + " passed" + (t.failed ? " ✗ " + t.failed + " failed" : "") : "not run"],
        ["Protected files", res.practice ? "◐ changed: " + res.mismatched.join(", ") : "✓ unchanged"]
      ];
      overlay.appendChild(el("div", { class: "k-dialog k-cx-rp-prev", "data-ui": "ui.dialog code.project-preview" }, [
        el("div", { class: "k-dialog-head", "data-ui": "ui.dialog-head" }, [el("h2", { class: "k-dialog-title", "data-ui": "ui.dialog-title", text: "Preview · nothing has changed yet" })]),
        el("div", { class: "k-dialog-body" }, [
          el("dl", { class: "k-cx-rp-dl" }, rows.concat(stepRows).reduce(function (a, r) { return a.concat([el("dt", { text: r[0] }), el("dd", { text: r[1] })]); }, [])),
          el("h3", { class: "k-kicker", text: "Will change" }),
          el("ul", { class: "k-cx-rp-will", "data-ui": "code.project-will" }, res.changes.map(function (c) {
            return el("li", { "data-state": c.becomes ? "pass" : null }, [el("b", { class: "k-mono", text: c.id.toUpperCase() + " " }), c.title + " → " + (c.was ? "already passed" : c.becomes ? "passed · " + levelText(lv) : res.practice && c.now ? "passes · practice only" : "stays open" + (c.why ? " · " + c.why : ""))]);
          })),
          res.completes ? el("p", { class: "k-cx-note", text: "This completes the project: +" + res.reward.xp + " XP · +" + res.reward.gold + " gold · +" + res.reward.hp + " HP, once." }) : null
        ].filter(Boolean)),
        el("div", { class: "k-dialog-foot" }, [cancel, go])
      ]));
      KOS.ui.openDialog(overlay, { label: "Preview the report", initialFocus: go });
    }

    /* ── History ── */
    function history() {
      if (!v.reports.length) {
        body.appendChild(grid([card("History", null, [KOS.ui.emptyState({ compact: true, title: "No reports yet", body: "Run Kurenai Validate in Rider, then bring the report in." })])], [facts(), lessons()]));
        return;
      }
      body.appendChild(grid([card("History", v.reports.length + " report" + (v.reports.length === 1 ? "" : "s"), [el("table", { class: "k-cx-rp-hist", "data-ui": "code.project-history" }, [
        el("thead", {}, [el("tr", {}, ["Imported", "Evidence", "Passes", "Commit", "SDK"].map(function (h) { return el("th", { scope: "col", text: h }); }))]),
        el("tbody", {}, v.reports.map(function (e) {
          return el("tr", { "data-state": e.practice ? "practice" : null }, [
            el("td", { text: day(e.importedAt) }), el("td", { text: e.practice ? "◐ practice only" : levelText(e.level) }),
            el("td", { text: e.milestones.filter(function (m) { return m.ok; }).length + " / " + p.milestones.length }),
            el("td", { class: "k-mono", text: e.commit ? e.commit.slice(0, 7) + (e.dirty ? " · uncommitted" : "") : "—" }),
            el("td", { class: "k-mono", text: e.sdk || "—" })
          ]);
        }))
      ])])], [facts(), lessons()]));
    }
    draw();
  }

  KOS.codeRider = { page: page };
})();
