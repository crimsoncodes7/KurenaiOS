/* KOS.fileScan */
(function () {
  "use strict";
  window.KOS = window.KOS || {};
  function el() { return KOS.ui.el.apply(null, arguments); }
  var MAX_SIDE = 2400, PW = 1240, PH = 1754;

  function solve(A, b) {
    var n = b.length, M = A.map(function (r, i) { return r.concat([b[i]]); });
    for (var c = 0; c < n; c++) {
      var p = c;
      for (var r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      var t = M[c]; M[c] = M[p]; M[p] = t;
      if (Math.abs(M[c][c]) < 1e-12) return null;
      for (var r2 = 0; r2 < n; r2++) {
        if (r2 === c) continue;
        var f = M[r2][c] / M[c][c];
        for (var k = c; k <= n; k++) M[r2][k] -= f * M[c][k];
      }
    }
    return M.map(function (r, i) { return r[n] / r[i]; });
  }
  function homography(src, W, H) {
    var dst = [[0, 0], [W, 0], [W, H], [0, H]], A = [], b = [];
    for (var i = 0; i < 4; i++) {
      var x = dst[i][0], y = dst[i][1], u = src[i][0], v = src[i][1];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
      A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
    }
    var h = solve(A, b);
    return h ? h.concat([1]) : null;
  }
  function mapPoint(h, x, y) {
    var w = h[6] * x + h[7] * y + h[8];
    return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w];
  }
  function warp(img, corners, W, H) {
    W = W || PW; H = H || PH;
    var h = homography(corners, W, H);
    if (!h) return null;
    var sw = img.width, sh = img.height;
    var sc = document.createElement("canvas");
    sc.width = sw; sc.height = sh;
    var sctx = sc.getContext("2d");
    sctx.drawImage(img, 0, 0);
    var src = sctx.getImageData(0, 0, sw, sh).data;
    sc.width = 0; sc.height = 0;
    var out = document.createElement("canvas");
    out.width = W; out.height = H;
    var octx = out.getContext("2d"), od = octx.createImageData(W, H), d = od.data;
    for (var y = 0; y < H; y++) {
      for (var x = 0; x < W; x++) {
        var w = h[6] * x + h[7] * y + 1;
        var u = (h[0] * x + h[1] * y + h[2]) / w, v = (h[3] * x + h[4] * y + h[5]) / w;
        var o = (y * W + x) * 4;
        if (u < 0 || v < 0 || u >= sw - 1 || v >= sh - 1) { d[o] = d[o + 1] = d[o + 2] = 255; d[o + 3] = 255; continue; }
        var x0 = u | 0, y0 = v | 0, fx = u - x0, fy = v - y0, i00 = (y0 * sw + x0) * 4, i10 = i00 + 4, i01 = i00 + sw * 4, i11 = i01 + 4;
        for (var c = 0; c < 3; c++) {
          d[o + c] = (src[i00 + c] * (1 - fx) + src[i10 + c] * fx) * (1 - fy) + (src[i01 + c] * (1 - fx) + src[i11 + c] * fx) * fy;
        }
        d[o + 3] = 255;
      }
    }
    octx.putImageData(od, 0, 0);
    return out;
  }

  /* THE CORNER FINDER (invariant 153): detect(canvas | {width, height, data}) -> {corners, score}
     in the photo's own pixels, or null when unsure. On the device, no library. It reads WHITENESS,
     the least of red, green and blue, so a wooden desk stands away from paper of the same
     brightness. Dark print is closed over first, so text, rules and a table leave no edges, and
     every line knows its bright side: a page is four lines whose bright sides face each other. */
  var FIND = { hi: 1200, lo: 400, print: 3, lines: 40, area: 0.2, mean: 0.7, least: 0.45, corner: 45, over: 0.06, rival: 0.15, sure: 0.84 };
  function whiteness(src) {
    var W = src.width, H = src.height, data = src.data, f = Math.min(1, FIND.hi / Math.max(W, H)), w = Math.round(W * f), h = Math.round(H * f), x, y;
    if (!data) {
      var c = document.createElement("canvas"); c.width = w; c.height = h;
      var ctx = c.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(src, 0, 0, w, h); data = ctx.getImageData(0, 0, w, h).data;
      c.width = 0; c.height = 0; W = w; H = h;
    }
    var out = new Float32Array(w * h);
    for (y = 0; y < h; y++) {
      var y0 = Math.floor(y * H / h), y1 = Math.max(y0 + 1, Math.floor((y + 1) * H / h));
      for (x = 0; x < w; x++) {
        var x0 = Math.floor(x * W / w), x1 = Math.max(x0 + 1, Math.floor((x + 1) * W / w)), r = 0, g = 0, b = 0;
        for (var j = y0; j < y1; j++) for (var i = (j * W + x0) * 4, e = (j * W + x1) * 4; i < e; i += 4) { r += data[i]; g += data[i + 1]; b += data[i + 2]; }
        out[y * w + x] = Math.min(r, g, b) / ((y1 - y0) * (x1 - x0));
      }
    }
    return { w: w, h: h, d: out };
  }
  function shrink(m, f) {
    var w = Math.floor(m.w / f), h = Math.floor(m.h / f), d = new Float32Array(w * h);
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var s = 0;
      for (var j = 0; j < f; j++) for (var i = 0; i < f; i++) s += m.d[(y * f + j) * m.w + x * f + i];
      d[y * w + x] = s / (f * f);
    }
    return { w: w, h: h, d: d };
  }
  /* one pass along rows, then columns; op 0 mean, 1 most, -1 least */
  function pass(m, r, op) {
    var a = m.d, w = m.w, h = m.h;
    [[w, h, 1, w], [h, w, w, 1]].forEach(function (p) {
      var n = p[0], rows = p[1], st = p[2], row = p[3], out = new Float32Array(w * h);
      for (var y = 0; y < rows; y++) for (var x = 0; x < n; x++) {
        var lo = Math.max(0, x - r), hi = Math.min(n - 1, x + r), o = y * row, v = a[o + lo * st];
        for (var k = lo + 1; k <= hi; k++) { var t = a[o + k * st]; if (op === 0) v += t; else if (op > 0 ? t > v : t < v) v = t; }
        out[o + x * st] = op === 0 ? v / (hi - lo + 1) : v;
      }
      a = out;
    });
    return { w: w, h: h, d: a };
  }
  function edges(m) {
    var w = m.w, h = m.h, d = m.d, n = w * h, gx = new Float32Array(n), gy = new Float32Array(n), mag = new Float32Array(n), out = [], x, y, i;
    for (y = 1; y < h - 1; y++) for (x = 1; x < w - 1; x++) {
      i = y * w + x;
      var a = d[i - w - 1], b = d[i - w], c = d[i - w + 1], e = d[i - 1], f = d[i + 1], g = d[i + w - 1], p = d[i + w], q = d[i + w + 1];
      gx[i] = (c + 2 * f + q - a - 2 * e - g) / 8; gy[i] = (g + 2 * p + q - a - 2 * b - c) / 8;
      mag[i] = Math.sqrt(gx[i] * gx[i] + gy[i] * gy[i]);
    }
    for (y = 2; y < h - 2; y++) for (x = 2; x < w - 2; x++) {
      i = y * w + x;
      if (mag[i] < 1.6) continue;
      var ax = Math.abs(gx[i]), ay = Math.abs(gy[i]), s = ax > 2.4 * ay ? 1 : ay > 2.4 * ax ? w : (gx[i] * gy[i] > 0 ? w + 1 : w - 1);
      if (mag[i] < mag[i - s] || mag[i] <= mag[i + s]) continue;
      out.push({ x: x + 0.5, y: y + 0.5, a: Math.atan2(gy[i], gx[i]), m: Math.min(mag[i], 10) });
    }
    return out;
  }
  /* a line is {a, nx, ny, r}: nx·x + ny·y = r, its normal pointing at the bright side */
  function turnBetween(a, b) { var d = Math.abs(a - b) % (2 * Math.PI); return d > Math.PI ? 2 * Math.PI - d : d; }
  function houghLines(es, w, h) {
    var cx = w / 2, cy = h / 2, R = Math.ceil(Math.hypot(cx, cy)) + 2, nr = 2 * R + 1, acc = new Float32Array(360 * nr), cos = [], sin = [], t, i;
    for (t = 0; t < 360; t++) { cos.push(Math.cos(t * Math.PI / 180)); sin.push(Math.sin(t * Math.PI / 180)); }
    es.forEach(function (e) {
      var c = Math.round(e.a * 180 / Math.PI) + 360;
      for (var k = -4; k <= 4; k++) {
        var th = (c + k) % 360, r = (e.x - cx) * cos[th] + (e.y - cy) * sin[th] + R, b = Math.floor(r), f = r - b;
        acc[th * nr + b] += e.m * (1 - f); acc[th * nr + b + 1] += e.m * f;
      }
    });
    var least = Math.min(w, h) * 0.12 * 1.6, cand = [];
    for (i = 0; i < acc.length; i++) if (acc[i] > least) cand.push(i);
    cand.sort(function (p, q) { return acc[q] - acc[p]; });
    var out = [];
    for (i = 0; i < cand.length && out.length < FIND.lines; i++) {
      var ang = Math.floor(cand[i] / nr), rho = cand[i] % nr - R, dup = false;
      for (var j = 0; j < out.length && !dup; j++) { var dt = Math.abs(out[j].t - ang); if (dt > 180) dt = 360 - dt; dup = dt <= 5 && Math.abs(out[j].c - rho) <= 5 + dt; }
      if (!dup) out.push({ t: ang, c: rho });
    }
    return out.map(function (l) {
      var L = { a: l.t * Math.PI / 180, nx: cos[l.t], ny: sin[l.t], r: l.c + cx * cos[l.t] + cy * sin[l.t] };
      for (var go = 0; go < 2; go++) {
        var pts = es.filter(function (e) { return Math.abs(L.nx * e.x + L.ny * e.y - L.r) < 3 - go && turnBetween(e.a, L.a) < 0.3; });
        if (pts.length > 12) L = fitLine(pts, L);
      }
      return L;
    });
  }
  /* the line of least squares through points weighed by m, kept facing the way `was` faced */
  function fitLine(pts, was) {
    var s = 0, mx = 0, my = 0, xx = 0, xy = 0, yy = 0;
    pts.forEach(function (p) { s += p.m; mx += p.m * p.x; my += p.m * p.y; });
    if (!s) return was;
    mx /= s; my /= s;
    pts.forEach(function (p) { var x = p.x - mx, y = p.y - my; xx += p.m * x * x; xy += p.m * x * y; yy += p.m * y * y; });
    var a = 0.5 * Math.atan2(2 * xy, xx - yy) + Math.PI / 2, nx = Math.cos(a), ny = Math.sin(a);
    if (nx * was.nx + ny * was.ny < 0) { nx = -nx; ny = -ny; }
    return { a: Math.atan2(ny, nx), nx: nx, ny: ny, r: nx * mx + ny * my };
  }
  /* along a line, how clearly the bright side is brighter: running sums, a step a pixel */
  function profile(L, m) {
    var w = m.w, h = m.h, d = m.d, T = Math.ceil(Math.hypot(w, h)), n = 2 * T + 1, sup = new Float32Array(n + 1), seen = new Float32Array(n + 1), inn = new Float32Array(n + 1), outer = new Float32Array(n + 1);
    var ox = w / 2, oy = h / 2, off = L.nx * ox + L.ny * oy - L.r;
    L.ox = ox - off * L.nx; L.oy = oy - off * L.ny; L.T = T;
    function at(x, y) { x |= 0; y |= 0; return x < 0 || y < 0 || x >= w || y >= h ? -1 : d[y * w + x]; }
    for (var i = 0; i < n; i++) {
      var x = L.ox - L.ny * (i - T), y = L.oy + L.nx * (i - T), a = 0, b = 0, na = 0, nb = 0;
      for (var k = 1.5; k < 5; k++) { var p = at(x + L.nx * k, y + L.ny * k), q = at(x - L.nx * k, y - L.ny * k); if (p >= 0) { a += p; na++; } if (q >= 0) { b += q; nb++; } }
      var ok = na > 1 && nb > 1 ? 1 : 0;
      if (ok) { a /= na; b /= nb; }
      sup[i + 1] = sup[i] + (ok ? Math.max(0, Math.min(1, (a - b - 2.5) / 6)) : 0);
      seen[i + 1] = seen[i] + ok; inn[i + 1] = inn[i] + (ok ? a : 0); outer[i + 1] = outer[i] + (ok ? b : 0);
    }
    L.sup = sup; L.seen = seen; L.inn = inn; L.outer = outer;
    return L;
  }
  function spot(L, p) { return Math.max(0, Math.min(2 * L.T, Math.round(-L.ny * (p[0] - L.ox) + L.nx * (p[1] - L.oy) + L.T))); }
  function meet(A, B) { var z = A.nx * B.ny - A.ny * B.nx; return Math.abs(z) < 1e-6 ? null : [(A.r * B.ny - B.r * A.ny) / z, (A.nx * B.r - B.nx * A.r) / z]; }
  function side(L, p, q) {
    var a = spot(L, p), b = spot(L, q), flip = a > b;
    if (flip) { var t = a; a = b; b = t; }
    if (b - a < 12) return null;
    /* the last few pixels at a corner belong to the other side too */
    var i = a + 3, j = b - 3, seen = L.seen[j] - L.seen[i], len = j - i;
    if (seen < len * 0.35) return null;
    /* just past a corner: how clear the edge still is there, and its step beside the side's own */
    function over(u, v) { var n = L.seen[v] - L.seen[u]; return n < 5 ? [0, 0] : [(L.sup[v] - L.sup[u]) / n, (L.inn[v] - L.inn[u] - L.outer[v] + L.outer[u]) / n / step]; }
    var inn = (L.inn[j] - L.inn[i]) / seen, outer = (L.outer[j] - L.outer[i]) / seen, step = Math.max(1, inn - outer), top = 2 * L.T + 1;
    var e1 = over(Math.max(0, a - 22), Math.max(0, a - 6)), e2 = over(Math.min(top, b + 6), Math.min(top, b + 22));
    return { v: (L.sup[j] - L.sup[i]) / seen, past: (e1[0] + e2[0]) / 2, on: Math.min(e1[0], e2[0]), before: flip ? e2[1] : e1[1], after: flip ? e1[1] : e2[1], inn: inn, outer: outer };
  }
  function area(q) { var s = 0; for (var i = 0; i < 4; i++) { var a = q[i], b = q[(i + 1) % 4]; s += a[0] * b[1] - a[1] * b[0]; } return Math.abs(s) / 2; }
  function bestQuad(lines, m) {
    var w = m.w, h = m.h, rim = [[0, 1, 0, 0], [1, -1, 0, -w], [2, 0, 1, 0], [3, 0, -1, -h]].map(function (b) { return { a: Math.atan2(b[2], b[1]), nx: b[1], ny: b[2], r: b[3], rim: true }; });
    var all = lines.concat(rim), pairs = [], best = null, near = [], inner = null, i, j;
    for (i = 0; i < all.length; i++) for (j = i + 1; j < all.length; j++) if (turnBetween(all[i].a, all[j].a) > 2.5 && !(all[i].rim && all[j].rim)) pairs.push([all[i], all[j]]);
    for (i = 0; i < pairs.length; i++) for (j = i + 1; j < pairs.length; j++) {
      var A = pairs[i], B = pairs[j], t = turnBetween(A[0].a, B[0].a);
      if (t < 0.7 || t > 2.45 || A[0] === B[0] || A[1] === B[1] || A[0] === B[1] || A[1] === B[0]) continue;
      var S = [A[0], B[0], A[1], B[1]], rims = 0, k;
      for (k = 0; k < 4; k++) if (S[k].rim) rims++;
      if (rims > 1) continue;
      var got = weigh(S, m);
      if (!got) continue;
      if (!best || got.score > best.score) best = got;
      if (got.score > best.score - FIND.rival) near.push(got);
    }
    /* a sheet half under the page makes a rival quad of both. A page as sure as that inside it is
       the page itself, unless a side runs on past both its corners: that is a shadow's edge */
    if (best) near.forEach(function (g) {
      if (g.score < best.score - FIND.rival || g.least < 0.92 || g.on > 0.6 || g.part < 0.7 * best.part || g.part > 0.985 * best.part || inner && g.score <= inner.score) return;
      if (g.q.every(function (p) { return best.S.every(function (L) { return L.nx * p[0] + L.ny * p[1] - L.r > -4; }); })) inner = g;
    });
    return inner || best;
  }
  /* four lines in order round the page -> its corners and how sure, or null */
  function weigh(S, m) {
    var w = m.w, h = m.h, q = [], k, ov = FIND.over * Math.max(w, h);
    for (k = 0; k < 4; k++) { var p = meet(S[(k + 3) % 4], S[k]); if (!p || p[0] < -ov || p[1] < -ov || p[0] > w + ov || p[1] > h + ov) return null; q.push(p); }
    /* side k runs from corner k to corner k + 1, and the other two corners are on its bright side */
    for (k = 0; k < 4; k++) for (var o = 2; o < 4; o++) { var c = q[(k + o) % 4]; if (S[k].nx * c[0] + S[k].ny * c[1] - S[k].r < 8) return null; }
    var part = area(q) / (w * h);
    if (part < FIND.area) return null;
    for (k = 0; k < 4; k++) {
      var a = q[(k + 3) % 4], b = q[k], e = q[(k + 1) % 4], ang = turnBetween(Math.atan2(a[1] - b[1], a[0] - b[0]), Math.atan2(e[1] - b[1], e[0] - b[0])) * 180 / Math.PI;
      if (ang < FIND.corner || ang > 180 - FIND.corner) return null;
    }
    var mean = 0, least = 1, past = 0, inn = 0, outer = 0, n = 0, rim = -1, thin = 255, on = 0, ran = [];
    for (k = 0; k < 4; k++) {
      if (S[k].rim) { rim = k; continue; }
      var s = side(S[k], q[k], q[(k + 1) % 4]);
      /* a faint side, as over another sheet, has to be whole */
      if (!s || s.v < FIND.least || s.inn - s.outer < 20 && s.v < 0.92) return null;
      thin = Math.min(thin, s.inn - s.outer); mean += s.v; least = Math.min(least, s.v); past += s.past; on = Math.max(on, s.on); ran[k] = s; inn += s.inn; outer += s.outer; n++;
    }
    mean /= n; past /= n;
    /* both neighbours running on past a side (the photo's own edge always does): the page runs on
       too, and this is a rule or a shadow on it */
    for (k = 0; k < 4; k++) { var u0 = ran[(k + 3) % 4], v0 = ran[(k + 1) % 4]; if (ran[k] && (!u0 || u0.after > 0.45) && (!v0 || v0.before > 0.45)) return null; }
    if (mean < FIND.mean) return null;
    if (rim >= 0) {
      /* the page runs off the photo here: the other three must be plain, and what is at the
         photo's edge must look like the page */
      if (least < 0.75 || mean < 0.85 || past > 0.35 || thin < 16) return null;
      var u = q[rim], v = q[(rim + 1) % 4], like = 0, mid = (inn + outer) / (2 * n), N = 40;
      for (k = 1; k < N; k++) {
        var x = Math.max(0, Math.min(w - 1, Math.round(u[0] + (v[0] - u[0]) * k / N + S[rim].nx * 2))), y = Math.max(0, Math.min(h - 1, Math.round(u[1] + (v[1] - u[1]) * k / N + S[rim].ny * 2)));
        if (m.d[y * w + x] > mid) like++;
      }
      if (like / (N - 1) < 0.6) return null;
      mean = (mean * 3 + 0.6) / 4;
    }
    return { q: q, S: S, part: part, least: least, on: on, score: 0.45 * mean + 0.45 * least + 0.1 * Math.min(1, part / 0.5) - 0.3 * past };
  }
  /* each side again on the finer picture: the sharpest step near the line, then a line through
     those points that lets the odd ones out go. Paper seldom lies flat, so the side may bow: the
     curve through the same points says where it really ends */
  function refine(L, p, q, m, f) {
    var N = 56, R = Math.ceil(4 * f), w = m.w, h = m.h, d = m.d, pts = [], len = Math.hypot(q[0] - p[0], q[1] - p[1]) * f;
    if (L.rim) return { nx: L.nx, ny: L.ny, a: L.a, r: L.r * f };
    function at(x, y) { x = Math.floor(x); y = Math.floor(y); return x < 0 || y < 0 || x >= w || y >= h ? NaN : d[y * w + x]; }
    var tx = (q[0] - p[0]) * f / len, ty = (q[1] - p[1]) * f / len;
    for (var k = 0; k < N; k++) {
      var g = 0.03 + 0.94 * k / (N - 1), x = (p[0] + (q[0] - p[0]) * g) * f, y = (p[1] + (q[1] - p[1]) * g) * f, v = [], i, s;
      for (i = -R - 4; i <= R + 4; i++) { s = 0; for (var a = -2; a <= 2; a++) s += at(x + L.nx * i + tx * a * 1.5, y + L.ny * i + ty * a * 1.5); v.push(s / 5); }
      var st = [], top = 0;
      for (i = -R; i <= R; i++) { var c = i + R + 4; s = (v[c + 1] + v[c + 2] + v[c + 3] - v[c - 1] - v[c - 2] - v[c - 3]) / 3; st.push(s); if (s > st[top]) top = st.length - 1; }
      if (!(st[top] > 4)) continue;
      var l = st[top - 1], rr = st[top + 1], den = l - 2 * st[top] + rr, sub = l != null && rr != null && den < 0 ? 0.5 * (l - rr) / den : 0, z = top - R + Math.max(-0.5, Math.min(0.5, sub));
      pts.push({ x: x + L.nx * z, y: y + L.ny * z, m: 1, w: Math.min(st[top], 30) });
    }
    var out = { nx: L.nx, ny: L.ny, a: L.a, r: L.r * f };
    if (pts.length < N * 0.3) return out;
    for (var go = 0; go < 6; go++) {
      var tol = [4, 3, 2.4, 2, 2, 2][go] * f;
      pts.forEach(function (o) { var e = (out.nx * o.x + out.ny * o.y - out.r) / tol; o.m = Math.abs(e) < 1 ? o.w * (1 - e * e) * (1 - e * e) : 0; });
      if (pts.filter(function (o) { return o.m > 0; }).length < N * 0.25) break;
      out = fitLine(pts, out);
    }
    return bow(out, pts, f, len);
  }
  /* off(t) = a + b·t + c·t², t along the line from the middle of its points, by the same letting go */
  function bow(L, pts, f, len) {
    var use = pts.filter(function (o) { return Math.abs(L.nx * o.x + L.ny * o.y - L.r) < 3.4 * f; }), x0 = 0, y0 = 0, got = [0, 0, 0], n = use.length;
    if (n < 24) return L;
    use.forEach(function (o) { x0 += o.x / n; y0 += o.y / n; });
    use.forEach(function (o) { o.t = (-L.ny * (o.x - x0) + L.nx * (o.y - y0)) / len; o.e = L.nx * o.x + L.ny * o.y - L.r; });
    var lo = Math.min.apply(null, use.map(function (o) { return o.t; })), hi = Math.max.apply(null, use.map(function (o) { return o.t; }));
    if (hi - lo < 0.75) return L;
    for (var go = 0; go < 6; go++) {
      var tol = [3.4, 2, 1.2, 0.8, 0.6, 0.6][go] * f, A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], b = [0, 0, 0], kept = 0;
      use.forEach(function (o) {
        var e = (o.e - got[0] - got[1] * o.t - got[2] * o.t * o.t) / tol, u = Math.abs(e) < 1 ? o.w * (1 - e * e) * (1 - e * e) : 0, v = [1, o.t, o.t * o.t];
        if (u) kept++;
        for (var i = 0; i < 3; i++) { b[i] += u * v[i] * o.e; for (var j = 0; j < 3; j++) A[i][j] += u * v[i] * v[j]; }
      });
      if (kept < n * 0.6) return L;
      var next = solve(A, b);
      if (!next) return L;
      got = next;
    }
    /* more than paper does is something else */
    if (Math.abs(got[2]) > len * 0.2) return L;
    L.end = function (P) { var t = (-L.ny * (P[0] - x0) + L.nx * (P[1] - y0)) / len; return { nx: L.nx, ny: L.ny, r: L.r + got[0] + got[1] * t + got[2] * t * t, slope: (got[1] + 2 * got[2] * t) / len }; };
    return L;
  }
  /* where two sides meet, each followed along its bow: the line touching it there, a few times over */
  function corner(A, B) {
    var P = meet(A, B);
    function touch(L) {
      if (!L.end) return L;
      var e = L.end(P), nx = e.nx + L.ny * e.slope, ny = e.ny - L.nx * e.slope, k = (e.nx * P[0] + e.ny * P[1]) - e.r;
      return { nx: nx, ny: ny, r: nx * (P[0] - k * e.nx) + ny * (P[1] - k * e.ny) };
    }
    for (var go = 0; go < 3 && P; go++) P = meet(touch(A), touch(B));
    return P;
  }
  function detect(photo) {
    var W = photo && photo.width, H = photo && photo.height;
    if (!W || !H || Math.min(W, H) < 60) return null;
    var hi = whiteness(photo), f = Math.max(1, Math.ceil(Math.max(hi.w, hi.h) / FIND.lo)), lo = pass(f > 1 ? shrink(hi, f) : hi, 1, 0);
    lo = pass(pass(lo, FIND.print, 1), FIND.print, -1);
    var lines = houghLines(edges(lo), lo.w, lo.h).map(function (L) { return profile(L, lo); });
    var got = bestQuad(lines, lo);
    /* a page wholly in the photo has no excuse for a doubtful edge */
    if (!got || got.score < FIND.sure && !got.S.some(function (L) { return L.rim; })) return null;
    var fine = got.S.map(function (L, k) { return refine(L, got.q[k], got.q[(k + 1) % 4], hi, f); }), q = [];
    for (var k = 0; k < 4; k++) { var p = corner(fine[(k + 3) % 4], fine[k]); if (!p) return null; q.push([Math.max(0, Math.min(W, p[0] * W / hi.w)), Math.max(0, Math.min(H, p[1] * H / hi.h))]); }
    /* clockwise as seen, from the corner that makes the top edge run most nearly left to right */
    if ((q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]) < 0) q.reverse();
    var first = 0, flat = -2;
    for (k = 0; k < 4; k++) {
      var a = q[k], b = q[(k + 1) % 4], c = q[(k + 2) % 4], d = q[(k + 3) % 4], x = b[0] - a[0] + c[0] - d[0], y = b[1] - a[1] + c[1] - d[1], v = x / (Math.hypot(x, y) || 1);
      if (v > flat) { flat = v; first = k; }
    }
    return { corners: q.slice(first).concat(q.slice(0, first)), score: Math.max(0, Math.min(1, got.score)) };
  }

  function readPhoto(file) {
    var url = URL.createObjectURL(file);
    return new Promise(function (res, rej) {
      var im = new Image();
      im.onload = function () {
        var k = Math.min(1, MAX_SIDE / Math.max(im.naturalWidth, im.naturalHeight));
        var c = document.createElement("canvas");
        c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        res(c);
      };
      im.onerror = function () { URL.revokeObjectURL(url); rej(new Error("That photo could not be read.")); };
      im.src = url;
    });
  }

  /* the page's own corners when they are found, or an inset frame to drag out from */
  var DRAG = "Drag the four corners onto the page's corners, then Straighten.", FOUND = "Corners found. Check them, then Straighten.";
  function findCorners(s) {
    var got = null;
    try { got = KOS.fileScan.detect(s.photo); } catch (e) { got = null; }
    s.found = !!got;
    if (got) s.corners = got.corners;
    return s.found;
  }
  function pause() { return new Promise(function (res) { setTimeout(res, 0); }); }

  function open(o) {
    o = o || {};
    var shots = [], gone = false;
    KOS.inkUI.dialog({ title: o.title || "Scan pages", className: "k-scan", wide: true, hook: "scan.dialog", onClose: cleanup, render: function (body, close, foot) {
      var cam = el("input", { type: "file", accept: "image/*", capture: "environment", class: "sr-only", tabindex: "-1", "aria-hidden": "true", "data-ui": "scan.camera" });
      var pick = el("input", { type: "file", accept: "image/*", multiple: "", class: "sr-only", tabindex: "-1", "aria-hidden": "true", "data-ui": "scan.pick" });
      var stage = el("div", { class: "k-scan-stage", "data-ui": "scan.stage" });
      var strip = el("ol", { class: "k-scan-strip", "data-ui": "scan.pages", "aria-label": "Pages" });
      var make = el("button", { type: "button", class: "k-btn k-btn--primary", "data-ui": "scan.make", text: "Make the PDF", disabled: "" });
      var hint = el("span", { class: "k-muted", "data-ui": "scan.hint", hidden: "", text: DRAG });
      body.appendChild(cam); body.appendChild(pick);
      body.appendChild(el("div", { class: "k-cluster k-scan-add" }, [
        el("button", { type: "button", class: "k-btn", "data-ui": "scan.take", text: "◫ Take a photo", onclick: function () { cam.click(); } }),
        el("button", { type: "button", class: "k-btn", "data-ui": "scan.choose", text: "Choose photos", onclick: function () { pick.click(); } }),
        hint
      ]));
      body.appendChild(el("div", { class: "k-scan-body" }, [stage, strip]));
      var active = -1;
      function take(input) {
        var fs = [].slice.call(input.files || []);
        input.value = "";
        var chain = Promise.resolve(), fresh = [];
        fs.forEach(function (f) {
          chain = chain.then(function () { return readPhoto(f).then(function (c) {
            var ix = c.width * 0.06, iy = c.height * 0.06, s = { photo: c, corners: [[ix, iy], [c.width - ix, iy], [c.width - ix, c.height - iy], [ix, c.height - iy]], page: null, found: false };
            if (gone) { free(s); return; }
            shots.push(s); fresh.push(s);
            /* one photo at a time, with a breath between, so the page stays alive */
            return pause().then(function () { if (!gone) findCorners(s); });
          }); }).catch(function (e) { KOS.ui.toast(e.message, true); });
        });
        chain.then(function () {
          if (gone || !fresh.length) return;
          var hit = fresh.filter(function (s) { return s.found; }).length, n = fresh.length;
          edit(shots.indexOf(fresh[0])); paintStrip();
          KOS.a11y.announce(n === 1 ? (hit ? FOUND : DRAG) : hit === n ? "Corners found on all " + n + " photos. Check them, then Straighten each page." :
            hit ? "Corners found on " + hit + " of " + n + " photos. Drag the corners on the rest." : DRAG);
        });
      }
      cam.addEventListener("change", function () { take(cam); });
      pick.addEventListener("change", function () { take(pick); });

      function paintHint() {
        var s = shots[active];
        hint.hidden = !shots.length;
        hint.textContent = s && s.found ? FOUND : DRAG;
      }
      function edit(i) {
        active = Math.max(0, Math.min(shots.length - 1, i));
        var s = shots[active];
        paintHint();
        [].forEach.call(strip.querySelectorAll("button"), function (b, n) { b.setAttribute("aria-current", String(n === active)); });
        stage.innerHTML = "";
        if (!s) { stage.appendChild(el("p", { class: "k-muted k-scan-empty", text: "Take a photo of a page, or choose photos you already have." })); return; }
        var frame = el("div", { class: "k-scan-frame" });
        var view = el("canvas", { class: "k-scan-photo", "aria-label": "Photo " + (active + 1), role: "img" });
        var maxW = Math.min(stage.clientWidth || 640, 900), maxH = Math.max(220, Math.min(560, (window.innerHeight || 800) - 360));
        var k = Math.min(1, maxW / s.photo.width, maxH / s.photo.height);
        view.width = Math.round(s.photo.width * k); view.height = Math.round(s.photo.height * k);
        view.getContext("2d").drawImage(s.photo, 0, 0, view.width, view.height);
        frame.style.setProperty("--scan-w", view.width + "px");
        frame.style.setProperty("--scan-h", view.height + "px");
        frame.appendChild(view);
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("class", "k-scan-quad"); svg.setAttribute("viewBox", "0 0 " + view.width + " " + view.height); svg.setAttribute("aria-hidden", "true");
        var poly = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
        svg.appendChild(poly);
        frame.appendChild(svg);
        var names = ["top left", "top right", "bottom right", "bottom left"];
        function paintQuad() { poly.setAttribute("points", s.corners.map(function (c) { return (c[0] * k).toFixed(1) + "," + (c[1] * k).toFixed(1); }).join(" ")); }
        s.corners.forEach(function (c, ci) {
          var hnd = el("button", { type: "button", class: "k-scan-handle", "data-ui": "scan.handle", "aria-label": "The page's " + names[ci] + " corner. Arrow keys move it." });
          function place() { hnd.style.setProperty("--hx", (c[0] * k) + "px"); hnd.style.setProperty("--hy", (c[1] * k) + "px"); }
          place();
          hnd.addEventListener("pointerdown", function (e) {
            e.preventDefault();
            try { hnd.setPointerCapture(e.pointerId); } catch (x) { /* refused */ }
            var r = view.getBoundingClientRect(), lw = 96;
            var loupe = el("canvas", { class: "k-scan-loupe", "data-ui": "scan.loupe", "aria-hidden": "true" });
            loupe.width = lw; loupe.height = lw;
            frame.appendChild(loupe);
            function paintLoupe() {
              var lx = Math.max(lw / 2, Math.min(view.width - lw / 2, c[0] * k));
              var ly = c[1] * k - lw - 28;
              if (ly < 4) ly = Math.min(view.height - lw - 4, c[1] * k + 28);
              loupe.style.setProperty("--lx", lx + "px");
              loupe.style.setProperty("--ly", Math.max(4, ly) + "px");
              var ctx = loupe.getContext("2d"), m = lw / 2;
              ctx.clearRect(0, 0, lw, lw);
              ctx.save(); ctx.translate(m, m); ctx.scale(2 * k, 2 * k); ctx.drawImage(s.photo, -c[0], -c[1]); ctx.restore();
              ctx.strokeStyle = getComputedStyle(poly).stroke; ctx.lineWidth = 2;
              ctx.beginPath(); ctx.moveTo(m - 12, m); ctx.lineTo(m + 12, m); ctx.moveTo(m, m - 12); ctx.lineTo(m, m + 12); ctx.stroke();
            }
            paintLoupe();
            function mv(ev) {
              c[0] = Math.max(0, Math.min(s.photo.width, (ev.clientX - r.left) / k));
              c[1] = Math.max(0, Math.min(s.photo.height, (ev.clientY - r.top) / k));
              place(); paintQuad(); paintLoupe();
            }
            function up() {
              hnd.removeEventListener("pointermove", mv); hnd.removeEventListener("pointerup", up); hnd.removeEventListener("pointercancel", up);
              loupe.width = 0; loupe.height = 0; loupe.remove();
              s.page = null; s.found = false; paintStrip();
            }
            hnd.addEventListener("pointermove", mv); hnd.addEventListener("pointerup", up); hnd.addEventListener("pointercancel", up);
          });
          hnd.addEventListener("keydown", function (e) {
            var step = e.shiftKey ? 20 / k : 4 / k, dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0, dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
            if (!dx && !dy) return;
            e.preventDefault();
            c[0] = Math.max(0, Math.min(s.photo.width, c[0] + dx)); c[1] = Math.max(0, Math.min(s.photo.height, c[1] + dy));
            place(); paintQuad(); s.page = null; s.found = false; paintHint();
          });
          frame.appendChild(hnd);
        });
        paintQuad();
        stage.appendChild(el("div", { class: "k-cluster k-scan-actions" }, [
          el("button", { type: "button", class: "k-btn k-btn--primary", "data-ui": "scan.straighten", text: s.page ? "✓ Straightened" : "Straighten", onclick: function () {
            var page = warp(s.photo, s.corners);
            if (!page) { KOS.ui.toast("Those corners don't make a page — move them apart.", true); return; }
            if (s.page) { s.page.width = 0; s.page.height = 0; }
            s.page = page;
            KOS.a11y.announce("Page " + (active + 1) + " straightened.");
            paintStrip();
            if (active < shots.length - 1) edit(active + 1); else edit(active);
          } }),
          el("button", { type: "button", class: "k-btn", "data-ui": "scan.find", text: "Find the corners", onclick: function () {
            if (!findCorners(s)) { paintHint(); KOS.ui.toast("The page's corners weren't found. Drag them instead."); return; }
            s.page = null; edit(active); paintStrip();
            KOS.a11y.announce(FOUND);
            var again = stage.querySelector("[data-ui~='scan.find']"); if (again) again.focus();
          } }),
          el("button", { type: "button", class: "k-btn", "data-ui": "scan.whole", text: "Use the whole photo", onclick: function () {
            s.corners = [[0, 0], [s.photo.width, 0], [s.photo.width, s.photo.height], [0, s.photo.height]]; s.page = null; s.found = false; edit(active);
          } }),
          el("button", { type: "button", class: "k-link k-scan-drop", "data-ui": "scan.drop", text: "Remove this page", onclick: function () {
            free(shots.splice(active, 1)[0]);
            paintStrip(); edit(active);
          } })
        ]));
        stage.appendChild(frame);
      }
      function paintStrip() {
        paintHint();
        strip.innerHTML = "";
        shots.forEach(function (s, i) {
          var th = el("canvas", { class: "k-scan-thumb", "aria-hidden": "true" }), src = s.page || s.photo, tk = 84 / src.width;
          th.width = 84; th.height = Math.round(src.height * tk);
          th.getContext("2d").drawImage(src, 0, 0, th.width, th.height);
          strip.appendChild(el("li", {}, [el("button", { type: "button", class: "k-scan-pg", "aria-current": String(i === active), "aria-label": "Page " + (i + 1) + (s.page ? ", straightened" : ""), onclick: function () { edit(i); } },
            [th, el("span", { class: "k-mono", text: (i + 1) + (s.page ? " ✓" : "") })])]));
        });
        var ready = shots.length && shots.every(function (s) { return s.page; });
        if (ready) make.removeAttribute("disabled"); else make.setAttribute("disabled", "");
        make.textContent = shots.length && !ready ? "Straighten every page first" : "Make the PDF" + (shots.length ? " · " + shots.length + (shots.length === 1 ? " page" : " pages") : "");
      }
      make.addEventListener("click", function () {
        make.setAttribute("disabled", ""); make.textContent = "Making the PDF…";
        build(shots.map(function (s) { return s.page; })).then(function (blob) {
          var name = (o.name || "Scan") + " " + new Date().toLocaleDateString("en-GB").replace(/\//g, "-") + ".pdf", file;
          try { file = new File([blob], name, { type: "application/pdf" }); } catch (e) { file = blob; file.name = name; }
          close();
          if (o.onDone) o.onDone(file);
        }, function (e) { KOS.ui.toast("The PDF could not be made — " + e.message, true); paintStrip(); });
      });
      foot.appendChild(el("button", { type: "button", class: "k-btn", text: "Cancel", onclick: close }));
      foot.appendChild(make);
      edit(-1);
      paintStrip();
    } });
    function free(s) { if (!s) return; [s.photo, s.page].forEach(function (c) { if (c) { c.width = 0; c.height = 0; } }); }
    function cleanup() { gone = true; shots.forEach(free); shots = []; }
  }
  function build(pages) {
    return KOS.inkExport.pdfLib().then(function (L) {
      return L.PDFDocument.create().then(function (doc) {
        var chain = Promise.resolve();
        pages.forEach(function (c) {
          chain = chain.then(function () {
            return new Promise(function (res) { c.toBlob(function (b) { res(b); }, "image/jpeg", 0.85); })
              .then(function (b) { return b.arrayBuffer(); }).then(function (buf) { return doc.embedJpg(buf); })
              .then(function (img) { doc.addPage([595.28, 841.89]).drawImage(img, { x: 0, y: 0, width: 595.28, height: 841.89 }); });
          });
        });
        return chain.then(function () { return doc.save(); });
      });
    }).then(function (bytes) { return new Blob([bytes], { type: "application/pdf" }); });
  }

  KOS.fileScan = { open: open, detect: detect, homography: homography, mapPoint: mapPoint, warp: warp, build: build };
})();
