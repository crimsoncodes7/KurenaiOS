/* Kurenai OS — smoke248.test.js
   No test leaves a Chrome profile behind (Phase 5). A profile is 100–200 MB,
   and three suites left one on every run, so the gate ate the disk.

     A · ONE LAUNCHER: nothing in tools/ starts Chrome but tools/lib/chrome.js,
         and every suite that uses it awaits close().
     B · close() ends Chrome and deletes the profile, and may be called twice.
     C · a suite that throws, exits, or is interrupted leaves nothing.
     D · a Chrome that never answers: launch() fails and leaves nothing.
     E · THE RUNNER: a suite that times out with Chrome open, or that leaves
         files, leaves neither a process nor a folder; nor does Ctrl-C.

   C to E run small scripts in a temp folder of this suite's own.
   Run: node tools/smoke248.test.js */
"use strict";
const fs = require("fs"), os = require("os"), path = require("path");
const { spawn, spawnSync } = require("child_process");
const { findChrome, launch } = require("./lib/chrome");

const LIB = path.join(__dirname, "lib", "chrome.js"), RUNNER = path.join(__dirname, "run_smoke.mjs");
const CHROME = process.env.CI ? null : findChrome();
const BOX = fs.mkdtempSync(path.join(os.tmpdir(), "k248-"));
process.on("exit", () => fs.rmSync(BOX, { recursive: true, force: true, maxRetries: 20, retryDelay: 100 }));

const steps = [];
function step(name, fn, browser) { steps.push([name, fn, browser]); }
function assert(c, m) { if (!c) throw new Error(m); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return false; } };
async function until(f, ms) { for (const t = Date.now(); Date.now() - t < ms;) { if (f()) return true; await sleep(50); } return f(); }

/* a script in its own temp folder; it writes Chrome's pid to pid.txt */
let made = 0;
function box(body) {
  const home = path.join(BOX, String(++made)), tmp = path.join(home, "t");
  fs.mkdirSync(tmp, { recursive: true });
  const file = path.join(home, "smoke9001.test.js"), pidFile = path.join(home, "pid.txt");
  fs.writeFileSync(file, 'const { findChrome, launch } = require(' + JSON.stringify(LIB) + ');\n' +
    'const fs = require("fs"), path = require("path"), os = require("os");\n(async () => {\n' + body.replace(/PID\((\w+)\)/g, 'fs.writeFileSync(' + JSON.stringify(pidFile) + ', String($1.proc.pid))') + '\n})();\n');
  return { home, tmp, file, env: { ...process.env, TMPDIR: tmp }, pid: () => (fs.existsSync(pidFile) ? +fs.readFileSync(pidFile, "utf8") : 0) };
}
async function clean(b, what) {
  assert(b.pid() > 0, what + ": Chrome did start");
  assert(await until(() => !alive(b.pid()), 5000), what + ": Chrome is still running");
  const left = fs.readdirSync(b.tmp);
  assert(!left.length, what + ": left " + left.join(", "));
}

step("A · one launcher, and every suite waits for it to close", () => {
  const files = fs.readdirSync(__dirname).filter((f) => /\.m?js$/.test(f));
  const code = (f) => fs.readFileSync(path.join(__dirname, f), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const own = files.filter((f) => f !== "smoke248.test.js" && /user-data-dir|--headless/.test(code(f)));
  assert(!own.length, "these start Chrome themselves; use tools/lib/chrome.js: " + own.join(", "));
  const users = files.filter((f) => f !== "smoke248.test.js" && /lib\/chrome/.test(code(f)));
  assert(users.length >= 14, "the browser suites and picture tools use it (" + users.length + ")");
  const loose = [];
  users.forEach((f) => { const s = code(f); for (const m of s.matchAll(/(\w+) = await launch\(/g)) if (new RegExp("(?<!await )\\b" + m[1] + "\\.close\\(\\)").test(s)) loose.push(f + " " + m[1]); });
  assert(!loose.length, "close() is not awaited: " + loose.join(", "));
});

step("B · close() quits Chrome and deletes the profile", async () => {
  const b = await launch(CHROME);
  assert(await b.evaluate("1 + 1") === 2, "it answers");
  assert(fs.existsSync(b.dir) && alive(b.proc.pid), "a profile and a process");
  await Promise.all([b.close(), b.close()]);
  assert(!fs.existsSync(b.dir), "the profile is gone");
  assert(!alive(b.proc.pid), "and Chrome with it");
}, true);

step("C · a suite that throws, exits or is interrupted", async () => {
  const start = 'const b = await launch(findChrome()); PID(b); await b.send("Page.enable");';
  const cases = [["throws", start + ' throw new Error("a failed step");'], ["exits without closing", start + " process.exit(1);"],
    ["exits before the close ends", start + " b.close(); process.exit(0);"], ["is interrupted", start + " setInterval(() => {}, 1000);"]];
  await Promise.all(cases.map(async ([what, body]) => {
    const b = box(body);
    const p = spawn(process.execPath, [b.file], { env: b.env, stdio: "ignore" });
    const done = new Promise((r) => p.once("exit", r));
    if (what === "is interrupted") { await until(() => b.pid(), 15000); p.kill("SIGINT"); }
    await done;
    await clean(b, what);
  }));
}, true);

step("D · a Chrome that never answers", async () => {
  const b = box('const fake = path.join(' + JSON.stringify(BOX) + ', "fake.sh"); fs.writeFileSync(fake, "#!/bin/sh\\nexec sleep 60\\n", { mode: 0o755 });' +
    ' try { await launch(fake, { wait: 500 }); console.log("OPENED"); } catch (e) { console.log(e.message); }');
  const r = spawnSync(process.execPath, [b.file], { env: b.env, encoding: "utf8", timeout: 20000 });
  assert(/did not open its DevTools port/.test(r.stdout), "it says why: " + r.stdout + r.stderr);
  assert(!fs.readdirSync(b.tmp).length, "and leaves nothing");
});

step("E · the runner: a timeout, left files and Ctrl-C", async () => {
  const hang = 'const b = await launch(findChrome()); PID(b); setInterval(() => {}, 1000);';
  const args = [RUNNER, "--no-retry", "--jobs", "1"];
  const slow = box(hang), messy = box('fs.mkdirSync(path.join(os.tmpdir(), "kos-left")); console.log("ok");'), stopped = box(hang);
  const go = (b, more) => { const p = spawn(process.execPath, args.concat(more), { env: { ...b.env, SMOKE_DIR: b.home } }); let out = ""; p.stdout.on("data", (d) => { out += d; }); return { p, end: new Promise((r) => p.once("close", (code) => r({ code, out }))) }; };
  const cut = go(stopped, ["--timeout", "60"]);
  const stop = until(() => stopped.pid(), 20000).then(() => cut.p.kill("SIGINT"));
  const [t, m, c] = await Promise.all([CHROME ? go(slow, ["--timeout", "4"]).end : null, go(messy, []).end, CHROME ? stop.then(() => cut.end) : null]);
  assert(m.code === 0 && /left files behind \(removed\): smoke9001/.test(m.out), "it names a suite that left files: " + m.out);
  assert(!fs.readdirSync(messy.tmp).length, "and removes them: " + fs.readdirSync(messy.tmp).join(", "));
  if (!CHROME) { cut.p.kill(); return; }
  assert(t.code === 1 && /TIMEOUT/.test(t.out), "the slow suite timed out: " + t.out);
  await clean(slow, "timed out");
  assert(c.code === 130, "Ctrl-C ends the run (" + c.code + ")");
  await clean(stopped, "interrupted");
});

(async () => {
  let failed = 0;
  for (const [name, fn, browser] of steps) {
    if (browser && !CHROME) { console.log("  skip " + name + " (no Chrome)"); continue; }
    try { await fn(); console.log("  ok   " + name); } catch (e) { failed++; console.log("  FAIL " + name + "\n       " + (e && e.stack || e)); }
  }
  console.log(failed ? "\nsmoke248: " + failed + " failed" : "\nsmoke248: all " + steps.length + " passed");
  process.exit(failed ? 1 : 0);
})();
