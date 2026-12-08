#!/usr/bin/env node
/* tools/fig_shot.mjs — see the figures (invariant 89c). Renders every
   question in one or more topics that carries a figure — its words, the
   question's figure and what its mark scheme draws (msFig or a worked
   step's figure) — with the app's own stylesheets in the Graphite theme,
   and screenshots the page in headless Chrome, in slices.

     node tools/fig_shot.mjs OUT.png compsci:4.6.4.1 [maths:2.5 …]
     node tools/fig_shot.mjs OUT.png --paper ocr-f201-1     an authored paper
     node tools/fig_shot.mjs OUT.png --deep aqa-7517-1      a Companion paper's variations
     node tools/fig_shot.mjs OUT.png --spec fig.json        one figure spec (or a list)
   Options: --all (also questions with no figure), --theme dawn, --width 900.
   Writes OUT-1.png, OUT-2.png, … (one per 2000 px) and prints their paths. */
import { createRequire } from "module";
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
const require = createRequire(import.meta.url);
const { boot } = require("./lib/app-harness");
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");

const args = process.argv.slice(2);
const out = args.shift();
if (!out || !/\.png$/.test(out)) { console.error("usage: node tools/fig_shot.mjs OUT.png <keys…|--paper id|--deep pid|--spec file>"); process.exit(2); }
const flag = (n) => { const i = args.indexOf(n); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const all = args.includes("--all"); if (all) args.splice(args.indexOf("--all"), 1);
const theme = flag("--theme"), width = +(flag("--width") || 900), paperId = flag("--paper"), deepId = flag("--deep"), specFile = flag("--spec");

const app = await boot({ clock: "2026-12-08T10:00:00" });
const K = app.KOS, C = app.window.KOS_CONTENT, E = app.window.KOS_EXAMS, F = K.figures;
const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const rich = (t) => { try { return K.content.rich(String(t || "")); } catch (e) { return esc(t); } };
const figs = (f) => (F.list(f).length ? F.renderAll(f) : "");
const blocks = [];
function card(where, q, qFig, msFig, extra) {
  if (!all && !F.list(qFig).length && !F.list(msFig).length && !extra) return;
  blocks.push('<section class="shot"><h3>' + esc(where) + '</h3><div class="k-prose q">' + rich(q) + "</div>" +
    (F.list(qFig).length ? '<div class="lab">Question figure</div><div class="k-prose">' + figs(qFig) + "</div>" : '<div class="lab none">No question figure</div>') +
    (extra || "") +
    (F.list(msFig).length ? '<div class="lab ms">Mark scheme figure</div><div class="k-prose">' + figs(msFig) + "</div>" : "") + "</section>");
}
function walkWorked(key, w) {
  const steps = (w.steps || []).filter((s) => s && s.fig).map((s) => s.fig);
  card(key + " · worked · " + (w.title || w.src || ""), typeof w.q === "string" ? w.q : "", w.fig, [].concat(...steps.map((f) => F.list(f))));
}
function walk(blocksIn, key) {
  for (const b of blocksIn || []) {
    if (!b || typeof b !== "object") continue;
    if (b.worked) walkWorked(key, b.worked);
    if (b.callout && Array.isArray(b.callout.body)) walk(b.callout.body, key);
  }
}
if (specFile) {
  const s = JSON.parse(readFileSync(specFile, "utf8"));
  F.list(s).forEach((f, i) => card("figure " + (i + 1), f.cap || "", f, null));
}
for (const key of args) {
  const c = C[key];
  if (!c) { console.error("no content " + key); continue; }
  for (const p of Array.isArray(c.notes) ? c.notes : []) walk(p && p.blocks ? p.blocks : [p], key);
  (c.quiz || []).forEach((q, i) => card(key + " quiz " + (i + 1), q.q, q.fig, null));
  (c.exam || []).forEach((it, i) => {
    if (it._derived) return;
    const parts = it.parts || [];
    const partFigs = parts.map((p, j) => (p.fig ? '<div class="lab">Part (' + String.fromCharCode(97 + j) + ") figure</div>" + figs(p.fig) : "")).join("");
    const ms = F.list(it.msFig).concat(...parts.map((p) => F.list(p.msFig)));
    card(key + " exam " + (i + 1), (it.ctx ? textOf(it.ctx) + "\n\n" : "") + (it.q || parts.map((p, j) => "(" + String.fromCharCode(97 + j) + ") " + p.q).join("\n\n")), it.fig, ms, partFigs);
  });
}
function textOf(x) { return Array.isArray(x) ? x.map((b) => (typeof b === "string" ? b : "")).join("\n") : String(x || ""); }
if (paperId && E && E.papers) {
  for (const set of Object.keys(E.papers)) for (const p of E.papers[set]) if (p.id === paperId) for (const q of p.questions) {
    (q.parts || []).forEach((pt) => card(p.id + " Q" + q.n + pt.label, (q.stem ? q.stem + "\n\n" : "") + pt.q, F.list(q.fig).concat(F.list(pt.fig)), pt.msFig));
  }
}
if (deepId && E && E.deep && E.deep[deepId]) {
  const D = E.deep[deepId];
  for (const ref of Object.keys(D.leaves || {})) {
    for (const a of D.leaves[ref].archetypes || []) for (const v of a.variations || []) {
      const st = (v.steps || []).filter((s) => s && s[3]).map((s) => s[3]);
      card(deepId + " " + ref + " " + a.id + " " + v.v, (v.ctx ? v.ctx + "\n\n" : "") + v.q, v.fig, st);
    }
    (D.leaves[ref].practice || []).forEach((r, i) => { const o = r[4] || {}; card(deepId + " " + ref + " practice " + (i + 1), r[2], o.fig, o.msFig); });
  }
}
if (!blocks.length) { console.log("fig_shot: nothing with a figure here (use --all to see every question)"); process.exit(0); }

const css = ["tokens", "base", "layout", "components", "views/study", "views/ink"].map((n) => '<link rel="stylesheet" href="file://' + ROOT + "/css/" + n + '.css">').join("");
const page = '<!doctype html><html' + (theme ? ' data-theme="' + theme + '"' : "") + '><head><meta charset="utf-8">' + css +
  "<style>body{padding:24px;background:var(--bg);color:var(--text);font:15px/1.5 system-ui}section.shot{border:1px solid var(--line);border-radius:12px;padding:16px;margin:0 0 18px;background:var(--s1)}" +
  "h3{margin:0 0 8px;font:600 12px ui-monospace,monospace;color:var(--muted)}.lab{margin:12px 0 4px;font:600 11px system-ui;letter-spacing:.08em;text-transform:uppercase;color:var(--teal,#6cc)}" +
  ".lab.ms{color:var(--amber,#fb3)}.lab.none{color:var(--red,#f66)}.q{max-width:760px}</style></head><body>" + blocks.join("") + "</body></html>";
const dir = mkdtempSync(path.join(tmpdir(), "figshot-"));
const htmlFile = path.join(dir, "page.html");
writeFileSync(htmlFile, page);

const PORT = 9400 + Math.floor(Math.random() * 400);
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", "--remote-debugging-port=" + PORT, "--user-data-dir=" + dir + "/prof", "--allow-file-access-from-files", "--no-first-run", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, id = 0; const pend = {};
for (let i = 0; i < 60 && !ws; i++) { try { const t = await (await fetch("http://127.0.0.1:" + PORT + "/json")).json(); const p = t.find((x) => x.type === "page"); if (p) ws = new WebSocket(p.webSocketDebuggerUrl); } catch (e) { /* not up yet */ } await sleep(250); }
if (!ws) { console.error("Chrome did not start"); chrome.kill(); process.exit(1); }
if (ws.readyState !== 1) await new Promise((r) => (ws.onopen = r));
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend[d.id]) { pend[d.id](d); delete pend[d.id]; } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width, height: 1200, deviceScaleFactor: 1.5, mobile: false });
await send("Page.navigate", { url: "file://" + htmlFile });
await sleep(1500);
const hRes = await send("Runtime.evaluate", { expression: "document.documentElement.scrollHeight", returnByValue: true });
const H = hRes.result.result.value || 1200, SLICE = 2000, files = [];
for (let y = 0, k = 1; y < H; y += SLICE, k++) {
  const r = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: 0, y, width, height: Math.min(SLICE, H - y), scale: 1 } });
  const f = out.replace(/\.png$/, "-" + k + ".png");
  writeFileSync(f, Buffer.from(r.result.data, "base64"));
  files.push(f);
}
ws.close(); chrome.kill(); await sleep(300); rmSync(dir, { recursive: true, force: true });
console.log("fig_shot: " + blocks.length + " question(s) · " + files.join(" "));
process.exit(0);
