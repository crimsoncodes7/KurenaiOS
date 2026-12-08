/* Kurenai OS — core/figdiagram.js
   The diagram kinds of KOS.figures (invariant 89c), in the ink-ui bundle
   so boot stays light (invariant 168): figures.js draws curves, regions and
   geometry at boot and hands these items here once this file is in.

   THE FIGURE LANGUAGE (every kind; graph coordinates when x/y ranges are
   given, pixels otherwise).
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
         a rooted tree from nested arrays (at = its top-left); null keeps
         a binary slot empty (BSTs draw in order); edges:"01" labels left 0 and right 1
     {circuit:{inputs:[…], gates:[{id, type, in:[…], label}], outs:{Q:id}},
         at:[x,y]}  a logic circuit laid out by depth (AND OR NOT NAND NOR
         XOR XNOR); `label` names an intermediate point; outs names outputs;
         named:true prints each gate's type (leave it off when the question
         asks the reader to name a gate)
   With no w/h a diagram sizes itself to what it draws.
   Expressions are a tiny whitelisted language (sin cos tan sec cosec cot
   exp ln log sqrt abs pi e, + - * / ^ and brackets) — nothing else runs.
   KOS.figures.toPNG(spec, cb(url, w, h), scale) rasterises a figure for the
   ink pad's "Draw on the figure". */
(function () {
  "use strict";
  var F = window.KOS && KOS.figures;
  if (!F || !F._use) return;
  var H = F._h, sty = H.sty, col = H.col, num = H.num;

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

  /* a diagram with no w/h takes the size of what it draws */
  function fit(spec) {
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
    return spec;
  }

  /* one figure: lay the nodes out, then draw each diagram item (true) or
     leave it to figures.js (false) */
  function begin(spec, c) {
    var X = c.X, Y = c.Y, text = c.text, arrowHead = c.arrowHead, dashOf = c.dashOf, free = c.free, under = c.under;
    /* ---- diagram nodes: geometry first, so edges meet their outlines ---- */
    var NODES = {};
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

    return function (it) {
      var s = "";
      if (it.bars) {
        it.bars.forEach(function (b) {
          var bxp = X(Math.min(b[0], b[1])), bwp = Math.abs(X(b[1]) - X(b[0])), byp = Y(Math.max(0, b[2])), bhp = Math.abs(Y(0) - Y(b[2]));
          free.push('<rect x="' + bxp.toFixed(1) + '" y="' + byp.toFixed(1) + '" width="' + bwp.toFixed(1) + '" height="' + bhp.toFixed(1) + '"' +
            sty({ f: col(it.fill || it.c, "accent"), fo: num(it.alpha, 0.22), s: col(it.c, "accent"), w: num(it.w, 1.4) }) + "/>");
        });
        return true;
      }
      if (it.boxplot) {
        var bp = it.boxplot, yc = num(it.y, 1), hh = num(it.h, 0.4), bc = col(it.c, "accent"), sw = sty({ s: bc, w: num(it.w, 1.8), lc: "round" });
        var L = function (a, b2, c2, d2) { return '<line x1="' + X(a).toFixed(1) + '" y1="' + Y(b2).toFixed(1) + '" x2="' + X(c2).toFixed(1) + '" y2="' + Y(d2).toFixed(1) + '"' + sw + "/>"; };
        free.push('<rect x="' + X(bp.q1).toFixed(1) + '" y="' + Y(yc + hh).toFixed(1) + '" width="' + (X(bp.q3) - X(bp.q1)).toFixed(1) + '" height="' + (Y(yc - hh) - Y(yc + hh)).toFixed(1) + '"' +
          sty({ f: bc, fo: 0.12, s: bc, w: num(it.w, 1.8) }) + "/>");
        free.push(L(bp.med, yc + hh, bp.med, yc - hh) + L(bp.min, yc, bp.q1, yc) + L(bp.q3, yc, bp.max, yc) +
          L(bp.min, yc + hh * 0.5, bp.min, yc - hh * 0.5) + L(bp.max, yc + hh * 0.5, bp.max, yc - hh * 0.5));
        (bp.out || []).forEach(function (o) { free.push(text(X(o), Y(yc), "×", { pos: "c", c: it.c || "accent", size: 14, halo: false })); });
        return true;
      }
      if (it.edge) {
        var A2 = NODES[String(it.edge[0])], B2 = NODES[String(it.edge[1])];
        if (!A2 || !B2) return true;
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
          under.push(es); return true;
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
        under.push(es); return true;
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
          free.push(s + rows.join("")); return true;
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
        free.push(s); return true;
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
        free.push(s); return true;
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
        /* wires: each vertical run gets its own track so no two nets
           overlap; a net that fans out shares one bus, dotted at every
           branch (the reader must see which wire goes where) */
        var W2 = [], used = [], wsty = sty({ s: "var(--text-2)", w: 1.5, lj: "round" });
        (cc2.gates || []).forEach(function (g) {
          if (!shapes[g.id]) return;
          var k3 = (g.in || []).length, gy2 = Y(lay.pos[g.id].y);
          (g.in || []).forEach(function (src, j) {
            var o = outOf(src); if (!o) return;
            W2.push({ src: src, o: o, y: k3 === 1 ? gy2 : gy2 + (j - (k3 - 1) / 2) * (k3 > 2 ? 11 : 16), x1: shapes[g.id].inX, isIn: !shapes[src] });
          });
        });
        /* every gate's box: no wire may run through one */
        var boxes = (cc2.gates || []).filter(function (g) { return shapes[g.id]; }).map(function (g) {
          var gy3 = Y(lay.pos[g.id].y); return { id: g.id, x0: shapes[g.id].inX - 6, x1: shapes[g.id].outX + 2, y0: gy3 - 21, y1: gy3 + 21 };
        });
        var hClear = function (y, xa, xb, w) { return !boxes.some(function (bx) { return bx.id !== w.src && bx.x1 > Math.min(xa, xb) + 1 && bx.x0 < Math.max(xa, xb) - 1 && y > bx.y0 && y < bx.y1 && !(bx.x0 >= w.x1 - 8); }); };
        var vClear = function (x, ya, yb) { return !boxes.some(function (bx) { return x > bx.x0 && x < bx.x1 && bx.y1 > Math.min(ya, yb) && bx.y0 < Math.max(ya, yb); }); };
        var clash = function (w, x, ya, yb) { return used.some(function (u) { return u.src !== w.src && Math.abs(u.x - x) < 9 && u.ylo - 5 < Math.max(ya, yb) && Math.min(ya, yb) < u.yhi + 5; }); };
        var take = function (w, x, ya, yb) { used.push({ src: w.src, x: x, ylo: Math.min(ya, yb), yhi: Math.max(ya, yb) }); };
        W2.slice().sort(function (a, b) { return Math.abs(b.y - b.o[1]) - Math.abs(a.y - a.o[1]); }).forEach(function (w) {
          w.tx = null; w.lane = null;
          var lo = w.o[0] + 8, hi = w.x1 - 8, oy = w.o[1];
          if (Math.abs(w.y - oy) < 0.5 && hClear(oy, w.o[0], w.x1, w)) return;
          var mid = w.isIn ? Math.min(lo + 8, (lo + hi) / 2) : (lo + hi) / 2, cands = [];
          for (var k = 0; k < 120; k++) { var c = mid + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 10; if (c >= lo && c <= hi) cands.push(c); }
          /* one turn: the same net's bus first, then the nearest free track */
          var ok = function (x) { return hClear(oy, w.o[0], x, w) && hClear(w.y, x, w.x1, w) && vClear(x, oy, w.y); };
          var mine = used.filter(function (u) { return u.src === w.src && u.x >= lo && u.x <= hi && ok(u.x) && !clash(w, u.x, oy, w.y); })[0];
          if (mine) { w.tx = mine.x; take(w, mine.x, oy, w.y); return; }
          for (var i = 0; i < cands.length && w.tx == null; i++) if (ok(cands[i]) && !clash(w, cands[i], oy, w.y)) w.tx = cands[i];
          if (w.tx != null) { take(w, w.tx, oy, w.y); return; }
          /* no straight way: out of the source, along a free lane, into the gate */
          var t1 = cands.filter(function (x) { return x < (lo + hi) / 2; }).sort(function (a, b) { return a - b; }), t2 = cands.filter(function (x) { return x >= (lo + hi) / 2; }).sort(function (a, b) { return b - a; });
          for (var d = 1; d < 40 && w.lane == null; d++) {
            [oy - d * 12, w.y + d * 12, oy + d * 12, w.y - d * 12].forEach(function (L) {
              if (w.lane != null) return;
              var a1 = t1.filter(function (x) { return hClear(oy, w.o[0], x, w) && vClear(x, oy, L) && !clash(w, x, oy, L); })[0];
              var a2 = t2.filter(function (x) { return hClear(w.y, x, w.x1, w) && vClear(x, L, w.y) && !clash(w, x, L, w.y); })[0];
              if (a1 != null && a2 != null && hClear(L, a1, a2, w)) { w.tx = a1; w.tx2 = a2; w.lane = L; }
            });
          }
          if (w.lane != null) { take(w, w.tx, oy, w.lane); take(w, w.tx2, w.lane, w.y); }
          else { w.tx = mid; take(w, mid, oy, w.y); }
        });
        var dots = {};
        W2.forEach(function (w) {
          var o = w.o;
          wires.push('<path d="M' + o[0].toFixed(1) + "," + o[1].toFixed(1) + (w.tx == null ? "" : w.lane != null ? "H" + w.tx.toFixed(1) + "V" + w.lane.toFixed(1) + "H" + w.tx2.toFixed(1) + "V" + w.y.toFixed(1) : "H" + w.tx.toFixed(1) + "V" + w.y.toFixed(1)) + "H" + w.x1.toFixed(1) + '"' + wsty + "/>");
          if (w.tx == null || w.lane != null) return;
          var net = W2.filter(function (v) { return v !== w && v.src === w.src; });
          var dir = w.y > o[1] ? 1 : -1;
          /* the shared line runs on past this turn: a branch */
          if (net.some(function (v) { return (v.tx == null ? v.x1 : v.tx) > w.tx + 0.5 || (v.tx === w.tx && (v.y - o[1]) * dir < 0); })) dots[w.tx.toFixed(1) + "," + o[1].toFixed(1)] = 1;
          /* the bus runs on past this wire's turn into its gate */
          if (net.some(function (v) { return v.tx === w.tx && (v.y - o[1]) * dir > (w.y - o[1]) * dir + 0.5; })) dots[w.tx.toFixed(1) + "," + w.y.toFixed(1)] = 1;
        });
        Object.keys(dots).forEach(function (k) { var p6 = k.split(","); wires.push('<circle cx="' + p6[0] + '" cy="' + p6[1] + '" r="2.6"' + sty({ f: "var(--text-2)" }) + "/>"); });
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
      return false;
    };
  }

  /* a figure as a PNG data URL in the current theme's colours, for putting
     on an ink page to draw over (a sketch "on the axes", a region to shade).
     The SVG's paint rides CSS custom properties, so every element's computed
     colours are written onto a copy before it is drawn into a canvas. */
  function toPNG(spec, cb, scale) {
    var host = document.createElement("div");
    host.className = "k-prose";
    host.setAttribute("aria-hidden", "true");
    host.hidden = true;
    host.innerHTML = F.render(spec);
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

  F.toPNG = toPNG;
  F._use({ fit: fit, begin: begin });
})();
