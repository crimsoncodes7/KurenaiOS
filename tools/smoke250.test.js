/* Kurenai OS — smoke250.test.js
   Three rules of the stylesheet that nothing measured (Phase 5).

     A · Z-INDEX (invariant 70). A layer that competes with the page's other
         layers takes a --z-* token. A plain number is only for the order of
         things INSIDE one component, so it is small: −3 to 4. No script
         sets a z-index.
     B · COLOURS IN SCRIPTS (invariant 26a). smoke55 keeps colour literals out
         of every stylesheet but the tokens. Scripts hold some as data (a
         shop item's paint, a subject's hue): tools/baselines/
         smoke250-colours.json has today's count by file, and it only goes
         down. A new file, or one more colour, fails: use a token.
     C · FIELDS (invariant 40). iOS zooms the page into a focused field under
         16px. At both iPhone widths every text field, select and editable
         area is 16px or more: on every surface of tools/lib/view-surfaces.js
         as drawn, and for every class list a script gives a field, wherever
         it is (most are in dialogs no walk opens).
     D · the guards bite: each is run on something it must refuse.

   C starts its own Chrome; without one, or on CI, it is skipped.
   Run: node tools/smoke250.test.js [--write-baseline]                    */
"use strict";
const fs = require("fs"), path = require("path"), http = require("http");
const { stylesheets } = require("./lib/css");
const { findChrome, launch } = require("./lib/chrome");
const SURFACES = require("./lib/view-surfaces");

const ROOT = path.join(__dirname, "..");
const BASE = path.join(ROOT, "tools/baselines/smoke250-colours.json");
const WRITE = process.argv.includes("--write-baseline");
const CHROME = process.env.CI ? null : findChrome();
const LOW = -3, HIGH = 4;

const steps = [];
function step(name, fn, browser) { steps.push([name, fn, browser]); }
function assert(c, m) { if (!c) throw new Error(m); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const bare = (s) => s.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
function scripts(dir, out = []) {
  for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const p = dir + "/" + e.name;
    if (e.isDirectory()) { if (!/^js\/(vendor|data)$/.test(p)) scripts(p, out); } else if (/\.js$/.test(e.name) && !/env\./.test(e.name)) out.push(p);
  }
  return out;
}

/* ---- the guards, each over a source so D can feed them a bad one ---- */
function zProblems(css) {
  const bad = [];
  bare(css).split("\n").forEach((line, i) => {
    for (const m of line.matchAll(/z-index\s*:\s*([^;}]+)/g)) {
      const v = m[1].trim();
      if (/^(auto|inherit|unset)$/.test(v) || /^var\(--z-[a-z]+\)$/.test(v) || /^calc\(var\(--z-[a-z]+\)\s*[+-]\s*\d\)$/.test(v)) continue;
      if (/^-?\d+$/.test(v) && +v >= LOW && +v <= HIGH) continue;
      bad.push((i + 1) + ": z-index: " + v);
    }
  });
  return bad;
}
const zInScript = (src) => (bare(src).match(/\.zIndex\b|z-index\s*:/g) || []).length;
/* #rgb and #rrggbb in quotes, and colour functions with a number in them */
const colours = (src) => (bare(src).match(/["'`\s(,:]#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3})(?=["'`\s),;])|\b(?:rgba?|hsla?|oklch|oklab)\(\s*[\d.]/gi) || []).length;
/* the class lists scripts give to fields */
function fieldClasses(src) {
  const out = [];
  for (const m of bare(src).matchAll(/el\(\s*"(input|select|textarea)"\s*,\s*\{([^{}]*)\}/g)) {
    const c = /\bclass:\s*"([^"]*)"/.exec(m[2]), t = /\btype:\s*"([^"]*)"/.exec(m[2]);
    out.push([m[1], c ? c[1] : "", t ? t[1] : ""].join("|"));
  }
  return out;
}

step("A · z-index is a token, or a small number inside one component", () => {
  const bad = [];
  let n = 0;
  stylesheets().forEach((f) => { const css = read(f); n += (css.match(/z-index/g) || []).length; zProblems(css).forEach((b) => bad.push(f + ":" + b)); });
  scripts("js").forEach((f) => { if (zInScript(read(f))) bad.push(f + " sets a z-index"); });
  assert(n > 60, "the stylesheets were read (" + n + ")");
  assert(!bad.length, "use a --z-* token (css/tokens.css), or a number from " + LOW + " to " + HIGH + " for the order inside one component:\n    " + bad.join("\n    "));
});

step("B · no new colour in a script", () => {
  const now = {};
  scripts("js").forEach((f) => { const n = colours(read(f)); if (n) now[f] = n; });
  if (WRITE) { fs.writeFileSync(BASE, JSON.stringify(now, null, 1) + "\n"); console.log("  wrote " + Object.keys(now).length + " files, " + Object.values(now).reduce((a, b) => a + b, 0) + " colours"); return; }
  const base = JSON.parse(fs.readFileSync(BASE, "utf8"));
  const bad = Object.keys(now).filter((f) => now[f] > (base[f] || 0)).map((f) => f + ": " + now[f] + " (was " + (base[f] || 0) + ")");
  const less = Object.keys(base).filter((f) => (now[f] || 0) < base[f]);
  if (less.length) console.log("  fewer than the baseline in " + less.join(", ") + ": run --write-baseline");
  assert(!bad.length, "a colour literal in a script; use a token:\n    " + bad.join("\n    "));
});

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const FIELDS = "input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):not([type=file]):not([type=button]):not([type=submit]):not([type=hidden]), select, textarea, [contenteditable]:not([contenteditable=false])";
const SMALL = `(root) => [...root.querySelectorAll(${JSON.stringify(FIELDS)})].filter((n) => parseFloat(getComputedStyle(n).fontSize) < 16).map((n) => n.tagName.toLowerCase() + "." + (n.className || n.id || "?") + " " + getComputedStyle(n).fontSize)`;
async function phone(size, srv, lists) {
  const B = await launch(CHROME), bad = new Set();
  let seen = 0;
  try {
    await B.send("Page.enable"); await B.send("Network.enable");
    await B.send("Network.setBypassServiceWorker", { bypass: true });
    await B.send("Emulation.setDeviceMetricsOverride", { width: size[0], height: size[1], deviceScaleFactor: 1, mobile: true });
    await B.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    await B.send("Page.addScriptToEvaluateOnNewDocument", { source: 'localStorage.setItem("kurenai-os-data-mode", "sample");' });
    await B.send("Page.navigate", { url: "http://127.0.0.1:" + srv.address().port + "/" });
    let up = false;
    for (let i = 0; i < 150 && !up; i++) { await sleep(100); up = await B.evaluate("document.readyState === 'complete' && !!(window.KOS && KOS.show && KOS.store.state.ui.sampleSeeded)").catch(() => false); }
    assert(up, "the app opened at " + size[0]);
    for (const [view, arg] of SURFACES) {
      const r = await B.evaluate(`(async () => {
        KOS.show(${JSON.stringify(view)}${arg === undefined ? "" : ", " + JSON.stringify(arg)});
        let last = -1; for (let i = 0; i < 40; i++) { await new Promise((r) => setTimeout(r, 60)); const n = document.querySelectorAll("#main *").length; if (n > 3 && n === last) break; last = n; }
        return { n: document.querySelectorAll(${JSON.stringify(FIELDS)}).length, bad: (${SMALL})(document) }; })()`);
      seen += r.n; r.bad.forEach((b) => bad.add(view + " · " + b));
    }
    /* every field a script can make, by its class list, in a dialog */
    const made = await B.evaluate(`((lists) => { const h = document.createElement("div"); h.className = "k-dialog";
      lists.forEach((x) => { const [t, c, ty] = x.split("|"); const n = document.createElement(t); if (c) n.className = c; if (ty) n.type = ty; h.appendChild(n); });
      document.body.appendChild(h); const r = { n: h.querySelectorAll(${JSON.stringify(FIELDS)}).length, bad: (${SMALL})(h) }; h.remove(); return r; })(${JSON.stringify(lists)})`);
    made.bad.forEach((b) => bad.add("by class · " + b));
    /* D · a field that breaks the rule is seen */
    const bite = await B.evaluate(`(() => { const h = document.createElement("div"); h.innerHTML = '<input style="font-size:14px !important">'; document.body.appendChild(h); const r = (${SMALL})(h).length; h.remove(); return r; })()`);
    assert(bite === 1, "a 14px field would be caught");
    return { size: size[0], seen, made: made.n, bad: [...bad] };
  } finally { await B.close(); }
}
step("C · every field is 16px or more on an iPhone", async () => {
  const lists = [...new Set(scripts("js").flatMap((f) => fieldClasses(read(f))))];
  assert(lists.length > 40, "the scripts' fields were found (" + lists.length + ")");
  const srv = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split("?")[0]), f = path.normalize(path.join(ROOT, u === "/" ? "index.html" : u));
    if (!f.startsWith(ROOT) || /env\.local|\.git\//.test(f) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r);
  });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  let out;
  try { out = await Promise.all([phone([402, 874], srv, lists), phone([375, 812], srv, lists)]); } finally { srv.close(); }
  out.forEach((o) => console.log("  " + o.size + "px: " + o.seen + " fields on " + SURFACES.length + " surfaces, " + o.made + " more by class"));
  assert(out.every((o) => o.seen > 20), "the pages drew their fields");
  const bad = out.flatMap((o) => o.bad.map((b) => o.size + " " + b));
  assert(!bad.length, "iOS will zoom into these (css/floors.css, invariant 40):\n    " + bad.join("\n    "));
}, true);

step("D · the guards bite", () => {
  assert(zProblems(".a { z-index: 99; }\n.b { z-index: 5 }\n.c { z-index: -4; }").length === 3, "99, 5 and -4 are refused");
  assert(zProblems(".a { z-index: 4; } .b { z-index: -3 } .c { z-index: var(--z-menu); } .d { z-index: auto } /* z-index: 999 */").length === 0, "a token, auto, a small number and a comment are fine");
  assert(zInScript('n.style.zIndex = 5;') === 1 && zInScript('n.style.cssText = "z-index: 9"') === 1, "a script's z-index is seen");
  assert(colours('x = "#ff0033"; y = "rgba(1, 2, 3, .4)"; z = "#abc";') === 3, "three colours are seen");
  assert(colours('sel = "#main .k-a"; hash = "#/home"; c = "rgb(var(--x))"; /* #ff0033 */') === 0, "a selector, a route and a token are not colours");
});

(async () => {
  let failed = 0;
  for (const [name, fn, browser] of steps) {
    if (browser && !CHROME) { console.log("  skip " + name + " (no Chrome)"); continue; }
    try { await fn(); console.log("  ok   " + name); } catch (e) { failed++; console.log("  FAIL " + name + "\n       " + (e && e.message || e)); }
  }
  console.log(failed ? "\nsmoke250: " + failed + " failed" : "\nsmoke250: all " + steps.length + " passed");
  process.exit(failed ? 1 : 0);
})();
