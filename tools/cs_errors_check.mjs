#!/usr/bin/env node
/* tools/cs_errors_check.mjs — the error decoder against real .NET.

   Each program below makes one mistake a learner makes, the one its entry
   in js/data/content/code-errors.js calls usual. The entry must exist, and
   .NET (`dotnet run file.cs`) must report that very code or throw that
   exception; so must the full in-app runtime. The interpreter of units 1–6
   is shown beside them, since it words some mistakes its own way and lets a
   few through (they are caught in Rider).

   Not part of the smoke gate (it needs the .NET SDK):
     node tools/cs_errors_check.mjs                                        */
import { createRequire } from "module";
import { spawn } from "child_process";
import fs from "fs";
import os from "os";
import path from "path";
const require = createRequire(import.meta.url);
const { loadCode } = require("./lib/code-content.js");
const { loadWasm } = require("./lib/cs-wasm-node.js");
const { K, CSI } = loadCode();
new Function("window", fs.readFileSync(new URL("../js/data/content/code-errors.js", import.meta.url), "utf8"))({ KOS_CODE: K });

const P = {
  CS1513: 'int n = 3;\nif (n > 2)\n{\n    Console.WriteLine("big");\n',
  CS1026: 'int n = 3;\nConsole.WriteLine(Math.Max(n, 5);\n',
  CS1003: 'int[] marks = { 4, 7 9 };\nConsole.WriteLine(marks.Length);\n',
  CS1525: 'int n = 3;\nint total = n + ;\nConsole.WriteLine(total);\n',
  CS1012: "char grade = 'AB';\nConsole.WriteLine(grade);\n",
  CS0664: 'decimal price = 4.99;\nConsole.WriteLine(price);\n',
  CS0201: 'int n = 3;\nn + 1;\nConsole.WriteLine(n);\n',
  CS0131: 'int a = 1, b = 2;\na + b = 3;\nConsole.WriteLine(a);\n',
  CS0177: 'Split(17, out int tens);\nConsole.WriteLine(tens);\n\nvoid Split(int n, out int tens)\n{\n    if (n >= 10) tens = n / 10;\n}\n',
  CS0163: 'int day = 1;\nswitch (day)\n{\n    case 1:\n        Console.WriteLine("Mon");\n    case 2:\n        Console.WriteLine("Tue");\n        break;\n}\n',
  CS0173: 'int n = 3;\nvar label = n > 2 ? "many" : 0;\nConsole.WriteLine(label);\n',
  CS0117: 'Console.WriteLine(Math.Maximum(3, 5));\n',
  CS0023: 'int n = 3;\nif (!n) Console.WriteLine("none");\n',
  CS0127: 'Show(3);\n\nvoid Show(int n)\n{\n    Console.WriteLine(n);\n    return n;\n}\n',
  CS0236: 'Console.WriteLine(new Room().Area);\n\nclass Room\n{\n    int width = 3;\n    public int Area = width * 4;\n}\n',
  CS0815: 'var shown = Console.WriteLine("hi");\n',
  FileNotFoundException: 'Console.WriteLine(File.ReadAllText("not-there.txt"));\n',
  ArgumentNullException: 'string? line = null;\nConsole.WriteLine(int.Parse(line!));\n',
  ObjectDisposedException: 'var w = new StreamWriter(new MemoryStream());\nw.Dispose();\nw.WriteLine("late");\nw.Flush();\n',
  OperationCanceledException: 'var stop = new CancellationTokenSource();\nstop.Cancel();\nstop.Token.ThrowIfCancellationRequested();\n'
};
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kos-cserr-"));
process.on("exit", () => fs.rmSync(dir, { recursive: true, force: true }));
const net = (id, src) => new Promise((resolve) => {
  const d = path.join(dir, id); fs.mkdirSync(d);
  fs.writeFileSync(path.join(d, "p.cs"), src);
  const c = spawn("dotnet", ["run", "p.cs"], { cwd: d, env: Object.assign({}, process.env, { DOTNET_CLI_TELEMETRY_OPTOUT: "1", DOTNET_NOLOGO: "1" }) });
  let out = "";
  c.stdout.on("data", (x) => { out += x; }); c.stderr.on("data", (x) => { out += x; });
  c.on("error", () => resolve(null));
  c.on("close", () => { const m = /error (CS\d+)/.exec(out) || /Unhandled exception\. System\.(?:\w+\.)*(\w+Exception)/.exec(out); resolve(m ? m[1] : "ran: " + out.slice(0, 80)); });
});
const W = await loadWasm();
const ids = Object.keys(P);
const native = {};
const queue = ids.slice();
await Promise.all([1, 2, 3, 4].map(async () => { while (queue.length) { const id = queue.shift(); native[id] = await net(id, P[id]); } }));
let bad = 0;
for (const id of ids) {
  const e = K.ERRORS[id];
  const say = (r) => r.ok ? "RAN" : (r.error && (r.error.code || r.error.type)) || "?";
  const w = W ? say(await W.run({ files: [{ name: "Program.cs", src: P[id] }], stdin: "", nullable: true })) : "(no runtime)";
  const i = say(await CSI.run({ files: [{ name: "Program.cs", src: P[id] }], stdin: "" }));
  const ok = e && e.plain && e.usually && native[id] === id && (!W || w === id);
  if (!ok) bad++;
  console.log((ok ? "✓ " : "✗ ") + id + "  .NET " + native[id] + " · full runtime " + w + " · interpreter " + i + (e ? "" : " · NO ENTRY"));
}
console.log(bad ? bad + " wrong" : "✓ all " + ids.length + " agree with .NET");
process.exit(bad ? 1 : 0);
