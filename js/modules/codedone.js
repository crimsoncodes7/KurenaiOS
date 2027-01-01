/* Kurenai OS — modules/codedone.js · KOS.codeDone
   A finished Code project's own page (asked for 13 December 2026): the
   weekend project, once every step has passed, opens on its completion —
   a congratulation, what the build took (steps first time, checks run,
   hints, answers opened), the areas to improve read from that evidence,
   feedback from a model the learner chooses, the code itself to keep, and
   what to do next.

   Nothing here asks a model. Like an exam attempt (KOS.reviewPack,
   invariant 130a) the feedback is a round trip by hand: pack(f) is ONE
   text for the clipboard — strict XML-tagged sections (the instructions,
   the brief, each step with its statement, rules, examples, the learner's
   own figures and code, and the answer format) — and parse(reply, f)
   reads the model's whole reply back (KOS.reviewPack.readJSON forgives
   the usual noise) and validates every field against the project: an
   unknown step or another project's reply is an error and nothing is
   stored. The reflection is private and goes only when it is ticked.

   facts(id) and insights(f) are pure reads; drawing writes nothing
   (invariant 108). Only Add feedback writes, to
   state.code.weekend[id].feedback, and it pays, proves and rates nothing
   (invariant 106).                                                      */
(function () {
  "use strict";
  window.KOS = window.KOS || {};
  var VERSION = "code-feedback/1";
  function el() { return KOS.ui.el.apply(null, arguments); }
  function C() { return KOS.code; }
  function announce(m) { if (KOS.a11y && KOS.a11y.announce) KOS.a11y.announce(m); }
  function num(n) { return KOS.ui.num ? KOS.ui.num(n) : String(n); }
  var plural = KOS.ui.plural;
  function dayLabel(ts) { return new Date(ts).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }); }
  function x(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function attr(s) { return x(s).replace(/"/g, "&quot;"); }
  function cap(s, n) { s = s == null ? "" : String(s).trim(); return s.length > n ? s.slice(0, n - 1) + "…" : s; }
  function conceptName(c) { var cc = C().concept(c); return cc ? cc.name : c; }

  /* a statement's blocks as plain text: strings, code and lists */
  function blocksText(bs) {
    return (bs || []).map(function (b) {
      if (typeof b === "string") return b;
      if (b && b.code) return "```" + (b.code.lang || "") + "\n" + (b.code.src || "") + "\n```";
      if (b && b.ul) return b.ul.map(function (li) { return "- " + li; }).join("\n");
      if (b && b.ol) return b.ol.map(function (li, i) { return (i + 1) + ". " + li; }).join("\n");
      return "";
    }).filter(Boolean).join("\n\n");
  }

  /* ---------------- the facts (pure) ---------------- */
  function facts(id) {
    var w = C().weekend(id), v = C().weekendView(id);
    if (!w || !v) return null;
    var rec = (KOS.store.state.code.weekend || {})[id] || {};
    var steps = w.steps.map(function (sid, i) {
      var t = C().task(sid) || { id: sid, title: sid }, s = C().taskState(sid);
      /* an answer opened after the pass took nothing away from it */
      var seen = !!s.seen && !(s.passAt && !s.seenPass && s.seen > s.passAt);
      return { n: i + 1, id: sid, title: t.title, tier: t.tier || "core", concepts: t.concepts || [],
        tries: s.tries || 0, hints: s.hints || 0, hintsMax: (t.hints || []).length, seen: seen, passAt: s.passAt || null,
        clean: !!s.passAt && (s.tries || 0) <= 1 && !s.hints && !seen, code: C().draft(sid) };
    });
    var passAts = steps.map(function (s) { return s.passAt; }).filter(Boolean).sort();
    return { id: id, title: w.title, unit: w.unit, lesson: w.lesson, skills: w.skills || [], reward: w.reward || {},
      done: v.done || null, passed: v.passed, total: v.total, steps: steps,
      clean: steps.filter(function (s) { return s.clean; }).length,
      checks: steps.reduce(function (a, s) { return a + s.tries; }, 0),
      hints: steps.reduce(function (a, s) { return a + s.hints; }, 0),
      hintsMax: steps.reduce(function (a, s) { return a + s.hintsMax; }, 0),
      seen: steps.filter(function (s) { return s.seen; }).length,
      first: passAts[0] || null, last: passAts[passAts.length - 1] || null,
      note: rec.note || "", feedback: rec.feedback || null };
  }

  /* the congratulation, from how it went */
  function cheer(f) {
    if (f.clean === f.total) return { title: "First time, every step.", body: f.title + " works exactly as the brief asked, and no step needed a second check, a hint or the answer." };
    if (!f.seen) return { title: "Built, and all your own work.", body: f.title + " passes every test, and you never opened an answer to get there." };
    return { title: f.title + " is built.", body: "Every step passes its tests. The steps where you opened the answer are worth one more go on your own, below." };
  }

  /* where to prove a skill on your own: a due retrieval card, else an
     unpassed lesson task that uses it, else any task that does */
  function proveRoute(skill) {
    var today = KOS.srs && KOS.srs.todayISO ? KOS.srs.todayISO() : "";
    var cards = C().allCards ? C().allCards().filter(function (cd) { return (cd.concepts || []).indexOf(skill) >= 0; }) : [];
    var due = cards.filter(function (cd) { var r = C().cardRow && C().cardRow(cd.id); return r && r.due <= today; })[0];
    if (due) return { label: "Retrieval", go: function () { KOS.show("code", { page: "retrieval", id: due.id }); } };
    var ts = C().allTasks().filter(function (t) { return !t.retrievalOnly && (t.concepts || []).indexOf(skill) >= 0; });
    var t0 = ts.filter(function (t) { return !C().taskState(t.id).passAt; })[0] || ts[0];
    if (t0) return { label: "Practise in a task", go: function () { KOS.show("code", { page: "task", id: t0.id }); } };
    return null;
  }

  /* the areas to improve, read from the evidence: an answer opened, a
     step that took many checks, hints leaned on (pure) */
  function insights(f) {
    var out = [];
    f.steps.forEach(function (s) {
      var names = s.concepts.map(conceptName).join(", ");
      if (s.seen) out.push({ kind: "seen", step: s, skill: s.concepts[0] || null,
        title: "Step " + s.n + " · " + s.title, text: "You opened the answer, so " + (names || "its skills") + " read as studied, not proven. Prove " + (s.concepts.length > 1 ? "them" : "it") + " once on your own." });
      else if (s.tries >= 4) out.push({ kind: "tries", step: s, skill: s.concepts[0] || null,
        title: "Step " + s.n + " · " + s.title, text: "It took " + s.tries + " checks to pass. A short practice of " + (names || "its skills") + " keeps them from slipping." });
      else if (s.hintsMax && s.hints >= Math.min(2, s.hintsMax)) out.push({ kind: "hints", step: s, skill: s.concepts[0] || null,
        title: "Step " + s.n + " · " + s.title, text: "You used " + s.hints + " of " + s.hintsMax + " hints. Try a task on " + (names || "these skills") + " without them." });
    });
    return out;
  }

  /* ---------------- the pack (pure) ---------------- */
  var SCHEMA = [
    "```json",
    "{",
    '  "kos": "' + VERSION + '",',
    '  "project": "<the id attribute of <project>>",',
    '  "model": "<your model name>",',
    '  "summary": "<two or three sentences on the whole program>",',
    '  "strengths": ["<something done well, naming the step>"],',
    '  "steps": [{ "step": "<a step id attribute>", "comment": "<what works and what does not, beyond the tests>", "suggestion": "<one concrete change; a short line of code is fine>" }],',
    '  "improve": [{ "skill": "<a skill id from <skills>>", "what": "<the gap you see>", "practice": "<one thing to practise>" }],',
    '  "next": "<one sentence: what to build or try next>"',
    "}",
    "```"].join("\n");

  function pack(f, opts) {
    opts = opts || {};
    var w = C().weekend(f.id), L = [];
    var unitName = f.unit === "B" ? "Bridge B" : (C().unitName ? C().unitName(f.unit) : f.unit);
    L.push("<instructions>");
    L.push("You are reviewing a finished C# console project written by a sixth-form student who is learning C# from the start (this project closes " + unitName + ", lesson " + f.lesson + ").");
    L.push("Every step already passes its tests, so do not re-check the outputs. Review the code itself: clarity, naming, structure, repetition, how well it uses the skills listed, and edge cases the tests may not reach.");
    L.push("Suggest only C# the student has met: the skills in <skills> and what comes before them. Never rewrite the whole program; one concrete change a step is enough.");
    L.push("Where a step's <code> is missing, comment from the other steps and say so. Be encouraging and specific, like a good teacher marking homework.");
    L.push("Refer to steps by their id attribute and to skills by their id attribute. Reply with ONE fenced JSON block exactly in the shape of <answer_format> and nothing that contradicts it.");
    L.push("</instructions>");
    L.push('<project id="' + attr(f.id) + '" title="' + attr(f.title) + '">');
    L.push("<brief>" + x(blocksText(w.brief)) + "</brief>");
    L.push("<skills>");
    f.skills.forEach(function (c) { var cc = C().concept(c); L.push('<skill id="' + attr(c) + '" lesson="' + attr(cc ? cc.lesson : "") + '">' + x(cc ? cc.name : c) + "</skill>"); });
    L.push("</skills>");
    f.steps.forEach(function (s) {
      var t = C().task(s.id) || {};
      L.push('<step id="' + attr(s.id) + '" n="' + s.n + '" title="' + attr(s.title) + '" tier="' + attr(s.tier) + '" skills="' + attr(s.concepts.join(" ")) + '">');
      L.push("<statement>" + x(blocksText(t.statement)) + "</statement>");
      (t.rules || []).forEach(function (r) { if (r && r.msg) L.push("<rule>" + x(r.msg) + "</rule>"); });
      (t.examples || []).slice(0, 2).forEach(function (e) { L.push("<example>\n<stdin>" + x(e.stdin || "") + "</stdin>\n<expected>" + x(e.out || "") + "</expected>\n</example>"); });
      L.push('<learner checks="' + s.tries + '" hints="' + s.hints + " of " + s.hintsMax + '" answer_opened="' + (s.seen ? "yes" : "no") + '" />');
      L.push(s.code ? "<code>\n" + x(s.code) + "\n</code>" : "<code missing=\"yes\" />");
      L.push("</step>");
    });
    if (opts.reflection && f.note) L.push("<reflection>" + x(f.note) + "</reflection>");
    L.push("</project>");
    L.push("<answer_format>");
    L.push(SCHEMA);
    L.push("</answer_format>");
    return L.join("\n");
  }

  /* ---------------- the reply (pure) ---------------- */
  function parse(text, f) {
    var errors = [], warnings = [];
    var got = KOS.reviewPack && KOS.reviewPack.readJSON ? KOS.reviewPack.readJSON(text) : null;
    if (!got || !got.v) return { ok: false, errors: [got && got.err ? "The reply's JSON could not be read: " + got.err : "No JSON block was found in the reply. Paste the model's whole answer."], warnings: [] };
    var j = got.v;
    if (got.repaired) warnings.push("The JSON needed small repairs (quotes, commas or comments).");
    if (j.kos !== VERSION) warnings.push("The reply does not say " + VERSION + "; read it anyway.");
    if (j.project !== f.id) errors.push(j.project ? "This reply is for another project (" + cap(j.project, 40) + ")." : "The reply does not name its project.");
    var ids = {}, skills = {};
    f.steps.forEach(function (s) { ids[s.id] = s; });
    [].concat.apply(f.skills, f.steps.map(function (s) { return s.concepts; })).forEach(function (c) { skills[c] = true; });
    var steps = [];
    (Array.isArray(j.steps) ? j.steps : []).slice(0, 20).forEach(function (r) {
      if (!r || typeof r !== "object") return;
      if (!ids[r.step]) { errors.push("The reply names a step this project does not have: " + cap(r.step, 40) + "."); return; }
      steps.push({ step: r.step, comment: cap(r.comment, 800), suggestion: cap(r.suggestion, 600) });
    });
    var improve = [];
    (Array.isArray(j.improve) ? j.improve : []).slice(0, 8).forEach(function (r) {
      if (!r || typeof r !== "object" || !(r.what || r.practice)) return;
      var known = !!skills[r.skill] || !!(C().concept && C().concept(r.skill));
      if (r.skill && !known) warnings.push("A skill the app does not know was kept as text: " + cap(r.skill, 40) + ".");
      improve.push({ skill: known ? r.skill : null, label: known ? null : cap(r.skill, 60), what: cap(r.what, 500), practice: cap(r.practice, 400) });
    });
    var summary = cap(j.summary, 1200);
    if (!summary && !steps.length && !improve.length) errors.push("The reply has no summary, steps or areas to improve.");
    if (errors.length) return { ok: false, errors: errors, warnings: warnings };
    return { ok: true, warnings: warnings, data: { kos: VERSION, at: Date.now(), model: cap(j.model, 60), summary: summary,
      strengths: (Array.isArray(j.strengths) ? j.strengths : []).slice(0, 6).map(function (s) { return cap(s, 300); }).filter(Boolean),
      steps: steps, improve: improve, next: cap(j.next, 300) } };
  }
  /* the one write: feedback on the project's own record; pays nothing */
  function saveFeedback(id, data) {
    var W = KOS.store.state.code.weekend;
    W[id] = Object.assign({}, W[id] || {}, { feedback: data });
    KOS.store.save();
  }

  /* the code of every step as one file to keep */
  function codeFile(f) {
    var L = ["// " + f.title + " — a KurenaiOS weekend project", "// finished " + (f.done ? new Date(f.done).toISOString().slice(0, 10) : ""), ""];
    f.steps.forEach(function (s) {
      L.push("// ===== Step " + s.n + ": " + s.title + " =====");
      L.push(s.code || "// (this step's code is not kept on this device)");
      L.push("");
    });
    return L.join("\n");
  }
  function copy(text, done) {
    var fallback = function () {
      var ta = el("textarea", { style: "position:fixed;opacity:0" });
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (e) { /* nothing more to try */ }
      ta.remove(); done();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
  }

  /* ---------------- drawing ---------------- */
  function head(title, meta) {
    return el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: title }), meta ? el("span", { class: "k-card-meta", text: meta }) : null].filter(Boolean));
  }

  /* the full-width completion band */
  function hero(f) {
    var c = cheer(f);
    var tiles = [
      KOS.ui.statTile({ label: "First time", value: f.clean + " / " + f.total, sub: "steps, no hint or answer" }),
      KOS.ui.statTile({ label: "Checks run", value: f.checks, sub: "across " + plural(f.total, "step") }),
      KOS.ui.statTile({ label: "Hints", value: f.hints, emptyText: "None", sub: "of " + f.hintsMax + " there" }),
      KOS.ui.statTile({ label: "Answers opened", value: f.seen, emptyText: "None", sub: f.seen ? "skills to prove again" : "all your own work" })
    ];
    var when = f.done ? "Finished " + dayLabel(f.done) + (f.first && f.last && dayLabel(f.first) !== dayLabel(f.last) ? " · steps passed from " + dayLabel(f.first) : "") : "";
    return el("section", { class: "k-card k-cx-done", "data-ui": "code.weekend-done" }, [
      el("div", { class: "k-cx-done-msg" }, [
        el("span", { class: "k-cx-done-mark", "aria-hidden": "true", text: "✓" }),
        el("div", {}, [
          el("p", { class: "k-cx-done-kicker", text: "Project complete" }),
          el("h2", { class: "k-cx-done-title", "data-ui": "code.weekend-cheer", text: c.title }),
          el("p", { class: "k-cx-done-body", text: c.body }),
          el("p", { class: "k-cx-note", "data-ui": "code.weekend-reward", text: [when, KOS.codeUI.payText(f.reward) + " paid"].filter(Boolean).join(" · ") })
        ])
      ]),
      el("div", { class: "k-cx-done-stats", "data-ui": "code.weekend-stats" }, tiles)
    ]);
  }

  function improveCard(f) {
    var list = insights(f);
    var body = list.length
      ? el("ul", { class: "k-cx-done-list", "data-ui": "code.weekend-improve-list" }, list.map(function (it) {
        var r = it.skill ? proveRoute(it.skill) : null;
        return el("li", { "data-ui": "code.weekend-improve", "data-kind": it.kind }, [
          el("div", {}, [el("b", { text: it.title }), el("p", { class: "k-cx-note", text: it.text })]),
          r ? el("button", { type: "button", class: "k-btn k-btn--sm", text: r.label + " →", onclick: r.go }) : null].filter(Boolean));
      }))
      : el("p", { class: "k-cx-note", "data-ui": "code.weekend-improve-none", text: "Nothing stands out: no answer opened, no step that needed more than three checks, and hints left alone. Feedback from a model, below, can still find ways to make the code clearer." });
    return el("section", { class: "k-card k-cx-capcard", "data-ui": "code.weekend-improve-card" }, [head("Areas to improve", "from how each step went"), body]);
  }

  function feedbackCard(f, redraw) {
    var box = el("section", { class: "k-card k-cx-capcard", "data-ui": "code.weekend-feedback" }, [head("Feedback", "from Claude or Gemini, by your copy and paste")]);
    var fb = f.feedback;
    if (fb) {
      var byStep = {};
      f.steps.forEach(function (s) { byStep[s.id] = s; });
      box.appendChild(el("div", { class: "k-cx-fb", "data-ui": "code.weekend-feedback-shown" }, [
        fb.summary ? el("p", { class: "k-cx-fb-sum", text: fb.summary }) : null,
        fb.strengths.length ? el("div", {}, [el("b", { class: "k-cx-fb-h", text: "What went well" }), el("ul", { class: "k-cx-fb-ul" }, fb.strengths.map(function (s) { return el("li", { text: s }); }))]) : null,
        fb.steps.length ? el("ol", { class: "k-cx-fb-steps" }, fb.steps.map(function (r) {
          var s = byStep[r.step];
          return el("li", {}, [el("b", { text: "Step " + (s ? s.n + " · " + s.title : r.step) }),
            r.comment ? el("p", { class: "k-cx-note", text: r.comment }) : null,
            r.suggestion ? el("p", { class: "k-cx-fb-try", text: "Try: " + r.suggestion }) : null].filter(Boolean));
        })) : null,
        fb.improve.length ? el("div", {}, [el("b", { class: "k-cx-fb-h", text: "To practise" }), el("ul", { class: "k-cx-fb-ul" }, fb.improve.map(function (r) {
          return el("li", {}, [r.skill ? el("span", { class: "k-cx-cchip k-mono", text: conceptName(r.skill) }) : r.label ? el("span", { class: "k-cx-cchip k-mono", text: r.label }) : null,
            " " + [r.what, r.practice].filter(Boolean).join(" ")].filter(Boolean));
        }))]) : null,
        fb.next ? el("p", { class: "k-cx-fb-try", text: "Next: " + fb.next }) : null,
        el("p", { class: "k-cx-note", text: "Added " + dayLabel(fb.at) + (fb.model ? " · " + fb.model : "") + " · suggestions only: nothing was changed, paid or marked." })
      ].filter(Boolean)));
    }
    /* 1 · copy the pack */
    var withNote = el("input", { type: "checkbox", "data-ui": "code.weekend-pack-note", disabled: f.note ? null : "disabled" });
    var noteWords = el("span", {});
    box.noteChanged = function () { withNote.disabled = !f.note; if (!f.note) withNote.checked = false; noteWords.textContent = f.note ? "Include my reflection" : "Include my reflection (none written yet)"; };
    box.noteChanged();
    var copyB = el("button", { type: "button", class: "k-btn k-btn--primary k-btn--sm", "data-intent": "primary", "data-ui": "code.weekend-pack-copy", text: fb ? "Copy again" : "Copy for Claude or Gemini" });
    copyB.addEventListener("click", function () {
      var text = pack(f, { reflection: withNote.checked });
      copy(text, function () { copyB.textContent = "✓ Copied"; announce("Copied: the brief, each step and your code, " + num(text.length) + " characters."); });
    });
    var missing = f.steps.filter(function (s) { return !s.code; }).length;
    /* 2 · paste the reply */
    var reply = el("textarea", { class: "k-input k-cx-fb-in", rows: "4", "data-ui": "code.weekend-reply", "aria-label": "The model's reply", placeholder: "Paste the model's whole reply here" });
    var msg = el("div", { class: "k-cx-note", role: "status", "data-ui": "code.weekend-reply-status" });
    var addB = el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "code.weekend-reply-add", text: fb ? "Replace feedback" : "Add feedback" });
    addB.addEventListener("click", function () {
      var r = parse(reply.value, f);
      if (!r.ok) { msg.textContent = r.errors.join(" "); msg.setAttribute("data-state", "error"); announce(r.errors[0]); return; }
      saveFeedback(f.id, r.data);
      announce("Feedback added." + (r.warnings.length ? " " + r.warnings.join(" ") : ""));
      redraw();
    });
    box.appendChild(el("div", { class: "k-cx-fb-trip" }, [
      el("div", { class: "k-cx-fb-step" }, [el("span", { class: "k-cx-fb-n", text: "1" }), el("div", {}, [
        el("b", { text: "Copy the project" }),
        el("p", { class: "k-cx-note", text: "The brief, every step's task and your code" + (missing ? " (" + plural(missing, "step") + " not kept on this device)" : "") + ", with what to send back. Paste it into a chat with Claude or Gemini." }),
        el("label", { class: "k-check" }, [withNote, noteWords]),
        copyB])]),
      el("div", { class: "k-cx-fb-step" }, [el("span", { class: "k-cx-fb-n", text: "2" }), el("div", {}, [
        el("b", { text: "Paste the reply" }), reply, el("div", { class: "k-cx-capacts" }, [addB, msg])])])
    ]));
    box.appendChild(el("p", { class: "k-cx-note", text: "⊘ The app sends nothing. Your code leaves only by your copy." }));
    return box;
  }

  function codeCard(f) {
    var kept = f.steps.filter(function (s) { return s.code; }).length;
    var dl = el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "code.weekend-download", text: "Download " + f.id.replace(/^wp-/, "") + ".cs", disabled: kept ? null : "disabled" });
    dl.addEventListener("click", function () {
      var blob = new Blob([codeFile(f)], { type: "text/plain" }), url = URL.createObjectURL(blob);
      var a = el("a", { href: url, download: f.id.replace(/^wp-/, "") + ".cs" });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      announce("Downloaded your code.");
    });
    return el("section", { class: "k-card k-cx-capcard", "data-ui": "code.weekend-code" }, [head("Your code", kept + " of " + f.total + " steps on this device"),
      el("p", { class: "k-cx-note", text: "Every step's last version in one file, a comment heading each, to keep or open in Rider." }),
      el("div", { class: "k-cx-capacts" }, [dl])]);
  }

  function nextCard(f) {
    var n = C().weekendNext(), nn = n && n.id !== f.id ? n : null;
    var rows = [
      nn ? el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "code.weekend-next", text: (nn.open ? "Next project · " : "Opening next · ") + nn.title + " →",
        onclick: function () { KOS.show("code", { page: "weekend", id: nn.id }); } }) : null,
      el("button", { type: "button", class: "k-btn", "data-ui": "code.weekend-to-retrieval", text: "Retrieval · keep these skills",
        onclick: function () { KOS.show("code", { page: "retrieval" }); } }),
      el("button", { type: "button", class: "k-btn k-btn--quiet", text: "All projects", onclick: function () { KOS.show("code", { page: "weekend" }); } })
    ].filter(Boolean);
    return el("section", { class: "k-card k-cx-capcard", "data-ui": "code.weekend-whatnext" }, [head("What next"), el("div", { class: "k-cx-done-next" }, rows)]);
  }

  KOS.codeDone = { VERSION: VERSION, SCHEMA: SCHEMA, facts: facts, cheer: cheer, insights: insights, pack: pack, parse: parse, codeFile: codeFile,
    hero: hero, improveCard: improveCard, feedbackCard: feedbackCard, codeCard: codeCard, nextCard: nextCard };
})();
