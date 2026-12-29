/* Kurenai OS — modules/medview.js
   The vault-view toolkit (refactor step 6, audit item A1).

   Builds 3a→3e grew the four vault views (anime → books → vn → games) by
   copy-paste before the "reuse existing X" convention crystallised — every
   view carried its own byte-identical cover renderer, lazy batch renderer,
   dropdown filler, status pill row, empty states and editor scaffolding.
   This file is the single implementation they now share. It is VIEW-layer
   (it renders DOM), so it lives with the modules it serves, not in core.

   Graphite (frame 11b) is built ONCE here and every medium uses it: the
   spotlight hero, the Status + Lists rail, one controls row above the grid
   and the overlay card (everything on the cover; status and +1 on hover).
   The behavioural contract is the data-ui hooks (vault.*), which the smoke
   suites and the parity harness key off; classes are presentation only.

   A fifth media module (Music/Competitions — backlog #5) should build on
   this toolkit + KOS.mediaEditors instead of copying a sibling view.      */
(function () {
  "use strict";
  var el = KOS.ui.el;

  var BATCH = 60;       // lazy-render batch size (the 3a scale rule)
  var IO_MARGIN = 600;  // how far past the scroll container we render ahead
  /* display order for pills + editor status dropdowns — deliberately NOT
     mediadb.STATUSES (which is schema order, planned first) */
  var STATUSES = ["inProgress", "planned", "onHold", "completed", "dropped"];

  /* a hook added to a node whose own hooks came from elsewhere (a primitive) */
  function addHook(node, hook) {
    node.setAttribute("data-ui", ((node.getAttribute("data-ui") || "") + " " + hook).trim());
    return node;
  }

  /* ================= availability ================= */
  var NEEDS_IDB = "The Collection Matrix needs IndexedDB, which this browser/context doesn't provide.";
  /* the canonical guard every Matrix view opens with:
     if (KOS.medview.unavailable(main)) return; */
  function unavailable(main) {
    if (KOS.mediadb.available()) return false;
    main.appendChild(KOS.ui.emptyState({ mark: "蒐", body: NEEDS_IDB }));
    return true;
  }

  /* ================= error toast helper (AX-10) ================= */
  function failToast(action, err) {
    if (typeof console !== "undefined" && console && console.warn) {
      console.warn("[Collection] " + action, err);
    }
    var raw = err ? String((err.name || "") + " " + (err.message || "")) : "";
    var msg;
    if (/quota|QuotaExceeded/i.test(raw)) {
      msg = "Couldn't " + action + " — storage on this device is full. Free some space in Backup & Restore and try again.";
    } else if (/network|offline|fetch/i.test(raw)) {
      msg = "Couldn't " + action + " — check your connection and try again.";
    } else if (/permission|NotAllowed|SecurityError/i.test(raw)) {
      msg = "Couldn't " + action + " — the browser needs permission to do that.";
    } else {
      msg = "Couldn't " + action + ". Try again.";
    }
    KOS.ui.toast(msg, true);
  }
  function attachKanjiFallback(box, img, kanji) {
    if (!img) return box;
    img.addEventListener("error", function () {
      if (img.parentNode) img.parentNode.removeChild(img);
      box.setAttribute("aria-hidden", "true");
      box.textContent = kanji || "";
    });
    return box;
  }

  /* ================= shared display bits ================= */
  /* cover image with lazy load + kanji placeholder. The glyph is painted
     from the first frame on a wash derived from the title (invariant 61)
     and the image cross-fades over it on load; on error the image never
     arrives and the glyph is already there. */
  function cover(e, kanji) {
    var box = el("div", { class: "k-mcover", "data-ui": "vault.cover" });
    box.style.setProperty("--ph-hue", String(titleHue(e.title)));
    function ph(behind) {
      var n = el("span", { class: "k-mcover-ph", "data-ui": "vault.cover-placeholder", "aria-hidden": "true", text: kanji });
      if (behind) KOS.ui.state(n, "behind", true);
      return n;
    }
    if (!e.coverUrl) KOS.ui.state(box, "no-art", true);
    if (e.coverUrl) {
      var mark = ph(true);
      var img = KOS.imageCrop.image(e.coverUrl, { alt: "", loading: "lazy", decoding: "async" }, e.coverCrop);
      KOS.ui.state(img, "is-loading", true);
      KOS.ui.state(box, "is-loading", true);
      function settled(loaded) {
        KOS.ui.state(box, "is-loading", false);
        KOS.ui.state(img, "is-loading", false);
        if (loaded && mark.parentNode) mark.parentNode.removeChild(mark);
        if (!loaded && img.parentNode) img.parentNode.removeChild(img);
      }
      img.addEventListener("load", function () { settled(true); });
      img.addEventListener("error", function () { settled(false); KOS.ui.state(box, "no-art", true); });
      box.appendChild(mark);
      box.appendChild(img);
      /* a cached image can finish before the listeners attach */
      if (img.complete && img.naturalWidth) settled(true);
    } else {
      box.appendChild(ph());
    }
    return box;
  }

  /* Shared media-editor control. URL edits and uploads both feed the one
     cropper; metadata remains draft-local until the parent editor saves. */
  function coverPositionControl(entry, urlInput, opts) {
    opts = opts || {};
    var draftCrop = KOS.imageCrop.normalise(entry.coverCrop);
    var positionedSource = String(entry.coverUrl || "");
    var originalPlaceholder = urlInput.placeholder;
    var masked = false;
    var note = el("span", { class: "k-field-hint", "data-ui": "part.sub", text: draftCrop ? "position saved" : "centred by default" });

    function showSource(source) {
      masked = !!opts.maskDataUrl && /^data:image\//i.test(source);
      urlInput.value = masked ? "" : source;
      urlInput.placeholder = masked
        ? "Local cover selected — position it to edit or remove"
        : originalPlaceholder;
    }
    function candidateSource() {
      var typed = urlInput.value.trim();
      return typed || (masked ? positionedSource : "");
    }
    showSource(positionedSource);

    var button = el("button", { type: "button", class: "k-btn k-btn--sm", text: "⌖ Position cover…", onclick: function () {
      var candidate = candidateSource();
      var candidateCrop = candidate && candidate === positionedSource ? draftCrop : null;
      KOS.imageCrop.open({
        title: "Position the cover",
        description: "Preview the portrait frame used throughout the Collection Matrix. The source URL or upload is saved only with this entry.",
        source: candidate,
        originalSource: positionedSource,
        originalCrop: draftCrop,
        originalLabel: "Use saved cover",
        crop: candidateCrop, aspect: 2 / 3, allowUrl: true, allowUpload: !!opts.allowUpload,
        fileOptions: { maxWidth: 1000, maxHeight: 1500, maxBytes: 520 * 1024, quality: 0.84 },
        removeLabel: "Remove cover",
        onRemove: candidate ? function () {
          positionedSource = "";
          draftCrop = null;
          showSource("");
          note.textContent = "cover removed — save the entry to keep it";
        } : null,
        onSave: function (result) {
          positionedSource = result.source;
          draftCrop = result.crop;
          showSource(positionedSource);
          note.textContent = "position ready — save the entry to keep it";
        }
      });
    } });
    return {
      node: el("div", { class: "k-cluster" }, [button, note]),
      set: function (source, crop) {
        positionedSource = String(source || "");
        draftCrop = KOS.imageCrop.normalise(crop);
        showSource(positionedSource);
        note.textContent = draftCrop ? "linked position copied" : "centred by default";
      },
      sourceFor: function () { return candidateSource() || null; },
      cropFor: function (source) {
        source = String(source || "");
        return source && source === positionedSource ? KOS.imageCrop.normalise(draftCrop) : null;
      }
    };
  }

  /* dropdown option fill from real index keys, preserving the selection */
  function fillSel(sel, values, blank) {
    var cur = sel.value;
    sel.innerHTML = "";
    sel.appendChild(el("option", { value: "", text: blank }));
    values.forEach(function (v) { sel.appendChild(el("option", { value: v, text: v })); });
    sel.value = values.indexOf(cur) !== -1 ? cur : "";
  }

  /* ---- the genre facet, split (audit VLT-8 / G-31 / U-26) ----
     VNDB content tags arrive in `genres` beside real genres. The taxonomy
     is fixed where it is read (invariant 62): real genres first, tags
     after, rare tags last, each option carrying its own count. Nothing is
     hidden — a one-title tag is still reachable. */
  var CANON_GENRES = ["Action", "Adventure", "Comedy", "Drama", "Ecchi", "Fantasy", "Horror",
    "Mahou Shoujo", "Mecha", "Music", "Mystery", "Psychological", "Romance", "Sci-Fi",
    "Slice of Life", "Sports", "Supernatural", "Thriller"];
  var RARE_BELOW = 5;
  function fillFacetSel(sel, counts, blank, opts) {
    opts = opts || {};
    var cur = sel.value;
    sel.innerHTML = "";
    sel.appendChild(el("option", { value: "", text: blank }));
    var names = Object.keys(counts || {});
    var genres = [], tags = [], rare = [];
    names.forEach(function (n) {
      if (CANON_GENRES.indexOf(n) !== -1) genres.push(n);
      else if ((counts[n] || 0) >= (opts.rareBelow || RARE_BELOW)) tags.push(n);
      else rare.push(n);
    });
    function byCount(a, b) { return (counts[b] || 0) - (counts[a] || 0) || (a < b ? -1 : 1); }
    genres.sort(byCount); tags.sort(byCount); rare.sort();
    function group(label, list) {
      if (!list.length) return;
      var g = el("optgroup", { label: label + " (" + list.length + ")" });
      list.forEach(function (n) {
        g.appendChild(el("option", { value: n, text: n + " · " + (counts[n] || 0) }));
      });
      sel.appendChild(g);
    }
    group(opts.genreLabel || "Genres", genres);
    group(opts.tagLabel || "Tags", tags);
    group("Rare tags", rare);
    sel.value = names.indexOf(cur) !== -1 ? cur : "";
  }
  /* tally a facet across a module's rows: {value: count} */
  function tallyFacet(rows, key) {
    var out = {};
    (rows || []).forEach(function (r) {
      var v = r[key];
      if (Array.isArray(v)) v.forEach(function (x) { if (x) out[x] = (out[x] || 0) + 1; });
      else if (v) out[v] = (out[v] || 0) + 1;
    });
    return out;
  }

  /* the vault search box */
  function searchInput(ariaLabel, placeholder) {
    return el("input", { type: "search", class: "k-msearch", "data-ui": "ui.quick-add vault.search",
      placeholder: "⌕ " + (placeholder || ariaLabel || "Search titles…"), "aria-label": ariaLabel });
  }

  /* the vault sort select — labels for score/progress vary per module
     (books: Rating / vn: Routes cleared / games: Playtime) */
  function sortSelect(pref, labels) {
    labels = labels || {};
    /* vault.sort marks this as the toolbar's own control rather than a
       module facet — the facets all live behind Filters ▾ (smoke44 A) */
    var sel = el("select", { class: "k-pill-select", "data-ui": "ui.status-select vault.sort", "aria-label": "Sort" }, [
      ["updated", "Sort: recently updated"], ["title", "Sort: title A–Z"],
      ["score", "Sort: " + (labels.score || "score").toLowerCase()], ["progress", "Sort: " + (labels.progress || "progress").toLowerCase()]
    ].map(function (o) { return el("option", { value: o[0], text: o[1] }); }));
    sel.value = pref || "updated";
    return sel;
  }

  /* the two-way grid ⇄ list layout switch (books cycles three layouts per
     tab and keeps its own) */
  /* extras: a medium's own layouts after grid and list — [{ id, glyph,
     label }] (the VN vault's Chapter select, review B) */
  function layoutToggle(p, onChange, extras) {
    var seg = el("span", { class: "k-seg k-seg--quiet k-mlayout", role: "group", "aria-label": "Layout" });
    var ids = ["grid", "list"].concat((extras || []).map(function (x) { return x.id; }));
    function current() { return ids.indexOf(p.layout) !== -1 ? p.layout : "grid"; }
    function btn(id, glyph, label) {
      var isWord = String(glyph || "").length > 2;
      return el("button", { type: "button", class: "k-seg-item" + (isWord ? " k-mlayout-word" : ""), "data-layout": id, "aria-label": label, title: label,
        "aria-pressed": String(current() === id), text: glyph,
        onclick: function () {
          if (current() === id) return;
          p.layout = id;
          KOS.store.save();
          seg.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-layout") === id)); });
          onChange();
        } });
    }
    seg.appendChild(btn("grid", "▦", "Grid"));
    seg.appendChild(btn("list", "≡", "List"));
    (extras || []).forEach(function (x) { seg.appendChild(btn(x.id, x.glyph, x.label)); });
    return seg;
  }

  /* ================= the one vault toolbar (Category 7 Phase D) =================
     One arrangement, the same object in all four vaults, right-aligned in
     one row directly above the grid (frame 11b):

       [ count ] ……… [ search ] [ sort ] [ Filters ▾ ] [ ▦ ≡ ] [ Actions ▾ ] [ ⊕ primary ]

     Module facets live behind Filters ▾ with a badge counting what is
     applied; commands live behind Actions ▾ under real headings. The rail
     keeps Status and custom Lists — the two axes every medium shares.

     opts: { search, sort, layout, filters: [{label, node, active, clear}],
             actions: [{label, glyph, hint, onSelect} | {heading} | {sep}],
             primary, label, onClear }
     Returns { root, sync } — call sync() after any facet changes so the
     badge and the "clear" affordance stay honest.                        */
  function toolbar(opts) {
    opts = opts || {};
    var facets = (opts.filters || []).filter(Boolean);

    var clearBtn = el("button", { type: "button", class: "k-btn k-btn--sm k-btn--quiet", "data-ui": "vault.toolbar-clear", text: "Clear filters",
      onclick: function () {
        facets.forEach(function (f) { if (f.clear) f.clear(); });
        sync();
        if (opts.onClear) opts.onClear();
      } });

    var panel = el("div", { class: "k-mfilters" }, [
      el("div", { class: "k-mfilters-grid" }, facets.map(function (f) {
        return el("label", { class: "k-field", "data-ui": "ui.field vault.facet" }, [
          el("span", { class: "k-field-label", "data-ui": "part.label", text: f.label }), f.node
        ]);
      })),
      el("div", { class: "k-mfilters-foot" }, [clearBtn])
    ]);

    var filtersBtn = facets.length
      ? addHook(KOS.ui.menu({ label: "Filters", className: "k-btn--sm k-mtool", align: "start",
          hint: "Narrow this vault by " + facets.map(function (f) { return f.label.toLowerCase(); }).join(", "),
          badge: "", content: panel, panelClass: "k-menu-panel--wide" }), "vault.filters-button")
      : null;

    var actionsBtn = null;
    var wrappedActions = (opts.actions || []).filter(Boolean).map(function (it) {
      if (!it.onSelect) return it;
      var copy = Object.assign({}, it);
      copy.onSelect = function (ev) {
        if (actionsBtn && document.body.contains(actionsBtn)) actionsBtn.focus({ preventScroll: true });
        it.onSelect(ev);
      };
      return copy;
    });
    actionsBtn = wrappedActions.length
      ? addHook(KOS.ui.menu({ label: opts.actionsLabel || "Actions", className: "k-btn--sm k-mtool",
          hint: "Everything else this vault can do", items: wrappedActions }), "vault.toolbar-actions-btn")
      : null;

    /* frame 15j: on a phone the rail (status + lists), the sort and the
       facets are ONE Filters sheet — the same nodes, moved — with Reset
       and a live "Show N titles" at its foot; the actions and the primary
       ride in the title bar's ⋯ */
    var sheetCount = el("span", { class: "k-menu-count", "data-ui": "ui.menu-count" });
    var sheetBtn = el("button", { type: "button", class: "k-btn k-mtool k-mfilter-sheet", "data-ui": "vault.filter-sheet",
      "aria-haspopup": "dialog", "aria-expanded": "false", onclick: openFilterSheet }, [el("span", { text: "Filters" }), sheetCount]);
    function railOf() {
      var layout = root.closest("[data-ui~='vault.layout']");
      return layout ? layout.querySelector("[data-ui~='vault.filter-rail']") : null;
    }
    function openFilterSheet() {
      if (!KOS.mobileShell || !KOS.mobileShell.moveToSheet) return;
      var layout = root.closest("[data-ui~='vault.layout']");
      var countNode = layout && layout.querySelector("[data-ui~='vault.count']");
      var show = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "vault.filter-show" });
      function paintShow() { var t = countNode ? countNode.textContent.split("·")[0].trim() : ""; show.textContent = t ? "Show " + t : "Done"; }
      paintShow();
      var watch = countNode && window.MutationObserver ? new window.MutationObserver(paintShow) : null;
      if (watch) watch.observe(countNode, { childList: true, characterData: true, subtree: true });
      var reset = el("button", { type: "button", class: "k-btn", "data-ui": "vault.filter-reset", text: "Reset", onclick: function () {
        var all = railOf() && railOf().querySelector(".k-mrail-row");
        if (all && !KOS.ui.hasState(all, "active")) all.click();
        clearBtn.click();
      } });
      var h1 = document.querySelector("#main h1");
      var sheet = KOS.mobileShell.moveToSheet({ nodes: [railOf(), opts.sort || null, facets.length ? panel : null], trigger: sheetBtn,
        eyebrow: h1 ? h1.textContent.trim() : "", title: "Filters", slot: "vault-filters", foot: [reset, show],
        onClose: function () { if (watch) watch.disconnect(); } });
      show.addEventListener("click", function () { if (sheet) sheet.close(); });
    }
    var more = [];
    /* an action that repeats the primary ("Find new titles…" beside "⊕ Find new") is listed once */
    var primaryText = opts.primary ? opts.primary.textContent.replace(/^[^A-Za-z]+/, "") : null;
    (opts.actions || []).filter(Boolean).forEach(function (it) {
      if (it.sep) return;
      if (primaryText && typeof it.label === "string" && it.label.indexOf(primaryText) === 0) return;
      if (it.heading) { more.push(el("p", { class: "k-kicker k-mtool-more-h", text: it.heading })); return; }
      more.push(el("button", { type: "button", class: "k-btn", onclick: function (ev) {
        var top = KOS.ui.topDialog && KOS.ui.topDialog();
        if (top && top.close) top.close();
        if (it.onSelect) it.onSelect(ev);
      } }, [it.glyph ? el("span", { class: "k-menu-item-mark", lang: "ja", "aria-hidden": "true", text: it.glyph }) : null, el("span", { text: it.label })].filter(Boolean)));
    });
    if (opts.primary) more.unshift(el("button", { type: "button", class: "k-btn k-btn--primary", text: opts.primary.textContent,
      onclick: function () { var top = KOS.ui.topDialog && KOS.ui.topDialog(); if (top && top.close) top.close(); opts.primary.click(); } }));
    var moreBox = more.length ? el("div", { class: "k-mtool-more", "data-ui": "vault.more", "data-phone-more": "" }, more) : null;

    var root = el("div", { class: "k-mtoolbar" + (opts.className ? " " + opts.className : ""), "data-ui": "vault.toolbar vault.tools",
      role: "group", "aria-label": opts.label || "Vault controls" }, [
      opts.search || null,
      opts.sort || null,
      filtersBtn,
      opts.layout || null,
      actionsBtn,
      opts.primary || null
    ].filter(Boolean));

    function activeCount() {
      return facets.filter(function (f) { return f.active && f.active(); }).length;
    }
    function sync() {
      var n = activeCount();
      if (filtersBtn) {
        filtersBtn.setBadge(n);
        KOS.ui.state(filtersBtn, "has-filters", !!n);
        filtersBtn.setAttribute("title", n
          ? n + (n === 1 ? " filter applied" : " filters applied")
          : "Narrow this vault");
      }
      clearBtn.disabled = !n;
      var rail = root.isConnected ? railOf() : null;
      var railOn = rail && rail.querySelector(".k-mrail-row[aria-current='true']") !== rail.querySelector(".k-mrail-row") ? 1 : 0;
      sheetCount.textContent = n + railOn ? String(n + railOn) : "";
    }
    sync();
    /* the phone's Filters button and ⋯ box stand beside the toolbar, not in
       it: the row keeps its six controls and one primary (smoke44) */
    return { root: root, sync: sync, filtersBtn: filtersBtn, actionsBtn: actionsBtn, phone: [sheetBtn, moreBox].filter(Boolean) };
  }
  /* the primary action every vault toolbar carries (one per view) */
  function primaryButton(text, title, onclick) {
    return el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", text: text, title: title || null, onclick: onclick });
  }

  /* the value-or-nothing helpers a caller passes as a facet */
  function selFacet(label, sel, onChange) {
    sel.addEventListener("change", onChange);
    return { label: label, node: sel,
      active: function () { return !!sel.value; },
      clear: function () { sel.value = ""; } };
  }
  function toggleFacet(label, get, set, onChange, text) {
    var box = el("input", { type: "checkbox", class: "k-box" });
    box.checked = !!get();
    box.addEventListener("change", function () { set(box.checked); onChange(); });
    return { label: label,
      node: el("span", { class: "k-check" }, [box, el("span", { text: text || "" })]),
      active: get,
      clear: function () { box.checked = false; set(false); } };
  }
  /* a facet select, in the shared vocabulary */
  function facetSelect(ariaLabel) {
    return el("select", { class: "k-input", "data-ui": "ui.status-select", "aria-label": ariaLabel });
  }

  /* status pill row: All + the five statuses; extra = [[label, applyFn]]
     (books adds a DNF pill). onPick(statusOrNull) sets the filter and
     refreshes; the row manages its own active state. */
  function statusPills(onPick, extra) {
    var pills = el("div", { class: "k-seg k-seg--quiet", "data-ui": "ui.tabs", role: "tablist" });
    function pill(label, apply) {
      var b = el("button", { type: "button", class: "k-seg-item", "data-ui": "ui.tab", role: "tab", "aria-selected": "false", onclick: function () {
        pills.querySelectorAll("[data-ui~='ui.tab']").forEach(function (x) { KOS.ui.state(x, "active", false); x.setAttribute("aria-selected", "false"); });
        KOS.ui.state(b, "active", true);
        b.setAttribute("aria-selected", "true");
        apply();
      } }, [label]);
      return b;
    }
    var all = pill("All", function () { onPick(null); });
    KOS.ui.state(all, "active", true);
    all.setAttribute("aria-selected", "true");
    pills.appendChild(all);
    STATUSES.forEach(function (s) {
      pills.appendChild(pill(KOS.media.STATUS_LABEL[s], function () { onPick(s); }));
    });
    (extra || []).forEach(function (x) { pills.appendChild(pill(x[0], x[1])); });
    return pills;
  }

  /* the standard vault empty state — message + centred action buttons,
     through the shared KOS.ui.emptyState */
  function emptyState(message, buttons) {
    return el("div", { class: "k-mempty", "data-ui": "vault.empty" }, [
      KOS.ui.emptyState({ mark: "蒐", art: "vault", body: message,
        action: (buttons || []).length ? el("div", { class: "k-cluster" }, buttons) : null })
    ]);
  }

  /* ================= the results area + lazy batch renderer =================
     countLine + holder + IntersectionObserver sentinel, and the batched
     renderer behind them: the DOM never holds every card at once — BATCH
     rows at a time as the sentinel scrolls into view, with a render-all-in-
     idle-chunks fallback where IO doesn't exist (old engines / jsdom).
     makeItem(row, index) builds one card/row. The count line sits at the
     start of the controls row when the caller hands it over (11b). */
  function resultsArea(main, makeItem, opts) {
    opts = opts || {};
    var countLine = el("p", { class: "k-mcount", "data-ui": "vault.count part.sub", role: "status" });
    if (opts.countHost) opts.countHost.insertBefore(countLine, opts.countHost.firstChild);
    else main.appendChild(countLine);
    var holder = el("div", { class: "k-mgrid", "data-ui": "vault.grid" });
    main.appendChild(holder);
    var sentinel = el("div", { class: "k-msentinel", "data-ui": "vault.sentinel", "aria-hidden": "true" });
    main.appendChild(sentinel);

    var results = [], rendered = 0, io = null, gen = 0;
    /* W2 (SY-19): how far the reader had scrolled the lazy list, for this
       visit. A redraw draws that many again before the scroll is put back
       — it used to rebuild 60 and throw the reader to the top. */
    var depth = KOS.view ? KOS.view.memo("vault.depth", { n: 0 }) : { n: 0 }, firstStart = !!KOS.ui.redrawing;

    /* GENERATION GUARD. Every entry point bumps `gen`; a batch from a
       superseded generation is dropped on the floor, so an observer still
       live against an old result set can never append it under a new one. */
    function stop() {
      gen++;
      if (io) { io.disconnect(); io = null; }
      results = [];
      rendered = 0;
      return gen;
    }
    /* stop + empty the holder: the one way to leave nothing mounted. In
       the list layout the table's header row stays first (frame 11f). */
    var head = null;
    function clear() {
      var g = stop();
      holder.innerHTML = "";
      if (head && holder.getAttribute("data-layout") === "list") holder.appendChild(head);
      return g;
    }
    /* CL-24: each card can be made again on its own (after a +1) */
    function made(row, i) {
      var n = makeItem(row, i);
      if (n) n.__remake = function (rec) { results[i] = rec; return makeItem(rec, i); };
      return n;
    }
    function renderBatch(myGen) {
      if (myGen !== gen) return;                       // superseded — drop it
      var end = Math.min(rendered + BATCH, results.length);
      var frag = document.createDocumentFragment();
      for (var i = rendered; i < end; i++) frag.appendChild(made(results[i], i));
      holder.appendChild(frag);
      rendered = end;
      depth.n = rendered;
      if (rendered >= results.length && io) { io.disconnect(); io = null; }
    }
    /* the scroll container the observer must measure against */
    function scrollRoot() {
      var m = document.getElementById("stage") || document.getElementById("main");
      return m && holder.ownerDocument && m.contains(holder) ? m : null;
    }
    /* IntersectionObserver fires on a TRANSITION: after a batch, keep
       appending while the sentinel is still in range — measured for real —
       until it clears or the results run out. */
    function fillWhileVisible(myGen) {
      var root = scrollRoot();
      var guard = 0;
      while (myGen === gen && rendered < results.length && ++guard <= 200) {
        var sRect = sentinel.getBoundingClientRect();
        var rRect = root ? root.getBoundingClientRect()
          : { top: 0, bottom: (window.innerHeight || document.documentElement.clientHeight || 0) };
        /* layout-less hosts report all-zero rects: cannot measure, stop */
        if (!sRect.height && !sRect.bottom && !rRect.bottom) return;
        if (sRect.top > rRect.bottom + IO_MARGIN) return;   // clear of the margin
        renderBatch(myGen);
      }
    }
    /* re-render the current results without a re-query (rank moves etc.) */
    function repaint() {
      var rows = results;
      var myGen = clear();
      results = rows;
      renderBatch(myGen);
      if (rendered >= results.length) return;
      if (typeof IntersectionObserver === "undefined") {
        (function chunk() {
          if (myGen !== gen) return;
          if (rendered < results.length) { renderBatch(myGen); setTimeout(chunk, 0); }
        })();
        return;
      }
      io = new IntersectionObserver(function (ents) {
        if (myGen !== gen) return;
        if (ents.some(function (x) { return x.isIntersecting; })) {
          renderBatch(myGen);
          fillWhileVisible(myGen);
        }
      }, { root: scrollRoot(), rootMargin: IO_MARGIN + "px" });
      io.observe(sentinel);
    }
    function start(rows) {
      var want = firstStart ? depth.n : 0;
      firstStart = false;
      results = rows;
      repaint();
      var g = gen;
      while (g === gen && rendered < want && rendered < results.length) renderBatch(g);
    }
    /* paint every row at once through this area (the Books shelf lens), so
       the observer state is reset exactly as it is for a lazy list */
    function paintAll(rows, build) {
      var myGen = clear();
      results = rows;
      rendered = rows.length;
      var frag = document.createDocumentFragment();
      rows.forEach(function (r, i) { frag.appendChild(build(r, i)); });
      if (myGen !== gen) return;
      holder.appendChild(frag);
    }
    /* async callers claim a generation before querying and check it on the
       way back, so a slow query for a lens you already left can't paint */
    function begin() { return stop(); }
    function current(token) { return token === gen; }
    /* the holder's arrangement: "grid" (cards) or "list" (rows). A list
       takes the vault's three own column names (frame 11f's table):
       Title · Status · <three> · Score */
    function layout(kind, cols) {
      holder.setAttribute("data-layout", kind === "list" ? "list" : kind || "grid");
      if (head && head.parentNode) head.parentNode.removeChild(head);
      head = kind === "list" && cols ? listHead(cols) : null;
      if (head) holder.insertBefore(head, holder.firstChild);
    }

    return {
      countLine: countLine,
      holder: holder,
      sentinel: sentinel,
      start: start,
      repaint: repaint,
      stop: stop,
      clear: clear,
      paintAll: paintAll,
      begin: begin,
      current: current,
      layout: layout,
      results: function () { return results; }
    };
  }

  /* ================= the everyday +1 action =================
     mode "progress": +1 episode/chapter — completes at total, moves
     planned/onHold to inProgress, logs one activity, schedules a push.
     mode "hours": games' +1 playtime hour — no total to complete against
     and NEVER a push (games have no sync, invariant #12). */
  /* the card whose +1 was pressed: it is made again where it stands (CL-24) */
  var bumping = null;
  function bumpUnit(e, mode, done) {
    var node = bumping;
    bumping = null;
    var finished = false;
    if (mode === "hours") {
      e.playtimeHours = (e.playtimeHours || 0) + 1;
    } else {
      e.progress.current = (e.progress.current || 0) + 1;
      finished = !!(e.progress.total && e.progress.current >= e.progress.total);
      if (finished) {
        e.progress.current = e.progress.total;
        e.status = "completed";
        if (!e.dates.finished) e.dates.finished = KOS.srs.todayISO();
      }
    }
    if (!finished && (e.status === "planned" || e.status === "onHold")) {
      e.status = "inProgress";
      if (!e.dates.started) e.dates.started = KOS.srs.todayISO();
    }
    KOS.mediadb.put(e, function (err, rec) {
      if (err) { failToast("save this change", err); return; }
      KOS.media.logActivity(rec, finished ? "completed" : "progress");
      if (mode !== "hours") KOS.mediapush.schedule(rec);   // 3d: coalesces rapid +1 clicks
      /* CL-24: under "recently updated" a full repaint sent the card to the
         top, away from the pointer. The card is made again in its place;
         the list's order catches up on the next deliberate refresh. */
      if (node && node.isConnected && typeof node.__remake === "function") {
        var fresh = node.__remake(rec);
        if (fresh) {
          var hadFocus = node.contains(document.activeElement);
          node.parentNode.replaceChild(fresh, node);
          if (hadFocus) { var plus = fresh.querySelector("[data-ui~='vault.plus']") || fresh.querySelector("[data-ui~='vault.title']"); if (plus) plus.focus(); }
          if (KOS.a11y) KOS.a11y.announce(rec.title + ": " + (KOS.media.progressText(rec) || (finished ? "completed" : "logged")) + ".");
          return;
        }
      }
      done && done(rec);
    });
  }

  /* ================= the editor shell (Phase B) ================= */
  /* field(): a label whose first span names the control; calField(): the
     calendar/tracker form flavour of the same thing */
  /* a third argument (any truthy value — callers still name it) spans the
     field across both columns of the section grid */
  function formatDate(iso) {
    if (!iso || typeof iso !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(iso.trim())) return iso;
    var d = new Date(iso.trim() + "T00:00:00");
    return isNaN(d) ? iso : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }
  function field(label, input, wide) {
    if (input && input.getAttribute && /(?:^|\s)vault\.ro(?:\s|$)/.test(input.getAttribute("data-ui") || "")) {
      var raw = input.textContent && input.textContent.trim();
      if (raw && /^\d{4}-\d{2}-\d{2}$/.test(raw)) input.textContent = formatDate(raw);
    }
    return el("label", { class: "k-field" + (wide ? " k-medit-wide" : ""), "data-ui": "ui.field" + (wide ? " vault.span-2" : "") },
      [el("span", { class: "k-field-label", "data-ui": "ui.field-label part.label", text: label }), input]);
  }

  /* One information grammar for every media editor. A section owns a real
     subject (identity, progress, dates, taxonomy, lists, source or notes),
     while its body owns the same two-column field grid. */
  /* `description` is kept in the signature for the callers but no longer
     printed (review B): the tab already names the section, and a sentence
     under every one repeated the same "pushed to AniList / kept here"
     prose on every record. opts.cols 2 lays the fields on halves. */
  function editorSection(id, title, description, children, opts) {
    opts = opts || {};
    var bodyChildren = (children || []).filter(Boolean);
    var body = opts.raw
      ? el("div", { class: "k-medit-body", "data-ui": "vault.editor-body" }, bodyChildren)
      : el("div", { class: "k-medit-body", "data-ui": "vault.editor-body" }, [
          el("div", { class: "k-medit-grid" + (opts.cols === 2 ? " k-medit-grid--2" : ""), "data-ui": "vault.editor-grid" }, bodyChildren)
        ]);
    var sid = "med-edit-" + id + "-" + (++editorSectionSeq);
    return el("section", {
      class: "k-medit-sec" + (opts.className ? " " + opts.className : ""),
      "data-edit-section": id,
      "aria-labelledby": sid
    }, [
      el("div", { class: "k-medit-index" }, [
        el("h3", { id: sid, class: "k-kicker", text: title })
      ]),
      body
    ]);
  }
  var editorSectionSeq = 0;

  /* ================= small shared editor pieces (review B) =================
     xOfY — "12 of [40]": a count and the total it is out of, as one field,
     the way the shelf reads "2 of 12". Either side may be read-only text.
     Returns { node, cur, tot } (the two inputs, null when read-only). */
  function xOfY(label, cur, tot, opts) {
    opts = opts || {};
    function num(v, aria, cls) {
      var n = el("input", { type: "number", class: "k-input k-xofy-in" + (cls ? " " + cls : ""), "data-ui": "ui.quick-add vault.num",
        min: "0", step: opts.step || "1", placeholder: "?", "aria-label": aria });
      if (v != null && v !== "") n.value = String(v);
      return n;
    }
    var c = opts.curReadOnly ? null : num(cur, label + (opts.curAria ? " " + opts.curAria : ""));
    var t = opts.totReadOnly ? null : num(tot, label + " — out of", "k-xofy-tot");
    var node = el("label", { class: "k-field", "data-ui": "ui.field" + (opts.hook ? " " + opts.hook : "") }, [
      el("span", { class: "k-field-label", "data-ui": "part.label", text: label }),
      el("span", { class: "k-xofy" }, [
        c || el("span", { class: "k-xofy-ro", text: cur != null ? String(cur) : "—" }),
        el("span", { class: "k-xofy-of", text: "of" }),
        t || el("span", { class: "k-xofy-ro", text: tot != null ? String(tot) : "?" })
      ])
    ]);
    return { node: node, cur: c, tot: t };
  }
  function readNum(input) {
    if (!input || input.value === "") return null;
    var n = parseFloat(input.value);
    return isNaN(n) ? null : Math.max(0, n);
  }
  /* the x.x/10 score, as AniList's decimal ten-point scale reads it */
  function scoreInput(value, aria, opts) {
    opts = opts || {};
    var n = el("input", { type: "number", class: "k-input k-medit-score-in", "data-ui": "ui.quick-add vault.num vault.editor-score",
      min: "0", max: "10", step: "0.1", placeholder: "–", "aria-label": aria || "Score out of 10" });
    if (value) n.value = String(value);
    if (opts.labeled) {
      return el("label", { class: "k-medit-score", "data-ui": "ui.field" }, [
        el("span", { class: "k-medit-score-lbl", "data-ui": "part.label", text: "Score /10" }),
        n
      ]);
    }
    return el("label", { class: "k-medit-score" }, [n, el("span", { class: "k-medit-score-of", text: "/ 10" })]);
  }

  /* search one source and pick a result — the lookup behind "Find on
     AniList" and "Fill from the book databases". opts: { title, sub,
     initial, search(term, cb(err, list, note)), meta(r) -> text,
     action (button text), onPick(r, close) }. Nothing is written here;
     onPick decides. */
  function pickDialog(opts) {
    var overlay = modalOverlay();
    var input = el("input", { type: "search", class: "k-input", "data-ui": "ui.quick-add msearch.input",
      placeholder: "Search by title…", "aria-label": "Search" });
    input.value = opts.initial || "";
    var note = el("p", { class: "k-muted", "data-ui": "part.sub", role: "status" });
    var results = el("div", { class: "k-mpick", "data-ui": "msearch.results" });
    var seq = 0;
    function run() {
      var term = input.value.trim();
      results.innerHTML = "";
      if (term.length < 2) { note.textContent = ""; return; }
      var mine = ++seq;
      note.textContent = "Searching…";
      opts.search(term, function (err, list, msg) {
        if (mine !== seq) return;
        note.textContent = err ? err.message : (msg || (list && list.length ? "" : "No matches."));
        (list || []).forEach(function (r) {
          results.appendChild(el("div", { class: "k-mpick-row", "data-ui": "msearch.row" }, [
            r.coverUrl
              ? el("span", { class: "k-mrow-cover" }, [el("img", { src: r.coverUrl, alt: "", loading: "lazy" })])
              : el("span", { class: "k-mrow-cover", "aria-hidden": "true", text: "本" }),
            el("span", { class: "k-mrow-main" }, [
              el("b", { class: "k-mrow-title", text: r.title }),
              el("span", { class: "k-mrow-sub", text: opts.meta ? opts.meta(r) : "" })
            ]),
            el("button", { type: "button", class: "k-btn k-btn--sm k-btn--primary", "data-intent": "primary", "data-ui": "msearch.add",
              text: opts.action || "Use", onclick: function () { opts.onPick(r, overlay.close); } })
          ]));
        });
      });
    }
    input.addEventListener("input", KOS.ui.debounce(run, 260));
    dialogBox(overlay, "msearch.dialog", opts.title, opts.sub || "",
      el("div", { class: "k-dialog-body k-fs" }, [input, note, results]), null, "k-fs-dialog");
    KOS.ui.openDialog(overlay);
    input.focus();
    if (input.value.trim()) run();
    return overlay;
  }

  /* ================= the quote log (every medium, review B) =================
     Lines worth keeping: the text, an optional context, the date. Any one
     can become a card in the PERSONAL deck (sid "personal") — a line from a
     show or a book has no place in a subject's deck; the user edits both
     sides first. The draft's `quotes` change only when the editor saves. */
  function quoteToCardForm(e, quote, onDone) {
    var q = el("textarea", { class: "k-input", "data-ui": "ui.note-area", rows: 2, "aria-label": "Front of the card" });
    q.value = "Complete the quote — " + e.title + (quote.context ? " (" + quote.context + ")" : "") +
      ": “" + quote.text.slice(0, Math.min(30, Math.ceil(quote.text.length / 3))) + "…”";
    var a = el("textarea", { class: "k-input", "data-ui": "ui.note-area", rows: 2, "aria-label": "Back of the card" });
    a.value = quote.text;
    return el("div", { class: "k-vn-qform", "data-ui": "vn.quote-form" }, [
      el("p", { class: "k-field-hint", text: "Send to flashcards — lands in the Personal deck, not a subject" }),
      q, a,
      el("div", { class: "k-cluster" }, [
        el("button", { type: "button", class: "k-btn k-btn--sm k-btn--primary", "data-intent": "primary", text: "+ Add to Personal deck", onclick: function (ev) {
          ev.preventDefault();
          if (!q.value.trim() || !a.value.trim()) { KOS.ui.toast("Both sides are needed.", true); return; }
          KOS.srs.addCustom(KOS.srs.PERSONAL_SID, e.module, q.value.trim(), a.value.trim(),
            { src: { module: e.module, entryId: e.id != null ? e.id : null, title: e.title } });
          /* CL-38: the quote a card is made from is kept with it — saved to
             the entry now, not left in the editor's draft for Cancel to drop */
          if (e.id != null) KOS.mediadb.get(e.id, function (gErr, stored) {
            if (gErr || !stored) return;
            stored.quotes = Array.isArray(stored.quotes) ? stored.quotes : [];
            var have = stored.quotes.some(function (x) { return x && x.text === quote.text && (x.context || "") === (quote.context || ""); });
            if (!have) { stored.quotes.push(JSON.parse(JSON.stringify(quote))); KOS.mediadb.put(stored, function () {}); }
          });
          KOS.ui.toast("Card added to the Personal deck, and the quote is kept.", false,
            { label: "Open the deck", run: function () { KOS.show("personaldeck"); } });
          onDone();
        } }),
        el("button", { type: "button", class: "k-btn k-btn--sm", text: "Cancel", onclick: function (ev) { ev.preventDefault(); onDone(); } })
      ])
    ]);
  }
  function quoteLog(e) {
    var wrap = el("div", { class: "k-vn-list k-vn-quotes", "data-ui": "vault.quotes vn.quotes" });
    function render() {
      wrap.innerHTML = "";
      wrap.appendChild(el("div", { class: "k-vn-head" }, [
        el("b", { text: "Quote log" }),
        el("p", { class: "k-field-hint", "data-ui": "part.sub", text: e.quotes.length
          ? e.quotes.length + (e.quotes.length === 1 ? " line kept" : " lines kept") + " — any of them can become a flashcard"
          : "lines worth keeping — text, optional context, and a route to the flashcard system" })
      ]));
      e.quotes.slice().reverse().forEach(function (q) {
        /* a quote card: the line in the reading face on the editor's own
           field surface with a rule in the vault's colour (review B: it
           blends in rather than a colour of its own) */
        var row = el("div", { class: "k-vn-quote", "data-ui": "vn.quote" });
        var formHolder = el("div", {});
        row.appendChild(el("blockquote", { class: "k-vn-quote-text", text: "“" + q.text + "”" }));
        row.appendChild(el("div", { class: "k-vn-quote-meta" }, [
          el("span", { class: "k-vn-quote-ctx", text: (q.context ? q.context + " · " : "") + new Date(q.loggedAt).toLocaleDateString() }),
          el("button", { type: "button", class: "k-btn k-btn--sm k-vn-quote-act", text: "⇢ flashcard", title: "Send to the Personal deck (editable first)", "aria-label": "Make a flashcard from this quote", onclick: function (ev) {
            ev.preventDefault();
            formHolder.innerHTML = "";
            formHolder.appendChild(quoteToCardForm(e, q, function () { formHolder.innerHTML = ""; }));
          } }),
          el("button", { type: "button", class: "k-iconbtn k-iconbtn--sm k-vn-quote-act", "aria-label": "Delete quote", text: "✕", onclick: function (ev) {
            ev.preventDefault();
            e.quotes = e.quotes.filter(function (x) { return x !== q; });
            render();
          } })
        ]));
        row.appendChild(formHolder);
        wrap.appendChild(row);
      });
      /* the line takes the whole row; context (three quarters) and the
         button share the row under it (review B) */
      var qText = el("textarea", { class: "k-input", "data-ui": "ui.note-area vn.quote-in", rows: 3, "aria-label": "Quote text", placeholder: "“The universe has a beginning, but no end.” — the line itself" });
      var qCtx = el("input", { type: "text", class: "k-input", "data-ui": "ui.quick-add", "aria-label": "Quote context or route (optional)", placeholder: "context / route (optional)" });
      wrap.appendChild(el("div", { class: "k-vn-qadd", "data-ui": "vn.quote-add" }, [
        qText, qCtx,
        el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", text: "❝ Log quote", onclick: function (ev) {
          ev.preventDefault();
          if (!qText.value.trim()) { KOS.ui.toast("The quote text is needed.", true); return; }
          e.quotes.push(KOS.mediadb.normQuote({ text: qText.value.trim(), context: qCtx.value.trim() }));
          render();
        } })
      ]));
    }
    render();
    return wrap;
  }

  function calField(label, input) {
    return el("label", { class: "k-field", "data-ui": "cal.field ui.field" }, [el("span", { class: "k-field-label", text: label }), input]);
  }
  function splitList(v) {
    return v.split(",").map(function (s) { return s.trim(); }).filter(Boolean);
  }

  /* the overlay every Matrix modal starts from. openDialog owns Escape,
     focus and the scroll lock (invariant 49); onClose (optional) runs
     first, for teardown like stopping the barcode scanner's camera.
     overlay.close is the one close path. */
  function modalOverlay(onClose) {
    var overlay = el("div", { class: "k-dialog-overlay", "data-ui": "ui.dialog-overlay" });
    overlay.close = function () {
      if (onClose) onClose();
      overlay.remove();
    };
    return overlay;
  }
  /* a titled dialog box on that overlay */
  function dialogBox(overlay, hook, title, sub, body, foot, cls) {
    overlay.appendChild(el("div", { class: "k-dialog" + (cls ? " " + cls : ""), "data-ui": "ui.dialog" + (hook ? " " + hook : "") }, [
      el("div", { class: "k-dialog-head", "data-ui": "ui.dialog-head" }, [
        el("div", { class: "k-medit-heading" }, [
          el("h2", { class: "k-dialog-title", "data-ui": "ui.dialog-title", text: title }),
          sub ? el("span", { class: "k-muted", text: sub }) : null
        ].filter(Boolean)),
        el("button", { type: "button", class: "k-iconbtn k-iconbtn--sm", text: "✕", "aria-label": "Close", onclick: function () { overlay.close(); } })
      ]),
      body,
      foot || null
    ].filter(Boolean)));
    return overlay;
  }

  /* the editor's working copy: a NORMALISED deep clone (id preserved), or
     a normalised blank of the module */
  function editDraft(entry, module) {
    var e = entry ? KOS.mediadb.normalise(JSON.parse(JSON.stringify(entry)))
                  : KOS.mediadb.normalise({ module: module });
    if (entry && entry.id != null) e.id = entry.id;
    return e;
  }

  /* the record drawer (frame 11c, the template for every medium — review
     B). A record opens on a banner (its cover over a wash of itself, the
     facts as chips, the title and the other spelling), an action row (the
     everyday +1, the Favourite toggle, where the record syncs from), then
     TABS: the editor's sections grouped by subject, one group showing at
     a time, and Delete kept apart from Cancel/Save. opts:
       { isNew, label, subtitle, className, hook, form: node[], onSave,
         onDelete (null hides it), focus,
         entry (the draft — the banner reads it), chips: [text], altTitle,
         bump: { input, unit, max } (+1 steps that field), fav (the
         favourite checkbox — the toggle drives it), tabs: [{ label, ids }] }
     The dialog keeps its accessible name ("Edit — Anime"), the banner
     shows the record's own title. Returns the overlay. */
  var TAB_OF = { progress: 0, dates: 0, structure: 0, ownership: 1, highlights: 1, personal: 2, taxonomy: 2, lists: 2, notes: 2, identity: 3, artwork: 3 };
  var TAB_NAME = ["State", "Shelf", "Your layer", "Record"];
  function syncLine(e) {
    var who = e.syncSource === "anilist" ? "AniList" : e.syncSource === "vndb" ? "VNDB" : null;
    if (!who) return e.syncSource === "import" ? "Imported" : "Local record";
    if (!e.lastSyncedAt) return "Linked to " + who;
    var m = Math.max(0, Math.round((Date.now() - e.lastSyncedAt) / 60000));
    return "Synced with " + who + " " + (m < 1 ? "just now" : m < 60 ? m + "m ago" : m < 1440 ? Math.round(m / 60) + "h ago" : Math.round(m / 1440) + "d ago");
  }
  function editorTabs(form, groups) {
    var secs = form.filter(function (n) { return n && n.getAttribute && n.getAttribute("data-edit-section"); });
    var loose = form.filter(function (n) { return n && secs.indexOf(n) === -1; });
    if (!groups) {
      var by = {};
      secs.forEach(function (sec) {
        var t = TAB_OF[sec.getAttribute("data-edit-section")];
        if (t == null) t = 2;
        (by[t] = by[t] || []).push(sec.getAttribute("data-edit-section"));
      });
      groups = Object.keys(by).sort().map(function (t) { return { label: TAB_NAME[t], ids: by[t] }; });
    }
    var panels = [], tabItems = [];
    var wrap = el("div", { class: "k-medit-tabbed" });
    groups.forEach(function (g, gi) {
      var mine = secs.filter(function (sec) { return g.ids.indexOf(sec.getAttribute("data-edit-section")) !== -1; });
      if (!mine.length) return;
      var panel = el("div", { class: "k-medit-panel", role: "tabpanel", "data-ui": "vault.editor-panel", "aria-label": g.label }, mine);
      if (mine.length === 1) KOS.ui.state(panel, "single", true);
      panels.push(panel);
      tabItems.push({ label: g.label, hook: "vault.editor-tab", onSelect: function () { show(panels.indexOf(panel)); } });
    });
    /* a section no group claimed still has a home: the last tab */
    secs.forEach(function (sec) {
      if (!panels.some(function (p) { return p.contains(sec); }) && panels.length) panels[panels.length - 1].appendChild(sec);
    });
    var bar = KOS.ui.tabs(tabItems.map(function (t, i) { t.active = i === 0; return t; }), { label: "Record sections", className: "k-medit-tabs" });
    var scrollerWrap = KOS.ui.scroller(bar, { keepRole: true, label: "Record sections", className: "k-medit-tabs-scroll" });
    function show(i) {
      panels.forEach(function (p, j) { p.hidden = j !== i; });
      var tabsNow = bar.querySelectorAll("[role='tab']");
      Array.prototype.forEach.call(tabsNow, function (t, j) {
        t.setAttribute("aria-selected", String(j === i));
        KOS.ui.state(t, "active", j === i);
      });
      var activeTab = tabsNow[i];
      if (activeTab && activeTab.isConnected && activeTab.scrollIntoView) {
        activeTab.scrollIntoView({ block: "nearest", inline: "nearest", behavior: KOS.ui.scrollBehavior ? KOS.ui.scrollBehavior() : "auto" });
      }
    }
    panels.forEach(function (p) { wrap.appendChild(p); });
    loose.forEach(function (n) { wrap.appendChild(n); });
    show(0);
    /* the tab holding a section, for callers that open on it or rename it */
    function indexOf(sectionId) {
      for (var i = 0; i < panels.length; i++) if (panels[i].querySelector("[data-edit-section='" + sectionId + "']")) return i;
      return -1;
    }
    function rename(sectionId, text) {
      var i = indexOf(sectionId), t = bar.querySelectorAll("[role='tab']")[i];
      if (t) { t.textContent = text; panels[i].setAttribute("aria-label", text); }
    }
    /* a tab with nothing to show yet (a VN's Route or Chapter): hidden,
       and back in sight the moment there is; hiding the open one opens
       the tab before it */
    function setHidden(sectionId, hide) {
      var i = indexOf(sectionId), t = bar.querySelectorAll("[role='tab']")[i];
      if (!t) return;
      t.hidden = !!hide;
      if (hide && !panels[i].hidden) show(Math.max(0, i - 1));
    }
    return { bar: tabItems.length > 1 ? scrollerWrap : null, body: wrap, show: show, panels: panels, indexOf: indexOf, rename: rename, setHidden: setHidden };
  }
  function editorBanner(opts, overlay) {
    var e = opts.entry;
    var bg = (e.extra && e.extra.bannerImage) || e.coverUrl;
    var kanji = (KOS.media.module(e.module) || {}).kanji || "";
    var cover = el("span", { class: "k-medit-art" });
    if (e.coverUrl) {
      var cImg = KOS.imageCrop.image(e.coverUrl, { alt: "" }, e.coverCrop);
      cover.appendChild(cImg);
      attachKanjiFallback(cover, cImg, kanji);
    } else {
      cover.setAttribute("aria-hidden", "true");
      cover.textContent = kanji;
    }
    var wash = el("div", { class: "k-medit-wash", "aria-hidden": "true" });
    if (bg) {
      var wImg = KOS.imageCrop.image(bg, { alt: "" }, null);
      wImg.addEventListener("error", function () { if (wImg.parentNode) wImg.parentNode.removeChild(wImg); });
      wash.appendChild(wImg);
    }
    return el("div", { class: "k-medit-banner", "data-ui": "vault.editor-banner" }, [
      wash,
      el("button", { type: "button", class: "k-iconbtn k-iconbtn--sm k-medit-close", text: "✕", "aria-label": "Close", onclick: function () { overlay.close(); } }),
      cover,
      el("div", { class: "k-medit-id" }, [
        (opts.chips || []).filter(Boolean).length ? el("div", { class: "k-cluster k-medit-chips" }, opts.chips.filter(Boolean).map(function (c) {
          return el("span", { class: "k-chip", text: c });
        })) : null,
        el("h2", { class: "k-medit-title", "data-ui": "ui.dialog-title", text: e.title || opts.label }),
        opts.altTitle && opts.altTitle !== e.title ? el("p", { class: "k-medit-alt", text: opts.altTitle }) : null
      ].filter(Boolean))
    ]);
  }
  function editorActions(opts, overlay) {
    var out = [];
    /* bump: { input, unit, max } steps a number field; { run, label }
       does its own step (a VN's next route) — label() null means done */
    var b = opts.bump;
    if (b && (b.input || b.run)) {
      var isCompleted = function () { return (b.statusSel ? b.statusSel.value : (opts.entry && opts.entry.status)) === "completed"; };
      var bumpBtn = el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "vault.editor-bump" });
      var paint = function () {
        if (isCompleted()) {
          bumpBtn.hidden = true;
          bumpBtn.disabled = true;
          return;
        }
        bumpBtn.hidden = false;
        var n = b.input ? (parseInt(b.input.value, 10) || 0) + 1 : null;
        var capped = b.max != null && n > b.max;
        var text = capped ? "All " + b.max + " logged" : b.label ? b.label(n) : "+1 · Log " + b.unit + " " + n;
        bumpBtn.textContent = text || "All done";
        bumpBtn.disabled = capped || !text;
      };
      bumpBtn.addEventListener("click", function () {
        if (isCompleted()) return;
        if (b.run) b.run();
        else {
          b.input.value = String((parseInt(b.input.value, 10) || 0) + 1);
          b.input.dispatchEvent(new Event("input", { bubbles: true }));
        }
        paint();
      });
      if (b.input) b.input.addEventListener("input", paint);
      if (b.statusSel) b.statusSel.addEventListener("change", paint);
      paint();
      out.push(bumpBtn);
    }
    if (opts.fav) {
      var fav = opts.fav;
      var favBtn = el("button", { type: "button", class: "k-btn k-medit-fav", "data-ui": "vault.editor-fav", "aria-pressed": String(!!fav.checked), text: "♥ Favourite",
        onclick: function () {
          fav.checked = !fav.checked;
          fav.dispatchEvent(new Event("change", { bubbles: true }));
          favBtn.setAttribute("aria-pressed", String(fav.checked));
        } });
      out.push(favBtn);
    }
    /* a medium may put its score beside Favourite (Books, review B) */
    if (opts.score) out.push(opts.score);
    /* where you watch it, and the title's own pages (collection#1, #2) */
    if (KOS.watchLink) out.push(KOS.watchLink.row(opts.entry));
    if (opts.entry && opts.entry.id != null) {
      out.push(el("button", { type: "button", class: "k-btn k-btn--quiet k-btn--sm", "data-ui": "vault.make-goal", text: "Make this a goal", onclick: function () {
        var e = opts.entry;
        var hasTotal = !!(e.progress && e.progress.total);
        if (overlay && overlay.close) overlay.close();
        KOS.lazy.need("page-goals").then(function () {
          if (KOS.goalsUI && KOS.goalsUI.newGoal) KOS.goalsUI.newGoal({
            type: hasTotal ? "finish-series" : "specific-title",
            title: "Finish " + e.title,
            linkedEntryId: e.id,
            target: hasTotal ? e.progress.total : 1
          });
        });
      } }));
    }
    return el("div", { class: "k-medit-actions" }, [
      el("div", { class: "k-cluster" }, out),
      el("span", { class: "k-medit-sync", "data-ui": "vault.editor-sync", "data-state": /^Synced|^Linked/.test(syncLine(opts.entry)) ? "linked" : null, text: syncLine(opts.entry) })
    ]);
  }
  function editorModal(opts) {
    var overlay = modalOverlay();
    KOS.ui.state(overlay, "drawer", true);
    /* the watch link's field joins the Shelf (or Your layer) of every vault */
    var watchField = null;
    if (KOS.watchLink && opts.entry) {
      var targets = opts.entry.module === "books" ? ["ownership"] : ["personal", "taxonomy"];
      var home = targets.map(function (id) {
        return opts.form.filter(function (n) { return n && n.getAttribute && n.getAttribute("data-edit-section") === id; })[0];
      }).filter(Boolean)[0];
      var grid = home && (home.querySelector("[data-ui~='vault.editor-grid']") || home.querySelector("[data-ui~='vault.editor-body']"));
      if (grid) {
        var note = grid.querySelector("textarea[data-ui~='ui.note-area']");
        var noteField = note && note.closest("[data-ui~='ui.field']");
        watchField = KOS.watchLink.field(opts.entry);
        if (noteField && noteField.parentNode === grid) grid.insertBefore(watchField, noteField);
        else grid.appendChild(watchField);
      }
    }
    var tabs = editorTabs(opts.form, opts.tabs);
    var name = (opts.isNew ? "Add to " : "Edit — ") + opts.label;
    var head = opts.entry && !opts.isNew
      ? el("div", { class: "k-medit-top" }, [editorBanner(opts, overlay), editorActions(opts, overlay), tabs.bar].filter(Boolean))
      : el("div", { class: "k-medit-top" }, [
          el("div", { class: "k-dialog-head", "data-ui": "ui.dialog-head" }, [
            el("div", { class: "k-medit-heading" }, [
              el("span", { class: "k-kicker", text: opts.isNew ? "New collection record" : "Collection record" }),
              el("h2", { class: "k-dialog-title", "data-ui": "ui.dialog-title", text: name }),
              opts.subtitle ? el("span", { class: "k-muted", text: opts.subtitle }) : null
            ].filter(Boolean)),
            el("button", { type: "button", class: "k-iconbtn k-iconbtn--sm", text: "✕", "aria-label": "Close", onclick: function () { overlay.close(); } })
          ]),
          tabs.bar
        ].filter(Boolean));
    var box = el("div", { class: "k-dialog k-medit" + (opts.className ? " " + opts.className : ""), "data-ui": "ui.dialog vault.dialog vault.editor" + (opts.hook ? " " + opts.hook : ""),
      "aria-label": name }, [
      head,
      el("div", { class: "k-dialog-body k-medit-form", "data-ui": "ui.form" }, [tabs.body]),
      el("div", { class: "k-dialog-foot k-medit-foot" }, [
        el("div", { class: "k-cluster", "data-ui": "vault.delete-actions" }, [
          !opts.isNew && opts.onDelete ? el("button", { type: "button", class: "k-btn k-btn--danger", "data-intent": "danger", text: "Delete record", onclick: opts.onDelete }) : null
        ].filter(Boolean)),
        el("div", { class: "k-cluster", "data-ui": "vault.save-actions" }, [
          el("button", { type: "button", class: "k-btn", text: "Cancel", onclick: function () { overlay.close(); } }),
          el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", text: opts.isNew ? "Add to collection" : "Save", onclick: function () {
            if (watchField && !watchField.valid()) {
              tabs.panels.forEach(function (p, i) { if (p.contains(watchField)) tabs.show(i); });
              watchField.focus();
              KOS.ui.toast("Check the link address.", true);
              return;
            }
            if (opts.onSave) opts.onSave();
          } })
        ])
      ])
    ]);
    if (opts.entry) box.style.setProperty("--vh-accent", "var(--" + ({ game: "games" }[opts.entry.module] || opts.entry.module) + ")");
    overlay.appendChild(box);
    overlay.showTab = tabs.show;
    overlay.showSection = function (id) { var i = tabs.indexOf(id); if (i !== -1) tabs.show(i); };
    overlay.renameTab = tabs.rename;
    overlay.setTabHidden = tabs.setHidden;
    KOS.ui.openDialog(overlay);
    /* focus lands in the tab that holds it */
    if (opts.focus) {
      tabs.panels.forEach(function (p, i) { if (p.contains(opts.focus)) tabs.show(i); });
      opts.focus.focus();
    }
    return overlay;
  }

  /* the shared save tail: put → ONE deliberate activity log ("added" for
     new entries, else the module's own precedence via ctx.activity(rec) —
     null means just a "Saved." toast) → push when the remote-mapped state
     moved (a no-op for never-eligible modules like games) → close. */
  function saveEntry(e, ctx) {
    KOS.mediadb.put(e, function (err, rec) {
      if (err) { failToast("save this entry", err); return; }
      var action = ctx.isNew ? "added" : (ctx.activity ? ctx.activity(rec) : null);
      if (action) KOS.media.logActivity(rec, action);
      else KOS.ui.toast("Saved.");
      if (KOS.mediapush.snapshot(rec) !== ctx.pushBefore) KOS.mediapush.schedule(rec);
      ctx.close();
      ctx.onSaved && ctx.onSaved(rec);
    });
  }

  /* ================= per-card affordances ================= */
  /* inline quick-edit (Build 3d): status + score editable straight on a
     vault card. Status changes log a session ("status", same as the
     editors); score-only changes just save+push. */
  function quickSave(e, rerender) {
    var before = KOS.mediapush.snapshot(e);
    return function saved(action) {
      KOS.mediadb.put(e, function (err, rec) {
        if (err) { failToast("save this change", err); return; }
        if (action) KOS.media.logActivity(rec, action);
        if (KOS.mediapush.snapshot(rec) !== before) KOS.mediapush.schedule(rec);
        rerender && rerender(rec);
      });
    };
  }
  /* the status half — the grid card's hover row holds this beside "+1",
     with the score in the cover's top-left corner (quickScore) */
  function quickStatus(e, rerender) {
    var saved = quickSave(e, rerender);
    var sel = el("select", { class: "k-mqsel", "data-ui": "ui.status-select vault.qsel", "aria-label": "Status",
      title: "Change status — " + (e.module === "game"
        ? "saved locally (games have no live sync)"
        : "pushes to " + (e.module === "vn" ? "VNDB" : "AniList") + " when this entry is synced") },
      Object.keys(KOS.media.STATUS_LABEL).map(function (s) {
        return el("option", { value: s, text: KOS.media.STATUS_LABEL[s] });
      }));
    sel.value = e.status;
    sel.addEventListener("click", function (ev) { ev.stopPropagation(); });
    sel.addEventListener("change", function (ev) {
      ev.stopPropagation();
      e.status = sel.value;
      var today = KOS.srs.todayISO();
      if (e.status === "inProgress" && !e.dates.started) e.dates.started = today;
      if (e.status === "completed" && !e.dates.finished) e.dates.finished = today;
      saved("status");
    });
    return sel;
  }
  /* the score half: a number field that saves on change (and pushes when
     the entry is synced). opts.corner marks the grid card's top-left pill */
  function quickScore(e, rerender, opts) {
    var saved = quickSave(e, rerender);
    var corner = opts && opts.corner;
    var score = el("input", { type: "number", class: corner ? "k-mscore" : "k-input k-mqscore",
      "data-ui": "ui.quick-add vault.quick-score" + (corner ? " vault.score-corner" : ""),
      min: "0", max: "10", step: "0.5", value: e.score ? String(e.score) : "", placeholder: "★",
      title: "Score out of 10", "aria-label": "Score out of 10" });
    score.addEventListener("click", function (ev) { ev.stopPropagation(); });
    score.addEventListener("keydown", function (ev) { ev.stopPropagation(); });
    score.addEventListener("change", function (ev) {
      ev.stopPropagation();
      e.score = Math.max(0, Math.min(10, parseFloat(score.value) || 0));
      saved(null);
    });
    return score;
  }
  function quickEdit(e, rerender) {
    return el("span", { class: "k-cluster k-mquick" }, [quickStatus(e, rerender), quickScore(e, rerender)]);
  }
  /* the grid card's hover row: status + "+1" on one line, nothing else —
     onBump null (not in progress) leaves the status alone on the row */
  function quickRow(e, rerender, opts) {
    opts = opts || {};
    return el("div", { class: "k-mquickrow", "data-ui": "vault.quickrow" }, [
      quickStatus(e, rerender),
      opts.onBump ? el("button", { type: "button", class: "k-mplus", "data-ui": "vault.plus", text: "+1 " + (opts.unit || ""),
        title: opts.title || "Log the next one", onclick: function (ev) {
          ev.stopPropagation();
          bumping = ev.currentTarget.closest ? ev.currentTarget.closest("[data-ui~='vault.card'], [data-ui~='vault.row']") : null;
          opts.onBump();
        } }) : null,
      KOS.watchLink ? KOS.watchLink.link(e, { size: "sm" }) : null
    ].filter(Boolean));
  }

  /* ================= the overlay card (frame 11b) =================
     Everything sits on the cover: the score top-left, ♥ top-right, the
     title, any chips and the progress over a bottom gradient, the bar on
     the bottom edge. The status select and +1 appear on hover (and on
     focus-within), nothing below the card.

     The card is NOT a button (Phase F): it holds the favourite, a select
     and +1. It keeps a pointer shortcut; the TITLE is the real control.

     opts: { hook (extra data-ui), kanji, chips: [node], prog, onBump,
             unit, bumpTitle, open, onFav, noScore, extra: [node] }     */
  function card(e, rerender, opts) {
    opts = opts || {};
    var node = el("div", { class: "k-mcard", "data-ui": "vault.card" + (opts.hook ? " " + opts.hook : ""),
      "data-status": e.status,
      onclick: function () { opts.open && opts.open(); }
    }, [
      cover(e, opts.kanji),
      opts.noScore ? null : quickScore(e, rerender, { corner: true }),
      favButton(e, opts.onFav),
      el("div", { class: "k-mcard-body", "data-ui": "vault.card-body" }, [
        el("button", { type: "button", class: "k-mcard-title", "data-ui": "vault.title", title: e.title, text: e.title,
          onclick: function (ev) { ev.stopPropagation(); opts.open && opts.open(); } }),
        el("div", { class: "k-mcard-meta" }, (opts.chips || []).filter(Boolean).concat([
          opts.prog ? el("span", { class: "k-mcard-prog k-mono", "data-ui": "vault.card-progress", text: opts.prog }) : null,
          pushChip(e, rerender)
        ]).concat(opts.extra || []).filter(Boolean)),
        quickRow(e, rerender, { unit: opts.unit, title: opts.bumpTitle, onBump: opts.onBump })
      ])
    ].filter(Boolean));
    var track = KOS.media.progressBar(e);
    if (track) node.appendChild(track);
    if (e.favourite) KOS.ui.state(node, "fav", true);
    return node;
  }
  function favButton(e, onFav) {
    function syncFav(btn, cardNode, on) {
      btn.setAttribute("aria-pressed", String(!!on));
      btn.setAttribute("aria-label", on ? "Remove " + e.title + " from favourites" : "Favourite " + e.title);
      KOS.ui.state(btn, "on", !!on);
      if (cardNode) KOS.ui.state(cardNode, "fav", !!on);
    }
    var b = el("button", { type: "button", class: "k-mfav", title: "Favourite — appears in the Shrine",
      "aria-label": e.favourite ? "Remove " + e.title + " from favourites" : "Favourite " + e.title,
      "aria-pressed": String(!!e.favourite), text: "♥", onclick: function (ev) {
        ev.stopPropagation();
        var cardNode = b.closest ? b.closest("[data-ui~='vault.card']") : null;
        e.favourite = !e.favourite;
        var nowFav = !!e.favourite;
        syncFav(b, cardNode, nowFav);
        if (onFav) onFav(e); else KOS.mediadb.put(e, function () {});
        KOS.ui.toast(nowFav ? "Added “" + e.title + "” to the Shrine." : "Removed “" + e.title + "” from the Shrine.", false, {
          label: "Undo",
          run: function () {
            e.favourite = !nowFav;
            syncFav(b, cardNode, e.favourite);
            if (onFav) onFav(e); else KOS.mediadb.put(e, function () {});
          }
        });
      } });
    if (e.favourite) KOS.ui.state(b, "on", true);
    return b;
  }
  /* an overlay chip in the card's own voice (airing, format, tier…) */
  function chip(text, tone, attrs) {
    return el("span", Object.assign({ class: "k-mchip", "data-tone": tone || null, text: text }, attrs || {}));
  }

  /* ================= the list table (frame 11f) =================
     Every vault's list is one table: cover, title (with its sub-line),
     status, the vault's three own columns, score, and the everyday +1.
     Each cell sits in a fixed column, so nothing shifts when a value is
     missing — an empty cell reads "—". The row holds a select, a score
     field and "+1", so it cannot be a button; the TITLE is the control.

     opts: { subline|genres, cols: [3 × node|text], onBump, unit, open,
             hook, chips: [node] (beside the title) } */
  function listHead(cols) {
    var cls = ["k-mrow-hcover", "k-mrow-hmain", "k-mrow-status", "k-mrow-c1", "k-mrow-c2", "k-mrow-c3", "k-mrow-score", "k-mrow-act"];
    return el("div", { class: "k-mrow k-mrow--head", "data-ui": "vault.list-head", "aria-hidden": "true" },
      ["", "Title", "Status"].concat(cols.slice(0, 3)).concat(["Score", ""]).map(function (t, i) {
        return el("span", { class: "k-mrow-h " + cls[i], text: t });
      }));
  }
  function cell(v, cls) {
    var c = "k-mrow-c " + cls;
    if (v == null || v === "") {
      var none = el("span", { class: c, text: "—" });
      KOS.ui.state(none, "empty", true);
      return none;
    }
    return typeof v === "object" ? el("span", { class: c }, [v]) : el("span", { class: c, title: String(v), text: String(v) });
  }
  function listRow(e, mod, rerender, opts) {
    opts = opts || {};
    var thumb = el("span", { class: "k-mrow-cover" });
    if (e.coverUrl) {
      var tImg = KOS.imageCrop.image(e.coverUrl, { alt: "", loading: "lazy" }, e.coverCrop);
      thumb.appendChild(tImg);
      attachKanjiFallback(thumb, tImg, mod.kanji);
    } else {
      thumb.setAttribute("data-ui", "vault.cover-placeholder");
      thumb.setAttribute("aria-hidden", "true");
      thumb.textContent = mod.kanji;
    }
    var main = el("div", { class: "k-mrow-main" }, [
      el("span", { class: "k-mrow-tline" }, [
        e.favourite ? el("span", { class: "k-mrow-fav", title: "Favourite", "aria-label": "Favourite", text: "♥" }) : null,
        el("button", { type: "button", class: "k-mrow-title", "data-ui": "vault.title", text: e.title, title: e.title,
          onclick: function (ev) { ev.stopPropagation(); opts.open(); } }),
        pushChip(e, rerender)
      ].concat((opts.chips || []).filter(Boolean)).filter(Boolean)),
      typeof opts.subline === "object" && opts.subline ? el("span", { class: "k-mrow-sub" }, [opts.subline])
        : (opts.genres || opts.subline) ? el("span", { class: "k-mrow-sub", text: opts.subline || opts.genres }) : null
    ].filter(Boolean));
    var cols = (opts.cols || []).slice(0, 3);
    while (cols.length < 3) cols.push(null);
    var row = el("div", { class: "k-mrow", "data-ui": "vault.row" + (opts.hook ? " " + opts.hook : ""), "data-status": e.status, onclick: opts.open }, [
      thumb, main,
      el("span", { class: "k-mrow-c k-mrow-status" }, [quickStatus(e, rerender)]),
      cell(cols[0], "k-mrow-c1"), cell(cols[1], "k-mrow-c2"), cell(cols[2], "k-mrow-c3"),
      el("span", { class: "k-mrow-c k-mrow-score" }, [quickScore(e, rerender)]),
      el("span", { class: "k-mrow-c k-mrow-act" }, [
        opts.onBump ? el("button", { type: "button", class: "k-mplus", "data-ui": "vault.plus", text: "+1" + (opts.unit ? " " + opts.unit : ""),
          title: opts.bumpTitle || "Log the next one",
          onclick: function (ev) { ev.stopPropagation(); bumping = ev.currentTarget.closest ? ev.currentTarget.closest("[data-ui~='vault.card'], [data-ui~='vault.row']") : null; opts.onBump(); } }) : null,
        KOS.watchLink ? KOS.watchLink.link(e, { size: "sm" }) : null
      ].filter(Boolean))
    ]);
    return row;
  }

  /* the pending/failed push indicator + manual retry, per card */
  function pushChip(e, rerender) {
    if (e.push && e.push.state === "failed") {
      return el("button", { type: "button", class: "k-mchip k-mchip--btn", "data-tone": "crimson", "data-ui": "vault.push-fail", text: "⚠ sync",
        title: (e.push.error || "Push failed.") + " — click to retry",
        "aria-label": "Sync failed — retry", onclick: function (ev) {
          ev.stopPropagation();
          KOS.ui.toast("Retrying the push…");
          KOS.mediapush.flush(e.id);
          setTimeout(function () { rerender && rerender(); }, 400);
        } });
    }
    if (KOS.mediapush.isPending(e.id)) {
      return el("span", { class: "k-mchip", "data-ui": "vault.push-pending", title: "Syncing to " +
        (e.module === "vn" ? "VNDB" : "AniList") + "…", text: "⇅" });
    }
    return null;
  }

  /* the shared delete tail — every editor's Delete button */
  /* CL-25: the confirm names a Wishlist purchase that points here, and the
     toast offers Undo: the row (with its whole personal layer) comes back
     under its own id, so a Wishlist link to it works again */
  function deleteEntry(e, confirmMsg, close, onSaved) {
    var wl = KOS.wishlist && KOS.wishlist.forEntry ? KOS.wishlist.forEntry(e.id) : [];
    var body = confirmMsg + (wl.length ? " " + (wl.length === 1 ? "A Wishlist item links to it (“" + wl[0].title + "”); its link is cleared." : wl.length + " Wishlist items link to it; their links are cleared.") : "");
    KOS.mediadb.get(e.id, function (gErr, stored) {
      var copy = JSON.parse(JSON.stringify(stored || e));
      KOS.ui.confirm({ title: "Delete this entry?", body: body, danger: true, confirm: "Delete" }, function () {
        KOS.mediadb.remove(e.id, function (err) {
          if (err) { failToast("delete this entry", err); return; }
          var unlinked = wl.map(function (it) { return it.id; });
          unlinked.forEach(function (id) { KOS.wishlist.update(id, { linkedEntryId: null }); });
          KOS.ui.toast("Deleted “" + (copy.title || "the entry") + "”.", false, { label: "Undo", run: function () {
            KOS.mediadb.restoreDeleted(copy, function (rErr) {
              if (rErr) { failToast("bring it back", rErr); return; }
              unlinked.forEach(function (id) { KOS.wishlist.update(id, { linkedEntryId: copy.id }); });
              KOS.ui.toast("“" + (copy.title || "The entry") + "” is back.");
              if (KOS.rerender) KOS.rerender();
            });
          } });
          close();
          onSaved && onSaved(null);
        });
      });
    });
  }

  /* ================= the vault hero (Build 4.0 / frame 11b) =================
     One user-selectable spotlight PER MODULE, carried by a genuine banner
     image — AniList's bannerImage where synced, a user-uploaded wide image
     otherwise. Selection + upload live in the media kv store
     ("hero.<module>"), NOT on the entry (invariant 30), and follow you to
     your other devices (KOS.visualPicks, invariant 30a).
     Network discipline: the ONLY fetch is the read-only AniList banner
     lookup, and only for syncSource:"anilist" entries missing one. Games
     and VN entries never trigger network from here (invariants #12/#20). */
  function heroKey(modId) { return "hero." + modId; }

  /* the spotlight picker: search-as-you-type over the module's vault */
  function heroPicker(modId, kanji, onPick) {
    var overlay = modalOverlay();
    var input = el("input", { type: "search", class: "k-input", "data-ui": "msearch.input", placeholder: "Search your vault…", "aria-label": "Search your vault" });
    var list = el("div", { class: "k-mpick" });
    function run() {
      KOS.mediadb.query({ module: modId, search: input.value.trim() || undefined, sort: "updated" }, function (err, rows) {
        if (err) return;
        list.innerHTML = "";
        rows.slice(0, 40).forEach(function (e) {
          list.appendChild(el("button", { type: "button", class: "k-mpick-row", "data-ui": "msearch.row",
            onclick: function () { overlay.close(); onPick(e); } }, [
            e.coverUrl ? el("span", { class: "k-mrow-cover" }, [KOS.imageCrop.image(e.coverUrl, { alt: "" }, e.coverCrop)])
                       : el("span", { class: "k-mrow-cover", "aria-hidden": "true", text: kanji }),
            el("span", { class: "k-mrow-main" }, [
              el("b", { class: "k-mrow-title", text: e.title }),
              el("span", { class: "k-mrow-sub", text: KOS.media.STATUS_LABEL[e.status] })
            ])
          ]));
        });
        if (!rows.length) list.appendChild(el("p", { class: "k-muted", text: "Nothing in this vault yet." }));
      });
    }
    input.addEventListener("input", KOS.ui.debounce(run, 200));
    dialogBox(overlay, "msearch.dialog", "Choose the spotlight", null, el("div", { class: "k-dialog-body" }, [input, list]));
    KOS.ui.openDialog(overlay);
    input.focus();
    run();
    return overlay;
  }

  /* the one human sentence under the spotlight title — the entry's own
     unit, spelt out */
  var LONG_UNIT = { ep: "episodes", ch: "chapters", route: "routes", hr: "hours" };
  function heroLine(e, mod) {
    var cur = (e.progress && e.progress.current) || 0;
    var total = e.progress && e.progress.total;
    var unit = LONG_UNIT[e.progress && e.progress.unit] || mod.unitName || mod.unit || "units";
    if (e.progress && e.progress.unit === "%") {
      if (e.status === "completed") return "Finished" + (e.score ? " — you gave it ★ " + e.score + "." : ".");
      if (e.status === "inProgress") return cur ? cur + "% through" + (cur >= 90 ? " — nearly there." : ".") : "Just started.";
      if (e.status === "onHold") return "Resting at " + cur + "%.";
      if (e.status === "dropped") return "Set down at " + cur + "%.";
      return "Waiting on the shelf.";
    }
    if (e.module === "game") {
      if (e.status === "completed") return "Finished" + (e.score ? " — you gave it ★ " + e.score + "." : ".");
      if (e.playtimeHours) return e.playtimeHours + " hours in" + (e.status === "inProgress" ? " — the save file is waiting." : ".");
      return "Not started yet — it's on the pile.";
    }
    switch (e.status) {
      case "inProgress":
        if (total) {
          var left = Math.max(0, Math.round((total - cur) * 10) / 10);
          if (e.progress.estimate) return cur + " " + unit + " in — about " + left + " to go by VNDB's estimate.";
          if (left === 0) return "All " + total + " " + unit + " in — ready to mark it complete?";
          if (left === 1) return cur + " " + unit + " in — the last one is next.";
          return cur + " " + unit + " in — " + left + " to go.";
        }
        return cur ? cur + " " + unit + " so far." : "Just started.";
      case "completed": return "Finished" + (e.score ? " — you gave it ★ " + e.score + "." : ".");
      case "onHold": return "Resting at " + cur + (total ? " of " + total : "") + " " + unit + ".";
      case "dropped": return "Set down at " + cur + " " + unit + ".";
      default: return total ? total + " " + unit + ", ready when you are." : "Waiting on the shelf.";
    }
  }

  /* ---- the hero backdrop (audit VLT-4 / VLT-5 / U-14) ----
     ONE composition and a three-step fallback for its backdrop:
       1. a banner (uploaded, or AniList's — invariant #30 is untouched);
       2. the entry's OWN COVER, blown up and blurred behind the scrim;
       3. a deterministic wash in the module's accent, hue-shifted by title.
     Every step is followed by the same scrim, unconditionally, so hero
     text never depends on the artwork. Nothing here fetches. */
  /* a stable hue for a title — the same string always lands on the same
     colour, so a spotlight does not change character when you revisit it */
  /* the scrim every backdrop path ends with — banner, cover or wash */
  var HERO_SCRIM = "vault.hero-scrim";
  function titleHue(s) {
    var h = 0, str = String(s || "");
    for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 360;
    return h;
  }
  function heroBackdrop(hero, e, mod, banner, crop, modId) {
    hero.style.setProperty("--vh-accent", mod.accent || "var(--crimson)");
    hero.style.setProperty("--vh-hue", String(titleHue(e.title)));
    if (banner) {
      KOS.ui.state(hero, "has-banner", true);
      /* the banner goes through the one crop workflow (invariant 26c) */
      KOS.imageCrop.background(hero, banner, crop, { className: "k-vhero-art" });
    } else if (KOS.art && KOS.art.on() && KOS.art.pick("spot:" + modId)) {
      /* the vault's painting (34l): the reading lamp right of the cover,
         under the hero's own four-stop scrim */
      KOS.ui.state(hero, "vh-art", true);
      KOS.art.layer(hero, "spot:" + modId, { eager: true });
    } else {
      KOS.ui.state(hero, "vh-fallback", true);
      if (e.coverUrl) {
        KOS.ui.state(hero, "vh-fromcover", true);
        hero.appendChild(el("span", { class: "k-vhero-art", "data-ui": "vault.hero-art", "aria-hidden": "true" }, [
          KOS.imageCrop.image(e.coverUrl, { alt: "", loading: "lazy", decoding: "async" }, e.coverCrop)
        ]));
      } else {
        hero.appendChild(el("span", { class: "k-vhero-art", "data-ui": "vault.hero-art", "aria-hidden": "true" }));
      }
    }
    hero.appendChild(el("span", { class: "k-vhero-scrim", "data-ui": HERO_SCRIM, "aria-hidden": "true" }));
  }

  function heroCard(holder, modId, mod, rerender) {
    holder.innerHTML = "";
    KOS.mediadb.getKV(heroKey(modId), function (err, pref) {
      if (err) return;
      pref = pref || {};
      function renderWith(e) {
        if (!e) return;   // empty vault — no hero
        var remoteBanner = (e.extra && e.extra.bannerImage) || null;
        var banner = pref.banner || remoteBanner;
        var hero = el("section", { class: "k-vhero", "data-ui": "vault.hero", role: "region", "aria-label": "Spotlight" });
        heroBackdrop(hero, e, mod, banner, pref.crop, modId);

        function pickSpotlight() {
          heroPicker(modId, mod.kanji, function (picked) {
            KOS.visualPicks.set(heroKey(modId), { entryId: picked.id, banner: null, crop: null }, function () {
              /* synced AniList entries that predate the banner field:
                 one read-only lookup, saved into extra so it sticks */
              if (picked.syncSource === "anilist" && picked.externalIds && picked.externalIds.anilistId
                  && !(picked.extra && picked.extra.bannerImage)) {
                KOS.anilist.fetchBanner(picked.externalIds.anilistId, function (err2, url) {
                  if (!err2 && url) {
                    picked.extra = picked.extra || {};
                    picked.extra.bannerImage = url;
                    KOS.mediadb.put(picked, function () { rerender && rerender(); });
                    return;
                  }
                  rerender && rerender();
                });
              } else { rerender && rerender(); }
            });
          });
        }
        function editBanner() {
          KOS.imageCrop.open({
            title: "Position the spotlight banner",
            description: "This preview matches the shared Collection hero. Drag the focal point so it stays useful at narrower widths. With no banner the cover art is used instead.",
            source: banner || "", originalSource: remoteBanner,
            originalLabel: "Use title banner", crop: pref.crop,
            aspect: 3.2, allowUpload: !KOS.art || KOS.art.canUpload("vault"),
            fileOptions: { maxWidth: 1800, maxHeight: 1200, maxBytes: 520 * 1024, quality: 0.82 },
            removeLabel: remoteBanner ? "Use automatic banner" : "Use the cover art",
            onRemove: function () {
              KOS.visualPicks.set(heroKey(modId), { entryId: e.id, banner: null, crop: null }, function () {
                KOS.ui.toast(remoteBanner ? "Using the title banner." : "Using the cover art.");
                rerender && rerender();
              });
            },
            onSave: function (result) {
              var custom = remoteBanner && result.source === remoteBanner ? null : result.source;
              KOS.visualPicks.set(heroKey(modId), { entryId: e.id, banner: custom, crop: result.crop }, function () {
                KOS.ui.toast("Banner position saved.");
                rerender && rerender();
              });
            }
          });
        }

        var prog = KOS.media.progressText(e);
        var hCur = (e.progress && e.progress.current) || 0;
        var hTotal = e.progress && e.progress.total;
        var canComplete = e.status === "inProgress" && hTotal && hCur >= hTotal;
        var bump = null;
        if (!canComplete) {
          if (e.status === "inProgress" && e.module !== "game" && e.module !== "vn") {
            bump = { label: "▶ +1 " + mod.unit, run: function () { bumpUnit(e, "progress", function () { rerender && rerender(); }); } };
          } else if (e.module === "vn" && KOS.vn && KOS.vn.quickBump(e)) {
            var vb = KOS.vn.quickBump(e);
            bump = { label: "▶ +1 " + vb.unit, run: function () { vb.run(e, function () { rerender && rerender(); }); } };
          }
        }
        var menu = null;
        menu = addHook(KOS.ui.menu({ label: "Spotlight", className: "k-btn--quiet k-vhero-more",
          hint: "Choose what this hero shows, and the art behind it",
          items: [
            { label: "Choose a different title…", glyph: "☆", onSelect: function () { if (menu && document.body.contains(menu)) menu.focus({ preventScroll: true }); pickSpotlight(); } },
            { label: banner ? "Reposition the banner…" : "Add a banner image…", glyph: "✎",
              hint: banner ? null : "Without one, the cover art is used", onSelect: function () { if (menu && document.body.contains(menu)) menu.focus({ preventScroll: true }); editBanner(); } }
          ].concat(pref.kept ? [{ label: "Use this device's earlier picture", glyph: "↺", hint: "A choice on another device replaced it",
            onSelect: function () { KOS.visualPicks.useKept(heroKey(modId), function () { rerender && rerender(); }); } }] : []) }), "vault.hero-menu");
        menu.setAttribute("aria-label", "Spotlight");
        var body = el("div", { class: "k-vhero-body" }, [
          el("p", { class: "k-kicker k-vhero-kicker" }, [
            el("span", { text: "Spotlight " }),
            el("span", { class: "k-muted", text: "/ " + mod.label })
          ]),
          el("h2", { class: "k-vhero-title", "data-ui": "vault.hero-title", title: e.title, text: e.title }),
          el("p", { class: "k-vhero-line", text: heroLine(e, mod) }),
          el("div", { class: "k-cluster k-vhero-chips" }, [
            el("span", { class: "k-chip k-status-chip", "data-status": e.status, text: KOS.media.STATUS_LABEL[e.status] }),
            prog ? el("span", { class: "k-chip", text: prog }) : null,
            e.score ? el("span", { class: "k-chip", text: "★ " + e.score }) : null
          ].filter(Boolean)),
          KOS.media.progressBar(e, "k-vhero-bar"),
          el("div", { class: "k-cluster k-vhero-actions", "data-ui": "vault.hero-actions" }, [
            canComplete ? el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", "data-ui": "vault.hero-complete", text: "Mark complete", onclick: function () {
              e.status = "completed";
              e.dates = e.dates || {};
              e.dates.finished = e.dates.finished || KOS.srs.todayISO();
              KOS.mediadb.put(e, function (err2, rec) {
                if (err2) { failToast("mark it complete", err2); return; }
                KOS.media.logActivity(rec, "completed");
                if (e.module !== "game") KOS.mediapush.schedule(rec);
                KOS.ui.toast("Marked “" + rec.title + "” complete.");
                rerender && rerender();
              });
            } }) : null,
            bump ? el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", text: bump.label, onclick: bump.run }) : null,
            el("button", { type: "button", class: "k-btn k-vhero-open", text: "Open entry", onclick: function () {
              KOS.mediaEditor(e, function () { rerender && rerender(); });
            } }),
            KOS.watchLink ? KOS.watchLink.link(e) : null,
            menu
          ].filter(Boolean))
        ].filter(Boolean));

        /* the cover plate stands on every hero, banner or not — on the
           right, leaning a little (review A) */
        hero.appendChild(body);
        var hCover = el("span", { class: "k-vhero-cover" });
        if (e.coverUrl) {
          hCover.setAttribute("data-ui", "vault.hero-cover");
          var hcImg = KOS.imageCrop.image(e.coverUrl, { alt: "" }, e.coverCrop);
          hCover.appendChild(hcImg);
          attachKanjiFallback(hCover, hcImg, mod.kanji);
        } else {
          hCover.setAttribute("data-ui", "vault.hero-placeholder");
          hCover.setAttribute("aria-hidden", "true");
          hCover.textContent = mod.kanji;
        }
        hero.appendChild(hCover);
        holder.appendChild(hero);
      }
      if (pref.entryId != null) {
        KOS.mediadb.get(pref.entryId, function (err2, e) {
          if (!err2 && e && e.module === modId) { renderWith(e); return; }
          autoPick();
        });
      } else autoPick();
      function autoPick() {
        /* nothing chosen: spotlight the most recently updated in-progress
           entry, falling back to the most recent anything */
        KOS.mediadb.query({ module: modId, status: "inProgress", sort: "updated" }, function (err2, rows) {
          if (!err2 && rows && rows.length) { renderWith(rows[0]); return; }
          KOS.mediadb.query({ module: modId, sort: "updated" }, function (err3, all) {
            renderWith(!err3 && all && all.length ? all[0] : null);
          });
        });
      }
    });
  }


  /* ================= per-module statistics ================= */
  /* One dialog per vault: composition, taste and pace — donut, bars,
     horizontal bars and a trend line, all KOS.charts (invariant #27). */
  function monthKey(iso) { return iso ? iso.slice(0, 7) : null; }
  function statsModal(modId, mod) {
    KOS.mediadb.query({ module: modId }, function (err, rows) {
      if (err) { failToast("read the vault", err); return; }
      var overlay = modalOverlay();
      var body = el("div", { class: "k-dialog-body k-mstats" });

      /* headline band */
      var inProg = 0, completed = 0, scored = 0, scoreSum = 0, favs = 0, units = 0;
      rows.forEach(function (e) {
        if (e.status === "inProgress") inProg++;
        if (e.status === "completed") completed++;
        if (e.score) { scored++; scoreSum += e.score; }
        if (e.favourite) favs++;
        units += modId === "game" ? (e.playtimeHours || 0) : ((e.progress && e.progress.current) || 0);
      });
      /* review B, second pass: the figures are the Overview's one band,
         not a row of loose boxes; the charts sit in rows that fill —
         status across the whole row with its key beside the ring, scores
         beside genres, then the year of finishes and the year of logs */
      function cell(v, k) {
        return el("div", { class: "k-mx-fig" }, [el("dt", { text: k }), el("dd", { text: typeof v === "number" ? KOS.ui.num(v) : String(v) })]);
      }
      var extras = [];
      if (modId === "books") {
        var ownedVols = 0, ownedSeries = 0;
        rows.forEach(function (e) { var n = e.physical && e.physical.volumes ? e.physical.volumes.length : 0; ownedVols += n; if (n) ownedSeries++; });
        if (ownedVols) extras.push(cell(ownedVols, "Volumes on the shelf"), cell(ownedSeries, "Series owned"));
      }
      if (modId === "vn") {
        var rc = 0;
        rows.forEach(function (e) { rc += (e.routes || []).filter(function (r) { return r.cleared; }).length; });
        if (rc) extras.push(cell(rc, "Routes cleared"));
      }
      var qk = 0;
      rows.forEach(function (e) { qk += (e.quotes || []).length; });
      if (qk) extras.push(cell(qk, "Quotes kept"));
      var band = el("dl", { class: "k-mx-band k-mstat-band", "data-ui": "vault.stats-band" }, [
        cell(rows.length, "In the vault"),
        cell(inProg, modId === "books" ? "Reading" : modId === "anime" ? "Watching" : "Playing"),
        cell(completed, "Finished"),
        cell(modId === "game" ? Math.round(units) + " hr" : units, modId === "game" ? "Hours logged" : mod.unitName.charAt(0).toUpperCase() + mod.unitName.slice(1) + " logged"),
        cell(scored ? (scoreSum / scored).toFixed(1) : "—", "Mean score"),
        cell(favs, "In the Shrine")
      ].concat(extras));
      band.style.setProperty("--vh-accent", mod.accent);
      body.appendChild(band);

      var grid = el("div", { class: "k-mstats-grid k-mstats-grid--numbers" });
      body.appendChild(grid);
      function wide(card) { card.setAttribute("data-span", "wide"); return card; }

      /* 1 — composition: the ring and its key side by side, the whole row */
      var statusData = STATUSES.map(function (s) {
        return { label: KOS.media.STATUS_LABEL[s], value: rows.filter(function (e) { return e.status === s; }).length,
          color: "var(--st-" + s + ")" };
      });
      grid.appendChild(wide(KOS.charts.chartCard("By status", "the shape of the vault",
        KOS.charts.donutWithLegend(statusData, { centre: rows.length, centreSub: "titles" }))));

      /* 2 — score distribution beside the top genres, one row */
      var scores = [];
      for (var i = 1; i <= 10; i++) {
        scores.push({ label: String(i), value: rows.filter(function (e) { return Math.round(e.score) === i && e.score; }).length,
          color: i >= 8 ? "var(--gold)" : i >= 5 ? "var(--green)" : "var(--red)" });
      }
      var gCount = {};
      rows.forEach(function (e) { (e.genres || []).forEach(function (g) { gCount[g] = (gCount[g] || 0) + 1; }); });
      var gTop = Object.keys(gCount).map(function (g) { return { label: g, value: gCount[g] }; })
        .sort(function (a, b) { return b.value - a.value; }).slice(0, 8);
      var pair = [];
      if (scored) pair.push(KOS.charts.chartCard("Scores", "everything you have rated, out of 10",
        KOS.charts.barChart(scores, { width: 460, height: 268 }), { half: true }));
      if (gTop.length) pair.push(KOS.charts.chartCard("Genres & tags", "where your taste actually lives",
        KOS.charts.hbarChart(gTop, { color: mod.accent }), { half: true }));
      if (pair.length === 1) wide(pair[0]);
      pair.forEach(function (c) { grid.appendChild(c); });

      /* 3 — finishes over the last 12 months, the whole row */
      var months = [], now = new Date();
      for (var j = 11; j >= 0; j--) {
        var d = new Date(now.getFullYear(), now.getMonth() - j, 1);
        var key = d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2);
        months.push({ key: key, label: ["J","F","M","A","M","J","J","A","S","O","N","D"][d.getMonth()], value: 0 });
      }
      rows.forEach(function (e) {
        var mk = monthKey(e.dates && e.dates.finished);
        var hit = months.find(function (x) { return x.key === mk; });
        if (hit) hit.value++;
      });
      if (months.some(function (x) { return x.value; })) {
        grid.appendChild(wide(KOS.charts.chartCard("Finished, by month", "the last twelve months",
          KOS.charts.lineChart(months, { color: mod.accent, width: 960, height: 220 }))));
      }

      /* 4 — the activity heatmap: a year of logs, the whole row */
      var byDay = {}, total = 0;
      KOS.sessions.all().forEach(function (s) {
        if (s.type === "media" && s.metrics && s.metrics.module === modId) byDay[s.date] = (byDay[s.date] || 0) + 1;
      });
      var days = [];
      for (var h = 52 * 7 - 1; h >= 0; h--) {
        var dd = KOS.srs.addDays(KOS.srs.todayISO(), -h);
        var n = byDay[dd] || 0; total += n;
        days.push({ date: dd, value: n, hint: dd + ": " + n });
      }
      if (total) {
        var verb = modId === "books" ? "reading" : modId === "anime" ? "watch" : modId === "vn" ? "reading" : "play";
        grid.appendChild(wide(KOS.charts.chartCard("Activity", total + " " + verb + " logs · the last year",
          KOS.charts.heatmap(days, { color: mod.accent, cell: 14, gap: 4, fill: true }))));
      }

      /* 5 — module-specific extras */
      if (modId === "game") {
        var pCount = {};
        rows.forEach(function (e) { if (e.platform) pCount[e.platform] = (pCount[e.platform] || 0) + 1; });
        var pData = Object.keys(pCount).map(function (p) {
          return { label: KOS.media.PLATFORM_LABEL && KOS.media.PLATFORM_LABEL[p] || p, value: pCount[p] };
        }).sort(function (a, b) { return b.value - a.value; });
        if (pData.length) grid.appendChild(wide(KOS.charts.chartCard("Platforms", "where the hours went",
          KOS.charts.hbarChart(pData, { color: mod.accent }))));
      }

      dialogBox(overlay, "vault.stats", mod.label + " — the numbers", rows.length + (rows.length === 1 ? " entry" : " entries"), body, null, "k-mstats-dialog");
      KOS.ui.openDialog(overlay);
    });
  }

  /* ---------------- filter rail (Build 3k / frame 11b) ----------------
     Status + shared Custom Lists (the two axes every medium shares), each
     row with a live count. onChange() fires when the selection changes →
     the caller re-runs its query reading rail.status() / rail.customList().
     o.scope(): extra query terms the page always applies (Books' lens:
     owned volumes, or the AniList mirror), so a count is the number of
     titles that row shows (audit CL-09); the page calls reload() when it
     changes. */
  function filterRail(module, onChange, o) {
    o = o || {};
    var sel = { status: null, customList: null };
    var statusBox = el("div", { class: "k-mrail-group" });
    var listBox = el("div", { class: "k-mrail-group" });
    var root = el("nav", { class: "k-mrail", "data-ui": "vault.filter-rail", "aria-label": "Filters" }, [statusBox, listBox]);

    /* audit VLT-7: AniList custom lists whose names are pure decoration
       ("—— ☆ ——") keep their name exactly (it round-trips to AniList), but
       the row says what it is and how many titles are on it. */
    function isDecorative(name) {
      return !/[0-9A-Za-zÀ-ɏ぀-ヿ一-鿿]/.test(String(name || ""));
    }
    function rowBtn(label, active, count, onClick, opts) {
      opts = opts || {};
      var deco = !!opts.list && isDecorative(label);
      var b = el("button", {
        type: "button", class: "k-mrail-row", "data-status": opts.status || null,
        "aria-current": active ? "true" : null,
        title: deco ? "An imported list whose name is decoration: " + label : null,
        onclick: onClick
      }, [
        opts.status ? el("span", { class: "k-mrail-dot", "aria-hidden": "true" }) : null,
        el("span", { class: "k-mrail-lbl" }, deco
          ? [el("span", { class: "k-mono k-muted", text: label }), el("em", { text: " unnamed list" })]
          : [document.createTextNode(label)]),
        count != null ? el("span", { class: "k-mrail-n k-mono", text: String(count) }) : null
      ].filter(Boolean));
      if (active) KOS.ui.state(b, "active", true);
      if (deco) KOS.ui.state(b, "deco", true);
      return b;
    }
    function pick(what, val) {
      sel[what] = val;
      if (what === "status" && val) sel.customList = null;   // one primary axis at a time keeps counts honest
      if (what === "customList" && val) sel.status = null;
      render();
      onChange();
    }

    var counts = { status: {}, list: {}, total: 0 };
    function render() {
      statusBox.innerHTML = "";
      statusBox.appendChild(el("h2", { class: "k-kicker k-mrail-h", text: "Status" }));
      statusBox.appendChild(rowBtn("All", sel.status == null && sel.customList == null, counts.total, function () { pick("status", null); }));
      STATUSES.forEach(function (s) {
        statusBox.appendChild(rowBtn(KOS.media.STATUS_LABEL[s], sel.status === s, counts.status[s] || 0, function () { pick("status", s); }, { status: s }));
      });

      listBox.innerHTML = "";
      /* the Lists group folds away, per device (review A); a list that is
         the active filter keeps it open so the filter is never invisible */
      var ui = KOS.store.state.ui;
      var folded = !!(ui.hideLists && ui.hideLists[module]) && sel.customList == null;
      listBox.appendChild(el("h2", { class: "k-kicker k-mrail-h" }, [
        el("span", { text: "Lists" }),
        folded ? null : el("button", { type: "button", class: "k-link k-mrail-manage", title: "New / rename / delete lists", text: "Manage", onclick: function () { manageLists(module, reload); } }),
        el("button", { type: "button", class: "k-link k-mrail-fold", "data-ui": "vault.lists-fold", "aria-expanded": String(!folded),
          text: folded ? "Show" : "Hide", onclick: function () {
            ui.hideLists = ui.hideLists || {};
            ui.hideLists[module] = !folded;
            KOS.store.save();
            render();
          } })
      ].filter(Boolean)));
      if (folded) return;
      var names = Object.keys(counts.list);
      if (!names.length) {
        listBox.appendChild(el("p", { class: "k-mrail-empty", text: "No custom lists yet." }));
      } else {
        names.sort(function (a, b) { return a.toLowerCase() < b.toLowerCase() ? -1 : 1; }).forEach(function (n) {
          listBox.appendChild(rowBtn(n, sel.customList === n, counts.list[n], function () { pick("customList", sel.customList === n ? null : n); }, { list: true }));
        });
      }
      listBox.appendChild(el("button", { type: "button", class: "k-mrail-row k-mrail-new", text: "+ New list", onclick: function () { newList(module, reload); } }));
    }

    function reload() {
      KOS.media.customLists(module, function (e0, names) {
        var q = { module: module }, extra = o.scope ? o.scope() : null;
        if (extra) Object.keys(extra).forEach(function (k) { q[k] = extra[k]; });
        KOS.mediadb.query(q, function (err, rows) {
          counts = { status: {}, list: {}, total: (rows || []).length };
          (names || []).forEach(function (n) { counts.list[n] = 0; });
          (rows || []).forEach(function (e) {
            counts.status[e.status] = (counts.status[e.status] || 0) + 1;
            (e.customLists || []).forEach(function (n) { counts.list[n] = (counts.list[n] || 0) + 1; });
          });
          /* a filter whose list vanished falls back to All */
          if (sel.customList && counts.list[sel.customList] == null) { sel.customList = null; onChange(); }
          KOS.ui.state(root, "has-lists", Object.keys(counts.list).length > 0);
          KOS.ui.state(root, "empty-vault", counts.total === 0);
          render();
        });
      });
    }
    render();
    reload();
    return {
      root: root,
      status: function () { return sel.status; },
      customList: function () { return sel.customList; },
      hasLists: function () { return Object.keys(counts.list).length > 0; },
      clear: function () { sel.status = null; sel.customList = null; render(); },
      reload: reload
    };
  }

  function newList(module, done) {
    var overlay = modalOverlay();
    var nameIn = el("input", { type: "text", class: "k-input", "data-ui": "ui.quick-add", placeholder: "List name — e.g. “Comfort reads”, “100% club”", "aria-label": "List name" });
    function create() {
      var n = nameIn.value.trim();
      if (!n) { KOS.ui.toast("Give the list a name first.", true); return; }
      KOS.media.registerList(module, n, function () { overlay.close(); KOS.ui.toast("List created."); done && done(); });
    }
    nameIn.addEventListener("keydown", function (ev) { if (ev.key === "Enter") create(); });
    dialogBox(overlay, "cl.dialog", "New custom list", null,
      el("div", { class: "k-dialog-body", "data-ui": "ui.form" }, [field("Name", nameIn)]),
      el("div", { class: "k-dialog-foot" }, [
        el("button", { type: "button", class: "k-btn k-spacer", text: "Cancel", onclick: function () { overlay.close(); } }),
        el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", text: "Create", onclick: create })
      ]));
    KOS.ui.openDialog(overlay);
    setTimeout(function () { nameIn.focus(); }, 30);
  }

  function manageLists(module, done) {
    var overlay = modalOverlay(function () { done && done(); });
    var body = el("div", { class: "k-dialog-body k-mlists" });
    function fill() {
      body.innerHTML = "";
      KOS.media.customLists(module, function (e0, names) { KOS.mediadb.getKV("aniLists." + module, function (e1, ani) {
        if (!names.length) { body.appendChild(el("p", { class: "k-muted", text: "No custom lists yet — create one from the filter rail." })); return; }
        names.forEach(function (n) {
          /* CL-37: a list AniList holds comes back on the next pull: rename or delete it there */
          if (Array.isArray(ani) && ani.indexOf(n) !== -1) {
            body.appendChild(el("div", { class: "k-mlists-row", "data-ui": "cl.ani-list" }, [el("span", { class: "k-mlists-name", text: n }), el("span", { class: "k-muted", text: "On AniList: rename it there" })]));
            return;
          }
          var nameIn = el("input", { type: "text", class: "k-input", "data-ui": "ui.quick-add", "aria-label": "List name" });
          nameIn.value = n;
          body.appendChild(el("div", { class: "k-mlists-row" }, [
            nameIn,
            el("button", { type: "button", class: "k-btn k-btn--sm", text: "Rename", onclick: function () {
              var to = nameIn.value.trim();
              if (!to || to === n) return;
              KOS.media.renameList(module, n, to, function () { KOS.ui.toast("Renamed."); fill(); });
            } }),
            el("button", { type: "button", class: "k-btn k-btn--sm k-btn--danger", "data-intent": "danger", text: "Delete", onclick: function () {
              KOS.ui.confirm({ title: "Delete “" + n + "”?", danger: true, confirm: "Delete",
                body: "The list is removed from every entry that's on it. The entries themselves stay." }, function () {
                KOS.media.deleteList(module, n, function () { KOS.ui.toast("List deleted."); fill(); });
              });
            } })
          ]));
        });
      }); });
    }
    dialogBox(overlay, "cl.dialog", "Manage custom lists", null, body,
      el("div", { class: "k-dialog-foot" }, [
        el("button", { type: "button", class: "k-btn k-spacer", text: "＋ New list", onclick: function () { newList(module, fill); } }),
        el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", text: "Done", onclick: function () { overlay.close(); } })
      ]));
    KOS.ui.openDialog(overlay);
    fill();
  }

  /* the per-entry custom-list assignment control for editors (all modules).
     Known lists as toggle pills + a free-text add. Mutates
     entry.customLists in place; the editor's normal save persists it. */
  /* Custom lists, as 11c draws them (review B): one field reading the
     lists this record is on ("Comfort · Seasonal"), which opens into a
     checklist of every list plus a new-list line. Membership is a toggle
     per list; nothing is written until the editor saves. */
  function customListChips(entry) {
    entry.customLists = Array.isArray(entry.customLists) ? entry.customLists : [];
    var summary = el("summary", { class: "k-input k-mlists-sum", "data-ui": "cl.summary" });
    var menu = el("div", { class: "k-mlists-menu", "data-ui": "cl.chips", role: "group", "aria-label": "Custom lists" });
    var box = el("details", { class: "k-mlists-pick", "data-ui": "cl.pick" }, [summary, menu]);
    function paintSummary() {
      summary.textContent = entry.customLists.length ? entry.customLists.slice().sort().join(" · ") : "None";
      KOS.ui.state(summary, "empty", !entry.customLists.length);
    }
    function render() {
      menu.innerHTML = "";
      KOS.media.customLists(entry.module, function (e0, names) {
        var known = {};
        names.forEach(function (n) { known[n] = true; });
        entry.customLists.forEach(function (n) { known[n] = true; });
        Object.keys(known).sort().forEach(function (n) {
          var on = entry.customLists.indexOf(n) !== -1;
          var cb = el("input", { type: "checkbox", class: "k-box", "data-ui": "cl.chip", "aria-label": n });
          cb.checked = on;
          cb.addEventListener("change", function () {
            if (cb.checked) { if (entry.customLists.indexOf(n) === -1) entry.customLists.push(n); }
            else entry.customLists = entry.customLists.filter(function (x) { return x !== n; });
            paintSummary();
          });
          menu.appendChild(el("label", { class: "k-mlists-opt" }, [cb, el("span", { text: n })]));
        });
        var addIn = el("input", { type: "text", class: "k-input", "data-ui": "ui.quick-add", placeholder: "+ New list…", "aria-label": "Add to a new list" });
        addIn.addEventListener("keydown", function (ev) {
          if (ev.key !== "Enter") return;
          ev.preventDefault();
          var n = addIn.value.trim();
          if (!n) return;
          if (entry.customLists.indexOf(n) === -1) entry.customLists.push(n);
          KOS.media.registerList(entry.module, n, function () { render(); paintSummary(); });
        });
        menu.appendChild(addIn);
      });
    }
    paintSummary();
    render();
    return box;
  }

  /* the record's progress as a bar under its fields (11c): reads the
     progress input live, so +1 or typing moves it before the save */
  function progressField(input, total) {
    if (!total) return null;
    var pct = el("span", { class: "k-mono k-medit-pct" });
    var fill = el("span", { class: "k-medit-bar-fill" });
    var track = el("span", { class: "k-medit-bar", role: "img" }, [fill]);
    function paint() {
      var n = Math.max(0, Math.min(total, parseInt(input.value, 10) || 0));
      var p = Math.round(100 * n / total);
      pct.textContent = p + "%";
      fill.style.setProperty("--pct", p + "%");
      track.setAttribute("aria-label", n + " of " + total + " (" + p + "%)");
    }
    input.addEventListener("input", paint);
    paint();
    return el("div", { class: "k-field k-medit-wide k-medit-prog", "data-ui": "vault.editor-progress vault.span-2" }, [
      el("span", { class: "k-medit-prog-h" }, [el("span", { class: "k-field-label", text: "Progress" }), pct]), track
    ]);
  }

  /* ================= the vault page (frame 11b) =================
     The page head, the spotlight holder, and the rail beside a column
     whose first row is the count + controls. Every medium mounts this;
     what differs is the toolbar content and the card builder.
     Returns { hero, rail slot, column, controls row }. */
  function vaultPage(main, opts) {
    main.appendChild(KOS.ui.pageHeader({ kicker: opts.kicker, title: opts.title, sub: opts.sub, actions: opts.actions }));
    var heroHolder = el("div", { class: "k-vhero-holder" });
    main.appendChild(heroHolder);
    var mainCol = el("div", { class: "k-mmain", "data-ui": "vault.main" });
    var controls = el("div", { class: "k-mcontrols" });
    mainCol.appendChild(controls);
    var layout = el("div", { class: "k-mlayout-grid", "data-ui": "vault.layout" }, [mainCol]);
    main.appendChild(layout);
    return {
      heroHolder: heroHolder, mainCol: mainCol, controls: controls, layout: layout,
      setRail: function (node) { layout.insertBefore(node, mainCol); },
      setEmpty: function (isEmpty) { KOS.ui.state(layout, "empty", !!isEmpty); },
      setBar: function (bar) {
        controls.appendChild(bar.root || bar);
        (bar.phone || []).forEach(function (n) { controls.appendChild(n); });
      }
    };
  }

  KOS.medview = {
    BATCH: BATCH,
    heroCard: heroCard,
    filterRail: filterRail,
    customListChips: customListChips,
    progressField: progressField,
    statsModal: statsModal,
    listRow: listRow,
    listHead: listHead,
    card: card,
    chip: chip,
    favButton: favButton,
    vaultPage: vaultPage,
    primaryButton: primaryButton,
    facetSelect: facetSelect,
    dialogBox: dialogBox,
    addHook: addHook,
    STATUSES: STATUSES,
    NEEDS_IDB: NEEDS_IDB,
    unavailable: unavailable,
    failToast: failToast,
    cover: cover,
    coverPositionControl: coverPositionControl,
    fillSel: fillSel,
    fillFacetSel: fillFacetSel,
    tallyFacet: tallyFacet,
    CANON_GENRES: CANON_GENRES,
    toolbar: toolbar,
    selFacet: selFacet,
    toggleFacet: toggleFacet,
    titleHue: titleHue,
    heroBackdrop: heroBackdrop,
    searchInput: searchInput,
    sortSelect: sortSelect,
    layoutToggle: layoutToggle,
    statusPills: statusPills,
    emptyState: emptyState,
    resultsArea: resultsArea,
    bumpUnit: bumpUnit,
    formatDate: formatDate,
    field: field,
    editorSection: editorSection,
    quoteLog: quoteLog,
    xOfY: xOfY,
    readNum: readNum,
    scoreInput: scoreInput,
    pickDialog: pickDialog,
    calField: calField,
    splitList: splitList,
    modalOverlay: modalOverlay,
    editDraft: editDraft,
    editorModal: editorModal,
    saveEntry: saveEntry,
    deleteEntry: deleteEntry,
    quickEdit: quickEdit,
    quickStatus: quickStatus,
    quickScore: quickScore,
    quickRow: quickRow,
    pushChip: pushChip
  };
})();
