/* Synthetic photos of a page on a desk, for the corner finder in js/core/filescan.js
   (tools/smoke275.test.js). No canvas: a photo is {width, height, data} in RGBA, drawn a pixel at
   a time from a pinhole camera over a flat desk, so its true corners are known exactly.

     photo(o) -> { width, height, data, truth: [TL, TR, BR, BL] | null, raw }
       o.seed      every random choice comes from it: the same seed is the same photo
       o.w, o.h    the photo's size in pixels
       o.desk      dark | grey | wood | pale | white (a light wooden desk is "wood")
       o.page      ruled | text | table | plain | figure, or null for a desk with no page
       o.turn      degrees the page lies at; o.quarter 0..3 quarter turns on top
       o.tilt      degrees the camera leans; o.lean which way
       o.size      the page's length as a share of the photo's shorter side
       o.at        [x, y] shift of the page, as a share of the photo
       o.shadow    0..1, a soft shadow across the page and the desk
       o.behind    true: a second sheet partly under the page
       o.bow       mm the sides bow by, as paper that does not lie flat; the corners stay
       o.noise     grain, one standard deviation in levels; o.blur a radius in pixels
     truth is in photo pixels, inside the photo: a side wholly out of the frame is replaced by the
     frame's own edge, a corner alone outside is brought to the nearest edge. raw is unclamped. */
"use strict";
const PW = 210, PH = 297, TS = 4; // the page in mm, and texels a mm
function rng(seed) {
  let a = (seed * 2654435761) >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const texCache = {};
/* what is printed on the page: ink darkness 0..1 a texel */
function pageTexture(kind) {
  if (texCache[kind]) return texCache[kind];
  const W = PW * TS, H = PH * TS, t = new Float32Array(W * H), r = rng(kind.length * 77 + kind.charCodeAt(0));
  const rect = (x, y, w, h, v) => { for (let j = Math.max(0, Math.round(y * TS)); j < Math.min(H, Math.round((y + h) * TS)); j++) for (let i = Math.max(0, Math.round(x * TS)); i < Math.min(W, Math.round((x + w) * TS)); i++) t[j * W + i] = Math.max(t[j * W + i], v); };
  const words = (x0, x1, y, size) => {
    for (let x = x0; x < x1 - 4;) {
      const n = 2 + Math.floor(r() * 7);
      for (let c = 0; c < n && x < x1; c++) { rect(x, y, 0.4, size, 0.85); rect(x, y + (r() < 0.5 ? 0 : size - 0.4), size * 0.6, 0.4, 0.85); x += size * 0.8; }
      x += size * 0.7;
    }
  };
  if (kind === "ruled") { for (let y = 28; y < 285; y += 8) rect(0, y, PW, 0.35, 0.35); rect(30, 0, 0.4, PH, 0.45); for (let y = 30; y < 170; y += 8) words(34, 120 + r() * 70, y + 2.5, 3); }
  if (kind === "text") { words(20, 130, 18, 5); for (let y = 32; y < 278; y += 4.6) words(18, r() < 0.12 ? 110 : 192, y, 2); }
  if (kind === "table") {
    words(20, 150, 20, 4);
    const x0 = 22, x1 = 188, y0 = 40, y1 = 250;
    for (let i = 0; i <= 10; i++) rect(x0, y0 + (y1 - y0) * i / 10, x1 - x0, i % 10 ? 0.5 : 1.2, 0.95);
    for (let i = 0; i <= 4; i++) rect(x0 + (x1 - x0) * i / 4, y0, i % 4 ? 0.5 : 1.2, y1 - y0, 0.95);
    rect(x0, y0, x1 - x0, 21, 0.3);
    for (let i = 1; i < 10; i++) for (let c = 0; c < 4; c++) words(x0 + c * 41.5 + 4, x0 + c * 41.5 + 32, y0 + i * 21 + 8, 2.4);
  }
  if (kind === "figure") { for (let y = 20; y < 90; y += 5) words(18, 190, y, 2.2); rect(30, 100, 150, 95, 0.75); rect(38, 108, 60, 40, 0.15); for (let y = 205; y < 275; y += 5) words(18, 190, y, 2.2); }
  return (texCache[kind] = { W, H, t });
}
const DESKS = { dark: [52, 44, 40], grey: [128, 129, 131], wood: [206, 172, 128], pale: [214, 200, 178], white: [232, 231, 228] };

/* a pinhole camera leaning over the desk: desk mm -> photo px, and back */
function camera(o, r) {
  const W = o.w, H = o.h, f = Math.max(W, H) * 0.85, S = Math.min(W, H), D = f * PH / (S * (o.size || 0.8));
  const tilt = (o.tilt || 0) * Math.PI / 180, lean = o.lean == null ? r() * Math.PI * 2 : o.lean * Math.PI / 180;
  const ax = Math.cos(lean), ay = Math.sin(lean), c = Math.cos(tilt), s = Math.sin(tilt);
  // Rodrigues about (ax, ay, 0)
  const R = [[c + ax * ax * (1 - c), ax * ay * (1 - c), ay * s], [ax * ay * (1 - c), c + ay * ay * (1 - c), -ax * s], [-ay * s, ax * s, c]];
  const cx = W / 2 + (o.at ? o.at[0] : 0) * W, cy = H / 2 + (o.at ? o.at[1] : 0) * H;
  return {
    to: (X, Y) => { const x = R[0][0] * X + R[0][1] * Y, y = R[1][0] * X + R[1][1] * Y, z = R[2][0] * X + R[2][1] * Y + D; return [cx + f * x / z, cy + f * y / z]; },
    from: (u, v) => { // solve the 2x2 for X, Y
      const p = (u - cx) / f, q = (v - cy) / f;
      const a = R[0][0] - p * R[2][0], b = R[0][1] - p * R[2][1], d = R[1][0] - q * R[2][0], e = R[1][1] - q * R[2][1], det = a * e - b * d;
      return [(p * D * e - b * q * D) / det, (a * q * D - d * p * D) / det];
    }
  };
}
function cross(a, b, axis, at) { const k = (at - a[axis]) / (b[axis] - a[axis]); return axis ? [a[0] + k * (b[0] - a[0]), at] : [at, a[1] + k * (b[1] - a[1])]; }
function order(q) {
  let best = 0, bv = -9;
  for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4], c = q[(i + 2) % 4], d = q[(i + 3) % 4], x = b[0] - a[0] + c[0] - d[0], y = b[1] - a[1] + c[1] - d[1], v = x / Math.hypot(x, y); if (v > bv) { bv = v; best = i; } }
  return [0, 1, 2, 3].map((i) => q[(best + i) % 4]);
}
function inFrame(raw, W, H) {
  const q = raw.map((p) => p.slice()), sides = [[0, 0, -1], [0, W, 1], [1, 0, -1], [1, H, 1]];
  sides.forEach(([axis, at, sg]) => {
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      if ((raw[i][axis] - at) * sg > 0 && (raw[j][axis] - at) * sg > 0) { q[i] = cross(raw[(i + 3) % 4], raw[i], axis, at); q[j] = cross(raw[j], raw[(j + 1) % 4], axis, at); }
    }
  });
  return q.map((p) => [Math.max(0, Math.min(W, p[0])), Math.max(0, Math.min(H, p[1]))]);
}
function photo(o) {
  o = Object.assign({ seed: 1, w: 1200, h: 900, desk: "dark", page: "text", noise: 3, blur: 1, size: 0.8 }, o);
  const r = rng(o.seed + 11), W = o.w, H = o.h, cam = camera(o, r), base = DESKS[o.desk], tex = o.page ? pageTexture(o.page) : null;
  const th = ((o.turn || 0) + 90 * (o.quarter || 0)) * Math.PI / 180, ct = Math.cos(th), st = Math.sin(th);
  const bt = (o.turn || 0) * Math.PI / 180 + (o.quarter || 0) * Math.PI / 2 + (r() - 0.5) * 0.35, bc = Math.cos(bt), bs = Math.sin(bt), bx = (r() < 0.5 ? -1 : 1) * (28 + r() * 25), by = (r() < 0.5 ? -1 : 1) * (18 + r() * 25);
  const g1 = r() * 6.28, g2 = 0.8 + r() * 0.6, grainDir = r() * 0.5, sh = r() * 6.28, shx = Math.cos(sh), shy = Math.sin(sh), sho = (r() - 0.5) * 0.25;
  const paper = [246 - r() * 6, 244 - r() * 6, 238 - r() * 8], grain = o.desk === "wood" || o.desk === "pale" ? 1 : o.desk === "dark" ? 0.6 : 0.12;
  const hash = (i, j) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) + o.seed * 1013; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const smooth = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
  const out = new Float32Array(W * H * 3), box = (x, y) => Math.max(Math.abs(x) - PW / 2, Math.abs(y) - PH / 2);
  const things = o.things || [];
  let deep = false; // desk well away from an edge: one sample is enough
  function at(u, v, c) {
    const p = cam.from(u, v), X = p[0], Y = p[1], x0 = X * ct + Y * st, y0 = -X * st + Y * ct;
    const x = x0 + (o.bow || 0) * (1 - (2 * y0 / PH) ** 2), y = y0 - (o.bow || 0) * (1 - (2 * x0 / PW) ** 2), d = tex ? box(x, y) : 1e9;
    deep = d > 3 && !o.behind && !things.length;
    if (d < 0) {
      const tx = Math.min(tex.W - 1, Math.floor((x + PW / 2) * TS)), ty = Math.min(tex.H - 1, Math.floor((y + PH / 2) * TS)), k = 1 - 0.85 * tex.t[ty * tex.W + tx];
      c[0] = paper[0] * k; c[1] = paper[1] * k; c[2] = paper[2] * k; return;
    }
    let near = d;
    if (tex && o.behind) {
      const x2 = (X - bx) * bc + (Y - by) * bs, y2 = -(X - bx) * bs + (Y - by) * bc, d2 = box(x2, y2);
      if (d2 < 0) { const k = 0.955 * (1 - 0.25 * Math.exp(-near / 1.6)); c[0] = paper[0] * k; c[1] = paper[1] * k; c[2] = paper[2] * k; return; }
      near = Math.min(near, d2);
    }
    for (const t of things) { const tc = Math.cos(t.turn), ts = Math.sin(t.turn), dx = X - t.x, dy = Y - t.y, a = Math.abs(dx * tc + dy * ts), b = Math.abs(-dx * ts + dy * tc); if (t.round ? Math.hypot(dx, dy) < t.w / 2 : a < t.w / 2 && b < t.h / 2) { c[0] = t.rgb[0]; c[1] = t.rgb[1]; c[2] = t.rgb[2]; return; } }
    const along = X * Math.cos(grainDir) + Y * Math.sin(grainDir), acr = -X * Math.sin(grainDir) + Y * Math.cos(grainDir);
    const g = (smooth(along / 90, acr / 2.2) - 0.5) * 26 * grain + (smooth(along / 160 + 7, acr / 14) - 0.5) * 30 * grain;
    let k = 1 - 0.35 * Math.exp(-Math.max(0, near) / 3);
    if (o.planks) { const e = Math.abs(((acr % 110) + 110) % 110 - 55); if (e < 0.7) k *= 0.55; }
    c[0] = (base[0] + g) * k; c[1] = (base[1] + g) * k; c[2] = (base[2] + g * 0.9) * k;
  }
  const c = [0, 0, 0], L = Math.max(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let a = 0, b = 0, e = 0;
    for (let s = 0; s < 4; s++) { at(x + 0.25 + 0.5 * (s & 1), y + 0.25 + 0.5 * (s >> 1), c); a += c[0]; b += c[1]; e += c[2]; if (deep && !s) { a *= 4; b *= 4; e *= 4; break; } }
    let lit = 1 + 0.12 * (Math.cos(g1) * (x - W / 2) + Math.sin(g1) * (y - H / 2)) / L * g2;
    if (o.shadow) { const q = ((x - W / 2) * shx + (y - H / 2) * shy) / L - sho; lit *= 1 - o.shadow / (1 + Math.exp(-q * 90)); }
    const i = (y * W + x) * 3; out[i] = a / 4 * lit; out[i + 1] = b / 4 * lit; out[i + 2] = e / 4 * lit;
  }
  const rad = Math.round(o.blur || 0);
  if (rad > 0) for (let pass = 0; pass < 2; pass++) blurBox(out, W, H, rad);
  /* the grain: a long table of near-normal values, read at a new random place every 64 pixels */
  const data = new Uint8ClampedArray(W * H * 4), nr = rng(o.seed + 999), bell = new Float32Array(65536).map(() => (nr() + nr() + nr() - 1.5) * 2 * (o.noise || 0));
  for (let i = 0, n = W * H, z = 0; i < n; i++) {
    if (!(i & 63)) z = Math.floor(nr() * 65000);
    const common = bell[z++];
    for (let k = 0; k < 3; k++) data[i * 4 + k] = out[i * 3 + k] + common * 0.7 + bell[z++] * 0.7;
    data[i * 4 + 3] = 255;
  }
  let raw = null, truth = null;
  if (tex) { raw = order([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const x = a * PW / 2, y = b * PH / 2; return cam.to(x * ct - y * st, x * st + y * ct); })); truth = inFrame(raw, W, H); }
  return { width: W, height: H, data, truth, raw };
}
function blurBox(a, W, H, r) {
  const n = 2 * r + 1, line = new Float32Array(Math.max(W, H));
  const run = (len, first, step) => {
    const last = first + (len - 1) * step;
    let sum = a[first] * (r + 1);
    for (let x = 1; x <= r; x++) sum += a[first + x * step];
    for (let x = 0; x < len; x++) { line[x] = sum / n; sum += (x + r + 1 < len ? a[first + (x + r + 1) * step] : a[last]) - (x - r > 0 ? a[first + (x - r) * step] : a[first]); }
    for (let x = 0; x < len; x++) a[first + x * step] = line[x];
  };
  for (let k = 0; k < 3; k++) { for (let y = 0; y < H; y++) run(W, y * W * 3 + k, 3); for (let x = 0; x < W; x++) run(H, x * 3 + k, W * 3); }
}
/* the worst and the mean distance between two sets of corners, as a share of the photo's diagonal in % */
function error(p, got) {
  const d = Math.hypot(p.width, p.height), e = p.truth.map((t, i) => Math.hypot(t[0] - got[i][0], t[1] - got[i][1]) / d * 100);
  return { worst: Math.max(...e), mean: (e[0] + e[1] + e[2] + e[3]) / 4 };
}
module.exports = { photo, error, rng };
