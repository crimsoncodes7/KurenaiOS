/* What this project leaves on the disk, and clearing the part that is safe.

     node tools/tidy.mjs            what is there and its size; deletes nothing
     node tools/tidy.mjs --clear    deletes the "clears" rows

   CLEARS, because a command makes it again and nobody's work is in it:
     dist/                          the staged release (tools/deploy_pages.sh)
     tools/cs-wasm/obj and bin      build steps (tools/build_cs_wasm.sh); the
                                    finished runtime in assets/ is not touched
     the C# tools' leftovers        tools/lib/cstmp.mjs
   A folder changed in the last 15 minutes is kept: something may be using it.
   Only this checkout is cleared, never another worktree.

   ASK FIRST, only listed: NuGet's downloads (the user's own C# projects share
   them), the Python tools, audit screenshots, artwork as it arrived, npm's
   cache, and other worktrees (one that is clean and wholly in origin/main says
   so). Sizes are what the files measure; copies can share space on a Mac, so
   what a clear-out gave back is read from the disk's free space.             */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { drop, sweepCs } from "./lib/cstmp.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
export const CLEARS = ["dist", "tools/cs-wasm/obj", "tools/cs-wasm/bin"];
const ASK = [".venv-tools", ".venv-pa", ".venv-onnx", "audit-evidence", "art-source/app/inbox", "art-source/creatives/inbox", "art-source/ja/inbox"];
const HOME = [".nuget/packages", ".local/share/NuGet", ".npm"], BUSY = 15 * 60e3;

function size(p) { try { return +execFileSync("du", ["-sk", p], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).split(/\s/)[0] * 1024; } catch (e) { return 0; } }
const mb = (n) => (n / 1048576 >= 1000 ? (n / 1073741824).toFixed(1) + " GB" : Math.round(n / 1048576) + " MB").padStart(8);
const git = (dir, ...a) => execFileSync("git", ["-C", dir, ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();

/* the newest change among a folder and what is directly in it */
function touched(dir) { return Math.max(fs.statSync(dir).mtimeMs, ...fs.readdirSync(dir).map((n) => fs.lstatSync(path.join(dir, n)).mtimeMs)); }

/* clears root's own build output; answers what went and what was kept as busy */
export function clear(root, now = Date.now()) {
  const gone = [], busy = [];
  for (const rel of CLEARS) {
    const dir = path.join(root, rel), st = fs.lstatSync(dir, { throwIfNoEntry: false });
    if (!st || !st.isDirectory()) continue;
    if (now - touched(dir) < BUSY) { busy.push(rel); continue; }
    drop(dir); gone.push(rel);
  }
  return { gone, busy };
}

function worktrees() {
  return git(ROOT, "worktree", "list", "--porcelain").split("\n").filter((l) => l.startsWith("worktree ")).map((l) => l.slice(9)).filter((d) => fs.existsSync(d) && fs.realpathSync(d) !== fs.realpathSync(ROOT)).map((d) => {
    let note = "in use";
    try { git(d, "merge-base", "--is-ancestor", "HEAD", "origin/main"); note = git(d, "status", "--porcelain") ? "has changes of its own" : "clean and in origin/main: can go, once the user agrees"; }
    catch (e) { note = "has commits origin/main lacks"; }
    return [d, note];
  });
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const free = () => { const s = fs.statfsSync(ROOT); return s.bavail * s.bsize; }, show = (p, label, note) => { if (fs.existsSync(p)) console.log("  " + mb(size(p)) + "  " + label + (note ? " · " + note : "")); };
  console.log("Clears" + (process.argv.includes("--clear") ? "" : " with --clear")); CLEARS.forEach((r) => show(path.join(ROOT, r), r));
  if (process.argv.includes("--clear")) {
    const before = free(), r = clear(ROOT), cs = sweepCs();
    console.log("  cleared: " + (r.gone.concat(cs.length ? cs.length + " C# folder(s)" : []).join(", ") || "nothing to clear") + (r.busy.length ? "; kept, changed just now: " + r.busy.join(", ") : ""));
    console.log("  given back: " + mb(Math.max(0, free() - before)).trim());
  }
  console.log("Ask first"); ASK.forEach((r) => show(path.join(ROOT, r), r)); HOME.forEach((r) => show(path.join(os.homedir(), r), "~/" + r));
  console.log("Other worktrees"); worktrees().forEach(([d, note]) => show(d, path.basename(d), note));
  console.log("Free on the disk:" + mb(free()));
}
