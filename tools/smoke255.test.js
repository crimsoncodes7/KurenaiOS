/* Kurenai OS — smoke255.test.js
   An update that lands while the server is still catching up (invariant 37;
   found at the kos-qol-21 deploy), in a real Chrome.

   For some seconds after a deploy Cloudflare answers with a mix: the new
   sw.js, some of the last release's files, and the home page with "200 OK"
   for a file it does not know yet. The worker keeps what it installs until
   the next release, so a mix kept is a broken app for days.

   The site here is small; sw.js and the stamping tool are the real ones
   (only the waits between rounds are shortened). The server can be told to
   send another release's file, or the home page, for any path.

     A · a first install holds every file of its release.
     B · an update over a half-stale server that catches up: not ready while
         a file is wrong, then whole, every byte the new release's.
     C · a server that never catches up: the update is dropped, the version
         here goes on whole, offline too; and the next try installs, asking
         only for what it did not have.
     D · the same VERSION deployed twice never writes into the cache in use.
     E · a file fetched later (evicted, or not in the shell) is kept only
         when it is this release's, and never the home page in its place.
     F · the tool: on the real tree it lists the page's every script and
         stylesheet; it stops on a file that was not staged; the checkout's
         sw.js is never stamped, and the deploy stamps last.

     G · an update asks the server only for what changed: an unchanged file is
         copied from the version here, a damaged copy of one is not trusted,
         a picture kept as it was used comes across when it is the same and
         goes when it is not, and it all still works with no network.
     I · an update accepted while a newer one is still installing never takes
         the newer one's files: it ends whole, and the app opens offline.
     J · a list that never answers, or a device nearly full, costs the
         pictures and never the update.
     H · no list, a wrong list or an older release's unstamped cache costs
         only downloads, never the install.

   Run: node tools/smoke255.test.js */
"use strict";
const fs = require("fs"), os = require("os"), path = require("path"), http = require("http"), vm = require("vm");
const { spawnSync } = require("child_process");
const { findChrome, launch } = require("./lib/chrome");
const ROOT = path.join(__dirname, "..");
const SW = fs.readFileSync(process.env.KOS_SW || path.join(ROOT, "sw.js"), "utf8");
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "kos-smoke255-site-"));
process.on("exit", () => fs.rmSync(TMP, { recursive: true, force: true }));
const CHROME = findChrome(), HOST = "kos.test";

const steps = [];
const step = (n, f) => steps.push([n, f]);
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { const x = JSON.stringify(a), y = JSON.stringify(b); if (x !== y) throw new Error(m + ":\n       got  " + x + "\n       want " + y); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const EXTRA = (() => { const c = vm.createContext({ URL, self: { location: new URL("https://x.test/sw.js"), addEventListener() {} } }); vm.runInContext(SW, c); return [...c.EXTRA_PRECACHE]; })();
const stamp = (dir) => spawnSync(process.execPath, [path.join(ROOT, "tools/stamp_sw.mjs"), dir], { encoding: "utf8" });

/* one release: `v` is in every file, `version` is sw.js's own */
function release(v, version, more = []) {
  const dir = path.join(TMP, v), js = ["js/a.js", "js/b.js", "js/lazy.js"].concat(more);
  const put = (f, t) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t); };
  EXTRA.forEach((f) => put(f, f + " " + v));
  js.forEach((f) => put(f, "(window.GOT = window.GOT || []).push('" + f + " " + v + "');"));
  put("css/a.css", "body { --v: '" + v + "' }");
  put("assets/later.png", "later " + v);
  put("index.html", '<!doctype html><title>' + v + '</title><link rel="stylesheet" href="css/a.css">' +
    js.filter((f) => f !== "js/lazy.js").map((f) => '<script src="' + f + '"></script>').join("") + '<template data-lazy="x"><script src="js/lazy.js"></script></template>');
  put("sw.js", SW.replace(/var VERSION = "[^"]+";/, 'var VERSION = "' + version + '";').replace(/var WAITS = \[[^\]]+\];/, "var WAITS = [150, 150, 300, 300, 300];").replace(/list: \d+/, "list: 1200"));
  if (!process.env.KOS_SW) { const r = stamp(dir); if (r.status) throw new Error(r.stderr); }
  return dir;
}

/* the server: `live` is deployed; `wrong` says what it still gets wrong: path → another release's folder, or "home" */
const server = { live: null, wrong: new Map(), hits: [], hold: new Set(), held: [], off: false, port: 0 };
const TYPE = { ".js": "application/javascript", ".css": "text/css", ".html": "text/html; charset=utf-8", ".png": "image/png", ".webmanifest": "application/manifest+json" };
const srv = http.createServer((q, r) => {
  const u = new URL(q.url, "http://x"), f = u.pathname === "/" ? "index.html" : u.pathname.slice(1);
  if (server.off) { q.socket.destroy(); return; }
  server.hits.push(f);
  if (server.hold.has(f)) { server.held.push(() => r.destroy()); return; }   // accepted, never answered
  let dir = server.wrong.get(f) || server.live, file = f;
  if (dir === "home" || !fs.existsSync(path.join(dir, f))) { if (dir === "home") dir = server.live; file = "index.html"; }   // as Cloudflare Pages does
  r.writeHead(200, { "content-type": TYPE[path.extname(file)] || "application/octet-stream", "cache-control": "public, max-age=0, must-revalidate" });
  r.end(fs.readFileSync(path.join(dir, file)));
});

let B, r1, r2, r3, r4;
const ev = (x) => B.evaluate(x);
const url = () => "http://" + HOST + ":" + server.port + "/";
async function open() { await B.send("Page.navigate", { url: url() }); for (let i = 0; i < 100; i++) { await sleep(50); if (await ev("document.readyState === 'complete' && location.host === '" + HOST + ":" + server.port + "'").catch(() => false)) return; } throw new Error("the page did not open"); }
const got = () => ev("[document.title].concat(window.GOT || [], [getComputedStyle(document.body).getPropertyValue('--v')])");
const whole = (v, more = []) => [v].concat(["js/a.js", "js/b.js"].concat(more).map((f) => f + " " + v), ["'" + v + "'"]);
/* register or look for an update, and watch the worker it brings to its end */
const update = () => ev(`(async () => {
  const reg = await navigator.serviceWorker.register("sw.js"), was = reg.installing || reg.waiting || reg.active;
  let w = reg.installing; if (!w) { const seen = new Promise((g) => reg.addEventListener("updatefound", () => g(reg.installing), { once: true })); await reg.update().catch(() => null); w = reg.installing || await Promise.race([seen, new Promise((g) => setTimeout(() => g(null), 400))]); }
  if (!w) return "no update";
  window.W = w; return w.state; })()`);
const ended = () => ev(`(async () => { const w = window.W; while (w.state === "installing") await new Promise((g) => setTimeout(g, 30)); if (w.state === "activating") await new Promise((g) => setTimeout(g, 200)); return w.state; })()`);
const swap = async () => { await ev(`(async () => { const r = await navigator.serviceWorker.getRegistration(); const c = new Promise((g) => navigator.serviceWorker.addEventListener("controllerchange", g, { once: true })); r.waiting.postMessage({ type: "SKIP_WAITING" }); await c; })()`); await open(); };
/* every file in the caches of a version whose text is not that release's */
const wrongIn = (version, v) => ev(`(async () => { const out = []; for (const n of await caches.keys()) if (n.indexOf("kos-static-${version}") === 0) { const c = await caches.open(n); for (const q of await c.keys()) { const t = await (await c.match(q)).text(); if (t.indexOf("${v}") < 0) out.push(new URL(q.url).pathname); } } return out.sort(); })()`);
const held = (version) => ev(`(async () => { let n = []; for (const k of await caches.keys()) if (k.indexOf("kos-static-${version}") === 0) n = n.concat((await (await caches.open(k)).keys()).map((q) => new URL(q.url).pathname.slice(1))); return n.sort(); })()`);
const shell = (more = []) => ["index.html", "css/a.css", "js/a.js", "js/b.js", "js/lazy.js"].concat(more, EXTRA).sort();

step("A · a first install holds every file of its release", async () => {
  r1 = release("one", "kos-t-1");
  server.live = r1;
  await open();
  await update();
  eq(await ended(), "activated", "installed and running");
  eq([await held("kos-t-1"), await wrongIn("kos-t-1", "one")], [shell(), []], "all of it, and right");
  await open();
  eq(await got(), whole("one"), "the page");
});

step("B · an update over a half-stale server is whole or not ready", async () => {
  r2 = release("two", "kos-t-2", ["js/new.js"]);
  server.live = r2;
  /* the last release's script, style and page, and the home page for a file it does not know */
  server.wrong = new Map([["js/a.js", r1], ["css/a.css", r1], ["js/lazy.js", r1], ["index.html", r1], ["js/new.js", "home"], ["icons/icon-192.png", r1]]);
  eq(await update(), "installing", "the update is found");
  await sleep(250);
  eq(await ev("window.W.state"), "installing", "and is not ready while files are wrong");
  await open();
  eq(await got(), whole("one"), "the page meanwhile is the version here, whole");
  await update();
  server.wrong.clear();
  eq(await ended(), "installed", "ready once the server has caught up");
  eq([await held("kos-t-2"), await wrongIn("kos-t-2", "two")], [shell(["js/new.js"]), []], "every file, and every one the new release's");
  await swap();
  eq(await got(), whole("two", ["js/new.js"]), "the page after the update");
  assert(!(await ev("caches.keys()")).some((n) => /kos-t-1/.test(n)), "the old version's files are gone");
});

step("C · a server that never catches up: the update is dropped, and tried again", async () => {
  r3 = release("three", "kos-t-3", ["js/new.js"]);
  server.live = r3;
  server.wrong = new Map([["js/b.js", r2]]);
  eq(await update(), "installing", "found");
  eq(await ended(), "redundant", "and dropped");
  eq(await ev("navigator.serviceWorker.getRegistration().then((r) => [!!r.waiting, !!r.installing, r.active.state])"), [false, false, "activated"], "the version here still runs");
  server.off = true;
  await open();
  eq(await got(), whole("two", ["js/new.js"]), "whole, with no network");
  server.off = false;
  server.wrong.clear();
  server.hits = [];
  await update();
  eq(await ended(), "installed", "the next try installs");
  eq(server.hits.filter((f) => f !== "sw.js"), ["js/b.js"], "asking only for what it did not have");
  eq(await wrongIn("kos-t-3", "three"), [], "whole");
  await swap();
  eq(await got(), whole("three", ["js/new.js"]), "the page after it");
});

step("D · the same VERSION deployed twice never writes into the cache in use", async () => {
  r4 = release("four", "kos-t-3", ["js/new.js"]);
  server.live = r4;
  await update();
  eq(await ended(), "installed", "it installs beside");
  await open();
  eq(await got(), whole("three", ["js/new.js"]), "the page here is still one release");
  await swap();
  eq(await got(), whole("four", ["js/new.js"]), "and then the other");
});

step("E · a file fetched later is kept only when it is this release's", async () => {
  const load = (f) => ev(`fetch("${f}").then((r) => r.text())`);
  const inCache = (f) => held("kos-t-3").then((n) => n.indexOf(f) !== -1);
  /* evicted by the browser, and the server is a release behind */
  await ev(`(async () => { for (const n of await caches.keys()) await (await caches.open(n)).delete("js/lazy.js"); })()`);
  server.wrong = new Map([["js/lazy.js", r3], ["assets/later.png", "home"]]);
  assert(/three/.test(await load("js/lazy.js")), "what the server has is what the page gets");
  eq(await inCache("js/lazy.js"), false, "but it is not kept");
  assert(/<!doctype/.test(await load("assets/later.png")), "the home page in a picture's place");
  eq(await inCache("assets/later.png"), false, "is not kept either");
  server.wrong.clear();
  await load("js/lazy.js"); await load("assets/later.png"); await sleep(100);
  eq([await inCache("js/lazy.js"), await inCache("assets/later.png"), await wrongIn("kos-t-3", "four")], [true, true, []], "the right ones are");
});

/* the release before with some files changed, and nothing else */
function next(from, name, version, changes, edit = (t) => t) {
  const dir = path.join(TMP, name);
  fs.cpSync(from, dir, { recursive: true });
  Object.keys(changes).forEach((f) => fs.writeFileSync(path.join(dir, f), changes[f]));
  fs.writeFileSync(path.join(dir, "sw.js"), edit(SW).replace(/var VERSION = "[^"]+";/, 'var VERSION = "' + version + '";').replace(/var WAITS = \[[^\]]+\];/, "var WAITS = [150, 150, 300, 300, 300];").replace(/list: \d+/, "list: 1200"));
  const r = stamp(dir); if (r.status) throw new Error(r.stderr);
  return dir;
}
const same = (version, dir) => ev(`(async () => { const out = {}; for (const n of await caches.keys()) if (n.indexOf("kos-static-${version}") === 0) { const c = await caches.open(n); for (const q of await c.keys()) out[new URL(q.url).pathname.slice(1)] = await (await c.match(q)).text(); } return out; })()`)
  .then((o) => Object.keys(o).filter((f) => o[f] !== fs.readFileSync(path.join(dir, f), "utf8")));
let r5, r6;

step("G · an update asks only for what changed", async () => {
  r5 = next(r4, "five", "kos-t-5", { "js/a.js": "(window.GOT = window.GOT || []).push('js/a.js five');", "assets/gone.png": "gone" });
  fs.writeFileSync(path.join(r4, "assets/gone.png"), "gone, as it was");
  await ev(`(async () => { await fetch("assets/later.png"); await fetch("assets/gone.png"); for (const n of await caches.keys()) if (n.indexOf("kos-static-") === 0) await (await caches.open(n)).put("js/b.js", new Response("damaged")); })()`);
  server.live = r5; server.hits = [];
  await update();
  eq(await ended(), "installed", "installed");
  eq(server.hits.filter((f) => f !== "sw.js").sort(), ["js/a.js", "js/b.js", "sw-assets.json"], "the changed file, the damaged one and the list");
  eq([(await held("kos-t-5")).sort(), await same("kos-t-5", r5)], [shell(["js/new.js", "assets/later.png"]).sort(), []], "whole, every byte this release's, with the picture that is the same and not the one that changed");
  await swap();
  eq(await ev("caches.keys().then((k) => k.filter((n) => n.indexOf('kos-static-') === 0).length)"), 1, "one release's files are kept");
  server.off = true; await open();
  const g = await got(); eq([g[1], await ev(`fetch("assets/later.png").then((r) => r.text())`)], ["js/a.js five", "later four"], "with no network");
  server.off = false;
});

step("H · without a list it is only a longer download", async () => {
  r6 = next(r5, "six", "kos-t-6", { "css/a.css": "body { --v: 'six' }" });
  server.live = r6; server.wrong = new Map([["sw-assets.json", "home"]]); server.hits = [];
  await update();
  eq([await ended(), await same("kos-t-6", r6)], ["installed", []], "a list that is not this release's is left alone");
  eq(server.hits.filter((f) => f !== "sw.js").sort(), ["css/a.css", "sw-assets.json"], "and the rest is unaffected");
  assert((await held("kos-t-6")).indexOf("assets/later.png") === -1, "nothing is carried on a guess");
  server.wrong.clear(); await swap();
  /* the caches of a release from before fingerprints */
  await ev(`(async () => { for (const n of await caches.keys()) if (n.indexOf("kos-static-") === 0) { const a = await caches.open(n), b = await caches.open("kos-static-kos-old"); for (const q of await a.keys()) await b.put(q, await a.match(q)); await caches.delete(n); } })()`);
  const r7 = next(r6, "seven", "kos-t-7", { "js/a.js": "(window.GOT = window.GOT || []).push('js/a.js seven');" });
  server.live = r7; server.hits = [];
  await update();
  eq([await ended(), server.hits.filter((f) => f !== "sw.js"), await same("kos-t-7", r7)], ["installed", ["js/a.js"], []], "its copies serve too");
});

step("I · accepting an update while a newer one installs", async () => {
  const from = next(path.join(TMP, "seven"), "eight", "kos-t-8", { "js/a.js": "(window.GOT = window.GOT || []).push('js/a.js eight');" });
  await swap(); server.live = from; await update(); eq(await ended(), "installed", "eight waits");
  const r9 = next(from, "nine", "kos-t-9", { "js/b.js": "(window.GOT = window.GOT || []).push('js/b.js nine');" });
  const race = async (dir, version) => {
    server.live = dir; server.hold = new Set(["js/b.js"]); server.held = [];
    await update();
    for (let i = 0; i < 100 && !server.held.length; i++) await sleep(30);
    eq(server.held.length, 1, "the newer one is part way");
    await ev(`(async () => { const r = await navigator.serviceWorker.getRegistration(), c = new Promise((g) => navigator.serviceWorker.addEventListener("controllerchange", g, { once: true })); r.waiting.postMessage({ type: "SKIP_WAITING" }); await c; })()`);
    const keys = () => ev(`caches.keys().then((k) => k.filter((n) => n.indexOf("kos-static-") === 0).map((n) => n.replace(/-[0-9a-f]+$/, "")).sort())`);
    for (let i = 0; i < 60 && (await keys()).length > 2; i++) await sleep(50);
    return keys();
  };
  eq(await race(r9, "kos-t-9"), ["kos-static-kos-t-8", "kos-static-kos-t-9"], "the older worker clears what came before it, not what is arriving");
  server.hold.clear(); server.held.forEach((f) => f());
  eq([await ended(), await same("kos-t-9", r9), (await held("kos-t-9")).length > 40], ["installed", [], true], "and it ends whole");
  /* or has just finished, and waits: the same handler, run with that state (the moment is too short to catch) */
  const gone = [], on = {}, sb = vm.createContext({ URL, caches: { keys: async () => ["kos-static-kos-t-0", "OWN", "kos-static-kos-t-2"].map((n) => (n === "OWN" ? sb.STATIC_CACHE : n)), delete: async (n) => { gone.push(n); return true; } },
    self: { location: new URL("https://x.test/sw.js"), addEventListener: (n, f) => { on[n] = f; }, registration: { installing: null, waiting: {} }, clients: { claim: async () => null } } });
  vm.runInContext(SW, sb); let work; on.activate({ waitUntil: (p) => { work = p; } }); await work;
  eq(gone, ["kos-static-kos-t-0"], "nor from one that has just finished installing");
  /* even with its cache gone: a browser clearing storage, or an older worker from before this rule */
  const r10 = next(r9, "ten", "kos-t-10", { "js/b.js": "(window.GOT = window.GOT || []).push('js/b.js ten');" });
  await swap(); server.live = r10; server.hold = new Set(["js/b.js"]); server.held = [];
  await update(); for (let i = 0; i < 100 && !server.held.length; i++) await sleep(30);
  await ev(`(async () => { for (const n of await caches.keys()) if (/kos-t-10/.test(n)) await caches.delete(n); })()`);
  server.hold.clear(); server.held.forEach((f) => f());
  eq([await ended(), await same("kos-t-10", r10), (await held("kos-t-10")).length > 40], ["installed", [], true], "installed means stored");
  await swap(); server.off = true; await open(); eq((await got())[2], "js/b.js ten", "with no network"); server.off = false;
});

step("J · the pictures never cost the update", async () => {
  await ev(`fetch("assets/later.png").then((r) => r.text())`); await sleep(100);
  const r11 = next(path.join(TMP, "ten"), "eleven", "kos-t-11", { "css/a.css": "body { --v: 'eleven' }" });
  server.live = r11; server.hold = new Set(["sw-assets.json"]); server.held = [];
  await update();
  eq([await ended(), server.held.length, await same("kos-t-11", r11)], ["installed", 1, []], "a list that never answers is given up on");
  assert((await held("kos-t-11")).indexOf("assets/later.png") === -1, "without the picture");
  server.hold.clear(); server.held.forEach((f) => f()); await swap();
  await ev(`fetch("assets/later.png").then((r) => r.text())`); await sleep(100);
  /* a browser that says how little is left (Chrome reports about 10 GB free whatever there is, so here the margin is raised instead) */
  const r12 = next(r11, "twelve", "kos-t-12", { "css/a.css": "body { --v: 'twelve' }", "assets/big.png": "x".repeat(3e6) }, (t) => t.replace("room: 200 * 1024 * 1024", "room: 1e15"));
  server.live = r12; server.hits = [];
  await update();
  eq([await ended(), await same("kos-t-12", r12), server.hits.filter((f) => f !== "sw.js")], ["installed", [], ["css/a.css"]], "nearly full: the shell only, and the list is not even asked for");
  await swap();
  /* and one that does not: the copy itself is refused, and what was copied goes back */
  await ev(`fetch("assets/later.png").then((r) => r.text())`); await ev(`fetch("assets/big.png").then((r) => r.text())`); await sleep(200);
  eq((await held("kos-t-12")).filter((f) => /later|big/.test(f)), ["assets/big.png", "assets/later.png"], "both kept as they were used");
  const used = await ev("navigator.storage.estimate().then((e) => e.usage)"), origin = "http://" + HOST + ":" + server.port;
  await B.send("Storage.overrideQuotaForOrigin", { origin, quotaSize: used + 1e6 });
  const r13 = next(r12, "thirteen", "kos-t-13", { "css/a.css": "body { --v: 'thirteen' }" });
  server.live = r13; server.hits = [];
  await update();
  eq([await ended(), await same("kos-t-13", r13), (await held("kos-t-13")).filter((f) => /later|big/.test(f))], ["installed", [], []], "full: the shell, and nothing half carried");
  await B.send("Storage.overrideQuotaForOrigin", { origin });
});

step("F · the tool, and where it runs", async () => {
  assert(/var FILES = null;/.test(SW) && /var BUILD = "";/.test(SW), "the checkout's sw.js is not stamped");
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const c = vm.createContext({ URL, self: { location: new URL("https://x.test/sw.js"), addEventListener() {} } });
  vm.runInContext(SW, c);
  const list = new Set(c.shellFiles(html)), named = [...html.matchAll(/<(?:script|link)[^>]*\s(?:src|href)="([^"]+\.(?:js|css))"/g)].map((m) => m[1]).filter((u) => !/^https?:/.test(u));
  eq([named.length > 250, named.filter((u) => !list.has(u))], [true, []], "every script and stylesheet the page names");
  eq([...list].filter((u) => u !== "js/env.local.js" && !fs.existsSync(path.join(ROOT, u))), [], "and every one exists");
  const bad = release("bad", "kos-t-9");
  fs.writeFileSync(path.join(bad, "sw.js"), SW);
  fs.rmSync(path.join(bad, "js/b.js"));
  const r = stamp(bad);
  eq([r.status, /not staged: js\/b\.js/.test(r.stderr)], [1, true], "a file that was not staged stops it");
  eq(stamp(ROOT).status, 2, "and it refuses the checkout");
  const sh = fs.readFileSync(path.join(ROOT, "tools/deploy_pages.sh"), "utf8"), at = sh.indexOf('node tools/stamp_sw.mjs "$DIST"');
  assert(at > 0 && at < sh.indexOf('"--stage"', at) && !/\b(cp|rm|mv|sed)\b.*\$DIST/.test(sh.slice(at)), "the deploy stamps, after its last change to the staged copy and before the upload");
});

(async () => {
  if (!CHROME || process.env.CI) { console.log("  SKIP · no Chrome, or CI"); console.log("smoke255: skipped"); return; }
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  server.port = srv.address().port;
  let failed = 0;
  try {
    /* a name of its own: on localhost the worker is network-first (invariant 37) */
    B = await launch(CHROME, { args: ["--host-resolver-rules=MAP " + HOST + " 127.0.0.1", "--unsafely-treat-insecure-origin-as-secure=http://" + HOST + ":" + server.port] });
    await B.send("Page.enable");
    for (const [n, f] of steps) {
      try { await f(); console.log("  ok " + n); } catch (e) { failed++; console.log("  FAIL " + n + "\n    " + e.message); }
    }
  } catch (e) { failed++; console.log("  FAIL " + (e.stack || e)); }
  finally { if (B) await B.close(); srv.closeAllConnections(); srv.close(); }
  console.log("smoke255: " + (steps.length - failed) + "/" + steps.length + " steps");
  process.exit(failed ? 1 : 0);
})();
