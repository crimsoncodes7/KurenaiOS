/* Kurenai OS — modules/help.js · Help & Guide (page-help bundle, lazy).
   The words live in js/data/help/ (KOS_HELP, the rules in start.js), the
   releases in js/data/changelog.js and the pictures in assets/help/ with
   js/data/help/shots.js, which tools/gen_help_shots.mjs makes. This file
   only draws them: frame 14c, one entry a page, with the callouts as live
   text over a picture that is fetched when it is about to be seen. */
(function () {
  "use strict";
  var el = KOS.ui.el;
  var H = window.KOS_HELP, LOG = window.KOS_CHANGELOG || [];
  var SHOTS = window.KOS_HELP_SHOTS || {};

  function slug(value) { return String(value).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }

  /* What's new: the same shape as the rest, an entry a month */
  function monthName(iso) { return new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { month: "long", year: "numeric" }); }
  function logSection() {
    var months = [];
    LOG.forEach(function (r) {
      var name = monthName(r.d), m = months.find(function (x) { return x.title === name; });
      if (!m) months.push(m = { title: name, rows: [], lead: "", points: [] });
      m.rows.push(r);
      m.points.push(r.t + ". " + r.p.join(" "));
    });
    return { id: "changelog", title: "What's new", mark: "新", was: ["whats-new", "what-s-new"], entries: months };
  }
  var SECTIONS = H.sections.concat([logSection()]);

  /* an address, old or new → [section index, entry index]. Anything that
     has moved is found by the slug it used to have. */
  function idx(list, id, own) {
    return list.findIndex(function (x) { return own(x) === id || (x.was || []).indexOf(id) !== -1; });
  }
  function sectionId(s) { return s.id; }
  function entryId(e) { return slug(e.title); }
  function resolve(arg) {
    var want = typeof arg === "string" ? { section: arg } : (arg || {});
    var si = idx(SECTIONS, want.section, sectionId), ei = -1, i;
    if (want.entry) {
      if (si > -1) ei = idx(SECTIONS[si].entries, want.entry, entryId);
      for (i = 0; ei < 0 && i < SECTIONS.length; i++) {
        ei = idx(SECTIONS[i].entries, want.entry, entryId);
        if (ei > -1) si = i;
      }
    }
    return [Math.max(0, si), Math.max(0, ei)];
  }

  /* ---------------- small drawings ----------------
     For an entry with no page of its own to photograph. The drawing is
     decoration (aria-hidden); its legend carries the meaning. A part:
     { t, s (sub-line), tone, n (mark), kind, p (bar %) }. */
  var FIG = {
    search: { rows: [[{ t: "⌕  Search everything", kind: "field", n: 1 }, { t: "/", kind: "kbd", n: 2 }]],
      notes: ["Topics, cards, notes, events, files, titles and pages.", "Press / from anywhere."] },
    back: { rows: [[{ t: "‹", kind: "key" }, { t: "›", kind: "key" }, { t: "Alt ←", kind: "kbd", n: 1 }, { t: "Alt →", kind: "kbd" }]],
      notes: ["Back and forward through the pages you have been to."] },
    rate: { rows: [[{ t: "Again", s: "1", tone: "red", n: 1 }, { t: "Hard", s: "2", tone: "amber", n: 2 }, { t: "Good", s: "3", tone: "green", n: 3 }, { t: "Easy", s: "4", tone: "teal", n: 4 }]],
      notes: ["You did not know it. It comes back in this sitting.", "You got there slowly. It returns a little sooner.", "You knew it. The usual step.", "It was no effort. A longer gap."] },
    quiz: { rows: [[{ t: "A  Integer", kind: "opt" }], [{ t: "C  Real", kind: "opt", tone: "green", s: "Correct", n: 1 }], [{ t: "☑ 1 mark · names the type", kind: "chip", n: 2 }]],
      notes: ["A quiz marks you at once and says why.", "An exam question lists its marks; tick what you earned."] },
    braid: { svg: true, notes: ["The top line is class and the one under it is yours. A branch joins the weeks that share a topic.", "Straight up is the same week."] },
    hp: { rows: [[{ t: "Healthy · 60 and up", kind: "bar", p: 86, tone: "green", n: 1 }], [{ t: "Strained · 30 to 59", kind: "bar", p: 45, tone: "amber", n: 2 }], [{ t: "Critical · below 30", kind: "bar", p: 20, tone: "red", n: 3 }]],
      notes: ["All is well.", "The missed days are adding up.", "Recovery mode, with a short list to climb out by."] },
    streak: { rows: [[{ t: "12", s: "day streak", kind: "big", n: 1 }, { t: "◆ 640", kind: "chip", tone: "amber", n: 2 }]],
      notes: ["Days in a row with a finished study session.", "The gold you have to spend."] }
  };
  /* the commit-graph braid in miniature */
  var BRAID_SVG = '<svg viewBox="0 0 320 100" width="320" height="100" class="k-hfig-svg">'
    + '<line x1="20" y1="20" x2="300" y2="20" class="k-hfig-line" data-line="class"/>'
    + '<line x1="20" y1="44" x2="300" y2="44" class="k-hfig-line" data-line="mine"/>'
    + '<path d="M60,44 L60,66 L130,66 L130,20" class="k-hfig-arc k-hfig-branch" data-tone="ahead"/>'
    + '<path d="M200,44 L200,20" class="k-hfig-arc k-hfig-branch" data-tone="same"/>'
    + '<path d="M240,20 L240,82 L290,82 L290,44" class="k-hfig-arc k-hfig-branch" data-tone="behind"/>'
    + [60, 130, 200, 240, 290].map(function (x) { return '<circle cx="' + x + '" cy="20" r="5" class="k-hfig-node" data-line="class"/><circle cx="' + x + '" cy="44" r="5" class="k-hfig-node" data-line="mine"/>'; }).join("")
    + "</svg>";
  function legend(notes) {
    return el("ol", { class: "k-hfig-notes" }, notes.map(function (t) { return el("li", { text: t }); }));
  }
  function figure(spec) {
    var vis = el("div", { class: "k-hfig-vis", "aria-hidden": "true" });
    if (spec.svg) vis.appendChild(el("div", { class: "k-hfig-row", html: BRAID_SVG }));
    (spec.rows || []).forEach(function (row) {
      vis.appendChild(el("div", { class: "k-hfig-row" }, row.map(function (part) {
        return el("span", { class: "k-hfig-part", "data-kind": part.kind || "tile", "data-tone": part.tone || null }, [
          part.kind === "bar" ? el("span", { class: "k-hfig-bar" }, [el("i", { style: "--p: " + (part.p || 0) + "%" })]) : null,
          el("b", { text: part.t }),
          part.s ? el("small", { text: part.s }) : null,
          part.n ? el("span", { class: "k-hfig-n", text: String(part.n) }) : null
        ].filter(Boolean));
      })));
    });
    return el("figure", { class: "k-hfig", "data-ui": "help.figure" }, [vis, legend(spec.notes)]);
  }

  /* ---------------- pictures ----------------
     One picture of the Sample account, its numbers live over it and its
     legend under it. Pressed, it opens at its own size. */
  function shotImage(pic, shot, eager) {
    var box = el("span", { class: "k-hshot-box" }, [
      el("img", { class: "k-hshot-img", src: "assets/help/" + pic.id + ".webp", alt: pic.alt, width: String(shot.w), height: String(shot.h),
        loading: eager ? "eager" : "lazy", decoding: "async" })
    ]);
    shot.at.forEach(function (at, i) {
      box.appendChild(el("span", { class: "k-hfig-n k-hshot-n", "data-ui": "help.mark", "aria-hidden": "true",
        style: "--x: " + at[0] + "%; --y: " + at[1] + "%", text: String(i + 1) }));
    });
    return box;
  }
  function picture(entry) {
    var pic = entry.pic, shot = SHOTS[pic.id];
    if (!shot) return null;
    var open = el("button", { type: "button", class: "k-hshot", "data-ui": "help.shot", "aria-label": "Open the picture larger: " + pic.alt,
      onclick: function () { enlarge(entry, shot); } }, [shotImage(pic, shot)]);
    /* offline and never seen before: the legend still reads */
    open.querySelector("img").addEventListener("error", function () {
      open.replaceWith(el("p", { class: "k-hshot-gone", "data-ui": "help.shot-gone", text: "This picture needs a connection the first time." }));
    });
    return el("figure", { class: "k-hfig", "data-ui": "help.picture" }, [open, legend(pic.marks.map(function (m) { return m[1]; }))]);
  }
  function enlarge(entry, shot) {
    var overlay = el("div", { class: "k-dialog-overlay", "data-ui": "help.shot-overlay" });
    var close = el("button", { type: "button", class: "k-btn", "data-ui": "help.shot-close", text: "Close" });
    var pan = el("div", { class: "k-hshot-pan", "data-ui": "help.shot-pan", tabindex: "0", role: "group", "aria-label": "The picture; scroll to see all of it" }, [shotImage(entry.pic, shot, true)]);
    var box = el("div", { class: "k-dialog k-hshot-dialog", "data-dialog-box": "", "data-ui": "help.shot-dialog" }, [
      el("h2", { class: "k-dialog-title", "data-ui": "ui.dialog-title", text: entry.title }), pan,
      el("div", { class: "k-dialog-foot" }, [close])
    ]);
    overlay.appendChild(box);
    close.addEventListener("click", function () { overlay.remove(); });
    KOS.ui.openDialog(overlay, { box: box, initialFocus: close });
  }

  /* ---------------- releases ---------------- */
  function dayName(iso) { return new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long" }); }
  function openLink(open) {
    return el("button", { type: "button", class: "k-link k-help-related", "data-ui": "help.open", text: open[0] + " →",
      onclick: function () { KOS.show(open[1], open[2]); } });
  }
  function bullets(points) { return el("ul", { class: "k-help-points" }, points.map(function (t) { return el("li", { text: t }); })); }
  function release(r) {
    return el("section", { class: "k-help-release", "data-ui": "help.release", "data-v": r.v[0] }, [
      el("div", { class: "k-help-release-d", text: dayName(r.d) }),
      el("div", { class: "k-help-release-b" }, [
        el("h3", { class: "k-help-entry-h", text: r.t }), bullets(r.p), r.open ? openLink(r.open) : null
      ].filter(Boolean))
    ]);
  }
  /* for the note after an update (js/modules/whatsnew.js) */
  KOS.help = { sections: SECTIONS, resolve: resolve, slug: slug, bullets: bullets, figures: Object.keys(FIG) };

  function words(item) {
    return [item.title, item.lead].concat(item.points || [], item.pic ? item.pic.marks.map(function (m) { return m[1]; }) : [],
      item.fig ? FIG[item.fig].notes : []).filter(Boolean).join(" ");
  }

  /* Graphite step 8 (frame 14c): the sections on the left, ONE entry read as
     an article in the middle, and on the right the section's other entries,
     the shortcuts and a way to ask Kurenai. Where the right column has no
     room the entries are a picker at the top of the article. The route
     carries both (#/help/<section>/<entry>). */
  KOS.views.help = function (main, arg) {
    KOS.shell.tree("none");
    var at = resolve(arg), si = at[0], ei = at[1], sec = SECTIONS[si], entry = sec.entries[ei];
    main.appendChild(KOS.ui.pageHeader({ kicker: "The archive · 導", title: "Help & Guide",
      sub: "What everything is and how to use it. Search, or open a section to read." }));

    var nav = el("nav", { class: "k-help-nav", "data-ui": "help.nav", "aria-label": "Guide sections" });
    var article = el("article", { class: "k-card k-help-article", "data-ui": "help.content", "aria-labelledby": "help-title" });
    var aside = el("aside", { class: "k-help-aside", "data-ui": "help.aside", "aria-label": "On this page" });
    main.appendChild(el("div", { class: "k-help", "data-ui": "help.wrap" }, [nav, article, aside]));

    var search = el("input", { type: "search", class: "k-input k-help-search", "data-ui": "help.search",
      placeholder: "Search the guide…", "aria-label": "Search the guide" });
    nav.appendChild(search);
    var navList = el("div", { class: "k-help-nav-list" });
    nav.appendChild(navList);
    function go(s, item) {
      KOS.show("help", item ? { section: SECTIONS[s].id, entry: entryId(item) } : SECTIONS[s].id);
    }
    SECTIONS.forEach(function (s, i) {
      navList.appendChild(el("div", { class: "k-help-group" }, [
        el("button", { type: "button", class: "k-help-group-h", "data-ui": "help.nav-item help.section",
          "aria-label": s.title, "aria-current": i === si ? "page" : null,
          "data-q": (s.title + " " + s.entries.map(words).join(" ")).toLowerCase(),
          onclick: function () { go(i); } }, [
          el("span", { class: "k-help-mark", lang: "ja", "aria-hidden": "true", text: s.mark }), s.title,
          el("span", { class: "k-help-count k-mono", text: String(s.entries.length) })
        ])
      ]));
    });

    var pick = el("select", { class: "k-input k-help-pick", "data-ui": "help.pick", "aria-label": "Entries in " + sec.title,
      onchange: function () { go(si, sec.entries[+pick.value]); } },
      sec.entries.map(function (item, i) { return el("option", { value: String(i), selected: i === ei ? "" : null, text: item.title }); }));
    article.appendChild(el("div", { class: "k-help-crumb", text: sec.title + " · " + entry.title }));
    article.appendChild(pick);
    article.appendChild(el("h2", { id: "help-title", class: "k-help-title", text: entry.title }));
    var body = el("div", { class: "k-help-body", "data-ui": "help.block" }, [
      el("section", { class: "k-help-entry", "data-ui": "help.row" }, entry.rows ? entry.rows.map(release) : [
        el("p", { text: entry.lead }),
        entry.points && entry.points.length ? bullets(entry.points) : null,
        entry.open ? openLink(entry.open) : null,
        entry.pic ? picture(entry) : entry.fig ? figure(FIG[entry.fig]) : null,
        entry.keys ? el("div", { class: "k-help-keys" }, entry.keys.map(keyRow)) : null
      ].filter(Boolean))
    ]);
    article.appendChild(body);
    /* search results replace the article body while there is a query */
    var results = el("div", { class: "k-help-body", "data-ui": "help.results", hidden: "" });
    article.appendChild(results);
    /* previous / next walk every entry of the guide, in order */
    var flat = [];
    SECTIONS.forEach(function (s, i) { s.entries.forEach(function (item) { flat.push([i, item]); }); });
    var here = flat.findIndex(function (f) { return f[1] === entry; });
    var pager = el("div", { class: "k-help-pager" }, [
      here > 0 ? pageLink(flat[here - 1], "prev") : el("span"),
      here < flat.length - 1 ? pageLink(flat[here + 1], "next") : el("span")
    ]);
    article.appendChild(pager);
    function pageLink(f, dir) {
      return el("button", { type: "button", class: "k-help-page", "data-dir": dir, onclick: function () { go(f[0], f[1]); } }, [
        el("span", { class: "k-help-page-k", text: dir === "prev" ? "← Previous" : "Next →" }), el("b", { text: f[1].title })]);
    }

    var onPage = el("section", { class: "k-card k-help-card", "aria-label": "In this section" }, [el("div", { class: "k-kicker", text: "In this section" })]);
    sec.entries.forEach(function (item, i) {
      onPage.appendChild(el("button", { type: "button", class: "k-help-toc", "data-ui": "help.toc", "aria-current": i === ei ? "page" : null,
        text: item.title, onclick: function () { go(si, item); } }));
    });
    aside.appendChild(onPage);
    var keys = el("section", { class: "k-card k-help-card", "aria-label": "Useful shortcuts" }, [el("div", { class: "k-kicker", text: "Useful shortcuts" })]);
    [["/", "Search the app"], ["Alt ← / →", "Back and forward"], ["Esc", "Close what is open"], ["1–4", "Rate a card"]].forEach(function (k) { keys.appendChild(keyRow(k)); });
    aside.appendChild(keys);
    function keyRow(k) {
      return el("div", { class: "k-card-row" }, [el("kbd", { class: "k-help-kbd", text: k[0] }), el("span", { class: "k-card-row-k", text: k[1] })]);
    }
    if (KOS.assistant && KOS.assistant.ask) aside.appendChild(el("button", { type: "button", class: "k-help-ask", onclick: function () {
      KOS.assistant.ask("I'm reading the KurenaiOS guide on “" + entry.title + "”. Explain how it works in practice, briefly.", "tutor");
    } }, [
      el("img", { src: "assets/assistant/logo/whispering-bloom-emblem-production.png", alt: "" }),
      el("span", {}, ["Still stuck? ", el("b", { text: "Ask Kurenai" }), " about this page."])
    ]));

    /* search across every section; every word typed must be there */
    search.addEventListener("input", KOS.ui.debounce(function () {
      var q = search.value.trim().toLowerCase(), terms = q.split(/\s+/);
      function has(text) { return terms.every(function (t) { return text.indexOf(t) !== -1; }); }
      navList.querySelectorAll("[data-ui~='help.nav-item']").forEach(function (b) { b.hidden = !!q && !has(b.dataset.q); });
      results.innerHTML = "";
      body.hidden = pager.hidden = !!q;
      results.hidden = !q;
      if (!q) return;
      var hits = flat.filter(function (f) { return has(words(f[1]).toLowerCase()); });
      /* an entry named for what was typed comes first */
      hits.sort(function (a, b) { return has(b[1].title.toLowerCase()) - has(a[1].title.toLowerCase()); });
      if (!hits.length) { results.appendChild(KOS.ui.emptyState({ compact: true, mark: "導", title: "Nothing matches", body: "Try a page name, a feature, or a word from what it does." })); return; }
      hits.forEach(function (h) {
        var item = h[1], line = item.lead || (item.points.find(function (p) { return has(p.toLowerCase()); }) || item.points[0]);
        results.appendChild(el("section", { class: "k-help-entry" }, [
          el("div", { class: "k-help-crumb", text: SECTIONS[h[0]].title }),
          el("h3", { class: "k-help-entry-h" }, [el("button", { type: "button", class: "k-help-hit", "data-ui": "help.hit", text: item.title, onclick: function () { go(h[0], item); } })]),
          el("p", { text: line })
        ]));
      });
    }, 150));
    search.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && search.value) { search.value = ""; search.dispatchEvent(new Event("input")); search.focus(); }
    });
  };
})();
