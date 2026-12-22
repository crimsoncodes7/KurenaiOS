/* KurenaiOS — tools/lib/chrome.js
   THE ONE WAY A TOOL OR A SUITE STARTS CHROME (Phase 5).

   Twelve suites each carried a copy of this, and three of them deleted the
   profile (100–200 MB) the instant they asked Chrome to quit: Chrome was
   still writing, the delete failed, and the failure was swallowed. A full
   gate left hundreds of megabytes in the temp folder.

     const { findChrome, launch } = require("./lib/chrome");
     const B = await launch(findChrome());
     await B.send("Page.enable"); await B.evaluate("1 + 1");
     await B.close();                 // quits, waits, deletes the profile

   launch(chromePath, { args, wait }) → { send, evaluate, close, ws, proc, dir }

   THE PROFILE ALWAYS GOES. close() waits for Chrome to exit before it
   deletes. A suite that throws, calls process.exit() or is interrupted
   never reaches close(), so the process's own exit does the same work,
   synchronously. The one case left is a suite killed outright (SIGKILL),
   and run_smoke.mjs gives each suite its own temp folder for that.
   smoke248 holds all of it, and that nothing else starts Chrome. */
"use strict";
const fs = require("fs"), os = require("os"), path = require("path");
const { spawn, execFileSync } = require("child_process");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const nap = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const open = new Set();

function findChrome() {
  const c = [process.env.CHROME_PATH, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium"].filter(Boolean);
  for (const p of c) if (fs.existsSync(p)) return p;
  for (const n of ["google-chrome", "chromium", "chromium-browser"]) {
    try { return execFileSync("which", [n], { stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); } catch (e) { /* next */ }
  }
  return null;
}

/* one try; true when the folder is gone */
function gone(dir) {
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* a helper is still writing */ }
  return !fs.existsSync(dir);
}

/* what is still open when the process ends, however it ends */
let armed = false;
function arm() {
  if (armed) return;
  armed = true;
  process.on("exit", () => {
    for (const b of open) { try { b.proc.kill("SIGKILL"); } catch (e) { /* gone */ } }
    for (const b of open) for (let i = 0; i < 50 && !gone(b.dir); i++) nap(100);
  });
  for (const [sig, code] of [["SIGINT", 130], ["SIGTERM", 143], ["SIGHUP", 129]]) process.on(sig, () => process.exit(code));
}

async function launch(chromePath, opts = {}) {
  arm();
  const who = path.basename(process.argv[1] || "tool").replace(/\.(test\.)?m?js$/, "");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kos-" + who + "-"));
  const proc = spawn(chromePath, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir,
    "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--hide-scrollbars", "--mute-audio",
    ...(opts.args || []), "about:blank"], { stdio: "ignore" });
  const exited = new Promise((r) => { proc.once("exit", r); proc.once("error", r); });
  const b = { proc, dir };
  open.add(b);
  let ws = null, closing = null;
  function close() {
    return closing || (closing = (async () => {
      try { if (ws) ws.close(); } catch (e) { /* gone */ }
      try { proc.kill(); } catch (e) { /* gone */ }
      if (await Promise.race([exited.then(() => false), sleep(3000).then(() => true)])) { try { proc.kill("SIGKILL"); } catch (e) { /* gone */ } }
      for (let i = 0; i < 50 && !gone(dir); i++) await sleep(100);
      if (!fs.existsSync(dir)) open.delete(b);
    })());
  }
  try {
    let port = null;
    const until = Date.now() + (opts.wait || 10000);
    while (!port && Date.now() < until) {
      await sleep(100);
      try { port = +fs.readFileSync(path.join(dir, "DevToolsActivePort"), "utf8").split("\n")[0]; } catch (e) { /* not yet */ }
    }
    if (!port) throw new Error("Chrome did not open its DevTools port");
    const list = await fetch("http://127.0.0.1:" + port + "/json/list").then((r) => r.json());
    ws = new WebSocket(list.find((t) => t.type === "page").webSocketDebuggerUrl);
    await new Promise((res, rej) => { ws.addEventListener("open", res, { once: true }); ws.addEventListener("error", rej, { once: true }); });
  } catch (e) { await close(); throw e; }
  const pending = new Map();
  let seq = 0;
  ws.addEventListener("message", (ev) => {
    const msg = JSON.parse(String(ev.data));
    if (msg.id && pending.has(msg.id)) {
      const { res, rej } = pending.get(msg.id); pending.delete(msg.id);
      msg.error ? rej(new Error(msg.error.message)) : res(msg.result || {});
    }
  });
  const send = (method, params = {}) => new Promise((res, rej) => {
    const id = ++seq; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params }));
  });
  async function evaluate(expression) {
    const out = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true, userGesture: true });
    if (out.exceptionDetails) throw new Error(out.exceptionDetails.exception?.description || out.exceptionDetails.text);
    return out.result?.value;
  }
  return Object.assign(b, { send, evaluate, close, ws });
}

module.exports = { findChrome, launch };
