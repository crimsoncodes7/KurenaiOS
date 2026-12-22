/* Kurenai OS — smoke254.test.js
   Cards side by side end on one line (invariant 50d), in a real Chrome.

   kos-qol-18 to 20 took the stretch off Home's rows, Routines, Storage and
   the subject desks, to end half-empty cards. Each card then stopped at its
   own last line and left a hole under it. Six suites asserted the CSS value
   ("align-items: start"), so the holes passed. This one measures the page.

     A · rows      on every surface of tools/lib/view-surfaces.js, in the
                   Sample account and the Empty one, on a Mac and an iPad both
                   ways up: two cards that start on one line in one container
                   end on one line (a card with others under it counts to the
                   last of them). The exceptions are named in OWN, with why.
     B · last row  Storage, Connections and Japanese's checkpoints leave no
                   empty cell at the end of the last row.
     C · middle    a card with nothing in it says so in its middle: Home's
                   Today and Routines' Due now, Empty account.

   KOS254_ROOT=<a checkout> measures another copy of the app.
   Run: node tools/smoke254.test.js */
"use strict";
const fs = require("fs");
const http = require("http");
const path = require("path");
const { findChrome, launch } = require("./lib/chrome");
const SURFACES = require("./lib/view-surfaces");

const ROOT = path.resolve(process.env.KOS254_ROOT || path.join(__dirname, ".."));
const CHROME = findChrome();
const SIZES = [[1470, 832, false], [1180, 820, true], [820, 1180, true]];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function assert(c, m) { if (!c) throw new Error(m); }

/* cards that keep their own height on purpose: "view|container" → why */
const OWN = {
};

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const srv = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p === "/") p = "/index.html";
  const f = path.normalize(path.join(ROOT, p));
  if (!f.startsWith(ROOT + path.sep) || /env\.local\.js$|\/\.git\//.test(f) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
  fs.createReadStream(f).pipe(res);
});

/* in the page: every card that ends above the card beside it */
const MEASURE = String.raw`(() => {
  const out = [], main = document.getElementById("main");
  const name = (e) => (e.dataset.ui || "").split(" ")[0] || (typeof e.className === "string" && e.className.trim().split(/\s+/).pop()) || e.tagName.toLowerCase();
  const card = (e) => {
    if (e.checkVisibility && !e.checkVisibility()) return false;
    const s = getComputedStyle(e), r = e.getBoundingClientRect();
    return r.width >= 200 && r.height >= 90 && !/absolute|fixed|sticky/.test(s.position) && parseFloat(s.borderTopLeftRadius) >= 12 &&
      (s.backgroundColor !== "rgba(0, 0, 0, 0)" || s.backgroundImage !== "none" || s.boxShadow !== "none");
  };
  for (const box of main.querySelectorAll("*")) {
    if (box.children.length < 2 || !/grid|flex/.test(getComputedStyle(box).display)) continue;
    /* the report's columns of cards: each column stands for its last card */
    const cols = /(^| )reports\.grid( |$)/.test(box.dataset.ui || "") && ![...box.children].some(card);
    const cs = cols ? [...box.children].filter((c) => c.lastElementChild) : [...box.children].filter(card);
    const rs = cs.map((c) => { const r = c.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: cols ? c.lastElementChild.getBoundingClientRect().bottom : r.bottom }; });
    rs.forEach((a, i) => rs.forEach((b, j) => {
      if (i === j || Math.abs(a.t - b.t) > 4 || !(a.r <= b.l + 2 || b.r <= a.l + 2)) return;
      let foot = a.b;
      rs.forEach((c) => { if (c.t >= a.b - 2 && c.t < b.b && c.l < a.r - 4 && c.r > a.l + 4) foot = Math.max(foot, c.b); });
      if (b.b - foot > 4) out.push(name(box) + "|" + name(cs[i]) + " stops " + Math.round(b.b - foot) + "px above " + name(cs[j]));
    }));
  }
  return [...new Set(out)];
})()`;

const WALKS = {};
async function open(mode) {
  const B = await launch(CHROME);
  await B.send("Page.enable"); await B.send("Network.enable");
  await B.send("Network.setBypassServiceWorker", { bypass: true });
  await B.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await size(B, SIZES[0]);
  await B.send("Page.addScriptToEvaluateOnNewDocument", { source: 'localStorage.setItem("kurenai-os-data-mode", "' + mode + '");' });
  await B.send("Page.navigate", { url: "http://127.0.0.1:" + srv.address().port + "/" });
  let up = false;
  for (let i = 0; i < 200 && !up; i++) { await sleep(100); up = await B.evaluate("document.readyState === 'complete' && !!(window.KOS && KOS.show && KOS.store && KOS.store.state" + (mode === "sample" ? " && KOS.store.state.ui.sampleSeeded" : "") + ")").catch(() => false); }
  assert(up, "the app opened (" + mode + ")");
  await sleep(600);
  return B;
}
function size(B, [w, h, mobile]) { return B.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile }); }
async function show(B, view, arg) {
  await B.evaluate(`(() => { if (KOS.ui.closeDialogs) KOS.ui.closeDialogs(); KOS.show(${JSON.stringify(view)}${arg === undefined ? "" : ", " + JSON.stringify(arg)}); return true; })()`);
  let last = -1;
  for (let i = 0; i < 40; i++) {
    await sleep(100);
    const n = await B.evaluate("document.getElementById('main').innerHTML.length");
    if (n === last && n > 0) break;
    last = n;
  }
  await B.evaluate("(() => { if (KOS.ui.closeDialogs) KOS.ui.closeDialogs(); return true; })()");
}
const label = (v, a) => v + (a === undefined ? "" : ":" + (typeof a === "string" ? a : Object.values(a).join("/")));

/* one account's walk: every surface, each at the three sizes */
async function walk(mode) {
  const B = await open(mode), bad = [], ends = [], mids = [];
  try {
    for (const [view, arg] of SURFACES.concat([["japanese", { page: "checkpoints" }]])) {
      const l = label(view, arg);
      await size(B, SIZES[0]);
      await show(B, view, arg);
      for (const s of SIZES) {
        await size(B, s); await sleep(120);
        for (const x of await B.evaluate(MEASURE)) if (!OWN[l + "|" + x.split("|")[0]]) bad.push(mode + " " + s[0] + " " + l + ": " + x.replace("|", " > "));
        if (/^(storage|connections|japanese:checkpoints)$/.test(l)) {
          const gap = await B.evaluate(`(() => {
            const g = document.querySelector("[data-ui~='storage.page'], [data-ui~='cx.page']") || (document.querySelector("[data-ui~='ja.checkpoint']") || {}).parentElement;
            const k = [...g.children].filter((c) => c.getBoundingClientRect().height > 0).map((c) => c.getBoundingClientRect());
            const low = Math.max(...k.map((r) => r.top));
            return Math.round(g.getBoundingClientRect().right - Math.max(...k.filter((r) => Math.abs(r.top - low) < 4).map((r) => r.right)));
          })()`);
          if (gap > 4) ends.push(mode + " " + s[0] + " " + l + ": " + gap + "px empty at the end of the last row");
        }
      }
      if (mode === "empty" && (l === "home" || l === "routines")) {
        await size(B, SIZES[0]); await sleep(150);
        mids.push(await B.evaluate(`(() => {
          const c = document.querySelector("[data-ui~='${l === "home" ? "home.today-card" : "routine.due-now"}']"), r = c.getBoundingClientRect();
          const h = c.firstElementChild.getBoundingClientRect().bottom, t = c.querySelector("[data-ui~='ui.empty'] p").getBoundingClientRect(), m = c.querySelector("[data-ui~='ui.empty-mark']").getBoundingClientRect();
          return { l: "${l}", above: Math.round(m.top - h), below: Math.round(r.bottom - t.bottom), side: Math.round(Math.abs((t.left + t.right) / 2 - (r.left + r.right) / 2)) };
        })()`));
      }
    }
  } finally { await B.close(); }
  return { bad, ends, mids };
}

const steps = [];
const step = (n, f) => steps.push([n, f]);
const both = () => WALKS.sample.bad.concat(WALKS.empty.bad);

step("A · cards side by side end on one line, on every page", () => {
  const bad = both();
  assert(!bad.length, bad.length + " cards stop short of their row (let the row stretch; give the short card's content the room):\n    " + bad.join("\n    "));
});
step("B · the last row of Storage, Connections and the checkpoints is full", () => {
  const e = WALKS.sample.ends.concat(WALKS.empty.ends);
  assert(!e.length, e.join("\n    "));
});
step("C · an empty card says so in its middle", () => {
  assert(WALKS.empty.mids.length === 2, "both cards were measured");
  for (const m of WALKS.empty.mids) assert(Math.abs(m.above - m.below) <= 40 && m.side <= 3, "not in the middle: " + JSON.stringify(m));
});

(async () => {
  if (!CHROME || process.env.CI) { console.log("  SKIP · no Chrome, or CI"); console.log("smoke254: skipped"); return; }
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  let failed = 0;
  try {
    [WALKS.sample, WALKS.empty] = await Promise.all([walk("sample"), walk("empty")]);
    for (const [n, f] of steps) {
      try { await f(); console.log("  ok " + n); } catch (e) { failed++; console.log("  FAIL " + n + "\n    " + e.message); }
    }
  } catch (e) { failed++; console.log("  FAIL " + (e.stack || e)); }
  srv.close();
  console.log("smoke254: " + (steps.length - failed) + "/" + steps.length + " steps");
  process.exit(failed ? 1 : 0);
})();
