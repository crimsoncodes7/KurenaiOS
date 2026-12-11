/* Kurenai OS — smoke216.test.js
   The final batch (fix/2026-12-final), my own items, and the fixes asked
   for on 11 December 2026 from the user's screenshots.

     A · AX-48   a press that redraws part of the page in place gives focus
                 back to its control, never <body>: the Calendar's › and
                 Week/Month (which also say the new period), a Reminders
                 list, Card stats' scope tabs; KOS.view.keepFocus does it for
                 a redraw called directly
     B · AG-34, CR-41 (duplicates)  Titles' Equip / Take it off and the
                 Writing Desk's Keep this version keep focus on their button
     C · SC-90   the July themes' refund is a CONSENT repair: nothing moves
                 without the approved preview; approved, it pays 140 gold a
                 theme in ONE correction, records each in governor.refunds,
                 takes a checkpoint, never pays an id the November pass paid,
                 and runs once; the Shop shows its card only while needed
     D · Code    the unit bar's done/started segments are not overridden by
                 the Code card's dark track; the Daily 20's lesson button is
                 short (its full name is the accessible name); the side
                 column's Continue keeps its height
     E · Code    the lesson inspector's Quiz best is a PERCENT of a full run
                 (it printed the count right: "4%" for 4 of 4)
     F · Code    "Prove it now" goes only where a skill can be proven: a task
                 that uses it, else the lesson practice that names it; a
                 skill nothing proves says so instead of opening the lesson
     G · Focus   the idle review's timeline never prints two labels on each
                 other: "last activity" close to "start" drops to a second row
     H · Reports a tile's comparison chip sits on the tile's foot and wraps
                 inside it (stylesheet: jsdom has no layout; measured in the
                 browser at 820, 1180, 1280 and 1440)
     Z · budget  boot JS at or below 5,370,002 B, the lazy index current,
                 run_smoke finds this

   Run: node tools/smoke216.test.js */
"use strict";
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { boot } = require("./lib/app-harness");

const ROOT = path.resolve(__dirname, "..");
const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) {
  if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b));
}

let app, K, doc, W;
const q = (s, r) => (r || doc).querySelector(s);
const qa = (s, r) => Array.from((r || doc).querySelectorAll(s));
async function fresh(opts) {
  if (app && app.window) app.window.close();
  app = await boot(Object.assign({ eager: true, clock: "2026-12-11T12:00:00" }, opts || {}));
  K = app.KOS; doc = app.document; W = app.window;
  await app.settle();
  eq(app.errors, [], "boot errors");
}
let said = [];
function listen() { said = []; const a = K.a11y.announce; K.a11y.announce = function (t) { said.push(String(t)); return a.apply(this, arguments); }; }
/* press as a keyboard does: focus, then the click Enter makes */
async function press(b) {
  b.focus();
  b.click();
  await app.settle();
}
function label(e) { return e ? (e.getAttribute("data-ui") || "") + "|" + (e.getAttribute("aria-label") || e.textContent.trim()) : "none"; }
function keeps(b, what) {
  const want = label(b);
  return press(b).then(() => {
    const a = doc.activeElement;
    assert(a && a !== doc.body, what + ": focus fell to <body>");
    eq(label(a), want, what + ": focus is back on the control pressed");
  });
}
const css = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
/* U1 and U2 studied and their tasks passed, as in the user's screenshots */
function studied() {
  K.code.lessons().filter((l) => l.unit === "U1" || l.unit === "U2").forEach((l) => {
    K.store.setStatus("code", l.ref, "done");
    K.code.tasksOf(l.ref).forEach((t) => K.code.recordCheck(t.id, { passed: true }));
  });
}

step("boot", async () => { await fresh(); listen(); });

/* ---------------- A · AX-48 ---------------- */
step("A · AX-48: in-place redraws give focus back; the Calendar says the period", async () => {
  K.show("calendar"); await app.settle();
  const next = qa("#main button").find((b) => /^Next /.test(b.getAttribute("aria-label") || ""));
  assert(next, "the Calendar's next button");
  const title0 = q("[data-ui~='cal.title']").textContent;
  await keeps(next, "Calendar ›");
  const title1 = q("[data-ui~='cal.title']").textContent;
  assert(title1 !== title0, "the period moved: " + title0 + " → " + title1);
  assert(said.includes(title1), "and it was said: " + JSON.stringify(said.slice(-3)));
  const modes = qa("[data-ui~='cal.mode']");
  const other = modes.find((b) => b.getAttribute("aria-pressed") !== "true" && !/active/.test(b.getAttribute("data-state") || "")) || modes[1];
  await keeps(other, "Calendar " + other.textContent);

  K.show("reminders"); await app.settle();
  const items = qa("[data-ui~='rem.side-item']");
  assert(items.length > 1, "the Reminders lists");
  await keeps(items[1], "a Reminders list");

  K.show("cardstats"); await app.settle();
  const tabs = qa("#main [data-ui~='ui.tab']");
  assert(tabs.length > 1, "Card stats' scope tabs");
  await keeps(tabs[1], "a Card stats scope");

  /* the helper itself: a direct redraw that replaces the focused node */
  const host = doc.createElement("div"); q("#main").appendChild(host);
  const draw = () => { host.innerHTML = ""; const b = doc.createElement("button"); b.setAttribute("data-ui", "t.keep"); b.textContent = "Keep me"; host.appendChild(b); };
  draw(); q("[data-ui~='t.keep']").focus();
  K.view.keepFocus(draw);
  eq(label(doc.activeElement), "t.keep|Keep me", "KOS.view.keepFocus restores the control by hook and label");
  eq(app.errors, [], "errors");
});

/* ---------------- B · AG-34, CR-41 ---------------- */
step("B · AG-34 and CR-41 (duplicates): Equip and Keep this version keep focus", async () => {
  const src = css("js/modules/achievementspage.js"), cw = css("js/modules/crwrite.js");
  assert(/ach\.title-equip[\s\S]{0,400}paint\(\);\s*var eq = side\.querySelector\("\[data-ui~='ach\.title-equip'\]"\);\s*if \(eq\) eq\.focus\(\)/.test(src), "Equip refocuses its rebuilt button (AX-49)");
  assert(/cr\.version-save[\s\S]{0,800}keepBtn = box\.querySelector\('\[data-ui~="cr\.version-save"\]'\)/.test(cw), "Keep this version refocuses its rebuilt button (CARBON-4-pre-4)");
});

/* ---------------- C · SC-90 ---------------- */
step("C · SC-90: the July themes' refund asks first, pays once and never twice", async () => {
  await fresh();
  await K.lazy.need(["page-governor"]);
  await app.settle();
  const R = K.repairThemesJuly, g = K.store.state.governor;
  assert(R && K.repairs.list().some((x) => x.id === R.ID && x.consent), "registered as a consent repair");
  g.owned = (g.owned || []).concat(["theme-kin", "theme-shinku", "theme-aoi", "theme-sumi", "theme-rain-cafe"]);
  g.refunds = Object.assign({}, g.refunds, { "theme-rain-cafe": { gold: 140, at: "2026-11-16" }, "theme-aoi": { gold: 140, at: "2026-11-16" } });
  K.store.save();
  const pv = await K.repairs.preview(R.ID);
  eq([pv.needed, pv.summary], [true, { themes: 3, gold: 420 }], "three to refund: Aoi already refunded, the November theme is not this pass's");
  const gold0 = g.gold, n0 = K.sessions.all().length;
  const no = await K.repairs.run(R.ID, {});
  assert(!no.ok && /approval/.test(no.reason), "no approval, no change: " + JSON.stringify(no));
  const bad = await K.repairs.run(R.ID, { approved: "x" });
  assert(!bad.ok, "a stale approval changes nothing");
  eq([g.gold, K.sessions.all().length], [gold0, n0], "nothing moved");
  /* the Shop's card while it is needed */
  K.show("governor", "shop"); await app.settle(); await app.settle();
  assert(q("[data-ui~='gov.repair-themes']"), "the Shop offers the refund");
  const ok = await K.repairs.run(R.ID, { approved: pv.hash });
  assert(ok.ok && ok.checkpoint, "approved: it runs with a checkpoint: " + JSON.stringify(ok).slice(0, 200));
  eq(g.gold - gold0, 420, "420 gold back");
  const added = K.sessions.all().slice(n0);
  eq(added.map((e) => [e.type, e.metrics.refund, e.metrics.gold, e.metrics.themes.slice().sort()]), [["correction", true, 420, ["theme-kin", "theme-shinku", "theme-sumi"]]], "one correction entry");
  eq(["theme-kin", "theme-shinku", "theme-sumi"].map((id) => g.refunds[id] && g.refunds[id].gold), [140, 140, 140], "each recorded in refunds");
  assert(g.owned.includes("theme-kin"), "owned stays (the merge unions it)");
  const again = await K.repairs.run(R.ID, { approved: pv.hash });
  assert(again.ok && again.already, "once: the receipt holds it");
  eq(g.gold - gold0, 420, "and nothing more is paid");
  K.show("governor", "shop"); await app.settle(); await app.settle();
  assert(!q("[data-ui~='gov.repair-themes']"), "the card is gone once refunded");
  const nov = K.repairThemes.RETIRED;
  assert(!["theme-kin", "theme-shinku", "theme-aoi", "theme-sumi"].some((id) => nov[id]), "the November pass never lists a July theme");
  eq(app.errors, [], "errors");
});

/* ---------------- D · the Code desk's layout ---------------- */
step("D · Code: the unit bar lights, the Daily 20's button is short, Continue keeps its height", async () => {
  const code = css("css/views/code.css"), study = css("css/views/study.css");
  assert(/\.k-cx-unit \.k-unit-segs span:not\(\[data-state\]\) \{ background: var\(--s3\); \}/.test(code), "the dark track is only for a segment with no state");
  assert(!/\.k-cx-unit \.k-unit-segs span \{ background/.test(code), "never over a done or started one");
  assert(/\.k-subj-side > \.k-subj-next \{ flex: 0 0 auto; min-block-size: min-content; \}/.test(study), "Continue never gives way");
  assert(/\.k-cx-d20-go > \.k-btn \{[^}]*white-space: normal/.test(code), "the Daily 20's button may wrap");
  /* the button names the lesson by its ref; its accessible name is the whole title */
  await fresh();
  studied();
  const C = K.code, L = C.lessons().slice().sort((a, b) => b.title.length - a.title.length)[0];
  C.planDay = () => ({ task: null, lesson: L, done: false, review: false, why: "Read every page of " + L.ref + "." });
  K.show("subject", "code"); await app.settle();
  const b = q("[data-ui~='code.daily20-lesson']");
  assert(b, "the lesson button");
  eq(b.textContent, "Open " + L.ref + " →", "short text");
  eq(b.getAttribute("aria-label"), "Open " + L.ref + " " + L.title, "the full name for assistive tech");
  /* done and started segments carry their state */
  K.store.setStatus("code", "1.1", "done"); K.store.setStatus("code", "1.2", "started");
  K.rerender(); await app.settle();
  const segs = qa(".k-cx-unit")[0].querySelectorAll(".k-unit-segs span");
  eq([segs[0].getAttribute("data-state"), segs[1].getAttribute("data-state")].map((s) => (s || "").split(" ")[0]), ["done", "started"], "the segments' states");
  eq(app.errors, [], "errors");
});

/* ---------------- E · Quiz best ---------------- */
step("E · Code: the inspector's Quiz best is a percent of a full run", async () => {
  const n = K.code.content("1.3").quiz.length;
  const st = K.store.state.study = K.store.state.study || {};
  st.quiz = st.quiz || {};
  st.quiz["code:1.3"] = { attempts: 1, best: n, lastPct: 100 };
  K.show("ref", { subject: "code", ref: "1.3" }); await app.settle();
  const row = qa("li").find((l) => /Quiz best/.test(l.textContent));
  assert(row, "the Quiz best row");
  assert(/100%/.test(row.textContent), "all right is 100%: " + row.textContent);
  st.quiz["code:1.3"] = { attempts: 2, best: n - 1, lastPct: 50 };
  K.rerender(); await app.settle();
  const row2 = qa("li").find((l) => /Quiz best/.test(l.textContent));
  assert(new RegExp(Math.round(100 * (n - 1) / n) + "%").test(row2.textContent), (n - 1) + " of " + n + ": " + row2.textContent);
});

/* ---------------- F · Prove it now ---------------- */
step("F · Code: Prove it now goes only where the skill can be proven", async () => {
  const CC = W.KOS_CODE.CONCEPTS;
  /* the U1 and U2 lessons studied, as in the user's screenshot */
  studied();
  K.show("code", { page: "skills" }); await app.settle();
  async function open(id) {
    const b = q("[data-concept='" + id + "'], [data-id='" + id + "']");
    assert(b, "the skill " + id);
    b.click(); await app.settle();
    return q("[data-ui~='code.concept-panel']");
  }
  /* a task uses int.Parse */
  let p = await open("parse");
  let btn = q("[data-ui~='code.prove-now']", p);
  assert(btn && /task/.test(btn.textContent), "parse: a task: " + (btn && btn.textContent));
  btn.click(); await app.settle();
  assert(/#\/code\/task\//.test(W.location.hash), "and it opens the task: " + W.location.hash);
  /* var had nothing to prove it until 11 December (smoke221): now 1.3's
     practice does, and the button says so */
  K.show("code", { page: "skills" }); await app.settle();
  p = await open("var");
  btn = q("[data-ui~='code.prove-now']", p);
  assert(btn && /1\.3/.test(btn.textContent) && /practice/.test(btn.textContent), "var: 1.3's practice: " + (btn && btn.textContent));
  assert(!q("[data-ui~='code.prove-none']", p), "var: not said to be unprovable");
  /* a skill only a practice question proves names the lesson's practice */
  const pr = Object.keys(CC).find((k) => {
    const L = CC[k].lesson; if (!K.code.lesson(L) || !K.code.hasLesson(L)) return false;
    if (K.code.allTasks().some((t) => !t.retrievalOnly && (t.concepts || []).includes(k))) return false;
    const c = K.code.content(L) || {}, pp = c.practice || {};
    return ["predict", "fill", "bug"].some((kind) => (pp[kind] || []).some((it) => (it.concepts || []).includes(k)));
  });
  if (pr) {
    K.show("code", { page: "skills" }); await app.settle();
    p = await open(pr);
    btn = q("[data-ui~='code.prove-now']", p);
    assert(btn && new RegExp(CC[pr].lesson.replace(".", "\\.") + "'s practice").test(btn.textContent), pr + ": the practice: " + (btn && btn.textContent));
  }
  eq(app.errors, [], "errors");
});

/* ---------------- G · the idle timeline ---------------- */
step("G · Focus: the idle review's labels never sit on each other", async () => {
  await fresh();
  W.__kosAutoConfirm = false;
  const F = K.focus;
  const s = F.start({ mode: "stopwatch", subject: "compsci", refs: ["compsci:4.1"] });
  const n = W.Date.now();
  s.startedAt = n - 42 * 60000; s.lastActiveTs = n - 36 * 60000; s.activeWork = 360; s.activeCycles = 0;
  s.idleWarnedAt = n - 6 * 60000;
  F.tick(); await app.settle();
  assert(!F.session(), "the idle watch ended it");
  const lab = q(".k-fx-rev-tl-lab");
  assert(lab, "the review's timeline");
  const last = qa(".k-fx-rev-tl-at", lab).find((x) => /last activity/.test(x.textContent));
  const end = qa(".k-fx-rev-tl-at", lab).find((x) => /ended/.test(x.textContent));
  eq(last && last.getAttribute("data-row"), "2", "last activity, six minutes after the start, drops to row 2");
  eq(lab.getAttribute("data-rows"), "2", "the strip makes room for it");
  eq(end && end.getAttribute("data-edge"), "end", "the end label sits inside the bar");
  const pc = css("css/views/productivity.css");
  assert(/\.k-fx-rev-tl-lab > \[data-row="2"\] \{ inset-block-start: var\(--sp-16\); \}/.test(pc) && /\.k-fx-rev-tl-lab\[data-rows="2"\] \{ block-size: var\(--sp-32\); \}/.test(pc), "row 2 is drawn below");
  eq(app.errors, [], "errors");
});

/* ---------------- H · the report tiles ---------------- */
step("H · Reports: a tile's chip sits on its foot and wraps inside it", () => {
  const rp = css("css/views/reports.css");
  const m = rp.match(/\.k-rp-tile > \.k-rp-cmp \{([^}]*)\}/);
  assert(m, "the tile chip rule");
  ["margin-block-start: auto", "white-space: normal", "max-inline-size: 100%", "flex-wrap: wrap"].forEach((d) => assert(m[1].includes(d), "the chip: " + d));
  assert(/\.k-rp-tile \{[^}]*display: flex; flex-direction: column/.test(rp), "the tile is a column, so auto pushes the chip down");
});

/* ---------------- Z · the boot budget ---------------- */
step("Z · boot JS <= 5,370,002 B, the lazy index current, run_smoke finds smoke216", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8"), held = new Set();
  for (const m of html.matchAll(/<template data-lazy="([^"]+)">([\s\S]*?)<\/template>/g)) for (const x of m[2].matchAll(/<script src="([^"]+)"><\/script>/g)) held.add(x[1]);
  const all = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]).filter((x) => !/^https?:/.test(x) && x !== "js/env.local.js");
  const bytes = all.filter((x) => !held.has(x)).reduce((n, x) => n + fs.statSync(path.join(ROOT, x)).size, 0);
  assert(bytes <= 5370002, "boot JS must stay <= 5,370,002 B (smoke205): got " + bytes);
  assert(held.has("js/core/repair-themes-july.js"), "the July refund loads with the Governor page, not at boot");
  const gl = spawnSync(process.execPath, [path.join(ROOT, "tools/gen_lazy_index.mjs"), "--check"], { cwd: ROOT, encoding: "utf8" });
  assert(gl.status === 0, "gen_lazy_index --check: " + gl.stdout + gl.stderr);
  const ls = spawnSync(process.execPath, [path.join(ROOT, "tools/run_smoke.mjs"), "--list"], { cwd: ROOT, encoding: "utf8" });
  assert(ls.status === 0 && /smoke216/.test(ls.stdout), "run_smoke --list finds smoke216");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 5).join("\n       ")); }
  }
  if (app && app.window) app.window.close();
  console.log(failed ? `\nSMOKE216 FAIL — ${failed} of ${steps.length} step(s)` : `\nSMOKE216 OK — ${steps.length} steps`);
  process.exit(failed ? 1 : 0);
})();
