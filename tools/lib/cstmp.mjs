/* The temporary folders the C# tools build in, and clearing them.

     import { csTemp, sweepCs } from "./lib/cstmp.mjs";

   A project the validator check builds measures up to 1.7 GB, so a run makes
   its folders with csTemp(kind), which puts the process id in the name, and
   deletes each when it is done with it. sweepCs() deletes what a run that was
   killed, or that failed and kept its folder to be read, left behind. The C#
   tools and run_smoke call it as they start, so nothing builds up.

   It touches only names these tools make, in this user's temporary folder:
     kos-<kind>-<pid>-…   once that process has ended
     kos-<kind>-…         an older tool's, with no pid: after six hours
     kos-<32 hex>         a test's own folder (validator_check): after six hours
     xxxxxxxx.xxx         Stryker.NET's unpacked test runner, known by holding
                          a .vstest and nothing else: after six hours
   cs_diff's cache of .NET's answers (kos-csdiff-cache.json, about 2 MB) is a
   file, and stays: it is what makes a second cs_diff quick.                  */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const KINDS = "validator|csdiff|cserr|wasmchk", OLD = 6 * 3600e3;

export function csTemp(kind) { return fs.mkdtempSync(path.join(os.tmpdir(), "kos-" + kind + "-" + process.pid + "-")); }
export function drop(dir) { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 }); }

function running(pid) { try { process.kill(pid, 0); return true; } catch (e) { return e.code === "EPERM"; } }

export function sweepCs(root = os.tmpdir(), now = Date.now()) {
  const gone = [];
  for (const e of fs.readdirSync(root, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    const n = e.name, dir = path.join(root, n), own = n.match(new RegExp("^kos-(?:" + KINDS + ")-(?:(\\d+)-)?"));
    const stryker = /^[a-z0-9]{8}\.[a-z0-9]{3}$/.test(n);
    if (!own && !stryker && !/^kos-[0-9a-f]{32}$/.test(n)) continue;
    try {
      if (own && own[1] ? running(+own[1]) : now - fs.statSync(dir).mtimeMs < OLD) continue;
      if (stryker && fs.readdirSync(dir).join() !== ".vstest") continue;
      drop(dir); gone.push(n);
    } catch (err) { /* another run has it, or cleared it first */ }
  }
  return gone;
}
