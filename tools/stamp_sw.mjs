/* KurenaiOS — tools/stamp_sw.mjs
   Writes into a STAGED copy's sw.js the fingerprint of every file it installs
   (invariant 37). tools/deploy_pages.sh runs it last, on dist/.

     node tools/stamp_sw.mjs dist

   The list is the worker's own (shellFiles in sw.js, read from the staged
   index.html), so the two cannot drift. A file it names that was not staged
   stops the deploy. Never run on the checkout: sw.js there keeps FILES null. */
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import vm from "node:vm";

const dir = path.resolve(process.argv[2] || "");
if (!process.argv[2] || existsSync(path.join(dir, "CLAUDE.md"))) { console.error("usage: node tools/stamp_sw.mjs <the staged folder>"); process.exit(2); }
const at = path.join(dir, "sw.js"), src = readFileSync(at, "utf8");
const sha = (b) => createHash("sha256").update(b).digest("hex").slice(0, 16);

const ctx = vm.createContext({ URL, self: { location: new URL("https://stamp.test/sw.js"), addEventListener() {} } });
vm.runInContext(src, ctx, { filename: "sw.js" });
const names = ["index.html", ...ctx.shellFiles(readFileSync(path.join(dir, "index.html"), "utf8"))];
const gone = names.filter((u) => !existsSync(path.join(dir, u)));
if (gone.length) { console.error("ERROR: sw.js installs files that were not staged: " + gone.join(", ")); process.exit(1); }
const files = Object.fromEntries(names.sort().map((u) => [u, sha(readFileSync(path.join(dir, u)))]));

function fill(text, from, to) {
  if (text.split(from).length !== 2) { console.error("ERROR: sw.js must hold `" + from + "` once"); process.exit(1); }
  return text.replace(from, () => to);
}
const json = JSON.stringify(files);
/* every other picture and sound, for an update to carry across (sw.js, carry);
   pdf/ and code/ have caches of their own, which a deploy keeps */
const more = {};
(function walk(rel) {
  if (!existsSync(path.join(dir, rel)) || /^assets\/(pdf|code)$/.test(rel)) return;
  for (const e of readdirSync(path.join(dir, rel), { withFileTypes: true })) {
    const u = rel + "/" + e.name;
    if (e.isDirectory()) walk(u); else if (!files[u]) more[u] = sha(readFileSync(path.join(dir, u)));
  }
})("assets");
const list = JSON.stringify(Object.fromEntries(Object.entries(more).sort(([a], [b]) => (a < b ? -1 : 1))));
writeFileSync(path.join(dir, "sw-assets.json"), list);
writeFileSync(at, fill(fill(fill(src, 'var ASSETS = "";', 'var ASSETS = "' + sha(list) + '";'), "var FILES = null;", "var FILES = " + json + ";"), 'var BUILD = "";', 'var BUILD = "' + sha(json + list).slice(0, 8) + '";'));
console.log("stamped: sw.js checks " + names.length + " files as it installs, and can carry " + Object.keys(more).length + " more across an update");
