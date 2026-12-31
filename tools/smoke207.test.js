/* Kurenai OS — smoke207.test.js
   The VN Routes & Chapters overhaul (kos-qol-9).

     A · budget      boot JS stays at or below the merged Wave 1 tree
                     (<= 5,370,002 B), the lazy index is current and
                     run_smoke finds this suite.
     B · two modes   chapterMode is null by default (episodic), keeps
                     "ingame"/"episodic", drops anything else; it is local
                     data and survives a VNDB pull and a fold. In the editor
                     In-game chapters hides the shelf (Owned, Platform,
                     Purchase date, Price, Shelf value, the owned bar) and
                     Episodic brings it back as it was.
     C · numbering   a chapter's code is trimmed, at most 16, null when
                     blank; + Add next counts on from the last numbered
                     chapter (Prologue → Ch 1, 5–8 → Ch 9, Ep 8 → Ep 9,
                     specials stepped over); Add range takes Start at, To and
                     a prefix; the Chapter tab edits the code; Chapter select
                     shows codes and never dims an in-game chapter.
     D · rich routes legacy {name, done} and {cleared, completedAt} read
                     right, normRoute is idempotent, an older writer that
                     flips `cleared` is reconciled, a playing route counts
                     for nothing (progress, Route master), a no-op VNDB pull
                     over a legacy-shaped row is unchanged, and every rich
                     field survives put, a pull, export/import and mergeRows;
                     vn_update_routes writes the status and an ISO date.
     E · the editor  the Route tab hides with no routes and appears on the
                     first; the status button steps ○ ▶ ✓ with its dates;
                     ↑ ↓ and the ⠿ handle (invariant 89a) reorder; the
                     route's tab edits ending, hours, score, dates and notes;
                     Save keeps it all and logs one "route" session; +1 route
                     clears the one playing; {route: 1} opens route 2's tab;
                     every control has a name.
     F · Routes map  路 persists the layout and lists routed VNs (an empty
                     state otherwise); the trunk, lanes by ending, the
                     playing lane and the converging True End; one route or
                     all true degrade without a finale; a node opens its
                     route's tab, the trunk the Routes tab; an older row's
                     routes draw with a status; at most 4 <div> levels.

   Run: node tools/smoke207.test.js */
"use strict";
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { boot } = require("./lib/app-harness");

const ROOT = path.resolve(__dirname, "..");
const BOOT_CAP = 5370002;
const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) {
  if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b));
}
function p(fn) { return new Promise((res, rej) => fn((err, out) => err ? rej(err instanceof Error ? err : new Error(String(err))) : res(out))); }

let app, K, D, W;
const q = (s, r) => (r || D).querySelector(s);
const qa = (s, r) => Array.from((r || D).querySelectorAll(s));
async function fresh() {
  if (app && app.close) app.close();
  app = await boot({ eager: true, clock: "2026-12-05T12:00:00" });
  K = app.KOS; D = app.document; W = app.window;
  await app.settle();
}
const add = (row) => p((cb) => K.mediadb.add(Object.assign({ module: "vn", status: "inProgress" }, row), cb));
const get = (id) => p((cb) => K.mediadb.get(id, cb));
function change(node, value) {
  if (typeof value === "boolean") node.checked = value; else node.value = value;
  node.dispatchEvent(new W.Event("change", { bubbles: true }));
}
function editor() { return q("[data-ui~='vn.editor']"); }
function tabs() { return qa("[role='tab']", editor()).map((t) => ({ text: t.textContent, hidden: t.hidden, on: t.getAttribute("aria-selected") === "true" })); }
function tab(name) { return tabs().filter((t) => t.text === name)[0]; }
/* a route's or chapter's own tab, named for it: the one after its list */
function ownTab(list) { const all = tabs(); return all[all.findIndex((t) => t.text === list) + 1]; }
async function save() {
  qa("button", editor()).find((b) => b.textContent === "Save").click();
  await app.settle();
  assert(!editor(), "the editor closes on Save");
}
async function open(e, opts) { K.vnEditor(e, null, opts); await app.settle(); assert(editor(), "the editor opens"); }
function maxDepth(root) {
  let max = 0;
  for (const section of root.querySelectorAll("section")) {
    for (const leaf of section.querySelectorAll("*")) {
      if (leaf.children.length) continue;
      let n = 0;
      for (let a = leaf.parentElement; a && a !== section; a = a.parentElement) if (a.tagName === "DIV") n++;
      max = Math.max(max, n);
    }
  }
  return max;
}

step("boot", async () => {
  await fresh();
  eq(app.errors, [], "boot errors");
});

/* ---------------- A · budget ---------------- */
step("A · boot JS <= 5,370,002 B, the lazy index current, run_smoke finds smoke207", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const held = new Set();
  for (const m of html.matchAll(/<template data-lazy="([^"]+)">([\s\S]*?)<\/template>/g)) {
    for (const s of m[2].matchAll(/<script src="([^"]+)"><\/script>/g)) held.add(s[1]);
  }
  const all = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]).filter((s) => !/^https?:/.test(s) && s !== "js/env.local.js");
  const bootBytes = all.filter((s) => !held.has(s)).reduce((n, s) => n + fs.statSync(path.join(ROOT, s)).size, 0);
  assert(bootBytes <= BOOT_CAP, "boot JS must stay <= " + BOOT_CAP + " B: got " + bootBytes);
  assert(held.has("js/modules/vn.js") && held.has("js/modules/medview.js"), "vn.js and medview.js stay lazy");
  const gl = spawnSync(process.execPath, [path.join(ROOT, "tools/gen_lazy_index.mjs"), "--check"], { cwd: ROOT, encoding: "utf8" });
  assert(gl.status === 0, "gen_lazy_index --check failed: " + gl.stdout + gl.stderr);
  const ls = spawnSync(process.execPath, [path.join(ROOT, "tools/run_smoke.mjs"), "--list"], { cwd: ROOT, encoding: "utf8" });
  assert(ls.status === 0 && /smoke207/.test(ls.stdout), "run_smoke --list must discover smoke207");
});

/* ---------------- B · two chapter modes ---------------- */
step("B · chapterMode: null by default, kept when valid, local data, survives a pull and a fold", async () => {
  const N = K.mediadb.normalise;
  eq(N({ module: "vn" }).chapterMode, null, "unset is null");
  eq(N({ module: "vn", chapterMode: "ingame" }).chapterMode, "ingame", "ingame kept");
  eq(N({ module: "vn", chapterMode: "episodic" }).chapterMode, "episodic", "episodic kept");
  eq(N({ module: "vn", chapterMode: "arcs" }).chapterMode, null, "anything else drops");
  eq(K.vn.chapterMode({ chapterMode: null }), "episodic", "null resolves to episodic");
  eq(K.vn.chapterMode({ chapterMode: "ingame" }), "ingame", "ingame resolves");
  assert(K.mediadb.hasLocalData({ chapterMode: "ingame" }), "a chosen mode is local data");
  assert(!K.mediadb.hasLocalData({ chapterMode: null }), "an unset mode is not");
  const rec = await add({ title: "Steins;Gate", externalIds: { vndbId: "v2002" }, syncSource: "vndb", chapterMode: "ingame",
    chapters: [{ name: "Chapter 1" }] });
  const res = await p((cb) => K.mediadb.bulkUpsert([{ module: "vn", title: "Steins;Gate", status: "completed", score: 9,
    externalIds: { vndbId: "v2002" }, syncSource: "vndb", lastSyncedAt: Date.now(), genres: [], dates: { started: null, finished: null }, extra: {} }], {}, cb));
  eq(res.updated, 1, "the pull merged");
  eq((await get(rec.id)).chapterMode, "ingame", "a VNDB pull keeps chapterMode");
  const merged = K.media.mergeRows([
    N({ module: "vn", title: "X", externalIds: { vndbId: "v9" }, createdAt: 1 }),
    N({ module: "vn", title: "X", chapterMode: "ingame", createdAt: 2 })]);
  eq(merged.chapterMode, "ingame", "mergeRows carries chapterMode");
});

step("B · In-game chapters hide the shelf; Episodic brings it back as it was", async () => {
  await fresh();
  const rec = await add({ title: "Higurashi", chapters: [
    { name: "Onikakushi", owned: true, platform: "pc", purchaseDate: "2026-01-02", price: 6.5, status: "completed" },
    { name: "Watanagashi", owned: false }] });
  await open(await get(rec.id), { section: "chapters" });
  const m = editor();
  eq(qa("[data-ui~='vn.ch-compare'] [data-ui~='books.compare-row']", m).length, 2, "episodic: owned and played bars");
  assert(/Shelf value/.test(q("[data-ui~='vn.ch-band']", m).textContent), "episodic: Shelf value shown");
  assert(q("[data-ui~='vn.ch-record'] input[type=checkbox]", m), "episodic: the Owned box");
  assert(qa("[data-ui~='vn.ch-tile']", m).some((t) => t.getAttribute("data-state") && /missing/.test(t.getAttribute("data-state"))), "episodic: an unowned chapter dims");
  change(q("[data-ui~='vn.ch-mode'] input[value='ingame']", m), true);
  eq(qa("[data-ui~='vn.ch-compare'] [data-ui~='books.compare-row']", m).length, 1, "in-game: one bar");
  eq(qa("[data-ui~='vn.ch-band'] dt", m).map((d) => d.textContent), ["Played", "Remaining", "Chapter hours"], "in-game: three figures");
  assert(!/Shelf value|Owned, unplayed|On the shelf/.test(m.textContent), "in-game: no shelf figures");
  const rec1 = q("[data-ui~='vn.ch-record']", m);
  assert(!q("input[type=checkbox]", rec1) && !q("input[type=date]", rec1) && !q("select", rec1), "in-game: no Owned, Platform, Purchase date or Price");
  assert(!qa("[data-ui~='vn.ch-tile']", m).some((t) => /missing/.test(t.getAttribute("data-state") || "")), "in-game: nothing dims");
  assert(!qa("[data-ui~='vn.ch-tile']", m).some((t) => /owned/.test(t.getAttribute("aria-label"))), "in-game: tiles don't speak of owning");
  q("[data-ui~='vn.ch-range-toggle']", m).click();
  eq(qa("[data-ui~='vn.ch-range'] .k-field-label", m).map((l) => l.textContent), ["Start at", "To", "Prefix"], "in-game range: no purchase fields");
  change(q("[data-ui~='vn.ch-mode'] input[value='episodic']", m), true);
  const pl = q("[data-ui~='vn.ch-record'] select", m);
  eq(pl && pl.value, "pc", "episodic again: the platform is as it was");
  eq(q("[data-ui~='vn.ch-record'] input[type=date]", m).value, "2026-01-02", "…and the purchase date");
  change(q("[data-ui~='vn.ch-mode'] input[value='ingame']", m), true);
  await save();
  const after = await get(rec.id);
  eq(after.chapterMode, "ingame", "the mode saves");
  eq([after.chapters[0].platform, after.chapters[0].purchaseDate, after.chapters[0].price, after.chapters[1].owned], ["pc", "2026-01-02", 6.5, false],
    "switching never wipes the shelf");
});

/* ---------------- C · numbering ---------------- */
step("C · codes normalise; + Add next counts on from the last numbered chapter", () => {
  const nc = K.mediadb.normChapter;
  eq(nc({ code: "  Prologue " }).code, "Prologue", "trimmed");
  eq(nc({ code: "" }).code, null, "blank is null");
  eq(nc({ code: 5 }).code, "5", "a number is a string");
  eq(nc({ code: "x".repeat(20) }).code.length, 16, "at most 16");
  eq(nc({ name: "A" }).code, null, "absent is null");
  const next = (chs) => K.vn.nextChapter(chs.map(nc));
  eq(next([]).btn, "Ch 1", "none: Ch 1");
  eq(next([{ code: "Prologue", name: "Prologue" }]), { num: 1, prefix: "", code: "1", name: "Chapter 1", btn: "Ch 1" }, "Prologue → Ch 1");
  eq(next([{ code: "0", name: "Prologue" }]).code, "1", "0 → 1");
  eq(next([{ code: "1" }, { code: "2" }, { code: "Interlude" }]).code, "3", "a special is stepped over");
  eq(next(["5", "6", "7", "8"].map((c) => ({ code: c }))).btn, "Ch 9", "5–8 → Ch 9");
  eq(next([{ code: "Ep 8", name: "Ep 8" }]), { num: 9, prefix: "Ep", code: "Ep 9", name: "Ep 9", btn: "Ep 9" }, "Ep 8 → Ep 9");
  eq(next([{ name: "Legend" }, { name: "Turn" }]).btn, "Ch 3", "uncoded chapters count by place");
  eq(next([{ name: "Chapter 4" }]).code, "5", "a legacy name's number");
  eq(K.vn.chapterLabel(nc({ code: "7" }), 0), "Ch 7", "numeric label");
  eq(K.vn.chapterLabel(nc({ code: "Act I" }), 0), "Act I", "a code as written");
  eq(K.vn.chapterLabel(nc({}), 2, true), "Chapter 3", "a place, long");
});

step("C · Add range (Start at, To, prefix) and + Add next in the editor; the Chapter tab edits the code", async () => {
  await fresh();
  const rec = await add({ title: "Higurashi Kai", chapters: [] });
  await open(await get(rec.id), { section: "chapters" });
  let m = editor();
  assert(tab("Chapter").hidden, "the Chapter tab hides with no chapters");
  q("[data-ui~='vn.ch-range-toggle']", m).click();
  eq(q("[data-ui~='vn.ch-range-from']", m).getAttribute("min"), "0", "Start at may be 0");
  q("[data-ui~='vn.ch-range-from']", m).value = "5";
  q("[data-ui~='vn.ch-range-to']", m).value = "8";
  q("[data-ui~='vn.ch-range-add']", m).click();
  eq([ownTab("Chapters").text, ownTab("Chapters").hidden], ["Ch 5", false], "the Chapter tab appears with the first chapter, named for it");
  eq(q("[data-ui~='vn.ch-add']", m).textContent, "+ Add next · Ch 9", "5–8 → Ch 9");
  eq(qa("[data-ui~='vn.ch-tile'] .k-bk-vol-n", m).map((n) => n.textContent), ["5", "6", "7", "8"], "the tiles wear their codes");
  q("[data-ui~='vn.ch-add']", m).click();
  q("[data-ui~='vn.ch-range-toggle']", m).click();
  q("[data-ui~='vn.ch-range-from']", m).value = "1";
  q("[data-ui~='vn.ch-range-to']", m).value = "2";
  q("[data-ui~='vn.ch-range-prefix']", m).value = "Ep";
  q("[data-ui~='vn.ch-range-add']", m).click();
  eq(q("[data-ui~='vn.ch-add']", m).textContent, "+ Add next · Ep 3", "Ep 1–2 → Ep 3");
  /* the selected chapter's tab: a code that is a word */
  qa("[data-ui~='vn.ch-tile']", m)[0].click();
  const code = q("[data-ui~='vn.ch-tab'] [data-ui~='vn.chapter-code']", m);
  eq(code.value, "5", "the Chapter tab shows the code");
  change(code, "  Prologue  ");
  eq(tabs().filter((t) => t.text === "Prologue").length, 1, "the tab is renamed at once");
  const wide = qa("[data-ui~='vn.ch-tile'] .k-bk-vol-n", m)[0];
  eq([wide.textContent, /wide/.test(wide.getAttribute("data-state") || "")], ["Prologue", true], "a long badge is marked wide");
  await save();
  const after = await get(rec.id);
  eq(after.chapters.map((c) => c.code), ["Prologue", "6", "7", "8", "9", "Ep 1", "Ep 2"], "codes save in order");
  eq(after.chapters.map((c) => c.name).slice(4), ["Chapter 9", "Ep 1", "Ep 2"], "names follow the codes");
  /* Chapter select reads the codes; an in-game VN never dims */
  const ing = await add({ title: "Kinetic", chapterMode: "ingame", chapters: [{ code: "0", name: "Prologue", owned: false }, { name: "Two" }] });
  K.store.state.media = K.store.state.media || {}; K.store.state.media.vn = { layout: "chapters", sort: "updated" };
  K.show("vn"); await app.settle();
  const card = qa("[data-ui~='vn.chs']").find((c) => c.getAttribute("aria-label") === "Kinetic");
  assert(card, "the in-game VN is in Chapter select");
  eq(qa(".k-vn-chs-n", card).map((n) => n.textContent), ["Chapter 0", "Chapter 2"], "kickers read the code, else the place");
  assert(!qa("[data-ui~='vn.chs-card']", card).some((c) => /missing/.test(c.getAttribute("data-state") || "") || /not owned/.test(c.getAttribute("aria-label"))), "nothing dims in-game");
  const hk = qa("[data-ui~='vn.chs']").find((c) => c.getAttribute("aria-label") === "Higurashi Kai");
  eq(qa(".k-vn-chs-no", hk)[0].textContent, "Prologue", "the art numeral is the code");
  void ing;
});

/* ---------------- D · rich routes ---------------- */
step("D · legacy route shapes read right; normRoute is idempotent; a flipped `cleared` reconciles", () => {
  const nr = K.mediadb.normRoute;
  const pick = (r) => [r.status, r.cleared, r.completedAt, r.finished];
  eq(pick(nr({ name: "A" })), ["not_started", false, null, null], "bare");
  eq(pick(nr({ name: "A", done: true })), ["cleared", true, null, null], "done: true");
  eq(pick(nr({ name: "A", done: false })), ["not_started", false, null, null], "done: false");
  eq(pick(nr({ name: "A", cleared: true, completedAt: "2026-06-01" })), ["cleared", true, "2026-06-01", "2026-06-01"], "cleared with a date");
  eq(pick(nr({ name: "A", cleared: false, completedAt: "2026-01-01" })), ["not_started", false, null, null], "not cleared drops the date");
  eq(pick(nr({ name: "A", status: "playing" })), ["playing", false, null, null], "playing");
  eq(pick(nr({ name: "A", status: "cleared", finished: "2026-07-04" })), ["cleared", true, "2026-07-04", "2026-07-04"], "cleared by status");
  eq(nr({ name: "A", cleared: true, completedAt: Date.UTC(2026, 4, 3) }).finished, "2026-05-03", "an epoch date becomes ISO");
  const rich = nr({ name: "Kurisu", status: "cleared", ending: "true", hours: 12.5, score: 9.5, started: "2026-01-01", finished: "2026-02-01",
    coverUrl: "https://example.test/k.png", notes: "best", ending2: "x" });
  eq(nr(rich), rich, "idempotent");
  eq([rich.ending, rich.hours, rich.score, rich.notes], ["true", 12.5, 9.5, "best"], "rich fields kept");
  eq(nr({ name: "A", ending: "secret", score: 14 }).ending, null, "an unknown ending drops");
  const stale = nr({ name: "A" }); stale.cleared = true;
  eq(pick(nr(stale)), ["cleared", true, null, null], "an older writer's cleared = true wins");
  const back = nr({ name: "A", status: "cleared", finished: "2026-01-01" }); back.cleared = false;
  eq(pick(nr(back)), ["not_started", false, null, null], "an older writer's cleared = false wins");
});

step("D · a playing route counts for nothing; Route master counts cleared routes only", async () => {
  await fresh();
  const rec = await add({ title: "Routed", progressMode: "routes", routes: [
    { name: "A", status: "cleared" }, { name: "B", status: "playing" }, { name: "C" }] });
  eq([rec.progress.current, rec.progress.total], [1, 3], "progress counts the cleared route");
  eq(K.mediadb.vnSource(rec), "routes", "routes count (AG-36)");
  const views = await new Promise((res) => K.achievements.list(res));
  eq(views.filter((v) => v.id === "route-master")[0].value, 1, "Route master counts 1");
});

step("D · a no-op VNDB pull over a legacy-shaped row is unchanged; rich fields survive put, pull, export/import, mergeRows", async () => {
  await fresh();
  const pull = () => ({ module: "vn", title: "Clannad", status: "inProgress", score: 8, externalIds: { vndbId: "v4" }, syncSource: "vndb",
    lastSyncedAt: 1, genres: [], dates: { started: null, finished: null }, extra: {}, developer: "Key" });
  const r1 = await p((cb) => K.mediadb.bulkUpsert([pull()], {}, cb));
  eq(r1.added, 1, "first pull adds");
  const dump = await p((cb) => K.mediadb.exportAll(cb));
  const row = dump.entries.find((e) => e.title === "Clannad");
  /* written by an older build: routes and chapters without the new fields */
  row.routes = [{ name: "Nagisa", cleared: true, completedAt: "2026-01-01" }, { name: "Kyou", cleared: false, completedAt: null }];
  row.chapters = [{ name: "After Story", status: "planned", notes: "", owned: true, coverUrl: null, coverCrop: null, platform: null,
    purchaseDate: null, price: null, playtimeHours: null, score: null, started: null, finished: null }];
  delete row.chapterMode;
  row.progress = K.mediadb.vnProgress(K.mediadb.normalise(row));
  await p((cb) => K.mediadb.importAll(dump, cb));
  const raw = await get(row.id);
  assert(!("status" in raw.routes[0]) && !("code" in raw.chapters[0]) && !("chapterMode" in raw), "the stored row has the old shape");
  const r2 = await p((cb) => K.mediadb.bulkUpsert([pull()], {}, cb));
  eq([r2.unchanged, r2.updated], [1, 0], "a no-op pull over a legacy row is unchanged");
  eq((await get(row.id)).updatedAt, raw.updatedAt, "updatedAt is not restamped");
  /* rich fields through put, a pull, export/import and mergeRows */
  const cur = K.mediadb.normalise(await get(row.id));
  cur.id = row.id;
  cur.routes[1] = Object.assign(cur.routes[1], { status: "playing", ending: "good", hours: 3, score: 8.5, started: "2026-02-01", notes: "bus stop", coverUrl: "https://example.test/kyou.png" });
  cur.chapters[0].code = "AS";
  cur.chapterMode = "ingame";
  await p((cb) => K.mediadb.put(cur, cb));
  const want = (e) => [e.routes[1].status, e.routes[1].ending, e.routes[1].hours, e.routes[1].score, e.routes[1].started, e.routes[1].notes, e.routes[1].coverUrl, e.chapters[0].code, e.chapterMode];
  const W0 = ["playing", "good", 3, 8.5, "2026-02-01", "bus stop", "https://example.test/kyou.png", "AS", "ingame"];
  eq(want(await get(row.id)), W0, "put keeps them");
  await p((cb) => K.mediadb.bulkUpsert([Object.assign(pull(), { status: "completed" })], {}, cb));
  eq(want(await get(row.id)), W0, "a pull keeps them");
  const d2 = await p((cb) => K.mediadb.exportAll(cb));
  await p((cb) => K.mediadb.importAll(d2, cb));
  eq(want(await get(row.id)), W0, "export/import keeps them");
  /* a fold: the further status wins with its date, gaps fill, the code stays */
  const other = K.mediadb.normalise({ module: "vn", title: "Clannad", createdAt: Date.now() + 1, routes: [
    { name: "kyou", status: "cleared", finished: "2026-03-03", hours: 5, ending: "bad" }, { name: "Fuko", ending: "normal" }],
    chapters: [{ name: "after story", code: "ZZ" }] });
  const m = K.media.mergeRows([await get(row.id), other]);
  const ky = m.routes.find((r) => r.name === "Kyou");
  eq([ky.status, ky.cleared, ky.finished, ky.completedAt, ky.hours, ky.ending, ky.notes, ky.started], ["cleared", true, "2026-03-03", "2026-03-03", 5, "good", "bus stop", "2026-02-01"],
    "mergeRows: the further status, the larger hours, the kept ending and notes");
  eq(m.routes.map((r) => r.name), ["Nagisa", "Kyou", "Fuko"], "a new route joins");
  eq(m.routes[0].status, "cleared", "a legacy route in the keeper is read with its status");
  eq(m.chapters[0].code, "AS", "the kept chapter's code stays");
});

step("D · vn_update_routes writes the status and an ISO date", async () => {
  await fresh();
  const rec = await add({ title: "Ever17", routes: [{ name: "Tsugumi" }] });
  const ex = (name, args) => new Promise((res) => K.ai.tools.execute(name, args, (err, result) => res({ err, result })));
  const r = await ex("vn_update_routes", { entryId: rec.id, add: ["Coco"], setCleared: [{ name: "Tsugumi", cleared: true }] });
  assert(!r.err, "the tool ran: " + r.err);
  const after = await get(rec.id);
  const t = after.routes.find((x) => x.name === "Tsugumi");
  eq([t.status, t.cleared, t.finished, t.completedAt], ["cleared", true, "2026-12-05", "2026-12-05"], "cleared with today's ISO date");
  eq(after.routes.find((x) => x.name === "Coco").status, "not_started", "an added route is a full record");
});

/* ---------------- E · the editor ---------------- */
step("E · the Route tab appears with the first route; status steps ○ ▶ ✓; ↑ ↓ and ⠿ reorder; the route's tab; Save logs one route", async () => {
  await fresh();
  const rec = await add({ title: "Muv-Luv", routes: [] });
  await open(await get(rec.id), { section: "routes" });
  const m = editor();
  assert(tab("Route").hidden, "no routes: the Route tab is hidden");
  const addRoute = (name, ending) => {
    q("[data-ui~='vn.route-add'] input", m).value = name;
    if (ending) q("[data-ui~='vn.route-add-ending']", m).value = ending;
    qa("[data-ui~='vn.route-add'] button", m).find((b) => /Add route/.test(b.textContent)).click();
  };
  addRoute("Sumika", "good");
  eq([ownTab("Routes").text, ownTab("Routes").hidden], ["Sumika", false], "the first route unhides its tab, named for it");
  addRoute("Meiya", "normal");
  addRoute("True", "true");
  const rows = () => qa("[data-ui~='vn.route-row']", m);
  eq(rows().map((r) => r.getAttribute("data-ending")), ["good", "normal", "true"], "rows carry their ending");
  /* the status button: ○ → ▶ → ✓ → ○ */
  const st = () => q("[data-ui~='vn.route-status']", rows()[0]);
  eq(st().textContent, "○", "not started");
  st().click();
  eq([st().textContent, rows()[0].getAttribute("data-rstatus")], ["▶", "playing"], "playing");
  st().click();
  eq([st().textContent, /cleared/.test(rows()[0].getAttribute("data-state"))], ["✓", true], "cleared");
  st().click();
  eq(st().textContent, "○", "back to not started");
  st().click(); st().click();
  assert(/Cleared/.test(st().getAttribute("aria-label")), "the button names the status");
  /* ↑ ↓ */
  assert(q("[data-ui~='vn.route-up']", rows()[0]).disabled && q("[data-ui~='vn.route-down']", rows()[2]).disabled, "the ends can't move further");
  q("[data-ui~='vn.route-down']", rows()[0]).click();
  eq(rows().map((r) => q("[data-ui~='vn.route-name']", r).value), ["Meiya", "Sumika", "True"], "↓ moves down");
  q("[data-ui~='vn.route-up']", rows()[2]).click();
  eq(rows().map((r) => q("[data-ui~='vn.route-name']", r).value), ["Meiya", "True", "Sumika"], "↑ moves up");
  /* the ⠿ handle: Space lifts, ↓ moves, Space drops (invariant 89a) */
  const grip = q("[data-reorder]", rows()[0]);
  const key = (k) => grip.dispatchEvent(new W.KeyboardEvent("keydown", { key: k, bubbles: true }));
  grip.focus(); key(" "); key("ArrowDown"); key(" ");
  eq(rows().map((r) => q("[data-ui~='vn.route-name']", r).value), ["True", "Meiya", "Sumika"], "the handle reorders");
  /* Details › opens the route's own tab */
  q("[data-ui~='vn.route-open']", rows()[1]).click();
  eq(tabs().filter((t) => t.on).map((t) => t.text), ["Meiya"], "Details › opens Meiya's tab");
  const host = q("[data-ui~='vn.rt-tab']", m);
  change(q("[data-ui~='vn.rt-detail-ending']", host), "bad");
  change(q("[data-ui~='vn.rt-detail-hours']", host), "7.5");
  change(q("[data-ui~='vault.editor-score']", host), "8");
  change(q("[data-ui~='vn.rt-detail-started']", host), "2026-11-01");
  change(q("[data-ui~='vn.rt-detail-notes']", host), "the cliff");
  change(q("[data-ui~='vn.rt-detail-finished']", host), "2026-11-20");
  eq(rows()[1].getAttribute("data-rstatus"), "cleared", "a finish date clears the route");
  /* the picker steps to another route */
  change(q("[data-ui~='vn.rt-picker']", host), "0");
  eq(q("[data-ui~='vn.rt-detail-name']", q("[data-ui~='vn.rt-tab']", m)).value, "True", "the picker shows another route");
  /* names: every control in the two tabs */
  const named = (n) => (n.getAttribute("aria-label") || "").trim() || (n.closest("label") && n.closest("label").textContent.trim()) || n.textContent.trim();
  const bare = qa("[data-ui~='vn.routes'] button, [data-ui~='vn.routes'] input, [data-ui~='vn.routes'] select, [data-ui~='vn.rt-tab'] button, [data-ui~='vn.rt-tab'] input, [data-ui~='vn.rt-tab'] select, [data-ui~='vn.rt-tab'] textarea", m).filter((n) => !named(n));
  eq(bare.map((n) => n.outerHTML.slice(0, 80)), [], "every control has a name");
  const s0 = K.store.state.sessions.length;
  await save();
  const after = await get(rec.id);
  eq(after.routes.map((r) => [r.name, r.status, r.ending]), [["True", "not_started", "true"], ["Meiya", "cleared", "bad"], ["Sumika", "cleared", "good"]], "order, status and endings save");
  const me = after.routes[1];
  eq([me.hours, me.score, me.started, me.finished, me.completedAt, me.notes], [7.5, 8, "2026-11-01", "2026-11-20", "2026-11-20", "the cliff"], "the route's record saves");
  eq(after.routes[2].finished, "2026-12-05", "a cycled clear is stamped today");
  eq(K.store.state.sessions.length, s0 + 1, "one session");
  eq(K.store.state.sessions[K.store.state.sessions.length - 1].metrics.action, "route", "…a route");
});

step("E · +1 route clears the one playing; {route: 1} opens route 2's tab", async () => {
  await fresh();
  const rec = await add({ title: "Fate", routes: [{ name: "Fate" }, { name: "UBW", status: "playing", started: "2026-10-01" }, { name: "HF" }] });
  await open(await get(rec.id), { route: 1 });
  eq(tabs().filter((t) => t.on).map((t) => t.text), ["UBW"], "opens on route 2's tab");
  eq(q("[data-ui~='vn.rt-detail-name']", editor()).value, "UBW", "the tab shows route 2");
  q("[data-ui~='vault.editor-bump']", editor()).click();
  await save();
  const after = await get(rec.id);
  eq(after.routes.map((r) => r.status), ["not_started", "cleared", "not_started"], "+1 route clears the playing one");
  eq([after.routes[1].started, after.routes[1].finished], ["2026-10-01", "2026-12-05"], "its start kept, its finish today");
});

/* ---------------- F · the Routes map ---------------- */
step("F · 路 persists the layout and shows an empty state with no routed VN", async () => {
  await fresh();
  await add({ title: "No routes", chapters: [{ name: "One" }] });
  K.show("vn"); await app.settle();
  const btn = q("[data-layout='routes']");
  assert(btn && btn.textContent === "Routes" && btn.getAttribute("aria-label") === "Routes map", "the Routes layout button");
  btn.click(); await app.settle();
  eq(K.store.state.media.vn.layout, "routes", "the layout persists");
  eq(qa("[data-ui~='vn.rmap']").length, 0, "no routed VN, no map");
  assert(/No visual novel has routes mapped yet/.test(q("#main").textContent), "the empty state says how");
});

step("F · the trunk, lanes by ending, the playing lane and the converging True End; degrades without one", async () => {
  await fresh();
  const sg = await add({ title: "Steins;Gate", routes: [
    { name: "Mayuri", status: "cleared", ending: "bad" }, { name: "Suzuha", status: "cleared", ending: "good", hours: 6, score: 9, finished: "2026-05-12" },
    { name: "Faris", status: "playing", ending: "normal" }, { name: "Luka", ending: "other" }, { name: "Steins;Gate", ending: "true" }] });
  await add({ title: "Saya", routes: [{ name: "A", status: "cleared", ending: "true" }] });
  await add({ title: "One", routes: [{ name: "Only", ending: "good" }] });
  await add({ title: "Chapters only", chapters: [{ name: "x" }] });
  /* written by an older build: no status on its routes */
  const old = await add({ title: "Old", routes: [{ name: "R1", cleared: true }, { name: "R2" }] });
  const dump = await p((cb) => K.mediadb.exportAll(cb));
  dump.entries.find((e) => e.id === old.id).routes = [{ name: "R1", cleared: true, completedAt: null }, { name: "R2", cleared: false, completedAt: null }];
  await p((cb) => K.mediadb.importAll(dump, cb));
  K.store.state.media = K.store.state.media || {}; K.store.state.media.vn = { layout: "routes", sort: "updated" };
  K.show("vn"); await app.settle();
  const maps = qa("[data-ui~='vn.rmap']");
  eq(maps.map((s) => s.getAttribute("aria-label")).sort(), ["Old", "One", "Saya", "Steins;Gate"], "only routed VNs");
  const card = maps.find((s) => s.getAttribute("aria-label") === "Steins;Gate");
  const flow = q(".k-vn-rmap-flow", card);
  eq(flow.getAttribute("data-has-finale"), "true", "a True End beyond other routes is a finale");
  assert(q("[data-ui~='vn.rmap-trunk']", card) && /5 routes/.test(q("[data-ui~='vn.rmap-trunk']", card).textContent), "the Common trunk");
  const lanes = qa(".k-vn-rt-lanes [data-ui~='vn.rmap-node']", card);
  eq(lanes.map((n) => n.getAttribute("data-ending")), ["bad", "good", "normal", "other"], "lanes coloured by ending");
  eq(lanes.map((n) => n.getAttribute("data-rstatus")), ["cleared", "cleared", "playing", "not_started"], "lanes carry status");
  assert(/▶ Playing/.test(lanes[2].textContent), "the playing lane is lit");
  assert(/6 h · ★ 9 · 2026-05-12/.test(lanes[1].textContent), "a lane's facts");
  const fin = q("[data-ui~='vn.rmap-finale']", card);
  assert(fin && /True End/.test(fin.textContent) && /2 branches left/.test(fin.textContent), "the finale and branches left");
  assert(/2 of 5 cleared/.test(card.textContent) && /▶ Playing: Faris/.test(card.textContent), "the header sums it up");
  for (const t of ["Saya", "One"]) {
    const c = maps.find((s) => s.getAttribute("aria-label") === t);
    eq(q(".k-vn-rmap-flow", c).getAttribute("data-has-finale"), "false", t + ": no finale column");
    eq(qa(".k-vn-rt-lanes [data-ui~='vn.rmap-node']", c).length, 1, t + ": one lane");
  }
  const oc = maps.find((s) => s.getAttribute("aria-label") === "Old");
  eq(qa("[data-ui~='vn.rmap-node']", oc).map((n) => n.getAttribute("data-rstatus")), ["cleared", "not_started"], "an older row's routes draw with a status");
  assert(!/undefined/.test(oc.textContent + qa("[data-ui~='vn.rmap-node']", oc).map((n) => n.getAttribute("aria-label")).join()), "…and no 'undefined'");
  eq(maxDepth(q("#main")), Math.min(maxDepth(q("#main")), 4), "at most 4 <div> levels under a section: " + maxDepth(q("#main")));
  /* a node opens its route's tab; the trunk the Routes tab */
  lanes[2].click(); await app.settle();
  eq(tabs().filter((t) => t.on).map((t) => t.text), ["Faris"], "a lane opens its route");
  q("[aria-label='Close']", editor()).click(); await app.settle();
  fin.click(); await app.settle();
  eq(q("[data-ui~='vn.rt-detail-name']", editor()).value, "Steins;Gate", "the finale opens the True End route");
  q("[aria-label='Close']", editor()).click(); await app.settle();
  q("[data-ui~='vn.rmap-trunk']", card).click(); await app.settle();
  eq(tabs().filter((t) => t.on).map((t) => t.text), ["Routes"], "the trunk opens the Routes list");
  q("[aria-label='Close']", editor()).click(); await app.settle();
  void sg;
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok  " + name); }
    catch (e) {
      failed++;
      console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 6).join("\n       "));
    }
  }
  console.log(failed ? "\nsmoke207: " + failed + " failed" : "\nsmoke207: all " + steps.length + " passed");
  process.exit(failed ? 1 : 0);
})();
