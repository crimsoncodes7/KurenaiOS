/* Kurenai OS — modules/crkit.js (KOS.crKit)
   Graphic design's Toolkit (#/creatives/design/toolkit): the three things a layout needs worked out
   before it is opened in Figma or Canva, each with values to copy.
     palette   background, text and accent in oklch, their hex, and the WCAG contrast of each pair
     type      a scale from a base size and a ratio
     grid      columns, gutters and margins of a page width
   The choices are one small record on this device (state.ui.creatives.kit), written only by a
   control. Nothing here is a study: it pays, logs and ticks nothing.                             */
(function () {
  "use strict";
  var el = KOS.ui.el;
  function CR() { return KOS.creatives; }
  var DEF = { pal: { bg: { l: 0.97, c: 0.012, h: 90 }, fg: { l: 0.27, c: 0.03, h: 260 }, ac: { l: 0.52, c: 0.15, h: 25 } },
    base: 16, ratio: 1.25, width: 1200, cols: 12, gutter: 24, margin: 48 };
  var RATIOS = [[1.125, "Major second"], [1.2, "Minor third"], [1.25, "Major third"], [1.333, "Perfect fourth"], [1.5, "Perfect fifth"], [1.618, "Golden ratio"]];
  var STEPS = [[5, "Display"], [4, "Title"], [3, "Heading"], [2, "Subheading"], [1, "Lead"], [0, "Body"], [-1, "Caption"]];
  var NAMES = [["bg", "Background"], ["fg", "Text"], ["ac", "Accent"]];
  function num(v, lo, hi, d) { v = +v; return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d; }
  /* the record as it may be used: every value inside its control's range */
  function kit() {
    var k = (KOS.store.state.ui.creatives || {}).kit || {}, p = k.pal || {}, out = { pal: {} };
    NAMES.forEach(function (n) { var c = p[n[0]] || {}, d = DEF.pal[n[0]]; out.pal[n[0]] = { l: num(c.l, 0, 1, d.l), c: num(c.c, 0, 0.3, d.c), h: num(c.h, 0, 359, d.h) }; });
    out.base = num(k.base, 10, 24, DEF.base);
    out.ratio = RATIOS.some(function (r) { return r[0] === k.ratio; }) ? k.ratio : DEF.ratio;
    out.width = num(k.width, 320, 3840, DEF.width); out.cols = Math.round(num(k.cols, 1, 16, DEF.cols));
    out.gutter = num(k.gutter, 0, 80, DEF.gutter); out.margin = num(k.margin, 0, 200, DEF.margin);
    return out;
  }
  function hex(c) { return "#" + KOS.crDrills.oklchToRgb(c.l, c.c, c.h).map(function (v) { return ("0" + Math.round(v * 255).toString(16)).slice(-2); }).join("").toUpperCase(); }
  /* the contrast a person gets from the hex they copy */
  function colWidth(k) { return (k.width - 2 * k.margin - (k.cols - 1) * k.gutter) / k.cols; }
  function px(v) { return Math.round(v * 10) / 10; }
  function vars(node, pal) { NAMES.forEach(function (n) { ["l", "c", "h"].forEach(function (p) { node.style.setProperty("--" + n[0] + "-" + p, pal[n[0]][p]); }); }); return node; }

  function copyBtn(label, get) {
    return el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "cr.kit-copy", text: label, onclick: function () {
      var no = function () { KOS.ui.toast("Could not copy.", true); };
      if (!navigator.clipboard || !navigator.clipboard.writeText) { no(); return; }
      navigator.clipboard.writeText(get()).then(function () { KOS.ui.toast("Copied."); }, no);
    } });
  }
  function range(label, o) {
    var inp = el("input", { type: "range", class: "k-crd-range", "data-track": o.track || null, min: String(o.min), max: String(o.max), step: String(o.step), "aria-label": o.name || label }), val = el("span", { class: "k-mono" });
    inp.value = String(o.get());
    function show() { val.textContent = o.fmt(o.get()); }
    inp.oninput = function () { o.set(+inp.value); show(); };
    show();
    return { node: el("label", { class: "k-crd-slider" }, [el("span", { class: "k-crd-slider-h" }, [el("span", { text: label }), val]), inp]), inp: inp };
  }

  /* the desk's card: the palette in one strip */
  function preview() {
    var k = kit();
    return el("div", { class: "k-cr-kitstrip", role: "img", "aria-label": "Your palette: " + NAMES.map(function (n) { return n[1].toLowerCase() + " " + hex(k.pal[n[0]]); }).join(", ") },
      NAMES.map(function (n) { return el("span", { class: "k-crd-sw", "data-sw": n[0] }, [el("small", { text: hex(k.pal[n[0]]) })]); }).map(function (x) { return vars(x, k.pal); }));
  }

  function page(main) {
    var k = kit(), t = null;
    /* a drag is one save, a moment after it stops; leaving writes what is waiting */
    function flush() { if (!t) return; clearTimeout(t); t = null; CR().ui().kit = k; KOS.store.save(); }
    function keep() { clearTimeout(t); t = setTimeout(flush, 300); }
    if (KOS.view && KOS.view.onDispose) KOS.view.onDispose(flush);

    /* ---- palette ---- */
    var live = el("div", { class: "k-crd-pal-live", "aria-live": "polite" }), hexes = {}, tracks = {};
    var card = el("div", { class: "k-crd-pal", "data-ui": "cr.kit-palette" }, [el("b", { text: "A heading" }), el("p", { text: "This line is your text colour on your background." }), el("span", { class: "k-crd-pal-ac", text: "Accent button" })]);
    var pal = el("section", { class: "k-card k-cr-kitcard", "data-ui": "cr.kit-pal-card", "aria-label": "Palette" });
    function paintPal() {
      vars(pal, k.pal);
      NAMES.forEach(function (n) {
        var c = k.pal[n[0]], tr = tracks[n[0]];
        hexes[n[0]].textContent = hex(c);
        if (!tr) return;
        tr.l.style.setProperty("--track-bg", "linear-gradient(to right, oklch(0.1 " + c.c + " " + c.h + "), oklch(0.55 " + c.c + " " + c.h + "), oklch(0.98 " + c.c + " " + c.h + "))");
        tr.c.style.setProperty("--track-bg", "linear-gradient(to right, oklch(" + c.l + " 0 " + c.h + "), oklch(" + c.l + " 0.3 " + c.h + "))");
        tr.h.style.setProperty("--track-bg", "linear-gradient(to right, " + [0, 60, 120, 180, 240, 300, 360].map(function (d) { return "oklch(" + c.l + " " + Math.max(c.c, 0.08) + " " + d + ")"; }).join(", ") + ")");
      });
      var C = KOS.crDrills.contrast, rows = [["Text", C(k.pal.fg, k.pal.bg), 4.5], ["Accent", C(k.pal.ac, k.pal.bg), 3], ["Button label", C(k.pal.bg, k.pal.ac), 4.5]];
      live.innerHTML = "";
      rows.forEach(function (r) { live.appendChild(el("span", { "data-state": r[1] >= r[2] ? "good" : null, text: r[0] + " " + (Math.floor(r[1] * 10) / 10).toFixed(1) + " : 1" + (r[1] >= r[2] ? " ✓" : " (needs " + r[2] + ")") })); });
    }
    var ctrls = el("div", { class: "k-crd-col" }, NAMES.map(function (n) {
      var c = k.pal[n[0]], hx = hexes[n[0]] = el("span", { class: "k-mono k-muted" });
      function sl(prop, label, max, step, fmt) {
        return range(label, { name: n[1] + " " + label.toLowerCase(), track: prop, min: 0, max: max, step: step, fmt: fmt, get: function () { return c[prop]; }, set: function (v) { c[prop] = v; paintPal(); keep(); } });
      }
      var l = sl("l", "Lightness", 1, 0.01, function (v) { return Math.round(v * 100) + "%"; }), ch = sl("c", "Chroma", 0.3, 0.005, function (v) { return v.toFixed(3); }), h = sl("h", "Hue", 359, 1, function (v) { return Math.round(v) + "°"; });
      tracks[n[0]] = { l: l.inp, c: ch.inp, h: h.inp };
      return el("div", { class: "k-cr-kitsw" }, [el("div", { class: "k-cr-kitsw-h" }, [el("span", { class: "k-crd-sw", "data-sw": n[0], "aria-hidden": "true" }), el("b", { text: n[1] }), hx]), el("div", { class: "k-cr-kitsw-s" }, [l.node, ch.node, h.node])]);
    }));
    pal.appendChild(el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "Palette" }),
      copyBtn("Copy hex", function () { return NAMES.map(function (n) { return n[1] + " " + hex(k.pal[n[0]]); }).join("\n"); })]));
    pal.appendChild(el("div", { class: "k-crd-two" }, [ctrls, el("div", { class: "k-crd-col k-cr-kitprev" }, [card, live])]));

    /* ---- type ---- */
    var list = el("ol", { class: "k-cr-scale", "data-ui": "cr.kit-scale" });
    function size(st) { return k.base * Math.pow(k.ratio, st); }
    function paintType() {
      list.innerHTML = "";
      STEPS.forEach(function (s) {
        var v = size(s[0]);
        list.appendChild(el("li", {}, [el("span", { class: "k-cr-scale-t", style: "--fs: " + px(v) + "px", text: s[1] }), el("span", { class: "k-mono k-muted", text: px(v) + " px" })]));
      });
    }
    var ratio = el("select", { class: "k-pill-select", "data-ui": "cr.kit-ratio", "aria-label": "Ratio" }, RATIOS.map(function (r) { return el("option", { value: String(r[0]), text: r[1] + " · " + r[0] }); }));
    ratio.value = String(k.ratio);
    ratio.onchange = function () { k.ratio = +ratio.value; paintType(); keep(); };
    var type = el("section", { class: "k-card k-cr-kitcard", "data-ui": "cr.kit-type-card", "aria-label": "Type scale" }, [
      el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "Type scale" }),
        copyBtn("Copy sizes", function () { return STEPS.map(function (s) { return s[1] + " " + px(size(s[0])) + " px"; }).join("\n"); })]),
      el("div", { class: "k-cr-kitctl" }, [range("Body size", { min: 10, max: 24, step: 1, fmt: function (v) { return v + " px"; }, get: function () { return k.base; }, set: function (v) { k.base = v; paintType(); keep(); } }).node, ratio]), list]);

    /* ---- grid ---- */
    var board = el("div", { class: "k-cr-kitgrid", "data-ui": "cr.kit-grid", role: "img" }), read = el("p", { class: "k-mono k-muted", "aria-live": "polite" });
    function paintGrid() {
      var w = colWidth(k), ok = w > 0;
      board.innerHTML = "";
      board.style.setProperty("--m", 100 * k.margin / k.width + "%"); board.style.setProperty("--g", 100 * k.gutter / k.width + "%");
      for (var i = 0; ok && i < k.cols; i++) board.appendChild(el("span"));
      read.textContent = ok ? k.cols + (k.cols === 1 ? " column of " : " columns of ") + px(w) + " px" : "The margins and gutters leave no room for the columns.";
      board.setAttribute("aria-label", read.textContent);
    }
    function field(label, prop, min, max, step) {
      var inp = el("input", { type: "number", class: "k-input k-mono", min: String(min), max: String(max), step: String(step), "aria-label": label, value: String(k[prop]) });
      inp.onchange = function () { k[prop] = num(inp.value === "" ? NaN : inp.value, min, max, k[prop]); if (prop === "cols") k.cols = Math.round(k.cols); inp.value = String(k[prop]); paintGrid(); keep(); };
      return el("label", { class: "k-cr-field" }, [el("span", { text: label }), inp]);
    }
    var grid = el("section", { class: "k-card k-cr-kitcard", "data-ui": "cr.kit-grid-card", "aria-label": "Column grid" }, [
      el("div", { class: "k-card-head" }, [el("span", { class: "k-card-title", text: "Column grid" }),
        copyBtn("Copy grid", function () { return "Width " + k.width + " px\nColumns " + k.cols + " of " + px(colWidth(k)) + " px\nGutter " + k.gutter + " px\nMargin " + k.margin + " px"; })]),
      el("div", { class: "k-cr-kitfields" }, [field("Page width", "width", 320, 3840, 10), field("Columns", "cols", 1, 16, 1), field("Gutter", "gutter", 0, 80, 4), field("Margin", "margin", 0, 200, 4)]), board, read]);

    paintPal(); paintType(); paintGrid();
    main.appendChild(el("div", { class: "k-cr-kit", "data-ui": "cr.toolkit" }, [pal, type, grid]));
  }

  KOS.crKit = { page: page, preview: preview, kit: kit, hex: hex, colWidth: colWidth };
})();
