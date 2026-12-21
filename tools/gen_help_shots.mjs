#!/usr/bin/env node
/* tools/gen_help_shots.mjs — the guide's pictures (Phase 4). Reads every
   entry's `pic` in js/data/help/, opens that page of the SAMPLE account in
   headless Chrome (Graphite, a fixed Monday morning, reduced motion), and
   writes assets/help/<id>.webp and js/data/help/shots.js — each picture's
   size and where its marks sit, in per cent, measured from the live page.
   Nothing is drawn on the picture: the numbers are text over it.

     node tools/gen_help_shots.mjs                 every picture
     node tools/gen_help_shots.mjs home review     only these, the rest kept
     node tools/gen_help_shots.mjs --check         no browser: files, marks and
                                                   sizes agree with the entries

   Run it after a page a picture shows has changed. The outside services are
   blocked, so covers are the app's own placeholders and no third-party art
   is ever in a picture; pages the Sample account leaves thin are filled in
   memory here, never in js/core/sample.js. */
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, readFileSync, readdirSync, writeFileSync, mkdtempSync, rmSync, statSync, createReadStream, mkdirSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import vm from "node:vm";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const OUT = path.join(ROOT, "assets/help"), DATA = path.join(ROOT, "js/data/help/shots.js");
const args = process.argv.slice(2), check = args.includes("--check"), only = args.filter((a) => a[0] !== "-");
const VIEW = { w: 1440, h: 900 }, TOP = 60;   /* the page beside the rail, under the header */
const FIXED = Date.UTC(2026, 11, 14, 10, 0, 0), BROWSERS = 3, QUALITY = 72;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* the entries, and the pictures there are */
const ctx = { window: {} };
vm.createContext(ctx);
for (const f of ["start", "study", "productivity", "collection", "archive"]) vm.runInContext(readFileSync(path.join(ROOT, `js/data/help/${f}.js`), "utf8"), ctx);
const pics = ctx.window.KOS_HELP.sections.flatMap((s) => s.entries).filter((e) => e.pic).map((e) => e.pic);
if (existsSync(DATA)) vm.runInContext(readFileSync(DATA, "utf8"), ctx);
const old = ctx.window.KOS_HELP_SHOTS || {};

if (check) {
  const bad = [];
  for (const p of pics) {
    const s = old[p.id], f = path.join(OUT, p.id + ".webp");
    if (!s) bad.push(p.id + ": no entry in shots.js");
    else if (s.at.length !== p.marks.length) bad.push(`${p.id}: ${s.at.length} marks placed, ${p.marks.length} written`);
    if (!existsSync(f)) bad.push(p.id + ": no picture");
  }
  for (const id of Object.keys(old)) if (!pics.some((p) => p.id === id)) bad.push(id + ": in shots.js, used by no entry");
  for (const f of existsSync(OUT) ? readdirSync(OUT) : []) if (!pics.some((p) => p.id + ".webp" === f)) bad.push(f + ": used by no entry");
  if (bad.length) { console.error(bad.join("\n") + "\nRun node tools/gen_help_shots.mjs"); process.exit(1); }
  console.log(`${pics.length} pictures, every mark placed`);
  process.exit(0);
}
const jobs = pics.filter((p) => !only.length || only.includes(p.id));
if (only.some((id) => !pics.some((p) => p.id === id))) { console.error("No such picture. There are: " + pics.map((p) => p.id).join(" ")); process.exit(2); }

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg",
  ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".wasm": "application/wasm", ".webmanifest": "application/manifest+json" };
const srv = createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p === "/") p = "/index.html";
  const f = path.normalize(path.join(ROOT, p));
  if (!f.startsWith(ROOT + path.sep) || /env\.local\.js$|\/\.git\//.test(f) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
  createReadStream(f).pipe(res);
});
await new Promise((r) => srv.listen(0, "127.0.0.1", r));
const URL_ = `http://127.0.0.1:${srv.address().port}/index.html`;

const PRELUDE = `(() => {
  try { localStorage.setItem("kurenai-os-data-mode", "sample"); } catch (e) {}
  const R = Date, off = ${FIXED} - R.now();
  function D(...a) { if (!new.target) return new R(R.now() + off).toString(); return a.length ? new R(...a) : new R(R.now() + off); }
  D.prototype = R.prototype; D.now = () => R.now() + off; D.parse = R.parse; D.UTC = R.UTC; window.Date = D;
})();`;

/* what the Sample account leaves empty, filled through the owners */
const FILL = `(async () => {
  const day = (n) => KOS.srs.addDays(KOS.srs.todayISO(), n);
  await KOS.lazy.need(["page-errorlog", "exams-pages"].filter((n) => KOS.lazy.names ? KOS.lazy.names().includes(n) : true)).catch(() => 0);
  [["compsci", "Computer Science Paper 2 mock", "mock", 5, ["compsci:4.5", "compsci:4.6"]],
   ["maths", "Maths Pure mock", "mock", 12, ["maths:2"]],
   ["it", "Data analytics, unit F201", "real_exam", 33, []],
   ["compsci", "Databases topic test", "topic_test", 18, ["compsci:4.10"]]
  ].forEach(([subject, title, tier, n, include]) => KOS.exams.add({ subject, title, tier, date: day(n), time: "09:00", scope: { include } }, { quiet: true }));
  [["compsci", "method", "Shifted the wrong way when dividing by four", "Right shift divides. Each place halves it."],
   ["maths", "careless", "Lost the minus sign expanding the bracket", "Write the sign with every term before collecting."],
   ["compsci", "concept", "Mixed up a foreign key and a composite key", "Foreign points to another table; composite is two fields as one key."],
   ["maths", "misread", "Gave the gradient, not the equation", "Underline what the question asks for."],
   ["it", "recall", "Left out velocity from the Vs of big data", "Volume, velocity, variety, then veracity and value."],
   ["ja", "recall", "Read さ as き", "さ has one bar, き has two."]
  ].forEach(([subject, type, title, rule], i) => KOS.errorLog.add({ subject, type, title, wrong: title, rule, source: i % 2 ? "paper" : "quiz", createdAt: Date.now() - i * 90000000 }));
  const blob = (w, h) => new Promise((ok) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d");
    g.fillStyle = "#f4f1ea"; g.fillRect(0, 0, w, h); g.fillStyle = "#3a3f55"; for (let y = 60; y < h - 40; y += 34) g.fillRect(50, y, (w - 100) * (0.55 + 0.4 * Math.abs(Math.sin(y))), 7); c.toBlob(ok, "image/png"); });
  const files = [];
  for (const [n, w] of [["Hash tables handout.png", 600], ["Trace table practice.png", 601], ["Differentiation summary.png", 602], ["Normalisation worked example.png", 603], ["Class notes, week 13.png", 604], ["Big O cheat sheet.png", 605]])
    files.push(new File([await blob(w, 780)], n, { type: "image/png" }));
  await new Promise((ok) => KOS.files.add(files, {}, ok));
  /* a settled account: routines kept for a fortnight, a month of money, a plan that is nearly up to date */
  const R = KOS.routines;
  const made = ["morning", "evening", "afterschool"].map((t) => R.fromTemplate(t));
  for (let i = 14; i > 0; i--) made.forEach((r, k) => { if ((i + k) % 6) r.steps.forEach((s) => R.tick(r.id, s.id, true, { day: day(-i), quiet: true, silent: true })); });
  made[0].steps.slice(0, 3).forEach((s) => R.tick(made[0].id, s.id, true));
  const pay = (kind, amount, cat, note, d) => new Promise((ok) => KOS.money.addTx({ kind, minor: amount, cat, payee: note, note, date: "2026-12-" + d }, ok));
  for (const t of [["in", 24000, "job", "Saturday job", "05"], ["out", 640, "food", "Lunch", "01"], ["out", 1250, "transport", "Bus pass", "02"], ["out", 420, "food", "Bakery", "03"], ["out", 899, "food", "Cinema snacks", "06"],
    ["out", 1500, "social", "Cinema", "07"], ["out", 550, "food", "Lunch", "09"], ["out", 1100, "transport", "Train", "11"], ["out", 725, "food", "Lunch", "12"]]) await pay(...t);
  KOS.pacing.entries().filter((e) => !e.done && e.wb < "2026-12-07").forEach((e) => KOS.pacing.setDone(e.id, true));
  await new Promise((ok) => KOS.reportStore.ensureSnapshot(() => KOS.reportStore.ensureReports(ok)));
  if (KOS.achievements && KOS.achievements.sweep) KOS.achievements.sweep();
  return 1;
})()`;

async function browser(n) {
  const dir = mkdtempSync(path.join(tmpdir(), "kos-help-"));
  const proc = spawn(process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", "--remote-debugging-port=0",
    "--user-data-dir=" + dir, "--no-first-run", "--disable-extensions", "--hide-scrollbars", "--mute-audio", "about:blank"], { stdio: "ignore" });
  let port = null;
  for (let i = 0; i < 100 && !port; i++) { await sleep(100); try { port = +readFileSync(path.join(dir, "DevToolsActivePort"), "utf8").split("\n")[0]; } catch (e) { /* wait */ } }
  if (!port) throw new Error("Chrome did not open");
  const target = (await fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json())).find((t) => t.type === "page");
  const ws = new WebSocket(target.webSocketDebuggerUrl), waits = new Map();
  await new Promise((r) => { ws.onopen = r; });
  let seq = 0;
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (waits.has(m.id)) { waits.get(m.id)(m); waits.delete(m.id); } };
  const send = (method, params = {}) => new Promise((ok, no) => { const id = ++seq; waits.set(id, (m) => (m.error ? no(new Error(m.error.message)) : ok(m.result))); ws.send(JSON.stringify({ id, method, params })); });
  const ev = async (expression) => {
    const o = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (o.exceptionDetails) throw new Error(o.exceptionDetails.exception?.description || o.exceptionDetails.text);
    return o.result.value;
  };
  await send("Page.enable"); await send("Network.enable");
  /* by host: the app's own files have these names in them too */
  await send("Network.setBlockedURLs", { urls: ["anilist.co", "vndb.org", "supabase.co", "googleapis.com", "openlibrary.org", "steampowered.com", "igdb.com"].flatMap((h) => [`*://${h}/*`, `*://*.${h}/*`]) });
  await send("Network.setBypassServiceWorker", { bypass: true });
  await send("Emulation.setTimezoneOverride", { timezoneId: "Europe/London" });
  await send("Page.addScriptToEvaluateOnNewDocument", { source: PRELUDE });
  await send("Emulation.setDeviceMetricsOverride", { width: VIEW.w, height: VIEW.h, deviceScaleFactor: 1, mobile: false });
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }, { name: "prefers-color-scheme", value: "dark" }] });
  await send("Page.navigate", { url: URL_ });
  const until = async (expr, ms, what) => { const t = Date.now(); while (Date.now() - t < ms) { if (await ev(expr).catch(() => 0)) return true; await sleep(100); } throw new Error("timed out: " + what); };
  await until("!!(window.KOS && KOS.show && document.readyState === 'complete' && KOS.store.state.ui.sampleSeeded && KOS.srs.dueCount && Object.keys(KOS.store.state.srs || {}).length)", 30000, "the Sample account");
  await ev(FILL);
  return { n, send, ev, until, async close() { try { ws.close(); } catch (e) { /* gone */ }
    /* the profile (~100 MB) goes only once Chrome has let go of it */
    const gone = new Promise((r) => proc.once("exit", r)); proc.kill(); await Promise.race([gone, sleep(5000)]);
    rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } };
}

const made = {}, failed = [];
async function shoot(b, p) {
  await b.ev(`(() => { const d = KOS.ui.topDialog && KOS.ui.topDialog(); if (d && d.close) d.close(); KOS.show(${JSON.stringify(p.view)}, ${JSON.stringify(p.arg === undefined ? null : p.arg)} || undefined); return 1; })()`);
  const marks = JSON.stringify(p.marks.map((m) => m[0]));
  for (const q of p.press || []) { await b.until(`!!document.querySelector("#main " + ${JSON.stringify(q)})`, 6000, `${p.id}: ${q}`); await b.ev(`document.querySelector("#main " + ${JSON.stringify(q)}).click()`); await sleep(150); }
  await b.until(`${marks}.every((q) => { const e = document.querySelector("#main " + q); return e && e.getBoundingClientRect().width > 0; })`, 6000, `${p.id}: ` + p.marks.map((m) => m[0]).join(" "))
    .catch(async (e) => { throw new Error(e.message + " — missing " + JSON.stringify(await b.ev(`${marks}.filter((q) => !document.querySelector("#main " + q))`))); });
  /* pictures in, layout still, nothing passing over the page */
  await b.ev(`(async () => { await document.fonts.ready; const s = document.createElement("style"); s.id = "shot-css"; s.textContent = "#toast, .k-toast, [data-ui~='ui.toast'], [data-ui~='ach.ping'], #rail-toggle { visibility: hidden !important }"; if (!document.getElementById("shot-css")) document.head.appendChild(s);
    let last = "", still = 0; for (let i = 0; i < 60 && still < 5; i++) { await new Promise((r) => setTimeout(r, 100));
      const busy = [...document.querySelectorAll("#main img")].some((x) => { const r = x.getBoundingClientRect(); return r.top < 900 && r.bottom > 0 && !x.complete; });
      const now = document.getElementById("main").innerHTML.length + ":" + ${marks}.map((q) => { const e = document.querySelector("#main " + q); const r = e ? e.getBoundingClientRect() : { x: 0, y: 0 }; return r.x + "," + r.y; }).join();
      still = now === last && !busy ? still + 1 : 0; last = now; } return 1; })()`);
  /* from the rail's edge: a topic page folds it to tiles and shows its spine */
  const left = await b.ev("Math.round(document.getElementById('rail').getBoundingClientRect().right)");
  const CLIP = { x: left, y: TOP, w: VIEW.w - left, h: VIEW.h - TOP };
  const at = await b.ev(`${marks}.map((q) => { const e = [...document.querySelectorAll("#main " + q)].find((x) => { const r = x.getBoundingClientRect(); return r.width > 0 && r.right > ${CLIP.x} && r.bottom > ${CLIP.y}; }); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; })`);
  const placed = at.map((r, i) => {
    if (!r) throw new Error(`${p.id}: nothing for mark ${i + 1}`);
    /* just off the element's own corner, so it hides nothing; whole inside the picture */
    const x = Math.min(Math.max(r[0] - CLIP.x - 10, 20), CLIP.w - 20), y = Math.min(Math.max(r[1] - CLIP.y - 10, 20), CLIP.h - 20);
    if (r[1] > CLIP.y + CLIP.h - 24) throw new Error(`${p.id}: mark ${i + 1} (${p.marks[i][0]}) is below the picture`);
    return [x, y];
  });
  /* two marks on one corner: the later one steps aside */
  placed.forEach((a, i) => { for (let k = 0; k < i; k++) if (Math.abs(placed[k][0] - a[0]) < 30 && Math.abs(placed[k][1] - a[1]) < 30) a[0] = placed[k][0] + 34; });
  const shot = await b.send("Page.captureScreenshot", { format: "webp", quality: QUALITY, clip: { x: CLIP.x, y: CLIP.y, width: CLIP.w, height: CLIP.h, scale: 1 } });
  writeFileSync(path.join(OUT, p.id + ".webp"), Buffer.from(shot.data, "base64"));
  made[p.id] = { w: CLIP.w, h: CLIP.h, at: placed.map(([x, y]) => [+(x / CLIP.w * 100).toFixed(2), +(y / CLIP.h * 100).toFixed(2)]) };
}

mkdirSync(OUT, { recursive: true });
const t0 = Date.now(), queue = jobs.slice(), all = [];
await Promise.all(Array.from({ length: Math.min(BROWSERS, jobs.length) }, async (_, n) => {
  const b = await browser(n); all.push(b);
  while (queue.length) { const p = queue.shift(); try { await shoot(b, p); } catch (e) { failed.push(e.message); } }
  await b.close();
}));
srv.close();
const next = {};
pics.forEach((p) => { const s = made[p.id] || old[p.id]; if (s) next[p.id] = s; });
writeFileSync(DATA, `/* GENERATED by tools/gen_help_shots.mjs — do not edit. Each picture's size\n   and its marks, in per cent of it. */\nwindow.KOS_HELP_SHOTS = {\n${Object.keys(next).map((id) => `  ${JSON.stringify(id)}: ${JSON.stringify(next[id])}`).join(",\n")}\n};\n`);
for (const f of readdirSync(OUT)) if (!pics.some((p) => p.id + ".webp" === f)) unlinkSync(path.join(OUT, f));
const bytes = readdirSync(OUT).reduce((n, f) => n + statSync(path.join(OUT, f)).size, 0);
console.log(`${Object.keys(made).length} pictures in ${((Date.now() - t0) / 1000).toFixed(0)} s; ${readdirSync(OUT).length} files, ${(bytes / 1024).toFixed(0)} KB`);
if (failed.length) { console.error(failed.join("\n")); process.exit(1); }
process.exit(0);
