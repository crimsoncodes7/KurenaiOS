#!/usr/bin/env node
/* tools/fetch_pyodide.mjs — put Code's Python runtime on this machine (the
   Python path, docs/python-plan.md). Downloads Pyodide's core and NumPy for
   the PYTHON_ID js/core/codepy.js names, from Pyodide's own release on
   jsDelivr, into assets/code/python/<id>/ (gitignored), checks each file's
   SHA-256 against tools/pyodide.lock.json (written the first time, then
   committed) and writes the manifest the app reads.
     node tools/fetch_pyodide.mjs               fetch what is missing
     node tools/fetch_pyodide.mjs --verify DIR  only check a folder's files  */
import fs from "fs";
import path from "path";
import zlib from "zlib";
import { createHash } from "crypto";
import { fileURLToPath } from "url";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const ID = /PYTHON_ID = "([^"]+)"/.exec(fs.readFileSync(path.join(ROOT, "js/core/codepy.js"), "utf8"))[1];
const VER = ID.replace(/^py-/, "");
const BASE = "https://cdn.jsdelivr.net/pyodide/v" + VER + "/full/";
const LOCK = path.join(ROOT, "tools/pyodide.lock.json");
const CORE = ["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"];
const sha = (b) => createHash("sha256").update(b).digest("hex");
const lock = fs.existsSync(LOCK) ? JSON.parse(fs.readFileSync(LOCK, "utf8")) : null;
const v = process.argv.indexOf("--verify");
if (v >= 0) {
  const dir = process.argv[v + 1];
  const bad = Object.entries(lock.files).filter(([n, h]) => !fs.existsSync(path.join(dir, n)) || sha(fs.readFileSync(path.join(dir, n))) !== h);
  if (bad.length || lock.id !== ID) { console.error("✗ the Python runtime is not what tools/pyodide.lock.json pins: " + bad.map((b) => b[0]).join(", ")); process.exit(1); }
  console.log("✓ Python runtime " + ID + ": " + Object.keys(lock.files).length + " files as pinned");
  process.exit(0);
}
const DIR = path.join(ROOT, "assets/code/python", ID);
fs.mkdirSync(DIR, { recursive: true });
async function get(name, want) {
  const at = path.join(DIR, name);
  if (fs.existsSync(at) && want && sha(fs.readFileSync(at)) === want) return fs.readFileSync(at);
  const r = await fetch(BASE + name);
  if (!r.ok) throw new Error(name + ": HTTP " + r.status);
  const b = Buffer.from(await r.arrayBuffer());
  if (want && sha(b) !== want) throw new Error(name + ": its SHA-256 is not the pinned one");
  fs.writeFileSync(at, b);
  return b;
}
const pinned = (n) => lock && lock.id === ID ? lock.files[n] : null;
const files = [];
for (const n of CORE) files.push([n, await get(n, pinned(n))]);
const pkgs = JSON.parse(files.find((f) => f[0] === "pyodide-lock.json")[1].toString()).packages;
const np = pkgs.numpy;
files.push([np.file_name, await get(np.file_name, np.sha256)]);
/* the data pack (PA): pandas and what it needs, fetched by a device only when
   a program first imports pandas (js/core/codepy.js) */
const DATA = ["pandas", "python-dateutil", "six", "pytz"].map((n) => pkgs[n]);
for (const p of DATA) files.push([p.file_name, await get(p.file_name, p.sha256)]);
const inData = new Set(DATA.map((p) => p.file_name));
fs.writeFileSync(LOCK, JSON.stringify({ id: ID, from: BASE, files: Object.fromEntries(files.map(([n, b]) => [n, sha(b)])) }, null, 2) + "\n");
const m = { id: ID, packages: ["numpy"], files: files.map(([name, b]) => (inData.has(name) ? { name, bytes: b.length, pack: "data" } : { name, bytes: b.length })), bytes: 0, gzipBytes: 0, data: { packages: ["pandas"], bytes: 0 } };
files.forEach(([n, b]) => { if (inData.has(n)) { m.data.bytes += b.length; return; } m.bytes += b.length; m.gzipBytes += Math.min(b.length, zlib.gzipSync(b).length); });
fs.writeFileSync(path.join(DIR, "kurenai-runtime.json"), JSON.stringify(m));
console.log("✓ " + ID + " in " + path.relative(ROOT, DIR) + ": " + files.length + " files, " + (m.bytes / 1e6).toFixed(1) + " MB (" + (m.gzipBytes / 1e6).toFixed(1) + " MB compressed)");
