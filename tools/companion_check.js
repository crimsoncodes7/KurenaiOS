#!/usr/bin/env node
/* Kurenai OS — tools/companion_check.js
   The full Companion's contract (invariant 130) for any paper, whole or a few leaves at a time:

     node tools/companion_check.js <paper> [ref …]      e.g. aqa-7517-1 4.4.1 4.4.2

   Per leaf: a shape or more with working rules; three or more worked variations a shape whose
   steps' marks add up; six or more practice questions over all three difficulties whose schemes
   add up and name a shape of the paper. Over the leaves asked for: ids unique; a shape of its own
   (not in the catalogue) carries its pattern; every indexed question filed FIRST under one of the
   leaves is linked from a shape or a one-off; a trap cites only a report note that exists, and a
   shape the reports speak about cites one; no question set twice. Used by smoke264 and smoke265.
   Exit 1 on any problem.                                                                      */
"use strict";
const { boot } = require("./lib/app-harness");

function check(app, pid, refs) {
  const K = app.KOS, X = app.window.KOS_EXAMS, DD = K.examDeep, P = K.examPaper, d = DD.data(pid), bad = [];
  const on = (r) => !refs || !refs.length || refs.some((x) => r === x || r.indexOf(x + ".") === 0);
  if (!d) return { bad: [pid + " has no Companion"], n: {} };
  const ls = d.leaves.filter((l) => on(l.ref)), archs = ls.reduce((o, l) => o.concat(l.archetypes), []);
  ls.forEach((l) => {
    if (!l.archetypes.length) bad.push(l.ref + ": no shape");
    l.archetypes.forEach((a) => {
      if (a.variations.length < 3) bad.push(a.id + ": " + a.variations.length + " variations");
      if (!a.rules.length) bad.push(a.id + ": no working rules");
      if (a.title === a.id) bad.push(a.id + ": no title");
      if (!a.catalogued && !a.match) bad.push(a.id + ": a shape of its own needs its pattern (match)");
      a.variations.forEach((v) => {
        const sum = v.steps.reduce((s, x) => s + x.value, 0);
        if (sum !== v.m) bad.push(a.id + " " + v.v + ": marks " + sum + " of " + v.m);
        if (!v.q || !v.t || !v.steps.length) bad.push(a.id + " " + v.v + ": incomplete");
        v.methods.forEach((m) => { if (!m.lines.length || !m.when) bad.push(a.id + " " + v.v + ": a method without lines or a when"); });
      });
    });
    if (l.practice.length < 6) bad.push(l.ref + ": " + l.practice.length + " practice questions");
    if ([1, 2, 3].some((k) => !l.practice.some((p) => p.d === k))) bad.push(l.ref + ": not all three difficulties");
    l.practice.forEach((p) => {
      const ch = P.chips({ marks: p.marks, ms: p.ms });
      if (!p.ms.length || ch.reduce((s, c) => s + c.value, 0) !== p.marks || ch.some((c) => /^\d+$/.test(c.label))) bad.push(l.ref + " practice " + (p.i + 1) + ": its scheme does not add up to " + p.marks);
      (p.parts || []).forEach((x) => { const pc = P.chips({ marks: x.marks, ms: x.ms }); if (!x.q || pc.reduce((s, c) => s + c.value, 0) !== x.marks) bad.push(l.ref + " practice " + (p.i + 1) + " " + x.label + ": its scheme does not add up to " + x.marks); });
      if (p.arch && !d.byArch[p.arch]) bad.push(l.ref + " practice " + (p.i + 1) + ": no shape " + p.arch);
    });
  });
  const ids = d.archs.map((a) => a.id);
  ids.filter((x, i) => ids.indexOf(x) !== i).forEach((x) => bad.push("shape id twice: " + x));
  const qs = []; ls.forEach((l) => { l.practice.forEach((p) => qs.push((p.ctx || "") + (p.code || "") + p.q)); l.archetypes.forEach((a) => a.variations.forEach((v) => qs.push((v.ctx || "") + (v.code || "") + v.q))); });
  qs.filter((x, i) => qs.indexOf(x) !== i).forEach((x) => bad.push("set twice: " + x.slice(0, 90)));
  const key = (q) => q[1] + "|" + q[3], t = K.examCompanion.tags(), linked = new Set(), sid = d.sid;
  d.archs.concat(d.extended ? [d.extended] : []).forEach((a) => DD.instances(pid, a).forEach((q) => linked.add(q.sitting + "|" + q.q)));
  const uniq = new Set(t.unique.filter((q) => q[0] === pid).map(key));
  X.index.questions.filter((q) => q[0] === pid && q[5][0] && on(q[5][0].replace(sid + ":", "")) && d.byLeaf[q[5][0].replace(sid + ":", "")] && !linked.has(key(q)) && !uniq.has(key(q)))
    .forEach((q) => bad.push("no shape for the real question " + key(q) + " (" + q[5].join(" ") + ": " + q[6] + "; tagged " + (t.of[K.examStats.qkey(q)] || "nothing") + ")"));
  const notes = ((X.reports || {})[pid] || { notes: [] }).notes, have = new Set(notes.map((n) => n.sitting + "|" + n.q));
  archs.forEach((a) => {
    a.traps.filter((x) => x.sitting).forEach((x) => { if (!have.has(x.sitting + "|" + x.q)) bad.push(a.id + " cites a note that does not exist: " + x.sitting + " " + x.q); });
    const need = DD.reportNotes(pid, DD.instances(pid, a)).map((n) => n.sitting + "|" + n.q);
    if (need.length && !a.traps.some((x) => need.indexOf(x.sitting + "|" + x.q) !== -1)) bad.push(a.id + " needs a trap citing " + need.join(", "));
  });
  return { bad: bad, n: { leaves: ls.length, shapes: archs.length, variations: archs.reduce((s, a) => s + a.variations.length, 0), questions: ls.reduce((s, l) => s + l.practice.length, 0) } };
}
module.exports = { check };

if (require.main === module) (async () => {
  const pid = process.argv[2], refs = process.argv.slice(3);
  const app = await boot({ clock: "2026-12-23T10:00:00" });
  const r = check(app, pid, refs);
  r.bad.forEach((b) => console.log("  " + b));
  console.log(pid + (refs.length ? " " + refs.join(" ") : "") + ": " + JSON.stringify(r.n) + (r.bad.length ? " · " + r.bad.length + " problem(s)" : " · the contract holds"));
  process.exit(r.bad.length ? 1 : 0);
})();
