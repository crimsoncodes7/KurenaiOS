/* Kurenai OS — core/figures.js
   Declarative study diagrams. A content block

     { fig: { x:[-1,7], y:[-1.5,1.5], axes:{pi:true},
              items:[ {fn:"sin(x)", label:"y = sin x"} ], cap:"…" } }

   becomes an inline SVG that takes every colour from the theme tokens, so
   the same figure is right on Atelier Dawn and Dusk. Notes, worked-example
   steps and exam questions all use it (content.js renders the block; a
   worked step may carry `fig` beside its working).

   Coordinates are DATA coordinates when `x`/`y` ranges are given (a graph)
   and raw pixels otherwise (a free diagram: triangle, circle, forces).

   Items — every one takes c (colour token: accent | accent2 | accent3 |
   good | danger | muted | text, or a hex), w (stroke width), dash:
     {fn:"expr in x", from, to, label, at, n}        curve y = f(x)
     {param:{x:"expr in t", y:"expr in t"}, t:[a,b]} parametric curve
     {shade:{fn, fn2?, from, to}, alpha}             area between curve(s)/axis
     {line:[[x1,y1],[x2,y2]], arrow:true|"both", label, lpos, loff}
     {poly:[[x,y],…], fill, alpha, close}
     {circle:[cx,cy,r], fill}                        r in x-units
     {arc:[cx,cy,rPx,deg1,deg2], label, fill}        angle mark (px radius)
     {rangle:[corner,[x,y],[x,y]]}                   right-angle mark
     {pt:[x,y], label, pos, r, open}                 point with label
     {text:[x,y], t, pos, size, i, b}                free text
     {vline:x} {hline:y}                             dashed guide/asymptote
     {ticks:[[x1,y1],[x2,y2]], n}                    equal-length marks on a side
     {bars:[[x0,x1,h],…], fill, alpha}               histogram bars (data units)
     {boxplot:{min,q1,med,q3,max,out:[…]}, y, h}     a box plot at height y
   Diagrams (CS: graphs, FSMs, trees, circuits, structure charts, E-R and
   class diagrams, flowcharts) — laid out for you, in pixels or data units:
     {node:"A", at:[x,y], t, shape, r, w, h, lines, start, fill}
         shape circle (default) | double (an accepting state) | box | round
         | diamond | pill | none | class (`lines`: name, then attributes
         and methods; "---" draws a separator); start:true|"w"|"n"|"s"|"e"
         draws the FSM start arrow from that side
     {edge:["A","B"], label, dir, bend, loop, ends:["1","M"], lpos, dash}
         dir:true an arrow to B; bend px curves it (+ left of A→B); loop
         "n"|"s"|"e"|"w" a self-loop (edge:["A","A"]); ends the labels at
         each end (cardinalities, 0/1 on a Huffman branch)
     {tree:[label, left, right], at:[x,y], dx, dy, r, edges:"01", shape}
         a rooted tree from nested arrays (at = its top-left); null keeps a binary slot empty
         (BSTs draw in order); edges:"01" labels left 0 and right 1
     {circuit:{inputs:[…], gates:[{id, type, in:[…], label}], outs:{Q:id}},
         at:[x,y]}  a logic circuit laid out by depth (AND OR NOT NAND NOR
         XOR XNOR); `label` names an intermediate point; outs names outputs;
         named:true prints each gate's type (leave it off when the question
         asks the reader to name a gate)
   With no w/h a free diagram sizes itself to what it draws.
   Expressions are a tiny whitelisted language (sin cos tan sec cosec cot
   exp ln log sqrt abs pi e, + - * / ^ and brackets) — nothing else runs. */
(function () {
  "use strict";
  window.KOS = window.KOS || {};

  var esc = function (s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  };
  var SCOPE = {
    sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan,
    sec: function (v) { return 1 / Math.cos(v); }, cosec: function (v) { return 1 / Math.sin(v); }, cot: function (v) { return 1 / Math.tan(v); },
    sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
    exp: Math.exp, ln: Math.log, log: Math.log10, sqrt: Math.sqrt, abs: Math.abs, floor: Math.floor, ceil: Math.ceil,
    pi: Math.PI, e: Math.E, pow: Math.pow, max: Math.max, min: Math.min, sign: Math.sign
  };
  var cache = {};
  /* compile "2*sin(x)^2" into a function of the named variables; any
     identifier outside SCOPE/vars refuses the whole expression */
  function compile(expr, vars) {
    var key = vars.join(",") + "|" + expr;
    if (cache[key] !== undefined) return cache[key];
    var ok = true;
    var js = String(expr).replace(/[A-Za-z_][A-Za-z_0-9]*/g, function (id) {
      if (vars.indexOf(id) >= 0) return id;
      if (Object.prototype.hasOwnProperty.call(SCOPE, id)) return "M." + id;
      ok = false; return id;
    }).replace(/\^/g, "**");
    /* a unary minus directly before an exponent (`-(x-2)^2`, `-x^2`) is a
       JavaScript syntax error; rewrite every unary minus as (0-1)* — the
       mathematical reading, since ^ binds tighter than the sign */
    js = js.replace(/(^|[(,+\-*\/]\s*)-\s*/g, "$1(0-1)*");
    if (!ok || /[^0-9A-Za-z_.+\-*/()\s,]/.test(js)) return (cache[key] = null);
    var f = null;
    try {
      var fn = new Function("M", vars.join(","), "return (" + js + ");");
      f = function () { return fn.apply(null, [SCOPE].concat([].slice.call(arguments))); };
      f(0, 0);
    } catch (e) { f = null; }
    return (cache[key] = f);
  }

  /* the colour NAMES authored figures use (js/data/content) — a small,
     stable vocabulary — mapped to the Graphite tokens they paint with */
  var TOKENS = { accent: "accent", accent2: "amber", accent3: "green", good: "green", danger: "red",
    warning: "amber", muted: "muted", text: "text", text2: "text-2", line: "line",
    cs: "cs", maths: "maths", it: "it" };
  function col(c, dflt) {
    if (!c) c = dflt || "accent";
    if (TOKENS[c]) return "var(--" + TOKENS[c] + ")";
    return c;
  }
  function num(v, d) { return (typeof v === "number" && isFinite(v)) ? v : d; }
  function fmt(v) { return Math.round(v * 100) / 100; }
  /* UI rebuild M14: an SVG element's paint rides custom properties that the
     k-fig rules read (css/views/study.css) — the rebuilt vocabulary allows
     no static inline style, and a figure's colours and widths are its data.
     Keys: f fill, fo fill-opacity, s stroke, w stroke-width, d dasharray,
     lc linecap, lj linejoin; text adds ts size, ti italic, tb bold. */
  function sty(o, isText) {
    var rest = "";
    Object.keys(o).forEach(function (k) { if (k !== "f" && o[k] != null && o[k] !== "") rest += ";--fg-" + k + ":" + o[k]; });
    var fill = o.f != null ? o.f : (isText ? "var(--text-2)" : "none");
    return (isText ? ' class="k-fig-t"' : ' class="k-fig"') + ' style="--fg-f:' + fill + rest + '"';
  }

  /* a nice tick step for a range spanning `span` with ~n ticks */
  function niceStep(span, n) {
    var raw = span / n, p = Math.pow(10, Math.floor(Math.log10(raw))), r = raw / p;
    var s = r < 1.5 ? 1 : r < 3.5 ? 2 : r < 7.5 ? 5 : 10;
    return s * p;
  }
  var PI_LABELS = { 0: "0", 1: "π/2", 2: "π", 3: "3π/2", 4: "2π", 5: "5π/2", 6: "3π", 7: "7π/2", 8: "4π", "-1": "−π/2", "-2": "−π", "-3": "−3π/2", "-4": "−2π" };
  function piLabel(v) {
    var k = Math.round(v / (Math.PI / 2));
    if (Math.abs(k * Math.PI / 2 - v) > 1e-6) return fmt(v);
    return PI_LABELS[k] !== undefined ? PI_LABELS[k] : (k % 2 ? k + "π/2" : (k / 2) + "π");
  }
  function tickLabel(v, pi) {
    if (pi) return piLabel(v);
    var s = fmt(v).toString();
    return s.charAt(0) === "-" ? "−" + s.slice(1) : s;
  }

  /* ---------- diagram layout (no data range: pixels) ---------- */
  var GATES = { AND: 1, OR: 1, NOT: 1, NAND: 1, NOR: 1, XOR: 1, XNOR: 1 };
  /* a circuit laid out by depth, as the fill-in does (fillins.js): inputs
     in a column, each gate a column right of its deepest input */
  function circuitLayout(c, at) {
    var pos = {}, depth = {}, byId = {}, STEP_Y = 56, COL = 120, X0 = (at ? at[0] : 0) + 34, Y0 = (at ? at[1] : 0) + 30;
    (c.gates || []).forEach(function (g) { byId[g.id] = g; });
    (c.inputs || []).forEach(function (n, i) { pos[n] = { x: X0, y: Y0 + i * STEP_Y }; depth[n] = 0; });
    var guard = 0;
    function d(id) {
      if (depth[id] !== undefined) return depth[id];
      if (!byId[id] || ++guard > 500) return 0;
      depth[id] = 1 + Math.max.apply(null, (byId[id].in || []).map(d).concat([0]));
      return depth[id];
    }
    (c.gates || []).forEach(function (g) { d(g.id); });
    var maxD = 0;
    (c.gates || []).slice().sort(function (a, b) { return depth[a.id] - depth[b.id]; }).forEach(function (g) {
      var ys = (g.in || []).map(function (i) { return pos[i] ? pos[i].y : Y0; });
      pos[g.id] = { x: X0 + 30 + depth[g.id] * COL, y: ys.length ? ys.reduce(function (a, b) { return a + b; }, 0) / ys.length : Y0 };
      maxD = Math.max(maxD, depth[g.id]);
    });
    (c.gates || []).forEach(function (g, i) {
      (c.gates || []).slice(0, i).forEach(function (h) {
        if (Math.abs(pos[h.id].x - pos[g.id].x) < 1 && Math.abs(pos[h.id].y - pos[g.id].y) < 48) pos[g.id].y = pos[h.id].y + 52;
      });
    });
    var maxY = Math.max.apply(null, Object.keys(pos).map(function (k) { return pos[k].y; }).concat([Y0]));
    return { pos: pos, byId: byId, x1: X0 + 30 + maxD * COL + 70, y1: maxY + 30, x0: at ? at[0] : 0, y0: at ? at[1] : 0 };
  }
  /* a class box: a 26px name band, 18px a member line, 4px a "---" separator */
  function classH(lines) {
    var h = 32;
    (lines || []).forEach(function (l) { h += l === "---" ? 4 : 18; });
    return h;
  }
  /* a tree from nested arrays [label, child, child, …] */
  function treeLayout(spec) {
    var dx = num(spec.dx, 56), dy = num(spec.dy, 60), at = spec.at || [0, 0], nodes = [], edges = [];
    var binary = true;
    (function scan(t) { if (!Array.isArray(t)) return; if (t.length > 3) binary = false; t.slice(1).forEach(scan); })(spec.tree);
    var col = 0;
    function place(t, depth) {
      if (t == null) { if (binary) col += 0.5; return null; }
      var arr = Array.isArray(t) ? t : [t];
      var n = { t: String(arr[0]), depth: depth, x: 0 };
      nodes.push(n);
      var kids = arr.slice(1);
      if (binary) {
        var l = place(kids[0], depth + 1);
        n.x = col++;
        var r = place(kids[1], depth + 1);
        [l, r].forEach(function (k, i) { if (k) edges.push({ a: n, b: k, side: i }); });
      } else {
        var placed = kids.map(function (k) { return place(k, depth + 1); }).filter(Boolean);
        if (placed.length) { n.x = (placed[0].x + placed[placed.length - 1].x) / 2; placed.forEach(function (k, i) { edges.push({ a: n, b: k, side: kids.length === 2 ? i : -1 }); }); }
        else n.x = col++;
      }
      return n;
    }
    place(spec.tree, 0);
    /* `at` is the top-left of the tree: the leftmost node's rim and the root's top */
    var xs = nodes.map(function (n) { return n.x; }), mn = Math.min.apply(null, xs), rr = num(spec.r, 17) + 4;
    nodes.forEach(function (n) { n.px = at[0] + rr + (n.x - mn) * dx; n.py = at[1] + rr + n.depth * dy; });
    return { nodes: nodes, edges: edges };
  }

  function render(spec) {
    if (!spec || typeof spec !== "object") return "";
    var graph = !!(spec.x && spec.y);
    /* a free diagram with no size takes the size of what it draws */
    if (!graph && (spec.w == null || spec.h == null)) {
      var bx = 0, by = 0;
      (spec.items || []).forEach(function (it) {
        if (!it || typeof it !== "object") return;
        if (it.circuit) { var cl = circuitLayout(it.circuit, it.at); bx = Math.max(bx, cl.x1); by = Math.max(by, cl.y1); }
        else if (it.tree) { treeLayout(it).nodes.forEach(function (n) { bx = Math.max(bx, n.px + num(it.r, 17) + 12); by = Math.max(by, n.py + num(it.r, 17) + 22); }); }
        else if (it.node != null && it.at) {
          var nw = it.shape === "class" ? num(it.w, 150) / 2 : it.w ? it.w / 2 : num(it.r, 20);
          var nh = it.shape === "class" ? classH(it.lines) : it.h ? it.h / 2 : num(it.r, 20);
          bx = Math.max(bx, it.at[0] + nw + 16); by = Math.max(by, it.at[1] + nh + 16);
        }
        else if (it.pt) { bx = Math.max(bx, it.pt[0] + 30); by = Math.max(by, it.pt[1] + 20); }
        else if (it.text) { bx = Math.max(bx, it.text[0] + 40); by = Math.max(by, it.text[1] + 14); }
        else if (it.line) { it.line.forEach(function (p) { bx = Math.max(bx, p[0] + 14); by = Math.max(by, p[1] + 14); }); }
        else if (it.poly) { it.poly.forEach(function (p) { bx = Math.max(bx, p[0] + 10); by = Math.max(by, p[1] + 10); }); }
      });
      if (bx && spec.w == null) spec = Object.assign({}, spec, { w: Math.max(160, Math.ceil(bx)) });
      if (by && spec.h == null) spec = Object.assign({}, spec, { h: Math.max(80, Math.ceil(by)) });
    }
    var W = num(spec.w, spec.x ? 520 : 360), H = num(spec.h, spec.x ? 320 : 240);
    var axes = spec.axes === undefined ? graph : spec.axes;
    if (axes === true) axes = {};
    var padN = axes ? 34 : 8;
    var pad = typeof spec.pad === "number" ? { l: spec.pad, r: spec.pad, t: spec.pad, b: spec.pad }
      : Object.assign({ l: padN, r: axes ? 22 : 8, t: axes ? 18 : 8, b: padN }, spec.pad || {});
    var pw = W - pad.l - pad.r, ph = H - pad.t - pad.b;

    /* data → pixel mapping (identity for a free diagram) */
    var x0, x1, y0, y1;
    if (graph) {
      x0 = spec.x[0]; x1 = spec.x[1]; y0 = spec.y[0]; y1 = spec.y[1];
      if (spec.aspect === "equal") {
        var sx = pw / (x1 - x0), sy = ph / (y1 - y0);
        if (sx > sy) { var cx = (x0 + x1) / 2, hx = pw / sy / 2; x0 = cx - hx; x1 = cx + hx; }
        else if (sy > sx) { var cy = (y0 + y1) / 2, hy = ph / sx / 2; y0 = cy - hy; y1 = cy + hy; }
      }
    }
    var X = graph ? function (v) { return pad.l + (v - x0) / (x1 - x0) * pw; } : function (v) { return v; };
    var Y = graph ? function (v) { return pad.t + (y1 - v) / (y1 - y0) * ph; } : function (v) { return v; };
    var SX = graph ? pw / (x1 - x0) : 1, SY = graph ? ph / (y1 - y0) : 1;
    var P = function (p) { return X(p[0]).toFixed(2) + "," + Y(p[1]).toFixed(2); };

    var id = "fg" + Math.random().toString(36).slice(2, 8);
    var out = [], defs = [];
    function text(px, py, t, o) {
      o = o || {};
      var pos = o.pos || "n", dx = 0, dy = 0, anchor = "middle", base = "middle";
      var off = num(o.off, 9);
      if (pos.indexOf("n") >= 0) { dy -= off; base = "auto"; }
      if (pos.indexOf("s") >= 0) { dy += off; base = "hanging"; }
      if (pos.indexOf("e") >= 0) { dx += off; anchor = "start"; }
      if (pos.indexOf("w") >= 0) { dx -= off; anchor = "end"; }
      if (pos === "c") { dx = 0; dy = 0; }
      var paint = { ts: num(o.size, 12.5) + "px", ti: o.i ? "italic" : null, tb: o.b ? "600" : null, f: o.c ? col(o.c) : null,
        s: o.halo === false ? null : "var(--s1)", w: o.halo === false ? null : "3px" };
      return '<text x="' + (px + dx + num(o.dx, 0)).toFixed(1) + '" y="' + (py + dy + num(o.dy, 0)).toFixed(1) + '" text-anchor="' + anchor +
        '" dominant-baseline="' + base + '"' + sty(paint, true) + ">" + esc(t) + "</text>";
    }
    function arrowHead(ax, ay, bx, by, c, w) {
      var ang = Math.atan2(by - ay, bx - ax), L = 7 + 2 * (w || 1.6), A = 0.42;
      var p1 = [bx - L * Math.cos(ang - A), by - L * Math.sin(ang - A)], p2 = [bx - L * Math.cos(ang + A), by - L * Math.sin(ang + A)];
      return '<polygon points="' + bx.toFixed(1) + "," + by.toFixed(1) + " " + p1[0].toFixed(1) + "," + p1[1].toFixed(1) + " " + p2[0].toFixed(1) + "," + p2[1].toFixed(1) +
        '"' + sty({ f: c }) + "/>";
    }
    function dashOf(it) { return it.dash ? (it.dash === true ? "5 5" : it.dash) : null; }
    function strokePaint(it, dflt, dw) {
      return sty({ s: col(it.c, dflt), w: num(it.w, dw), lc: "round", lj: "round", d: dashOf(it) });
    }
    /* sample a curve into path segments, breaking at asymptotes and NaNs */
    function curvePath(f, a, b, n, isParam) {
      var segs = [], cur = [], prev = null, span = graph ? (y1 - y0) : H;
      var lo = graph ? y0 - span : -H, hi = graph ? y1 + span : 2 * H;
      for (var i = 0; i <= n; i++) {
        var t = a + (b - a) * i / n, px, py;
        try { var r = f(t); px = isParam ? r[0] : t; py = isParam ? r[1] : r; } catch (e) { py = NaN; }
        var bad = !isFinite(px) || !isFinite(py) || py < lo || py > hi;
        var jump = prev && !bad && Math.abs(py - prev[1]) > span * 1.5;
        if (bad || jump) { if (cur.length > 1) segs.push(cur); cur = bad ? [] : [[px, py]]; prev = bad ? null : [px, py]; continue; }
        cur.push([px, py]); prev = [px, py];
      }
      if (cur.length > 1) segs.push(cur);
      return segs.map(function (s) { return "M" + s.map(P).join("L"); }).join(" ");
    }

    /* ---- axes ---- */
    if (axes && graph) {
      var axC = "var(--line)", axInk = "var(--muted)";
      var xs = axes.xt, ys = axes.yt, pi = !!axes.pi;
      if (!xs) { var st = pi ? Math.PI / 2 : niceStep(x1 - x0, 7); xs = []; for (var v = Math.ceil(x0 / st) * st; v <= x1 + 1e-9; v += st) xs.push(v); }
      if (!ys) { var st2 = niceStep(y1 - y0, 5); ys = []; for (var v2 = Math.ceil(y0 / st2) * st2; v2 <= y1 + 1e-9; v2 += st2) ys.push(v2); }
      var ax = Math.min(Math.max(0, x0), x1), ay = Math.min(Math.max(0, y0), y1);
      var axPx = X(ax), ayPx = Y(ay);
      if (axes.grid !== false) {
        xs.forEach(function (v) { var vv = typeof v === "object" ? v.v : v; if (Math.abs(vv - ax) < 1e-9) return; out.push('<line x1="' + X(vv).toFixed(1) + '" y1="' + pad.t + '" x2="' + X(vv).toFixed(1) + '" y2="' + (pad.t + ph) + '"' + sty({ s: "var(--line)", w: 1 }) + "/>"); });
        ys.forEach(function (v) { var vv = typeof v === "object" ? v.v : v; if (Math.abs(vv - ay) < 1e-9) return; out.push('<line x1="' + pad.l + '" y1="' + Y(vv).toFixed(1) + '" x2="' + (pad.l + pw) + '" y2="' + Y(vv).toFixed(1) + '"' + sty({ s: "var(--line)", w: 1 }) + "/>"); });
      }
      out.push('<line x1="' + pad.l + '" y1="' + ayPx.toFixed(1) + '" x2="' + (pad.l + pw + 8) + '" y2="' + ayPx.toFixed(1) + '"' + sty({ s: axC, w: 1.4 }) + "/>");
      out.push(arrowHead(pad.l, ayPx, pad.l + pw + 8, ayPx, axC, 1));
      out.push('<line x1="' + axPx.toFixed(1) + '" y1="' + (pad.t + ph) + '" x2="' + axPx.toFixed(1) + '" y2="' + (pad.t - 8) + '"' + sty({ s: axC, w: 1.4 }) + "/>");
      out.push(arrowHead(axPx, pad.t + ph, axPx, pad.t - 8, axC, 1));
      xs.forEach(function (v) {
        var vv = typeof v === "object" ? v.v : v, lab = typeof v === "object" ? v.label : tickLabel(vv, pi);
        if (Math.abs(vv - ax) < 1e-9 && Math.abs(ay) < 1e-9) return;
        out.push('<line x1="' + X(vv).toFixed(1) + '" y1="' + (ayPx - 3).toFixed(1) + '" x2="' + X(vv).toFixed(1) + '" y2="' + (ayPx + 3).toFixed(1) + '"' + sty({ s: axC, w: 1.2 }) + "/>");
        out.push(text(X(vv), ayPx + 4, lab, { pos: "s", size: 11, c: "muted", halo: false }));
      });
      ys.forEach(function (v) {
        var vv = typeof v === "object" ? v.v : v, lab = typeof v === "object" ? v.label : tickLabel(vv, false);
        if (Math.abs(vv - ay) < 1e-9) return;
        out.push('<line x1="' + (axPx - 3).toFixed(1) + '" y1="' + Y(vv).toFixed(1) + '" x2="' + (axPx + 3).toFixed(1) + '" y2="' + Y(vv).toFixed(1) + '"' + sty({ s: axC, w: 1.2 }) + "/>");
        out.push(text(axPx - 5, Y(vv), lab, { pos: "w", size: 11, c: "muted", halo: false, off: 4 }));
      });
      if (Math.abs(ax) < 1e-9 && Math.abs(ay) < 1e-9) out.push(text(axPx - 4, ayPx + 4, "O", { pos: "sw", size: 11, c: "muted", halo: false, off: 3 }));
      out.push(text(pad.l + pw + 8, ayPx - 6, axes.x === undefined ? "x" : axes.x, { pos: "n", size: 12.5, i: true, c: "text2", off: 4 }));
      out.push(text(axPx + 8, pad.t - 6, axes.y === undefined ? "y" : axes.y, { pos: "e", size: 12.5, i: true, c: "text2", off: 2 }));
      defs.push('<clipPath id="' + id + 'c"><rect x="' + pad.l + '" y="' + pad.t + '" width="' + pw + '" height="' + ph + '"/></clipPath>');
    }

    /* ---- diagram nodes: geometry first, so edges meet their outlines ---- */
    var NODES = {}, under = [];
    (spec.items || []).forEach(function (it) {
      if (!it || it.node == null || !it.at) return;
      var shp = it.shape || "circle", nx = X(it.at[0]), ny = Y(it.at[1]);
      var g = { x: nx, y: ny, shape: shp, r: num(it.r, 20) };
      if (shp === "class") {
        g.hw = num(it.w, 150) / 2;
        g.hh = classH(it.lines) / 2;
        g.y = ny + g.hh;
      } else if (shp !== "circle" && shp !== "double") { g.hw = num(it.w, 80) / 2; g.hh = num(it.h, 36) / 2; }
      NODES[String(it.node)] = g;
    });
    /* where the line from a node's centre towards (tx, ty) leaves it */
    function rim(g, tx, ty) {
      var dx = tx - g.x, dy = ty - g.y, L = Math.hypot(dx, dy) || 1;
      if (!g.hw) { var rr = g.r + (g.shape === "double" ? 4 : 0); return [g.x + dx / L * rr, g.y + dy / L * rr]; }
      if (g.shape === "diamond") { var k = 1 / (Math.abs(dx) / g.hw + Math.abs(dy) / g.hh || 1); return [g.x + dx * k, g.y + dy * k]; }
      if (g.shape === "none") return [g.x + dx / L * 12, g.y + dy / L * 12];
      var sx2 = Math.abs(dx) > 1e-9 ? g.hw / Math.abs(dx) : Infinity, sy2 = Math.abs(dy) > 1e-9 ? g.hh / Math.abs(dy) : Infinity, s2 = Math.min(sx2, sy2);
      return [g.x + dx * s2, g.y + dy * s2];
    }
    function gatePath(t, gx, gy) {
      var x0 = gx - 22, y0 = gy - 18, y1 = gy + 18, base = t.replace(/^N(?=AND|OR)|^X?N(?=OR$)/, "");
      var bubble = /^NAND|^NOR|^XNOR|^NOT/.test(t), outX = gx + 22 + (bubble ? 7 : 0), inX = x0, p = "";
      if (t === "NOT") { p = "M" + x0 + "," + (gy - 14) + "L" + (gx + 14) + "," + gy + "L" + x0 + "," + (gy + 14) + "Z"; outX = gx + 14 + 7; }
      else if (base === "AND" || t === "AND" || t === "NAND") p = "M" + x0 + "," + y0 + "H" + (gx + 2) + "A18,18 0 0 1 " + (gx + 2) + "," + y1 + "H" + x0 + "Z";
      else { p = "M" + x0 + "," + y0 + "Q" + (gx - 12) + "," + gy + " " + x0 + "," + y1 + "Q" + (gx + 8) + "," + y1 + " " + (gx + 22) + "," + gy + "Q" + (gx + 8) + "," + y0 + " " + x0 + "," + y0 + "Z"; inX = x0 + 6; }
      var extra = /^X/.test(t) ? '<path d="M' + (x0 - 6) + "," + y0 + "Q" + (gx - 18) + "," + gy + " " + (x0 - 6) + "," + y1 + '"' + sty({ s: "var(--text-2)", w: 1.6 }) + "/>" : "";
      if (/^X/.test(t)) inX = x0;
      var bub = bubble ? '<circle cx="' + (outX - 3.5) + '" cy="' + gy + '" r="3.5"' + sty({ f: "var(--s1)", s: "var(--text-2)", w: 1.6 }) + "/>" : "";
      return { svg: '<path d="' + p + '"' + sty({ f: "var(--s2)", s: "var(--text-2)", w: 1.6, lj: "round" }) + "/>" + extra + bub, outX: outX, inX: inX };
    }

    /* ---- items ---- */
    var clipped = [], free = [];
    (spec.items || []).forEach(function (it) {
      if (!it || typeof it !== "object") return;
      var s = "";
      if (it.bars) {
        it.bars.forEach(function (b) {
          var bxp = X(Math.min(b[0], b[1])), bwp = Math.abs(X(b[1]) - X(b[0])), byp = Y(Math.max(0, b[2])), bhp = Math.abs(Y(0) - Y(b[2]));
          free.push('<rect x="' + bxp.toFixed(1) + '" y="' + byp.toFixed(1) + '" width="' + bwp.toFixed(1) + '" height="' + bhp.toFixed(1) + '"' +
            sty({ f: col(it.fill || it.c, "accent"), fo: num(it.alpha, 0.22), s: col(it.c, "accent"), w: num(it.w, 1.4) }) + "/>");
        });
        return;
      }
      if (it.boxplot) {
        var bp = it.boxplot, yc = num(it.y, 1), hh = num(it.h, 0.4), bc = col(it.c, "accent"), sw = sty({ s: bc, w: num(it.w, 1.8), lc: "round" });
        var L = function (a, b2, c2, d2) { return '<line x1="' + X(a).toFixed(1) + '" y1="' + Y(b2).toFixed(1) + '" x2="' + X(c2).toFixed(1) + '" y2="' + Y(d2).toFixed(1) + '"' + sw + "/>"; };
        free.push('<rect x="' + X(bp.q1).toFixed(1) + '" y="' + Y(yc + hh).toFixed(1) + '" width="' + (X(bp.q3) - X(bp.q1)).toFixed(1) + '" height="' + (Y(yc - hh) - Y(yc + hh)).toFixed(1) + '"' +
          sty({ f: bc, fo: 0.12, s: bc, w: num(it.w, 1.8) }) + "/>");
        free.push(L(bp.med, yc + hh, bp.med, yc - hh) + L(bp.min, yc, bp.q1, yc) + L(bp.q3, yc, bp.max, yc) +
          L(bp.min, yc + hh * 0.5, bp.min, yc - hh * 0.5) + L(bp.max, yc + hh * 0.5, bp.max, yc - hh * 0.5));
        (bp.out || []).forEach(function (o) { free.push(text(X(o), Y(yc), "×", { pos: "c", c: it.c || "accent", size: 14, halo: false })); });
        return;
      }
      if (it.edge) {
        var A2 = NODES[String(it.edge[0])], B2 = NODES[String(it.edge[1])];
        if (!A2 || !B2) return;
        var ec = col(it.c, "text2"), ew = num(it.w, 1.6), ep = sty({ s: ec, w: ew, lc: "round", lj: "round", d: dashOf(it) }), es = "";
        var lab = it.label != null ? String(it.label) : "", lx2, ly2;
        if (A2 === B2) {
          var side = it.loop || "n", ang0 = { n: -90, s: 90, e: 0, w: 180 }[side] * Math.PI / 180, rr2 = A2.hw ? Math.max(A2.hw, A2.hh) : A2.r + (A2.shape === "double" ? 4 : 0);
          var pa = [A2.x + rr2 * Math.cos(ang0 - 0.45), A2.y + rr2 * Math.sin(ang0 - 0.45)], pb = [A2.x + rr2 * Math.cos(ang0 + 0.45), A2.y + rr2 * Math.sin(ang0 + 0.45)];
          var far = rr2 + 38, ca = [A2.x + far * Math.cos(ang0 - 0.6), A2.y + far * Math.sin(ang0 - 0.6)], cb = [A2.x + far * Math.cos(ang0 + 0.6), A2.y + far * Math.sin(ang0 + 0.6)];
          es += '<path d="M' + pa[0].toFixed(1) + "," + pa[1].toFixed(1) + "C" + ca[0].toFixed(1) + "," + ca[1].toFixed(1) + " " + cb[0].toFixed(1) + "," + cb[1].toFixed(1) + " " + pb[0].toFixed(1) + "," + pb[1].toFixed(1) + '"' + ep + "/>";
          if (it.dir !== false) es += arrowHead(cb[0], cb[1], pb[0], pb[1], ec, ew);
          lx2 = A2.x + (rr2 + 36) * Math.cos(ang0); ly2 = A2.y + (rr2 + 36) * Math.sin(ang0);
          if (lab) es += text(lx2, ly2, lab, { pos: side === "n" ? "n" : side === "s" ? "s" : side, off: 4, c: it.lc || "text", size: it.size || 12 });
          under.push(es); return;
        }
        var bend = num(it.bend, 0), mx2 = (A2.x + B2.x) / 2, my2 = (A2.y + B2.y) / 2, ddx = B2.x - A2.x, ddy = B2.y - A2.y, dl = Math.hypot(ddx, ddy) || 1;
        var cx2 = mx2 + (ddy / dl) * bend, cy2 = my2 - (ddx / dl) * bend;
        var s0 = rim(A2, bend ? cx2 : B2.x, bend ? cy2 : B2.y), s1 = rim(B2, bend ? cx2 : A2.x, bend ? cy2 : A2.y);
        if (bend) es += '<path d="M' + s0[0].toFixed(1) + "," + s0[1].toFixed(1) + "Q" + cx2.toFixed(1) + "," + cy2.toFixed(1) + " " + s1[0].toFixed(1) + "," + s1[1].toFixed(1) + '"' + ep + "/>";
        else es += '<line x1="' + s0[0].toFixed(1) + '" y1="' + s0[1].toFixed(1) + '" x2="' + s1[0].toFixed(1) + '" y2="' + s1[1].toFixed(1) + '"' + ep + "/>";
        if (it.dir) es += arrowHead(bend ? cx2 : s0[0], bend ? cy2 : s0[1], s1[0], s1[1], ec, ew);
        if (it.dir === "both") es += arrowHead(bend ? cx2 : s1[0], bend ? cy2 : s1[1], s0[0], s0[1], ec, ew);
        var tpos = num(it.lpos, 0.5), q = function (a, b3, c3) { return (1 - tpos) * (1 - tpos) * a + 2 * (1 - tpos) * tpos * b3 + tpos * tpos * c3; };
        var mxl = bend ? q(s0[0], cx2, s1[0]) : s0[0] + (s1[0] - s0[0]) * tpos, myl = bend ? q(s0[1], cy2, s1[1]) : s0[1] + (s1[1] - s0[1]) * tpos;
        var nxl = ddy / dl, nyl = -ddx / dl, lo = num(it.loff, 11) * (bend < 0 ? -1 : 1);
        if (lab) es += text(mxl + nxl * lo, myl + nyl * lo, lab, { pos: "c", c: it.lc || "text", size: it.size || 12, i: it.i });
        if (it.ends) {
          [0, 1].forEach(function (k2) {
            if (it.ends[k2] == null || it.ends[k2] === "") return;
            var from = k2 ? s1 : s0, to = k2 ? s0 : s1, vx = to[0] - from[0], vy = to[1] - from[1], vl = Math.hypot(vx, vy) || 1;
            es += text(from[0] + vx / vl * 16 + (-vy / vl) * 9, from[1] + vy / vl * 16 + (vx / vl) * 9, String(it.ends[k2]), { pos: "c", c: it.lc || "text", size: 11.5, b: true });
          });
        }
        under.push(es); return;
      }
      if (it.node != null && it.at) {
        var g2 = NODES[String(it.node)], nc = col(it.c, "text2"), nf = it.fill ? col(it.fill) : "var(--s2)", nt = it.t != null ? String(it.t) : String(it.node);
        var paintN = sty({ f: nf, fo: it.fill ? num(it.alpha, 0.2) : null, s: nc, w: num(it.w2, 1.6), d: dashOf(it) });
        if (g2.shape === "circle" || g2.shape === "double") {
          s += '<circle cx="' + g2.x.toFixed(1) + '" cy="' + g2.y.toFixed(1) + '" r="' + g2.r + '"' + paintN + "/>";
          if (g2.shape === "double") s += '<circle cx="' + g2.x.toFixed(1) + '" cy="' + g2.y.toFixed(1) + '" r="' + (g2.r + 4) + '"' + sty({ s: nc, w: 1.4 }) + "/>";
        } else if (g2.shape === "class") {
          var lines = it.lines || [], top = g2.y - g2.hh, yy = top + 20, rows = [];
          s += '<rect x="' + (g2.x - g2.hw).toFixed(1) + '" y="' + top.toFixed(1) + '" width="' + (2 * g2.hw) + '" height="' + (2 * g2.hh).toFixed(1) + '"' + paintN + "/>";
          rows.push(text(g2.x, top + 13, nt, { pos: "c", b: true, c: "text", size: 12.5 }));
          s += '<line x1="' + (g2.x - g2.hw).toFixed(1) + '" y1="' + (top + 26) + '" x2="' + (g2.x + g2.hw).toFixed(1) + '" y2="' + (top + 26) + '"' + sty({ s: nc, w: 1.2 }) + "/>";
          yy = top + 26;
          lines.forEach(function (l) {
            if (l === "---") { s += '<line x1="' + (g2.x - g2.hw).toFixed(1) + '" y1="' + (yy + 4).toFixed(1) + '" x2="' + (g2.x + g2.hw).toFixed(1) + '" y2="' + (yy + 4).toFixed(1) + '"' + sty({ s: nc, w: 1.2 }) + "/>"; yy += 4; return; }
            yy += 18; rows.push(text(g2.x - g2.hw + 8, yy - 6, l, { pos: "e", off: 0, c: "text2", size: 11.5, halo: false }));
          });
          free.push(s + rows.join("")); return;
        } else if (g2.shape === "diamond") {
          s += '<path d="M' + g2.x + "," + (g2.y - g2.hh) + "L" + (g2.x + g2.hw) + "," + g2.y + "L" + g2.x + "," + (g2.y + g2.hh) + "L" + (g2.x - g2.hw) + "," + g2.y + 'Z"' + paintN + "/>";
        } else if (g2.shape !== "none") {
          var rx2 = g2.shape === "pill" ? g2.hh : g2.shape === "round" ? 9 : 2;
          s += '<rect x="' + (g2.x - g2.hw).toFixed(1) + '" y="' + (g2.y - g2.hh).toFixed(1) + '" width="' + (2 * g2.hw) + '" height="' + (2 * g2.hh) + '" rx="' + rx2 + '"' + paintN + "/>";
        }
        String(nt).split("\n").forEach(function (ln, li, all) {
          s += text(g2.x, g2.y + (li - (all.length - 1) / 2) * 15, ln, { pos: "c", c: it.lc || "text", size: it.size || 12.5, b: it.b, i: it.i, halo: false });
        });
        if (it.start) {
          var sd = it.start === true ? "w" : it.start, dv = { w: [-1, 0], e: [1, 0], n: [0, -1], s: [0, 1] }[sd] || [-1, 0];
          var rimP = rim(g2, g2.x + dv[0] * 100, g2.y + dv[1] * 100), st0 = [rimP[0] + dv[0] * 30, rimP[1] + dv[1] * 30];
          s += '<line x1="' + st0[0].toFixed(1) + '" y1="' + st0[1].toFixed(1) + '" x2="' + rimP[0].toFixed(1) + '" y2="' + rimP[1].toFixed(1) + '"' + sty({ s: nc, w: 1.6 }) + "/>" + arrowHead(st0[0], st0[1], rimP[0], rimP[1], nc, 1.6);
        }
        free.push(s); return;
      }
      if (it.tree) {
        var tl = treeLayout(it), tr = num(it.r, 17), tc = col(it.c, "text2");
        tl.edges.forEach(function (e) {
          var ex = e.b.px - e.a.px, ey = e.b.py - e.a.py, el2 = Math.hypot(ex, ey) || 1;
          under.push('<line x1="' + (X(e.a.px) + ex / el2 * tr).toFixed(1) + '" y1="' + (Y(e.a.py) + ey / el2 * tr).toFixed(1) + '" x2="' + (X(e.b.px) - ex / el2 * tr).toFixed(1) + '" y2="' + (Y(e.b.py) - ey / el2 * tr).toFixed(1) + '"' + sty({ s: tc, w: 1.6, lc: "round" }) + "/>");
          if (it.edges && e.side >= 0) under.push(text(X((e.a.px + e.b.px) / 2) + (e.side ? 9 : -9), Y((e.a.py + e.b.py) / 2) - 4, String(it.edges).charAt(e.side), { pos: "c", c: "accent", size: 11.5, b: true }));
        });
        tl.nodes.forEach(function (n) {
          var box = it.shape === "box";
          s += box ? '<rect x="' + (X(n.px) - tr * 1.3).toFixed(1) + '" y="' + (Y(n.py) - tr * 0.8).toFixed(1) + '" width="' + (tr * 2.6).toFixed(1) + '" height="' + (tr * 1.6).toFixed(1) + '" rx="4"' + sty({ f: "var(--s2)", s: tc, w: 1.6 }) + "/>"
            : '<circle cx="' + X(n.px).toFixed(1) + '" cy="' + Y(n.py).toFixed(1) + '" r="' + tr + '"' + sty({ f: "var(--s2)", s: tc, w: 1.6 }) + "/>";
          s += text(X(n.px), Y(n.py), n.t, { pos: "c", c: "text", size: n.t.length > 3 ? 10.5 : 12.5, halo: false });
        });
        free.push(s); return;
      }
      if (it.circuit) {
        var cc2 = it.circuit, lay = circuitLayout(cc2, it.at), shapes = {}, wires = [], parts2 = [];
        (cc2.gates || []).forEach(function (g) {
          if (!GATES[g.type]) return;
          var p3 = lay.pos[g.id]; shapes[g.id] = gatePath(g.type, X(p3.x), Y(p3.y));
          parts2.push(shapes[g.id].svg);
          /* exam drawings carry symbols only ("name the gate" is a question);
             `named` prints each gate's type inside it for teaching */
          if (cc2.named) parts2.push(text(X(p3.x) - 4, Y(p3.y), g.type, { pos: "c", size: 9.5, c: "muted", halo: false }));
        });
        var outOf = function (src) { var p4 = lay.pos[src]; if (!p4) return null; return shapes[src] ? [shapes[src].outX, Y(p4.y)] : [X(p4.x) + 6, Y(p4.y)]; };
        var fan = {};
        (cc2.gates || []).forEach(function (g) {
          if (!shapes[g.id]) return;
          var k3 = (g.in || []).length, gy2 = Y(lay.pos[g.id].y);
          (g.in || []).forEach(function (src, j) {
            var o = outOf(src); if (!o) return;
            var py2 = k3 === 1 ? gy2 : gy2 + (j - (k3 - 1) / 2) * 14, mxw = (o[0] + shapes[g.id].inX) / 2 + (j - (k3 - 1) / 2) * 6;
            if (!shapes[src]) mxw = Math.min(mxw, o[0] + 14 + j * 5);
            fan[src] = (fan[src] || 0) + 1;
            wires.push('<path d="M' + o[0].toFixed(1) + "," + o[1].toFixed(1) + "H" + mxw.toFixed(1) + "V" + py2.toFixed(1) + "H" + shapes[g.id].inX.toFixed(1) + '"' + sty({ s: "var(--text-2)", w: 1.5, lj: "round" }) + "/>");
          });
        });
        (cc2.inputs || []).forEach(function (n) {
          var p5 = lay.pos[n];
          parts2.push('<circle cx="' + (X(p5.x) + 6).toFixed(1) + '" cy="' + Y(p5.y).toFixed(1) + '" r="3"' + sty({ f: "var(--text-2)" }) + "/>");
          parts2.push(text(X(p5.x) - 4, Y(p5.y), n, { pos: "w", off: 4, c: "text", b: true, i: true, halo: false }));
        });
        var outs = cc2.outs || (cc2.out ? { Q: cc2.out } : {});
        Object.keys(outs).forEach(function (name) {
          var o2 = outOf(outs[name]); if (!o2) return;
          wires.push('<path d="M' + o2[0].toFixed(1) + "," + o2[1].toFixed(1) + "H" + (o2[0] + 34).toFixed(1) + '"' + sty({ s: "var(--text-2)", w: 1.5 }) + "/>");
          parts2.push(text(o2[0] + 38, o2[1], name, { pos: "e", off: 0, c: "text", b: true, i: true, halo: false }));
        });
        (cc2.gates || []).forEach(function (g) {
          if (!g.label || !shapes[g.id]) return;
          var o3 = outOf(g.id);
          parts2.push(text(o3[0] + 10, o3[1] - 4, g.label, { pos: "n", off: 3, c: "accent", b: true, i: true, size: 12 }));
        });
        under.push(wires.join(""));
        free.push(parts2.join(""));
        return;
      }
      if (it.fn != null || it.param) {
        var isParam = !!it.param, f;
        if (isParam) {
          var fx = compile(it.param.x, ["t"]), fy = compile(it.param.y, ["t"]);
          if (!fx || !fy) return;
          f = function (t) { return [fx(t), fy(t)]; };
        } else { f = compile(it.fn, ["x"]); if (!f) return; }
        var a = isParam ? num(it.t && it.t[0], 0) : num(it.from, graph ? x0 : 0);
        var b = isParam ? num(it.t && it.t[1], 2 * Math.PI) : num(it.to, graph ? x1 : W);
        s += '<path d="' + curvePath(f, a, b, num(it.n, 240), isParam) + '"' + strokePaint(it, "accent", 2.2) + "/>";
        clipped.push(s);
        if (it.label) {
          var lx = isParam ? a : num(it.at, a + (b - a) * 0.8), lp;
          try { lp = isParam ? f(lx) : [lx, f(lx)]; } catch (e) { lp = null; }
          if (lp && isFinite(lp[1])) free.push(text(X(lp[0]), Y(lp[1]), it.label, { pos: it.pos || "ne", c: it.c || "accent", i: false, b: true, dx: it.dx, dy: it.dy }));
        }
        return;
      }
      if (it.shade) {
        var sh = it.shade, f1 = compile(sh.fn, ["x"]), f2 = sh.fn2 != null ? compile(sh.fn2, ["x"]) : null;
        if (!f1) return;
        var a2 = num(sh.from, x0), b2 = num(sh.to, x1), n2 = num(it.n, 120), top = [], bot = [];
        for (var i = 0; i <= n2; i++) { var t = a2 + (b2 - a2) * i / n2; top.push([t, f1(t)]); bot.push([t, f2 ? f2(t) : 0]); }
        var d = "M" + top.map(P).join("L") + "L" + bot.reverse().map(P).join("L") + "Z";
        clipped.push('<path d="' + d + '"' + sty({ f: col(it.c, "accent"), fo: num(it.alpha, 0.18) }) + "/>");
        return;
      }
      if (it.line || it.vec) {
        var ln = it.line || it.vec, p1 = ln[0], p2 = ln[1], c = col(it.c, it.vec ? "accent2" : "text2"), w = num(it.w, it.vec ? 2.2 : 1.6);
        var ax1 = X(p1[0]), ay1 = Y(p1[1]), bx1 = X(p2[0]), by1 = Y(p2[1]);
        s += '<line x1="' + ax1.toFixed(1) + '" y1="' + ay1.toFixed(1) + '" x2="' + bx1.toFixed(1) + '" y2="' + by1.toFixed(1) + '"' + strokePaint(it, it.vec ? "accent2" : "text2", w) + "/>";
        if (it.arrow || it.vec) s += arrowHead(ax1, ay1, bx1, by1, c, w);
        if (it.arrow === "both") s += arrowHead(bx1, by1, ax1, ay1, c, w);
        if (it.label) {
          var lp2 = num(it.lpos, 0.5), mx = ax1 + (bx1 - ax1) * lp2, my = ay1 + (by1 - ay1) * lp2;
          var nx = -(by1 - ay1), ny = (bx1 - ax1), nl = Math.hypot(nx, ny) || 1, offv = num(it.loff, 10);
          s += text(mx + nx / nl * offv, my + ny / nl * offv, it.label, { pos: "c", c: it.lc || it.c || (it.vec ? "accent2" : "text2"), i: it.i !== false, b: !!it.vec, size: it.size });
        }
        free.push(s); return;
      }
      if (it.poly) {
        var d2 = "M" + it.poly.map(P).join("L") + (it.close === false ? "" : "Z");
        free.push('<path d="' + d2 + '"' + sty({ f: it.fill ? col(it.fill) : null, fo: it.fill ? num(it.alpha, 0.16) : null,
          s: col(it.c, "text2"), w: num(it.w, 1.8), lj: "round", d: dashOf(it) }) + "/>");
        return;
      }
      if (it.circle) {
        var cc = it.circle, rx = cc[2] * SX, ry = cc[2] * SY;
        free.push('<ellipse cx="' + X(cc[0]).toFixed(1) + '" cy="' + Y(cc[1]).toFixed(1) + '" rx="' + rx.toFixed(1) + '" ry="' + ry.toFixed(1) + '"' +
          sty({ f: it.fill ? col(it.fill) : null, fo: it.fill ? num(it.alpha, 0.14) : null, s: col(it.c, "text2"), w: num(it.w, 1.8), d: dashOf(it) }) + "/>");
        return;
      }
      if (it.arc) {
        var ar = it.arc, acx = X(ar[0]), acy = Y(ar[1]), r = ar[2], a1 = ar[3] * Math.PI / 180, a2r = ar[4] * Math.PI / 180;
        if (a2r < a1) a2r += 2 * Math.PI;
        var sxp = acx + r * Math.cos(a1), syp = acy - r * Math.sin(a1), exp = acx + r * Math.cos(a2r), eyp = acy - r * Math.sin(a2r);
        var large = (a2r - a1) > Math.PI ? 1 : 0;
        var dArc = (it.fill ? "M" + acx.toFixed(1) + "," + acy.toFixed(1) + "L" : "M") + sxp.toFixed(1) + "," + syp.toFixed(1) + "A" + r + "," + r + " 0 " + large + " 0 " + exp.toFixed(1) + "," + eyp.toFixed(1) + (it.fill ? "Z" : "");
        free.push('<path d="' + dArc + '"' + sty({ f: it.fill ? col(it.fill) : null, fo: it.fill ? num(it.alpha, 0.22) : null, s: col(it.c, "accent2"), w: num(it.w, 1.5) }) + "/>");
        if (it.label) { var am = (a1 + a2r) / 2, lr = r + num(it.loff, 11); free.push(text(acx + lr * Math.cos(am), acy - lr * Math.sin(am), it.label, { pos: "c", c: it.lc || it.c || "accent2", i: true, size: it.size })); }
        return;
      }
      if (it.rangle) {
        var ra = it.rangle, c0 = [X(ra[0][0]), Y(ra[0][1])], u = [X(ra[1][0]) - c0[0], Y(ra[1][1]) - c0[1]], v3 = [X(ra[2][0]) - c0[0], Y(ra[2][1]) - c0[1]];
        var ul = Math.hypot(u[0], u[1]) || 1, vl = Math.hypot(v3[0], v3[1]) || 1, sz = num(it.size, 10);
        u = [u[0] / ul * sz, u[1] / ul * sz]; v3 = [v3[0] / vl * sz, v3[1] / vl * sz];
        free.push('<path d="M' + (c0[0] + u[0]).toFixed(1) + "," + (c0[1] + u[1]).toFixed(1) + "L" + (c0[0] + u[0] + v3[0]).toFixed(1) + "," + (c0[1] + u[1] + v3[1]).toFixed(1) + "L" + (c0[0] + v3[0]).toFixed(1) + "," + (c0[1] + v3[1]).toFixed(1) + '"' + sty({ s: col(it.c, "text2"), w: 1.3 }) + "/>");
        return;
      }
      if (it.pt) {
        var pp = it.pt, pr = num(it.r, 3.6), pc = col(it.c, "accent2");
        s += '<circle cx="' + X(pp[0]).toFixed(1) + '" cy="' + Y(pp[1]).toFixed(1) + '" r="' + pr + '"' + sty({ f: it.open ? "var(--s1)" : pc, s: pc, w: 1.8 }) + "/>";
        if (it.label) s += text(X(pp[0]), Y(pp[1]), it.label, { pos: it.pos || "ne", c: it.lc || it.c || "text", i: it.i !== false, b: it.b, size: it.size, dx: it.dx, dy: it.dy });
        free.push(s); return;
      }
      if (it.text) {
        free.push(text(X(it.text[0]), Y(it.text[1]), it.t, { pos: it.pos || "c", c: it.c || "text2", i: it.i, b: it.b, size: it.size, dx: it.dx, dy: it.dy, off: it.off }));
        return;
      }
      if (it.vline != null || it.hline != null) {
        var isV = it.vline != null, vv2 = isV ? X(it.vline) : Y(it.hline);
        var ln2 = isV ? '<line x1="' + vv2.toFixed(1) + '" y1="' + pad.t + '" x2="' + vv2.toFixed(1) + '" y2="' + (pad.t + ph) + '"'
          : '<line x1="' + pad.l + '" y1="' + vv2.toFixed(1) + '" x2="' + (pad.l + pw) + '" y2="' + vv2.toFixed(1) + '"';
        free.push(ln2 + sty({ s: col(it.c, "danger"), w: num(it.w, 1.3), d: it.dash === false ? null : "4 4" }) + "/>");
        if (it.label) free.push(isV ? text(vv2, pad.t + 4, it.label, { pos: "e", c: it.c || "danger", i: true, size: 11.5 }) : text(pad.l + pw - 4, vv2, it.label, { pos: "n", c: it.c || "danger", i: true, size: 11.5, dx: -10 }));
        return;
      }
      if (it.ticks) {
        var tk = it.ticks, tp1 = [X(tk[0][0]), Y(tk[0][1])], tp2 = [X(tk[1][0]), Y(tk[1][1])], cnt = num(it.n, 1);
        var dxT = tp2[0] - tp1[0], dyT = tp2[1] - tp1[1], lenT = Math.hypot(dxT, dyT) || 1, nxT = -dyT / lenT * 5, nyT = dxT / lenT * 5;
        for (var k = 0; k < cnt; k++) {
          var tt = 0.5 + (k - (cnt - 1) / 2) * 0.06, cxT = tp1[0] + dxT * tt, cyT = tp1[1] + dyT * tt;
          free.push('<line x1="' + (cxT - nxT).toFixed(1) + '" y1="' + (cyT - nyT).toFixed(1) + '" x2="' + (cxT + nxT).toFixed(1) + '" y2="' + (cyT + nyT).toFixed(1) + '"' + sty({ s: col(it.c, "text2"), w: 1.4 }) + "/>");
        }
        return;
      }
    });

    var body = (defs.length ? "<defs>" + defs.join("") + "</defs>" : "") + out.join("") +
      (clipped.length ? '<g clip-path="url(#' + id + 'c)">' + clipped.join("") + "</g>" : "") + under.join("") + free.join("");
    var alt = spec.alt || spec.cap || "diagram";
    var svg = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(alt) + '" class="k-fig-svg" style="--fg-maxw:' + W + 'px">' + body + "</svg>";
    return '<figure class="k-n-fig">' + svg + (spec.cap ? "<figcaption>" + (window.KOS.content ? KOS.content.inline(spec.cap) : esc(spec.cap)) + "</figcaption>" : "") + "</figure>";
  }

  /* one figure or several (`fig` and `msFig` may be either) */
  function list(f) { return !f ? [] : Array.isArray(f) ? f.filter(function (x) { return x && typeof x === "object"; }) : [f]; }
  function renderAll(f) { return list(f).map(render).join(""); }

  /* a figure as a PNG data URL in the current theme's colours, for putting
     on an ink page to draw over (a sketch "on the axes", a region to shade).
     The SVG's paint rides CSS custom properties, so every element's computed
     colours are written onto a copy before it is drawn into a canvas. */
  function toPNG(spec, cb, scale) {
    var host = document.createElement("div");
    host.className = "k-prose";
    host.setAttribute("aria-hidden", "true");
    host.style.cssText = "position:fixed;left:-9999px;top:0;visibility:hidden";
    host.innerHTML = render(spec);
    document.body.appendChild(host);
    var svg = host.querySelector("svg");
    if (!svg) { host.remove(); cb(null); return; }
    var vb = (svg.getAttribute("viewBox") || "0 0 360 240").split(/\s+/).map(Number), w = vb[2], h = vb[3];
    var copy = svg.cloneNode(true), src = svg.querySelectorAll("*"), dst = copy.querySelectorAll("*");
    for (var i = 0; i < src.length; i++) {
      var cs = getComputedStyle(src[i]), d = dst[i];
      ["fill", "fill-opacity", "stroke", "stroke-width", "stroke-dasharray", "stroke-linecap", "stroke-linejoin", "font-size", "font-style", "font-weight", "font-family", "paint-order"].forEach(function (p) {
        var v = cs.getPropertyValue(p); if (v) d.setAttribute(p, v);
      });
      d.removeAttribute("style"); d.removeAttribute("class");
    }
    copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    copy.setAttribute("width", w); copy.setAttribute("height", h);
    copy.removeAttribute("style"); copy.removeAttribute("class");
    host.remove();
    var k = scale || 2, img = new Image();
    img.onload = function () {
      var c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k);
      var ctx = c.getContext("2d"); ctx.scale(k, k); ctx.drawImage(img, 0, 0, w, h);
      try { cb(c.toDataURL("image/png"), w, h); } catch (e) { cb(null); }
    };
    img.onerror = function () { cb(null); };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(copy));
  }

  KOS.figures = { render: render, renderAll: renderAll, list: list, toPNG: toPNG, compile: compile };
})();
