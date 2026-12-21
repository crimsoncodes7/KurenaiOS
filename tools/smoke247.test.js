/* Kurenai OS — smoke247.test.js
   Phase 4, Help & Guide and What's new (invariant 169), kos-qol-20.

     A · the guide's words   every registered view has an entry; every section
         has a mark; every link opens a real view; every old address opens the
         entry that took it over; every label in “curly quotes” and every hook a
         picture points at is in the app's source; lines stay short; the names
         the old guide got wrong are gone (SH-10, SH-11, SH-32, AA-16, AX-20,
         AX-34); the numbers it states are the app's own.
     B · the pictures        each exists, says what it shows and holds its marks
         inside; tools/gen_help_shots.mjs --check is clean; none is precached.
     C · What's new          its first row is sw.js's VERSION, CLAUDE.md names
         the same one, and every name in docs/RELEASES.md has a row; newest
         first, no name twice, every link real.
     D · the note            what is owed since a version; shown once a version
         on each device; silent on another page, over a dialog, Focus, unsaved
         words, a field in use, a first sync, in the Sample account and on a
         device with nothing of the user's on it.
     E · the page            the picker, the enlarged picture and its focus,
         search, a month of What's new.
     F · the cost            the whole guide is one lazy bundle and boot JS did
         not grow; a lone side card spans its row (Code's Start here).

   Run: node tools/smoke247.test.js */
"use strict";
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { boot, ROOT } = require("./lib/app-harness");

const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b)); }
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");

let app, W, K, D, H, LOG, entries, SRC;
const q = (s, r) => (r || D).querySelector(s);
const qa = (s, r) => [...(r || D).querySelectorAll(s)];

/* the app's own source: everything that can draw a label or a hook, without
   the guide itself (it must not vouch for its own words) */
function source() {
  const out = [read("index.html")];
  (function walk(d) {
    for (const e of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) {
      const f = d + "/" + e.name;
      if (e.isDirectory()) { if (!["js/data/help", "js/data/content", "js/data/exams", "js/vendor"].includes(f)) walk(f); }
      else if (/\.js$/.test(f) && !/env\.|changelog\.js|modules\/(help|whatsnew)\.js|lazy-index/.test(f)) out.push(read(f));
    }
  })("js");
  return out.join("\n").replace(/\\u2019/g, "’").replace(/\\u2026/g, "…");
}

/* a hook is written whole, or put together from its two halves (the picture
   tool found each one on the page when it placed the mark) */
function drawn(hook) {
  if (SRC.includes(hook)) return true;
  const cut = Math.max(hook.lastIndexOf("."), hook.lastIndexOf("-")) + 1;
  return SRC.includes(hook.slice(0, cut) + "\"") && SRC.includes("\"" + hook.slice(cut) + "\"");
}

step("boot", async () => {
  app = await boot({});
  W = app.window; K = app.KOS; D = app.document;
  eq(app.errors, [], "boot errors");
  H = W.KOS_HELP; LOG = W.KOS_CHANGELOG; SRC = source();
  entries = H.sections.flatMap((s) => s.entries.filter((e) => !e.rows).map((e) => Object.assign({ sec: s }, e)));
  assert(entries.length > 50, "the guide's entries loaded: " + entries.length);
});

step("A · every view has an entry, and nothing it names is missing", async () => {
  const views = Object.keys(K.views).sort(), named = new Set(entries.flatMap((e) => e.views || []));
  eq(views.filter((v) => !named.has(v)), [], "views with no entry");
  eq([...named].filter((v) => !K.views[v]), [], "entries name views that do not exist");
  eq(K.help.sections.filter((s) => !/^\p{Script=Han}$/u.test(s.mark || "")).map((s) => s.title), [], "sections without a mark");
  const ids = K.help.sections.map((s) => s.id);
  eq(ids.length, new Set(ids).size, "section ids are unique");
  const bad = [];
  for (const e of entries) {
    const at = e.sec.title + " › " + e.title, words = [e.lead].concat(e.points || [], e.pic ? e.pic.marks.map((m) => m[1]) : []);
    if (!e.lead || e.lead.length > 260) bad.push(at + ": lead " + (e.lead || "").length);
    for (const p of e.points || []) if (p.length > 230) bad.push(at + ": a point of " + p.length);
    if (e.open && !K.views[e.open[1]]) bad.push(at + ": opens " + e.open[1]);
    if (e.fig && !K.help.figures.includes(e.fig)) bad.push(at + ": figure " + e.fig);
    for (const w of words) {
      for (const m of w.matchAll(/“([^”]+)”/g)) {
        /* a word typed into search is the reader's, not a label */
        if (e.title === "Search") continue;
        if (!SRC.includes(m[1]) && !SRC.includes(m[1].replace(/'/g, "\\'")) && !SRC.includes(m[1].replace(/&/g, "&amp;"))) bad.push(at + ": no “" + m[1] + "” in the app");
      }
      if (/[A-Z]{2}-\d\d|\bsmoke\d|invariant/i.test(w)) bad.push(at + ": engineering words: " + w);
    }
    for (const m of e.pic ? e.pic.marks : []) for (const h of m[0].matchAll(/data-ui~?='([^']+)'/g)) if (!drawn(h[1])) bad.push(at + ": hook " + h[1]);
  }
  eq(bad, [], "entries out of step with the app");
});

step("A · old addresses, old names and the numbers", async () => {
  /* every address the guide has had (the old one's sections and entries) */
  const olds = K.help.sections.flatMap((s, si) => (s.was || []).map((w) => [w, si, null]).concat(s.entries.flatMap((e, ei) => (e.was || []).map((w) => [{ section: s.id, entry: w }, si, ei]))));
  assert(olds.length > 60, "old addresses kept: " + olds.length);
  for (const [arg, si, ei] of olds) { const r = K.help.resolve(arg); assert(r[0] === si && (ei == null || r[1] === ei), "old address " + JSON.stringify(arg) + " → " + r); }
  eq(K.help.resolve({ section: "the-behavioural-governor" })[0], K.help.sections.findIndex((s) => s.id === "the-governor"), "a renamed section's old address");
  eq(K.help.resolve({ section: "nowhere", entry: "nothing" }), [0, 0], "an unknown address opens the first entry");
  const all = entries.map((e) => [e.title, e.lead].concat(e.points || []).join(" ")).join("\n");
  for (const gone of [/Budget Planner/, /Planner workspace/, /completion ring/, /Study Atelier/, /Collection Matrix/, /Behavioural Governor/, /Backspace/]) assert(!gone.test(all), "an old name is left: " + gone);
  for (const now of [/Money/, /Goals/, /Reports/, /Japanese/, /Mind/, /Creatives/, /Todoist/, /The Wall|badge/i, /Error Log/]) assert(now.test(all), "the guide says nothing about " + now);
  const review = entries.find((e) => (e.views || []).includes("review"));
  const said = [review].concat(entries.filter((e) => e.sec.id === "the-governor")).map((e) => [e.lead].concat(e.points || []).join(" ")).join(" ");
  assert(new RegExp("\\b" + K.governor.BACKLOG_LIMIT + "\\b").test(said), "the backlog line the guide states is the Governor's: " + K.governor.BACKLOG_LIMIT);
});

step("B · the pictures", async () => {
  const pics = entries.filter((e) => e.pic).map((e) => e.pic), sw = read("sw.js"), css = read("css/views/archive.css");
  assert(pics.length >= 36, "pictures: " + pics.length);
  let bytes = 0;
  for (const p of pics) {
    const shot = W.KOS_HELP_SHOTS[p.id], f = path.join(ROOT, "assets/help", p.id + ".webp");
    assert(shot && fs.existsSync(f), p.id + ": no picture");
    bytes += fs.statSync(f).size;
    assert(p.alt && p.alt.length > 20, p.id + ": no description");
    eq(shot.at.length, p.marks.length, p.id + ": marks");
    for (const [x, y] of shot.at) assert(x > 0 && x < 100 && y > 0 && y < 100, p.id + ": a mark outside the picture");
  }
  assert(bytes < 2 * 1024 * 1024, "all of them stay under 2 MB: " + bytes);
  execFileSync(process.execPath, [path.join(ROOT, "tools/gen_help_shots.mjs"), "--check"], { stdio: "pipe" });
  assert(!/assets\/help/.test(sw), "no guide picture is in the service worker's precache");
  assert(!/assets\/help/.test(read("index.html")) && !/assets\/help/.test(css), "nor fetched by the page or its styles");
  assert(/loading: eager \? "eager" : "lazy"/.test(read("js/modules/help.js")), "a picture loads as it is read");
});

step("C · What's new covers every release", async () => {
  const version = read("sw.js").match(/VERSION = "([^"]+)"/)[1], names = LOG.flatMap((r) => r.v);
  eq(LOG[0].v[0], version, "the first row is sw.js's VERSION");
  assert(read("CLAUDE.md").includes("Service-worker version: `" + version + "`"), "CLAUDE.md names " + version);
  eq(names.length, new Set(names).size, "no release is listed twice");
  const rel = [...new Set(read("docs/RELEASES.md").match(/kos-[a-z]+(?:-[a-z]+)*-\d+/g))];
  assert(rel.length > 60, "names read from RELEASES.md: " + rel.length);
  eq(rel.filter((v) => !names.includes(v)), [], "releases with no row");
  for (let i = 0; i < LOG.length; i++) {
    const r = LOG[i];
    assert(/^\d{4}-\d\d-\d\d$/.test(r.d) && r.t && r.p.length, "a whole row: " + r.v[0]);
    assert(!i || r.d <= LOG[i - 1].d, "newest first: " + r.v[0]);
    assert(!r.open || K.views[r.open[1]], r.v[0] + " opens " + (r.open && r.open[1]));
    for (const p of [r.t].concat(r.p)) assert(p.length < 230 && !/\b[A-Z]{2}-\d\d\b|\bsmoke\d|invariant|\.js\b/.test(p), r.v[0] + ": plain words: " + p);
  }
});

step("D · what is owed since a version", async () => {
  const N = K.whatsNew;
  eq(N.current(), LOG[0].v[0], "the version");
  eq(N.since(undefined).length, 1, "no version on record: the latest alone");
  eq(N.since(LOG[0].v[0]).length, 0, "up to date: nothing");
  eq(N.since(LOG[3].v[0]).map((r) => r.v[0]), LOG.slice(0, 3).map((r) => r.v[0]), "three behind");
  const shared = LOG.findIndex((r) => r.v.length > 1);
  eq(N.since(LOG[shared].v[1]).length, shared, "an older name in a shared row counts as that row");
  eq(N.since("kos-unknown-9").length, 1, "a version nobody knows: the latest alone");
});

step("D · once a version, on a calm Home", async () => {
  const N = K.whatsNew, ui = K.store.state.ui, over = () => q("[data-ui~='whatsnew.overlay']");
  const LG = LOG[1].v[0];
  /* nothing of the user's: starts from today, says nothing */
  const keep = K.cloudsync.userData;
  K.show("home"); await app.settle();
  if (D.activeElement && D.activeElement.blur) D.activeElement.blur();
  delete ui.whatsNew;
  K.cloudsync.userData = () => null;
  assert(N.look() === true && !over(), "a new device is told nothing");
  eq(ui.whatsNew, N.current(), "and starts from today");
  K.cloudsync.userData = () => "sessions";

  const silent = async (why, set, undo) => {
    ui.whatsNew = LG;
    await set();
    const done = N.look();
    assert(!over(), "silent: " + why);
    assert(ui.whatsNew === LG, "still owed after: " + why);
    assert(done === false || why === "the Sample account", "keeps waiting: " + why);
    await undo();
  };
  const swap = (o, k, v) => { const was = o[k]; return [() => { o[k] = v; }, () => { o[k] = was; }]; };
  await silent("another page", async () => { K.show("review"); await app.settle(); }, async () => { K.show("home"); await app.settle(); if (D.activeElement) D.activeElement.blur(); });
  await silent("a dialog", ...swap(K.ui, "topDialog", () => D.body));
  await silent("Focus", ...swap(K.focus, "state", () => "running"));
  await silent("unsaved words", ...swap(K.view, "dirty", () => true));
  await silent("a first sync", ...swap(K.cloudsync, "awaiting", () => true));
  let f;
  await silent("a field in use", async () => { f = D.createElement("input"); D.body.appendChild(f); f.focus(); }, async () => f.remove());
  const mode = K.dataMode.mode;
  await silent("the Sample account", async () => { K.dataMode.mode = "sample"; }, async () => { K.dataMode.mode = mode; });

  /* owed, on Home, nothing going on */
  ui.whatsNew = LG;
  assert(N.look() === true, "it opens");
  const o = over();
  assert(o && q("[data-ui~='ui.dialog-title']", o).textContent === LOG[0].t, "headed by the release");
  eq(qa("[data-ui~='whatsnew.release']", o).length, 1, "one release behind, one shown");
  eq(ui.whatsNew, N.current(), "marked when it opens");
  assert(D.activeElement === q("[data-ui~='whatsnew.close']", o), "focus on Got it");
  q("[data-ui~='whatsnew.close']", o).click(); await app.settle();
  assert(!over() && N.look() === true && !over(), "once a version");
  assert(/\["ui"\]/.test(read("js/core/cloudsync.js").match(/DEVICE_PATHS = \[[\s\S]{0,60}/)[0]), "state.ui never syncs: it is this device's");
  K.cloudsync.userData = keep;
});

step("D · a tab opened later still gets it, and Every release goes to the list", async () => {
  const a2 = await boot({}), N = a2.KOS.whatsNew, d2 = a2.document;
  const rows = LOG.slice(0, 5);
  const o = N.open(a2.window.KOS_CHANGELOG.slice(0, 5));
  eq(o.querySelectorAll("[data-ui~='whatsnew.release']").length, 3, "three at most");
  const all = o.querySelector("[data-ui~='whatsnew.all']");
  assert(all.textContent.includes(String(rows.length - 3) + " more"), "the rest are counted: " + all.textContent);
  all.click(); await a2.settle();
  eq(a2.window.location.hash, "#/help/changelog", "opens What's new");
  assert(d2.querySelector("[data-ui~='help.release']"), "with its releases");
  eq(a2.errors, [], "no errors");
  assert(/KOS\.lazy\.mode === "lazy" && !window\.KOS_LAZY_HOOK\) start\(\)/.test(read("js/modules/whatsnew.js")), "it starts itself in a browser");
});

step("E · the page: the picker, a picture opened, search, a month", async () => {
  K.show("help", { section: "the-topic-page", entry: "a-topic-at-a-glance" }); await app.settle();
  const pick = q("[data-ui~='help.pick']"), sec = K.help.sections.find((s) => s.id === "the-topic-page");
  eq(qa("option", pick).map((o) => o.textContent), sec.entries.map((e) => e.title), "the picker holds the section");
  eq(pick.value, "0", "and shows this entry");
  const shot = q("[data-ui~='help.shot']");
  assert(shot && qa("[data-ui~='help.mark']", shot).length === qa("[data-ui~='help.picture'] ol li").length, "a number for every line of the legend");
  shot.focus(); shot.click(); await app.settle();
  const dlg = q("[data-ui~='help.shot-dialog']");
  assert(dlg && D.activeElement === q("[data-ui~='help.shot-close']", dlg), "it opens larger, with Close focused");
  q("[data-ui~='help.shot-close']", dlg).click(); await app.settle();
  assert(!q("[data-ui~='help.shot-dialog']") && D.activeElement === shot, "and gives focus back to the picture");
  shot.querySelector("img").dispatchEvent(new W.Event("error"));
  assert(q("[data-ui~='help.shot-gone']") && qa("[data-ui~='help.picture'] ol li").length, "a picture that cannot load leaves its legend");
  pick.value = "3"; pick.dispatchEvent(new W.Event("change")); await app.settle();
  eq(W.location.hash, "#/help/the-topic-page/flashcards", "the picker goes there");
  const s = q("[data-ui~='help.search']");
  s.value = "todoist"; s.dispatchEvent(new W.Event("input")); await app.settle();
  await new Promise((r) => setTimeout(r, 250)); await app.settle();
  eq((q("[data-ui~='help.hit']") || {}).textContent, "Google and Todoist", "an entry named for the word comes first");
  K.show("help", "changelog"); await app.settle();
  const months = new Set(LOG.map((r) => r.d.slice(0, 7)));
  eq(K.help.sections.find((x) => x.id === "changelog").entries.length, months.size, "an entry a month");
  eq(qa("[data-ui~='help.release']").length, LOG.filter((r) => r.d.slice(0, 7) === LOG[0].d.slice(0, 7)).length, "the newest month's releases");
  eq(app.errors, [], "no page errors");
});

step("F · it costs boot nothing, and a lone side card spans its row", async () => {
  const html = read("index.html"), eager = html.replace(/<template[\s\S]*?<\/template>/g, "");
  assert(!/data\/help\/|changelog\.js|modules\/(help|whatsnew)\.js/.test(eager), "none of it loads at boot");
  const block = html.match(/<template data-lazy="page-help">([\s\S]*?)<\/template>/)[1];
  for (const f of ["start", "study", "productivity", "collection", "archive", "shots"]) assert(block.includes("js/data/help/" + f + ".js"), "in page-help: " + f);
  const boot = [...eager.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1].split("?")[0]).filter((f) => !/^https?:|env\.local/.test(f))
    .reduce((n, f) => n + fs.statSync(path.join(ROOT, f)).size, 0);
  assert(boot <= 5346528, "boot JS " + boot + " B stays within 5,346,528 B");
  assert(/\.k-subj-side > :only-child \{ grid-column: 1 \/ -1; \}/.test(read("css/views/study.css")), "a lone side card spans the row");
  assert(/\.k-help-pager \{ flex-direction: column; \}\n\.k-help-page \{ flex: none; \}/.test(read("css/views/archive.css")), "stacked on a phone, Previous and Next keep their own height");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok  " + name); }
    catch (err) { failed++; console.error("  FAIL " + name + "\n       " + (err && err.stack || err)); }
  }
  if (failed) { console.error("\nsmoke247: " + failed + " failed"); process.exit(1); }
  console.log("\nsmoke247: all " + steps.length + " passed");
  process.exit(0);
})();
