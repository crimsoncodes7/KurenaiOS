/* Kurenai OS — smoke275.test.js
   Scan pages finds the page's corners by itself (invariant 153, 26 December 2026).

     A · WHERE THE CORNERS ARE. On generated photos whose corners are known exactly
         (tools/lib/scan-photos.js): white paper on a dark, a grey, a wooden and a pale desk; ruled
         lines, dense text, a table and a dark figure, never locked on to; the page turned any of
         the four ways and up to 35 degrees more; perspective; a shadow across it; one side out of
         the photo; a second sheet partly behind; a page that bows; grain and blur. The mean error is under 1.5% of
         the photo's diagonal (it prints what it was) and no found corner is far out.
     B · THE ORDER. Top left, top right, bottom right, bottom left as seen in the photo, inside it.
     C · NULL WHEN UNSURE. Bare desks, planks, shadows and other things on a desk; a page too small;
         a close-up with no edge in it; nothing at all.
     D · QUICK. A 2400 x 1800 photo, in processor time.
     E · THE DIALOG. Added photos start on the found page with "Corners found…", or on the inset
         frame with the drag hint; one photo at a time; what was found is announced; nothing is
         straightened until you press Straighten.
     F · FIND THE CORNERS puts them back after you moved them; when there is no page it says so and
         leaves your corners alone. Use the whole photo is still there.
     G · AN UNREADABLE PHOTO is named and the others still come in; closing part way is safe.

   Run: node tools/smoke275.test.js   (needs jsdom, fake-indexeddb) */
"use strict";
const { boot } = require("./lib/app-harness");
const { photo, error, rng } = require("./lib/scan-photos");
const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b)); }
let app, K, D, W, detect;
const q = (h, r) => (r || D).querySelector(`[data-ui~='${h}']`), qa = (h, r) => Array.from((r || D).querySelectorAll(`[data-ui~='${h}']`));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(fn, what) { for (let i = 0; i < 400; i++) { if (fn()) return; await app.settle(); await wait(2); } throw new Error("waited for " + what); }
const DESKS = ["dark", "grey", "wood", "pale"], PAGES = ["ruled", "text", "table", "plain", "figure"], S = { w: 800, h: 600 };
/* one group of photos: how many were found, and how far out the corners were */
function measure(name, list, most) {
  let missed = 0, sum = 0, worst = 0;
  list.forEach((o) => {
    const p = photo(Object.assign({}, S, o)), got = detect(p);
    if (!got) { missed++; return; }
    assert(got.corners.length === 4 && got.score > 0 && got.score <= 1, name + ": four corners and a score");
    const e = error(p, got.corners); sum += e.mean; worst = Math.max(worst, e.worst);
    assert(e.worst < 3, name + ": a corner " + e.worst.toFixed(1) + "% out on " + JSON.stringify(o));
  });
  const n = list.length - missed;
  console.log("      " + name.padEnd(22) + n + "/" + list.length + " found, mean " + (sum / (n || 1)).toFixed(3) + "%, worst " + worst.toFixed(2) + "%");
  assert(missed <= (most || 0), name + ": " + missed + " of " + list.length + " missed");
  assert(n && sum / n < 1.5, name + ": mean error " + (sum / n).toFixed(2) + "%");
  tally.n += n; tally.sum += sum; tally.worst = Math.max(tally.worst, worst); tally.all += list.length;
}
const tally = { n: 0, sum: 0, worst: 0, all: 0 };

step("boot", async () => {
  app = await boot({ clock: "2026-12-26T10:00:00" }); K = app.KOS; D = app.document; W = app.window; detect = K.fileScan.detect;
  await app.settle(); eq(app.errors, [], "boot errors");
});

step("A · every desk under every kind of page", () => {
  DESKS.forEach((desk, i) => measure(desk + " desk", PAGES.map((page, j) => ({ seed: 10 * i + j + 1, desk, page, turn: (j - 2) * 6, tilt: 3 * j + i, size: 0.8 }))));
});
step("A · turned, in perspective, in shadow, out of the photo, over another sheet, grainy", () => {
  const turned = []; for (let quarter = 0; quarter < 4; quarter++) [-35, -18, 18, 35].forEach((turn, j) => turned.push({ seed: 60 + quarter * 4 + j, desk: DESKS[(quarter + j) % 4], page: PAGES[(quarter + 2 * j) % 5], turn, quarter, size: 0.7, tilt: 8 }));
  measure("turned", turned);
  measure("perspective", [0, 90, 180, 270].map((lean, j) => ({ seed: 90 + j, desk: DESKS[j], page: PAGES[j], tilt: 32, lean, size: 0.72, turn: 5 })));
  measure("a shadow across it", [0, 1, 2, 3, 4, 5].map((j) => ({ seed: 100 + j, desk: DESKS[j % 4], page: PAGES[j % 5], shadow: 0.25 + 0.05 * j, tilt: 10, turn: 3 * j })));
  measure("one side out", [[0, 0.13], [0, -0.13], [0, 0.16], [0, -0.16]].map((at, j) => ({ seed: 110 + j, desk: DESKS[j], page: PAGES[j], at, size: 0.92, turn: 3 })).concat([0.33, -0.33].map((x, j) => ({ seed: 116 + j, desk: DESKS[j], page: "text", at: [x, 0], size: 0.8, turn: 4 }))));
  measure("over another sheet", [0, 1, 2, 3, 4, 5, 6, 7].map((j) => ({ seed: 120 + j, desk: DESKS[j % 4], page: PAGES[j % 5], behind: true, turn: 2 * j - 7, tilt: 10, size: 0.78 })));
  measure("grain and blur", [0, 1, 2, 3].map((j) => ({ seed: 130 + j, desk: DESKS[j], page: PAGES[(j + 1) % 5], noise: 12, blur: 2, tilt: 8, turn: 4 * j })));
  measure("not lying flat", [3, -3, 4, -4].map((bow, j) => ({ seed: 140 + j, desk: DESKS[j], page: PAGES[j], bow, tilt: 8, turn: 5 * j - 7 })));
  const mean = tally.sum / tally.n;
  console.log("      ALL: " + tally.n + "/" + tally.all + " found, mean " + mean.toFixed(3) + "%, worst corner " + tally.worst.toFixed(2) + "% of the diagonal");
  assert(mean < 0.5, "the mean over all of them is " + mean.toFixed(2) + "%");
});

step("B · the corners come in the photo's own order, inside it", () => {
  [[0, 0], [30, 0], [-30, 1], [20, 2], [-20, 3]].forEach(([turn, quarter], i) => {
    const p = photo({ ...S, seed: 200 + i, turn, quarter, size: 0.7 }), c = detect(p).corners;
    const cx = c.reduce((s, a) => s + a[0], 0) / 4, top = (c[0][1] + c[1][1]) / 2, bottom = (c[2][1] + c[3][1]) / 2;
    assert(c[1][0] > c[0][0] && c[2][0] > c[3][0] && top < bottom && cx > 0, "left to right, then down: " + JSON.stringify(c));
    c.forEach((a) => assert(a[0] >= 0 && a[1] >= 0 && a[0] <= p.width && a[1] <= p.height, "inside the photo"));
  });
});

step("C · unsure is null", () => {
  let wrong = 0, n = 0;
  DESKS.forEach((desk, d) => {
    for (let i = 0; i < 6; i++) {
      const r = rng(300 + d * 10 + i), rgb = [[30, 30, 34], [170, 40, 40], [60, 90, 150], [190, 150, 60]];
      const things = i % 2 ? [0, 1, 2].map((k) => ({ x: r() * 300 - 150, y: r() * 220 - 110, w: 30 + r() * 100, h: 30 + r() * 160, turn: r() * 3, round: r() < 0.4, rgb: rgb[(i + k) % 4] })) : [];
      n++; if (detect(photo({ ...S, seed: 300 + d * 10 + i, desk, page: null, planks: i % 3 === 0, shadow: i % 3 === 1 ? 0.4 : 0, noise: 2 + i, tilt: 4 * i, things }))) wrong++;
    }
  });
  console.log("      photos with no page: " + wrong + " of " + n + " taken for one");
  eq(wrong, 0, "no page is found where there is none");
  /* sheets, books and shadows together that make four edges of a sort: too doubtful to be offered */
  const rgb = [[30, 30, 34], [170, 40, 40], [240, 240, 235], [190, 150, 60]], heap = [7050, 7072, 7073, 7075].filter((seed) => {
    const i = seed - 7000, r = rng(seed), things = [0, 1, 2, 3].map((k) => ({ x: r() * 300 - 150, y: r() * 220 - 110, w: 60 + r() * 160, h: 60 + r() * 200, turn: r() * 1.6, rgb: rgb[(i + k) % 4] }));
    return detect(photo({ ...S, seed, desk: DESKS.concat("white")[i % 5], page: null, things, planks: i % 2 === 0, shadow: i % 3 ? 0.45 : 0 }));
  });
  eq(heap, [], "a heap of things is not a page");
  /* a page whose edges can hardly be had gives nothing, never the table printed on it */
  const p = photo({ ...S, seed: 8024, desk: "dark", page: "table", turn: -12, tilt: 24, size: 0.95, blur: 0, noise: 2 }), t = detect(p);
  assert(!t || error(p, t.corners).worst < 3, "the table was taken for the page");
  eq(detect(photo({ ...S, seed: 350, size: 0.4 })), null, "a page under a fifth of the photo");
  eq(detect(photo({ ...S, seed: 351, size: 2.6, page: "text" })), null, "a close-up with no edge in it");
  eq(detect(photo({ ...S, seed: 352, size: 2.6, page: "table" })), null, "a close-up of a table");
  eq([detect(null), detect({ width: 0, height: 0, data: [] })], [null, null], "nothing to read");
});

step("D · quick", () => {
  const p = photo({ seed: 400, w: 2400, h: 1800, turn: 10, tilt: 12, page: "table", desk: "wood" }), t = [];
  for (let i = 0; i < 5; i++) { const a = process.cpuUsage(); const got = detect(p); const b = process.cpuUsage(a); t.push((b.user + b.system) / 1000); assert(got && error(p, got.corners).worst < 1, "found on a full-size photo"); }
  t.sort((a, b) => a - b);
  console.log("      2400 x 1800: " + t[2].toFixed(0) + " ms (middle of five)");
  assert(t[0] < 400, "a photo takes " + t[0].toFixed(0) + " ms");
});

/* a canvas that carries a photo, and an <img> that decodes to one */
const said = [], toasts = [];
function fakeCanvas() {
  W.HTMLCanvasElement.prototype.getContext = function () {
    const c = this;
    return new Proxy({
      drawImage(src) { c.shot = src.shot || (src.canvasShot); },
      getImageData(x, y, w, h) { const p = c.shot, d = new Uint8ClampedArray(w * h * 4); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = (Math.floor((j + 0.5) * p.height / h) * p.width + Math.floor((i + 0.5) * p.width / w)) * 4; for (let b = 0; b < 4; b++) d[(j * w + i) * 4 + b] = p.data[k + b]; } return { data: d, width: w, height: h }; },
      createImageData(w, h) { return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; }
    }, { get: (t, k) => (k in t ? t[k] : () => {}), set: () => true });
  };
  let n = 0; const files = {};
  W.URL.createObjectURL = (f) => { files["blob:" + ++n] = f; return "blob:" + n; }; W.URL.revokeObjectURL = () => {};
  W.Image = function () { const im = this; Object.defineProperty(im, "src", { set(u) { const p = files[u].shot; Promise.resolve().then(() => { if (!p) return im.onerror(); im.shot = p; im.naturalWidth = p.width; im.naturalHeight = p.height; im.onload(); }); } }); };
  const a = K.a11y.announce; K.a11y.announce = function (m) { said.push(m); return a.apply(this, arguments); };
  const t = K.ui.toast; K.ui.toast = function (m) { toasts.push(m); return t.apply(this, arguments); };
}
function add(photos) { const i = q("scan.pick"); Object.defineProperty(i, "files", { value: photos.map((shot) => ({ name: "p.jpg", shot })), configurable: true }); i.dispatchEvent(new W.Event("change")); }
const hint = () => { const h = q("scan.hint"); return h.hidden ? null : h.textContent; };
const DRAG = "Drag the four corners onto the page's corners, then Straighten.", FOUND = "Corners found. Check them, then Straighten.";
/* the handles, back in the photo's pixels */
function handles(p) {
  const k = parseFloat(q("scan.stage").querySelector(".k-scan-frame").style.getPropertyValue("--scan-w")) / p.width;
  return qa("scan.handle").map((h) => [parseFloat(h.style.getPropertyValue("--hx")) / k, parseFloat(h.style.getPropertyValue("--hy")) / k]);
}
const near = (p, m) => { const e = error(p, handles(p)); assert(e.worst < 1, m + ": " + e.worst.toFixed(1) + "% out"); };
const inset = (p, m) => eq(handles(p).map((c) => c.map(Math.round)), [[0.06, 0.06], [0.94, 0.06], [0.94, 0.94], [0.06, 0.94]].map((c) => [Math.round(c[0] * p.width), Math.round(c[1] * p.height)]), m);
let page1, page2, bare;

step("E · the dialog starts on the found page; the user straightens", async () => {
  fakeCanvas();
  page1 = photo({ ...S, seed: 500, turn: 9, tilt: 12, desk: "wood" }); page2 = photo({ ...S, seed: 501, turn: -20, tilt: 5, desk: "grey", page: "table" }); bare = photo({ ...S, seed: 502, page: null, desk: "wood" });
  K.fileScan.open({}); await app.settle();
  eq(hint(), null, "no hint before a photo");
  add([page1]); await until(() => qa("scan.handle").length === 4, "the first photo");
  near(page1, "the handles are on the page"); eq(hint(), FOUND, "the hint"); eq(said.slice(-1), [FOUND], "announced");
  assert(q("scan.make").hasAttribute("disabled") && q("scan.straighten").textContent === "Straighten", "nothing is straightened by itself");
  /* several at once: never two being looked at together, with a breath between */
  const real = K.fileScan.detect; let busy = 0, turns = [], turn = 0;
  K.fileScan.detect = (c) => { assert(!busy, "one at a time"); busy++; turns.push(turn); W.setTimeout(() => turn++, 0); const r = real(c); busy--; return r; };
  add([page2, bare, page1]); await until(() => qa("scan.pages").length && q("scan.pages").children.length === 4, "four pages");
  K.fileScan.detect = real;
  eq(turns.length, 3, "each new photo once"); assert(turns[0] < turns[1] && turns[1] < turns[2], "the page breathes between photos: " + turns);
  eq(said.slice(-1), ["Corners found on 2 of 3 photos. Drag the corners on the rest."], "what was found is said");
  near(page2, "the first of the new ones is open"); eq(hint(), FOUND, "found");
  const go = (i) => q("scan.pages").children[i].querySelector("button").click();
  go(2); inset(bare, "no page: the inset frame"); eq(hint(), DRAG, "and the drag hint");
  eq(Array.from(q("scan.pages").querySelectorAll("button")).map((b) => b.getAttribute("aria-current")), ["false", "false", "true", "false"], "the strip marks the page you opened");
  go(3); near(page1, "each photo has its own"); eq(hint(), FOUND, "and its own hint");
});

step("F · Find the corners, and the whole photo", async () => {
  const key = (h, k) => h.dispatchEvent(new W.KeyboardEvent("keydown", { key: k, shiftKey: true, bubbles: true, cancelable: true }));
  for (let i = 0; i < 6; i++) key(qa("scan.handle")[0], "ArrowRight");
  assert(error(page1, handles(page1)).worst > 3, "a corner moved"); eq(hint(), DRAG, "moved by hand, it no longer says found");
  q("scan.find").click(); near(page1, "found again"); eq([hint(), said.slice(-1)[0]], [FOUND, FOUND], "said again");
  eq(D.activeElement, q("scan.find"), "focus stays on the button");
  q("scan.whole").click();
  eq(handles(page1).map((c) => c.map(Math.round)), [[0, 0], [800, 0], [800, 600], [0, 600]], "the whole photo"); eq(hint(), DRAG, "whose corners were not found");
  q("scan.pages").children[2].querySelector("button").click(); key(qa("scan.handle")[0], "ArrowRight");
  const mine = JSON.stringify(handles(bare)); q("scan.find").click();
  eq(JSON.stringify(handles(bare)), mine, "no page: your corners stay"); eq([hint(), toasts.slice(-1)[0]], [DRAG, "The page's corners weren't found. Drag them instead."], "and it says so");
  q("scan.pages").children[0].querySelector("button").click(); q("scan.straighten").click();
  assert(/straightened/.test(q("scan.pages").children[0].querySelector("button").getAttribute("aria-label")), "Straighten straightens");
  q("scan.pages").children[0].querySelector("button").click(); q("scan.find").click();
  assert(!/straightened/.test(q("scan.pages").children[0].querySelector("button").getAttribute("aria-label")), "finding again asks for Straighten again");
});

step("G · an unreadable photo, and closing part way", async () => {
  add([null, page2]); await until(() => q("scan.pages").children.length === 5, "the readable one");
  assert(toasts.includes("That photo could not be read."), "the other is named"); near(page2, "and it opens");
  add([page1, page2]); q("scan.dialog").querySelector("[aria-label='Close']").click();
  for (let i = 0; i < 5; i++) { await app.settle(); await wait(2); }
  assert(!q("scan.dialog"), "closed"); eq(app.errors, [], "no errors");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) { try { await fn(); console.log("  ok  " + name); } catch (e) { failed++; console.log("  FAIL " + name + "\n       " + (e && e.stack || e)); } }
  console.log(failed ? failed + " failed" : "smoke275: all " + steps.length + " steps passed");
  process.exit(failed ? 1 : 0);
})();
