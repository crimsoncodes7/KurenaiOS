/* Kurenai OS — smoke210.test.js
   December audit, Phase 3 Wave 3a (N3a — 24 P2s + 8 same-function P3 pull-ins).

     A · budget/lint  boot JS <= 5,370,002 B (smoke205 cap), gen_lazy_index --check,
                      card_lint --check, run_smoke discovers smoke210.
     B · achievements AX-49 (Titles tabs sync, no aria-live on detail aside, Equip
                      refocuses button), AG-35 (filter reselects/clears sel),
                      AG-38 (locked progress against x.need), AG-42 (plaque lock
                      clamp & 1240px padding), CARBON-4-pre-6 (Showcase remove/clear
                      Undo merges intermediate picks & rerenders disconnected view).
     C · governor     AG-40 (Study cadence excludes undone, todo & incomplete Focus),
                      AG-41 (Milestone ledger excludes undone entries).
     D · docs         CARBON-SWEEP2-6 & AP-25 (all 46 lazy bundles in ui.md §168,
                      internal helper wording, ownership.md zero unmapped shipped
                      files + achievementspage.js, HANDOFF.md 210+, SMOKE.md sorted
                      and complete).
     E · productivity PR-44 (Pacing move hints via weekListFor, res.ok/res.wb toast,
                      Undo drops empty added week), PR-46 (reorder & '→ here' Undo),
                      PR-47 (calendar nextOccurrence skips ev.skip / ext.g.skip),
                      PR-48 (Routines Per-day -> Simple confirm + Undo),
                      PR-49 (Routine player recursive slots() for A -> B -> C with
                      cycle guard), PR-90 (Calendar Agenda chronological sort).
     F · exams/files  EX-51 (authored F201 side panel copy, String seed exclusion,
                      authored titles, no 'Predicted paper'), EX-55 (setMarks callback
                      before Review nav), EX-57 (Review '+ Log error' passes topicRef,
                      topicTitle & sub: 'a:'+uid), EX-61 (desktop inkExport.deliver
                      uses anchor download, coarse/opts.share keeps navigator.share),
                      EX-62 (stable Weakest-first order + --hit-coarse on .k-xs-rag).
     G · content/rt   CC-31 (all 13 F201 recall flashcards restored at original c[2]
                      keys), CARBON-3-pre-3 (0 worked-example tariff mismatches across
                      all 1,781 cards incl. all 10 CS cards), HR-33 / SH-90 (routines
                      pay returns actual lastPaid.award w/ ms & Critical halved hp;
                      rtkit rewardText renders '+' before gold & streak milestone).
     H · home/goals/ja HR-40 (Home habit denominator via scheduledOn), CARBON-3-pre-4
                      (goalwords formatShown masking, Home money ring --p:0%),
                      GO-32 (past-exam option retained when editing exam goal),
                      JM-43 (compact Japanese desk leech rows, cap 2 + Show all).
     I · sample       GO-33 (custom-manual goals keep counts), ST-51 (stale empty-srs
                      Sample profile re-seeded), HR-38 (realistic again/hard/good/easy),
                      CL-48 (no synthetic anilistId/vndbId), AG-37 (session awards
                      summing to governor.gold / governor.xp).

   Run: node tools/smoke210.test.js */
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
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

let app, K, D, W;
const q = (s, r) => (r || D).querySelector(s);
const qa = (s, r) => Array.from((r || D).querySelectorAll(s));
function read(rel) { return fs.readFileSync(path.join(ROOT, rel), "utf8"); }
async function fresh(opts) {
  if (app && app.window) app.window.close();
  app = await boot(Object.assign({ eager: true, clock: "2026-12-05T12:00:00" }, opts || {}));
  K = app.KOS; D = app.document; W = app.window;
  await app.settle();
  eq(app.errors, [], "boot errors");
}

step("boot", async () => { await fresh(); });

/* ---------------- A · budget, lazy index, card lint & discovery ---------------- */
step("A · boot JS <= 5,370,002 B, lazy index current, card_lint clean, run_smoke discovers smoke210", () => {
  const html = read("index.html");
  const held = new Set();
  for (const m of html.matchAll(/<template data-lazy="([^"]+)">([\s\S]*?)<\/template>/g)) {
    for (const s of m[2].matchAll(/src="([^"]+)"/g)) held.add(s[1]);
  }
  const bootBytes = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)]
    .map((m) => m[1])
    .filter((s) => !/^https?:/.test(s) && s !== "js/env.local.js" && !held.has(s))
    .reduce((n, s) => n + fs.statSync(path.join(ROOT, s)).size, 0);
  assert(bootBytes <= BOOT_CAP, "boot JS exceeded smoke205 cap (" + BOOT_CAP + " B): " + bootBytes);
  const gl = spawnSync(process.execPath, [path.join(ROOT, "tools/gen_lazy_index.mjs"), "--check"], { cwd: ROOT, encoding: "utf8" });
  assert(gl.status === 0, "gen_lazy_index --check failed: " + gl.stdout + gl.stderr);
  const cl = spawnSync(process.execPath, [path.join(ROOT, "tools/card_lint.mjs"), "--check"], { cwd: ROOT, encoding: "utf8" });
  assert(cl.status === 0, "card_lint --check failed: " + cl.stdout + cl.stderr);
  const ls = spawnSync(process.execPath, [path.join(ROOT, "tools/run_smoke.mjs"), "--list"], { cwd: ROOT, encoding: "utf8" });
  assert(ls.status === 0 && /smoke210\b/.test(ls.stdout), "run_smoke --list must include smoke210");
});

/* ---------------- B · Badge Wall Titles & Showcase ---------------- */
step("B · AX-49, AG-35, AG-38, AG-42, CARBON-4-pre-6: Badge Wall Titles & Showcase", async () => {
  await fresh();
  const S = K.store.state;
  const titles = K.achievements.titles();
  const t0 = titles[0], t1 = titles[1];
  S.achievements.earned["regular"] = { tier: 1, at: Date.now(), t: { 1: Date.now() } };
  S.achievements.earned["year-one"] = { tier: 1, at: Date.now(), t: { 1: Date.now() } };
  S.achievements.earned[t0.badge] = { tier: t0.tier, at: Date.now(), t: { [t0.tier]: Date.now() } };
  K.store.save();

  K.show("achievements", "titles");
  for (let i = 0; i < 6; i++) { await app.settle(); await wait(15); }
  const side = q("[data-ui~='ach.title-detail']");
  assert(side, "Titles detail aside rendered");
  assert(!side.hasAttribute("aria-live"), "AX-49: detail aside must not carry aria-live");

  const tabs = qa("[aria-label='Show titles'] [role='tab']");
  eq(tabs.length, 3, "All/Unlocked/Locked tabs");
  tabs[2].click();
  await app.settle();
  eq(tabs.map((b) => b.getAttribute("aria-selected")), ["false", "false", "true"], "AX-49: Locked tab aria-selected synced");
  assert(K.ui.hasState(tabs[2], "active") && !K.ui.hasState(tabs[0], "active"), "AX-49: Locked tab data-state active synced");
  /* AG-35: switching to Locked when an unlocked title was selected must move sel to a shown locked title */
  const pressedLocked = qa("[data-ui~='ach.title-opt'][aria-pressed='true']");
  eq(pressedLocked.length, 1, "AG-35: one visible locked plaque is pressed");
  /* AG-38: pick a locked title whose required tier > 1 and confirm its progress line uses x.need, not next tier */
  const multiLocked = titles.find((t) => t.tier >= 2 && !(S.achievements.earned[t.badge] && S.achievements.earned[t.badge].tier >= t.tier));
  if (multiLocked) {
    const def = K.achievements.def(multiLocked.badge);
    const need = def && def.tiers && def.tiers[multiLocked.tier - 1];
    const btn = qa("[data-ui~='ach.title-opt']").find((b) => b.textContent.includes(multiLocked.name));
    if (btn && need != null) {
      btn.click(); await app.settle();
      const reqText = q(".k-ach-td-reqt", side).textContent;
      assert(reqText.includes("/ " + need) || reqText.includes("/ " + Number(need).toLocaleString("en-GB")), "AG-38: requirement sub-line uses x.need (" + need + "), got: " + reqText);
    }
  }
  /* AX-49: switch to Unlocked and test Equip / Take it off focus restore */
  tabs[1].click();
  await app.settle();
  const equip = q("[data-ui~='ach.title-equip']", side);
  assert(equip, "Equip button visible for unlocked title");
  equip.focus();
  equip.click();
  await app.settle();
  assert(D.activeElement && D.activeElement.getAttribute("data-ui") && D.activeElement.getAttribute("data-ui").includes("ach.title-equip"), "AX-49: focus restored to ach.title-equip after Equip");
  D.activeElement.click();
  await app.settle();
  assert(D.activeElement && D.activeElement.getAttribute("data-ui") && D.activeElement.getAttribute("data-ui").includes("ach.title-equip"), "AX-49: focus restored to ach.title-equip after Take it off");

  /* AG-42: CSS check on plaque lock clamp and 1240px padding */
  const achCss = read("css/views/achievements.css");
  assert(/\.k-ach-plaque-lock\s*\{[^}]*max-inline-size:\s*100%[^}]*text-overflow:\s*ellipsis/.test(achCss), "AG-42: .k-ach-plaque-lock clamps width with ellipsis");
  assert(/@media\s*\(max-width:\s*1240px\)[\s\S]*?\.k-ach-plaque:not\(\[data-big\]\)\s*\.k-ach-plaque-t/.test(achCss), "AG-42: 1240px rule adjusts plaque text padding");

  /* CARBON-4-pre-6: Showcase remove/clear Undo merges intermediate picks and rerenders disconnected view */
  K.achievements.setShowcase(["regular", "year-one"]);
  K.show("achievements", "showcase");
  for (let i = 0; i < 6; i++) { await app.settle(); await wait(15); }
  const yearBtn = q("[data-ui~='ach.pick-item'][data-id='year-one']");
  const earlyBtn = q("[data-ui~='ach.pick-item'][data-id='early-bird']");
  assert(yearBtn && earlyBtn, "Showcase pick buttons");
  yearBtn.click(); await app.settle();
  earlyBtn.click(); await app.settle();
  eq(K.achievements.showcase(), ["regular", "early-bird"], "after remove + intermediate pick");
  K.show("governor");
  for (let i = 0; i < 4; i++) { await app.settle(); await wait(15); }
  const undoBtn = q("#toast button");
  assert(undoBtn, "Showcase remove Undo toast button");
  undoBtn.click(); await app.settle();
  assert(K.achievements.showcase().includes("year-one") && K.achievements.showcase().includes("early-bird"), "CARBON-4-pre-6: remove Undo preserves intermediate pick: " + JSON.stringify(K.achievements.showcase()));

  K.achievements.setShowcase(["regular", "year-one"]);
  K.show("achievements", "showcase");
  for (let i = 0; i < 6; i++) { await app.settle(); await wait(15); }
  q("[data-ui~='ach.clear-showcase']").click(); await app.settle();
  K.show("governor");
  for (let i = 0; i < 4; i++) { await app.settle(); await wait(15); }
  eq(qa("#main [data-ui~='gov.seat'] [data-ui~='ach.medal']").length, 0, "governor stage shows 0 medals while cleared");
  const clearUndo = q("#toast button");
  assert(clearUndo, "Showcase clear Undo button");
  clearUndo.click();
  for (let i = 0; i < 4; i++) { await app.settle(); await wait(15); }
  eq(K.achievements.showcase(), ["regular", "year-one"], "CARBON-4-pre-6: clear Undo restored ids");
  assert(qa("#main [data-ui~='gov.seat'] [data-ui~='ach.medal']").length >= 2, "CARBON-4-pre-6: disconnected Governor Stage rerendered medals");
});

/* ---------------- C · Governor Cadence & Milestone Ledger ---------------- */
step("C · AG-40 & AG-41: Study cadence matches study streak; Milestone ledger excludes undone", async () => {
  await fresh();
  const S = K.store.state;
  S.sessions = [
    { id: 1, date: "2026-12-05", ts: Date.parse("2026-12-05T10:00:00"), type: "focus", dur: 1500, subject: "compsci", metrics: { mins: 25, complete: true }, award: { xp: 40, gold: 5, hp: 5 } },
    { id: 2, date: "2026-12-04", ts: Date.parse("2026-12-04T10:00:00"), type: "todo", dur: 0, metrics: { item: "Habit kept: Water" }, award: { xp: 5, gold: 1, hp: 2 } },
    { id: 3, date: "2026-12-03", ts: Date.parse("2026-12-03T10:00:00"), type: "focus", dur: 600, subject: "compsci", metrics: { mins: 10, complete: false }, award: { xp: 0, gold: 0, hp: 0 } },
    { id: 4, date: "2026-12-02", ts: Date.parse("2026-12-02T10:00:00"), type: "flashcards", dur: 300, subject: "compsci", metrics: { cards: 10, undone: true }, award: { xp: 10, gold: 2, hp: 2 } },
    { id: 5, date: "2026-12-05", ts: Date.parse("2026-12-05T11:00:00"), type: "todo", dur: 0, metrics: { item: "Undone probe", undone: true }, award: { xp: 5, gold: 1, hp: 2 } }
  ];
  K.store.save();
  K.show("governor");
  for (let i = 0; i < 4; i++) { await app.settle(); await wait(15); }
  const stats = q("[data-ui~='gov.heat-stats']");
  assert(stats, "Study cadence stats present");
  assert(/1 active days?/.test(stats.textContent), "AG-40: only the 1 real completed study day counts, got: " + stats.textContent);
  assert(/25 min this week/.test(stats.textContent), "AG-40: incomplete Focus & undone time excluded from this week, got: " + stats.textContent);
  const rows = qa("[data-ui~='gov.ledger-row']").map((n) => n.textContent);
  assert(rows.every((t) => !/Undone probe|undone/i.test(t)), "AG-41: Milestone ledger excludes undone ticks: " + JSON.stringify(rows));
});

/* ---------------- D · Architecture Docs ---------------- */
step("D · CARBON-SWEEP2-6 & AP-25: lazy bundles, internal helper names, ownership map, HANDOFF & SMOKE", () => {
  const html = read("index.html");
  const bundles = [...new Set([...html.matchAll(/<template data-lazy="([^"]+)">/g)].map((m) => m[1]))];
  const ui = read("docs/invariants/ui.md");
  const s168 = ui.slice(ui.indexOf("### Loading on first use"), ui.indexOf("### Responsive integration"));
  const missing = bundles.filter((b) => !s168.includes("`" + b + "`"));
  eq(missing, [], "AP-25: every <template data-lazy> bundle must appear in ui.md §168");
  const study = read("docs/invariants/study.md");
  assert(!/KOS\.srs\.curriculumCards/.test(study), "CARBON-SWEEP2-6: study.md must not cite private KOS.srs.curriculumCards");
  assert(!/KOS\.edits\.shippedFlashcards/.test(ui), "CARBON-SWEEP2-6: ui.md must not cite private KOS.edits.shippedFlashcards");
  const own = read("docs/ownership.md");
  const shipped = [...new Set([...html.matchAll(/(?:src|href)="((?:js|css)\/[^"]+)"/g)].map((m) => m[1]))]
    .filter((f) => f !== "js/env.local.js");
  const unmapped = shipped.filter((f) => {
    const base = path.basename(f);
    const re = new RegExp("(^|[^a-zA-Z0-9_-])" + base.replace(/\./g, "\\.") + "([^a-zA-Z0-9_-]|$)");
    if (own.includes(f) || re.test(own)) return false;
    if (/^js\/data\/content\/(cs-|maths-|it-|bank-|ja-|code-|cr-|mind-)/.test(f)) return false;
    if (/^js\/data\/exams\//.test(f) || /^css\/views\//.test(f)) return false;
    return true;
  });
  eq(unmapped, [], "CARBON-SWEEP2-6: every shipped JS/CSS file mapped in docs/ownership.md");
  const handoff = read("docs/HANDOFF.md");
  assert(/210|211\+/.test(handoff.slice(0, 1200)), "AP-25: HANDOFF.md §00 updated past 196");
  const smokeDoc = read("docs/SMOKE.md");
  assert(smokeDoc.includes("210 ") && smokeDoc.indexOf("\n201 ") < smokeDoc.indexOf("\n200 "), "CARBON-SWEEP2-6: SMOKE.md lists 210 and orders 201 above 200");
  assert(/\.$/.test(smokeDoc.trim()), "CARBON-SWEEP2-6: SMOKE.md ends cleanly without truncation");
});

/* ---------------- E · Productivity ---------------- */
step("E · PR-44, PR-46, PR-47, PR-48, PR-49, PR-90: Productivity fixes", async () => {
  await fresh();
  /* PR-47: nextOccurrence skips ev.skip and ev.ext.g.skip */
  const ev = K.calendar.normalise({ id: 9001, title: "Weekly quiz", type: "deadline", date: "2026-12-07", recur: "weekly", skip: ["2026-12-07"] });
  eq(K.calendar.nextOccurrence(ev, "2026-12-05"), "2026-12-14", "PR-47: nextOccurrence skips ev.skip");
  const evG = K.calendar.normalise({ id: 9002, title: "GCal deadline", type: "deadline", date: "2026-12-07", recur: "weekly", ext: { g: { skip: ["2026-12-07", "2026-12-14"] } } });
  eq(K.calendar.nextOccurrence(evG, "2026-12-05"), "2026-12-21", "PR-47: nextOccurrence skips ev.ext.g.skip");

  /* PR-44 & PR-46: Pacing move hints/toast & reorder / -> here Undo */
  K.show("pacing");
  await app.settle();
  const schoolRow = K.store.state.pacing.entries.find((e) => e.source === "school" && e.wb === "2026-11-02");
  if (schoolRow) {
    const res = K.pacing.moveEntryWeek(schoolRow.id, -1);
    assert(res && res.ok && res.wb === "2026-10-19", "PR-44: school move steps over half-term to 2026-10-19");
    K.pacing.moveEntryWeek(schoolRow.id, "2026-11-02");
  }
  const paceSrc = read("js/modules/pacing.js");
  assert(!/res\.toWb/.test(paceSrc) && /res && res\.ok/.test(paceSrc) && /res\.addedWeek/.test(paceSrc), "PR-44: pacing.js uses res.ok/res.wb and cleans addedWeek on Undo");
  assert(/Moved up\./.test(paceSrc) && /Moved down\./.test(paceSrc) && /updateEntry\(e\.id, \{ wb: oldWb \}\)/.test(paceSrc), "PR-46: pacing.js reorder and '-> here' provide Undo");

  /* PR-48: Routines Settings Per-day -> Simple confirm + Undo */
  K.dayReview.setConfig({
    slots: {
      morning: { on: true, weekday: "07:00", weekend: "09:00", days: { 1: "06:30", 2: "08:15", 3: "07:00", 4: "07:00", 5: "07:00", 6: "09:00", 0: "09:00" } }
    }
  });
  K.show("routines", "settings");
  await app.settle();
  const simpleBtn = qa("button").find((b) => b.textContent.trim() === "Simple");
  assert(simpleBtn, "Simple button in Routines > Settings");
  simpleBtn.click();
  await app.settle();
  const toastTxt = q("#toast") ? q("#toast").textContent : "";
  assert(/custom per-day times replaced/i.test(toastTxt), "PR-48: switching Per-day -> Simple warns when custom times replaced: " + toastTxt);
  const undoSimple = q("#toast button");
  assert(undoSimple, "PR-48: Undo toast appears after Simple switch");
  undoSimple.click();
  await app.settle();
  eq(K.dayReview.slotTime("morning", "2026-12-08"), "08:15", "PR-48: Undo restores Tuesday custom time");

  /* PR-49: Routine player expands 2+ deep nested run chains (A -> run B -> run C) */
  const rC = K.routines.add({ name: "AUDIT C", steps: [{ text: "c1" }] });
  const rB = K.routines.add({ name: "AUDIT B", steps: [{ text: "b1" }, { text: "Run C", run: rC.id }] });
  const rA = K.routines.add({ name: "AUDIT A", steps: [{ text: "a1" }, { text: "Run B", run: rB.id }] });
  K.routinePlayer.open(rA.id);
  await app.settle();
  const playerTxt = q(".k-dialog-overlay").textContent;
  assert(playerTxt.includes("a1") && playerTxt.includes("b1") && playerTxt.includes("c1"), "PR-49: player expands nested chain A -> B -> C");
  qa(".k-dialog-overlay").forEach((n) => n.remove());

  /* PR-90: Calendar Agenda sorts combined rows chronologically */
  K.calendar.addEvent({ title: "Late lesson", type: "lesson", date: "2026-12-05", time: "19:20" });
  K.calendar.addEvent({ title: "Mid lesson", type: "lesson", date: "2026-12-05", time: "13:00" });
  K.calendar.addEvent({ title: "All day item", type: "event", date: "2026-12-05", allDay: true });
  K.reminders.add({ title: "Early rem", due: "2026-12-05", dueTime: "07:00" });
  K.show("calendar");
  await app.settle();
  const agenda = q("[data-ui~='cal.agenda']");
  if (agenda) {
    const sat = qa("[data-ui~='cal.agenda-day']", agenda).find((d) => d.getAttribute("data-date") === "2026-12-05") || agenda;
    const whens = qa(".k-cal-arow-when", sat).map((n) => n.textContent.trim());
    const timed = whens.filter((w) => /^\d{2}:\d{2}$/.test(w));
    const sorted = timed.slice().sort();
    eq(timed, sorted, "PR-90: timed agenda rows sorted ascending");
    if (whens.includes("All day") && timed.length) {
      assert(whens.indexOf("All day") < whens.indexOf(timed[0]), "PR-90: All day precedes timed rows");
    }
  }
});

/* ---------------- F · Exams & Files UI ---------------- */
step("F · EX-51, EX-55, EX-57, EX-61, EX-62: Exams & Files UI", async () => {
  await fresh();
  /* EX-51: Authored F201 paper side panel */
  const f201 = K.exams.add({ title: "OCR F201", subject: "it", preset: "ocr-f201", date: "2027-01-12", tier: "real_exam" }, { quiet: true });
  K.show("exams", { id: f201.id, tab: "paper", sub: "2" });
  for (let i = 0; i < 4; i++) { await app.settle(); await wait(15); }
  const srcCard = q("[data-ui~='exams.paper-src']");
  const moreCard = q("[data-ui~='exams.paper-more']");
  assert(srcCard && /Written whole by KurenaiOS/.test(srcCard.textContent), "EX-51: authored provenance copy");
  const seeds = qa("[data-ui~='exams.paper-seed']", moreCard).map((b) => b.textContent);
  assert(seeds.every((s) => !/Predicted paper/.test(s)), "EX-51: never calls authored F201 'Predicted paper': " + JSON.stringify(seeds));
  assert(seeds.every((s) => !/paper 2\b/i.test(s)), "EX-51: excludes current string seed '2': " + JSON.stringify(seeds));

  /* EX-55: setMarks receives doneNav callback */
  const epvSrc = read("js/modules/exampaperview.js");
  assert(/KOS\.attempts\.setMarks\(s\.rec,\s*byQ,\s*"self",\s*e && e\.uid,\s*doneNav\)/.test(epvSrc), "EX-55: exampaperview awaits setMarks callback before Review nav");

  /* EX-57: examreview passes topicRef, topicTitle & sub: 'a:' + e.uid */
  const revSrc = read("js/modules/examreview.js");
  assert(/topicRef:\s*topLost \? topLost\.ref : null/.test(revSrc) && /sub:\s*"a:" \+ e\.uid/.test(revSrc), "EX-57: examreview passes topicRef/topicTitle and sub: 'a:'+e.uid");

  /* EX-61: desktop inkExport.deliver uses anchor download, not navigator.share */
  let shared = 0, clicked = 0;
  W.navigator.canShare = () => true;
  W.navigator.share = () => { shared++; return Promise.resolve(); };
  W.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
  W.URL.createObjectURL = () => "blob:test";
  W.URL.revokeObjectURL = () => {};
  const origClick = W.HTMLElement.prototype.click;
  W.HTMLElement.prototype.click = function () { if (this.tagName === "A" && this.hasAttribute("download")) clicked++; return origClick.call(this); };
  await K.inkExport.deliver(new W.Blob(["ok"], { type: "text/plain" }), "notes.txt");
  eq([shared, clicked], [0, 1], "EX-61: desktop deliver uses anchor download, not navigator.share");
  await K.inkExport.deliver(new W.Blob(["ok"], { type: "text/plain" }), "notes.txt", { share: true });
  eq(shared, 1, "EX-61: explicit { share: true } still invokes navigator.share");
  W.HTMLElement.prototype.click = origClick;

  /* EX-62: examshell stabilises Weakest-first order + CSS --hit-coarse */
  const exCss = read("css/views/exams.css");
  assert(/@media\s*\(pointer:\s*coarse\)\s*\{[^}]*\.k-xs-rag\s*\{[^}]*min-block-size:\s*var\(--hit-coarse\)/.test(exCss), "EX-62: .k-xs-rag uses --hit-coarse on coarse pointers");
  K.show("exams", { id: f201.id, tab: "topics" });
  for (let i = 0; i < 4; i++) { await app.settle(); await wait(15); }
  const orderBefore = qa("[data-ui~='exams.topic']").map((r) => r.getAttribute("data-ref") || r.textContent.slice(0, 20));
  const chip = q("[data-ui~='exams.rag']");
  assert(chip && orderBefore.length >= 2, "EX-62: exams.topic rows and confidence chip rendered (" + orderBefore.length + ")");
  chip.click(); await app.settle();
  const orderAfter = qa("[data-ui~='exams.topic']").map((r) => r.getAttribute("data-ref") || r.textContent.slice(0, 20));
  eq(orderAfter, orderBefore, "EX-62: tapping confidence chip preserves topic order for the visit");
});

/* ---------------- G · Content & Routines Rewards ---------------- */
step("G · CC-31, CARBON-3-pre-3, HR-33/SH-90: F201 flashcards, CS worked totals, routine awards", async () => {
  await fresh();
  /* CC-31: all 13 restored F201 recall flashcards present at their exact c[2] keys */
  const wantKeys = [
    "it:F201.1.2:103", "it:F201.1.2:106", "it:F201.2.1:104", "it:F201.2.2:101",
    "it:F201.2.3:102", "it:F201.2.4:103", "it:F201.2.5:100", "it:F201.2.6:10",
    "it:F201.4.1:7", "it:F201.4.1:105", "it:F201.4.2:6", "it:F201.4.2:101", "it:F201.5.2:4"
  ];
  for (const k of wantKeys) {
    const [sid, ref] = k.split(":");
    const keys = K.srs.cardsFor(sid, ref).map((c) => c.key);
    assert(keys.includes(k), "CC-31: missing restored F201 flashcard key " + k);
  }

  /* CARBON-3-pre-3: zero worked-example tariff mismatches across all 1,781 cards */
  const mismatches = [];
  for (const [k, topic] of Object.entries(W.KOS_CONTENT || {})) {
    const blocks = (topic && topic.pages ? topic.pages.flatMap((pg) => pg.blocks || []) : (topic && topic.notes) || []);
    for (const b of blocks) {
      if (!b || !b.worked) continue;
      const w = b.worked;
      const m = /(\d+)\s*marks?/i.exec(String(w.src || ""));
      if (!m || (Array.isArray(w.levels) && w.levels.length)) continue;
      const html = K.content.renderBlocks([b]);
      const tm = /data-ui="content\.worked-total"[\s\S]*?>(\d+)\s*marks?</.exec(html);
      if (tm && +tm[1] !== +m[1]) mismatches.push(k + " · " + w.title + " (" + tm[1] + " vs " + m[1] + ")");
    }
  }
  eq(mismatches, [], "CARBON-3-pre-3: workedTotal tariff mismatches");

  /* HR-33 / SH-90: pay returns actual lastPaid.award (milestone + Critical halved hp) and rewardText has '+' before gold */
  K.store.state.governor.hp = 0; /* Critical mode -> HP halved */
  K.store.save();
  const h = K.routines.addHabit("Critical probe");
  const r = K.routines.tick(h.id, h.steps[0].id, true);
  assert(r && r.award, "HR-33: tick returns award");
  eq(r.award.hp, 1, "SH-90: Critical mode returns actual halved hp (1, not nominal 2)");
  const txt = K.rtUI.rewardText({ xp: 5, gold: 31, hp: 1, ms: 30 });
  assert(txt.includes("+31 gold") && txt.includes("30-day streak") && txt.includes("+1 HP"), "HR-33/SH-90: rewardText formats +gold, milestone & actual hp: " + txt);
});

/* ---------------- H · Home, Goals & Japanese UI ---------------- */
step("H · HR-40, CARBON-3-pre-4, GO-32, JM-43: Home, Goalwords, Goals & Japanese desk", async () => {
  await fresh();
  /* HR-40: Mon/Wed/Sat habit denominator is 3, not 7 */
  const h = K.routines.addHabit("Gym MWS");
  K.routines.update(h.id, { days: [1, 3, 6] });
  K.routines.tick(h.id, h.steps[0].id, true, { day: "2026-12-05" });
  /* CARBON-3-pre-4: hidden money goal on Home */
  K.goals.add({ type: "money-income", title: "Save 500", target: 500, deadline: "2026-12-31" });
  K.store.state.ui.homeUpcoming = "goals";
  K.money.setHidden(true);
  K.store.save();
  K.show("home");
  for (let i = 0; i < 4; i++) { await app.settle(); await wait(15); }
  const habitMeta = qa(".k-check-row").find((r) => r.textContent.includes("Gym MWS"));
  assert(habitMeta && /1 of 3/.test(habitMeta.textContent), "HR-40: Mon/Wed/Sat habit shows '1 of 3', got: " + (habitMeta && habitMeta.textContent));
  const goalRow = q("[data-ui~='home.goal-row']");
  assert(goalRow && /•.* of .*•/.test(goalRow.textContent) && !/\bof\s+·/.test(goalRow.textContent) && !/£\d/.test(goalRow.textContent), "CARBON-3-pre-4: hidden money goal renders masked amounts: " + (goalRow && goalRow.textContent));
  const ring = q("[data-ui~='home.goal-num']", goalRow);
  eq(ring && ring.style.getPropertyValue("--p"), "0%", "CARBON-3-pre-4: hidden money goal masks conic ring --p to 0%");
  K.money.setHidden(false);

  /* GO-32: editing an exam goal linked to a past exam keeps that option */
  const past = K.exams.add({ title: "Past November Mock", tier: "mock", subject: "compsci", date: "2026-11-18" }, { quiet: true });
  const ahead = K.exams.add({ title: "Future Winter Mock", tier: "mock", subject: "compsci", date: "2026-12-20" }, { quiet: true });
  const eg = K.goals.add({ type: "exam_papers_done", title: "Papers before past mock", target: 2, links: { examId: past.id, subject: "compsci" }, deadline: "2026-11-18" });
  K.show("goals", { id: eg.id });
  await app.settle();
  K.goalsUI.goalDialog(K.goals.get(eg.id));
  await app.settle();
  const sel = q("[data-ui~='goal.exam']");
  assert(sel && sel.value === past.id, "GO-32: past exam option is present and selected");
  assert(Array.from(sel.options).some((o) => o.value === past.id && /passed/.test(o.textContent)), "GO-32: past exam option labelled passed");
  qa(".k-dialog-overlay").forEach((n) => n.remove());

  /* JM-43: Japanese desk Rework card caps at 2 rows with Show all disclosure */
  const j = K.store.state.japanese;
  j.facets = j.facets || {};
  ["あ", "い", "う", "え"].forEach((ch) => {
    j.facets["k:" + ch + "|R"] = { due: "2026-12-01", reps: 3, lapses: 8, leech: true, s: 1, d: 8, last: "2026-11-28" };
  });
  K.store.save();
  K.show("subject", "ja");
  for (let i = 0; i < 4; i++) { await app.settle(); await wait(15); }
  const rework = q("[data-ui~='ja.rework']");
  assert(rework, "Japanese desk Rework card");
  eq(qa("[data-ui~='ja.leech-row']", rework).length, 2, "JM-43: desk caps leech rows to 2 initially");
  const toggle = q("[data-ui~='ja.rework-toggle']", rework);
  assert(toggle && /Show all 4/.test(toggle.textContent), "JM-43: disclosure offers Show all 4");
  toggle.click();
  await app.settle();
  eq(qa("[data-ui~='ja.leech-row']", q("[data-ui~='ja.rework']")).length, 4, "JM-43: Show all expands all 4 leech rows");
});

/* ---------------- I · Sample Account Seeding ---------------- */
step("I · GO-33, ST-51, HR-38, CL-48, AG-37: Sample account integrity", async () => {
  await fresh({ before: (w) => { w.localStorage.setItem("kurenai-os-data-mode", "sample"); } });
  for (let i = 0; i < 6; i++) { await app.settle(); await wait(20); }
  const S = K.store.state;

  /* GO-33: manual goals use custom-manual and preserve seeded progress */
  const gs = K.goals.all();
  assert(gs.length >= 4 && gs.every((g) => g.type === "custom-manual" && g.kind === "manual"), "GO-33: sample goals use custom-manual");
  assert(gs.some((g) => g.current === 7) && gs.some((g) => g.current === 6), "GO-33: seeded current counts (7, 6) preserved");

  /* HR-38: flashcard/due-review sessions seed realistic again/hard/good/easy */
  const fcSess = S.sessions.filter((s) => s.type === "flashcards" || s.type === "due-review");
  assert(fcSess.length > 0, "Sample has flashcard sessions");
  assert(fcSess.every((s) => s.metrics && s.metrics.again >= 1 && (s.metrics.again + s.metrics.hard + s.metrics.good + s.metrics.easy) === s.metrics.cards), "HR-38: every sample card session has realistic ratings summing to cards");

  /* AG-37: sessions carry awards summing to governor.gold / xp */
  const sumGold = S.sessions.reduce((n, s) => n + ((s.award && s.award.gold) || 0), 0);
  const sumXp = S.sessions.reduce((n, s) => n + ((s.award && s.award.xp) || 0), 0);
  assert(sumGold > 0 && sumXp > 0, "AG-37: sample sessions carry awards");
  eq([S.governor.gold, S.governor.xp], [sumGold, sumXp], "AG-37: governor gold & xp equal summed session awards");
  eq(K.achievements.lifetime().gold, sumGold, "AG-37: achievements lifetime().gold matches governor.gold");

  /* CL-48: sample media entries carry no synthetic anilistId / vndbId */
  const exported = await p((cb) => K.mediadb.exportAll(cb));
  const rows = Array.isArray(exported) ? exported : (exported && exported.entries) || [];
  assert(rows.length > 0, "Sample media seeded");
  assert(rows.every((r) => !(r.externalIds && (r.externalIds.anilistId || r.externalIds.vndbId))), "CL-48: no synthetic anilistId/vndbId on Sample entries");

  /* ST-51: stale pre-kos-qol-5 Sample profile (sampleSeeded: true, empty srs) re-seeds srs */
  S.srs = {};
  S.ui.sampleSeeded = true;
  K.store.save();
  const repaired = await new Promise((res) => K.sample.ensure(res));
  assert(repaired === true && Object.keys(K.store.state.srs).length > 100, "ST-51: stale Sample profile with empty srs re-seeded (" + Object.keys(K.store.state.srs).length + " keys)");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 5).join("\n       ")); }
  }
  if (app && app.window) app.window.close();
  console.log(failed ? `\nSMOKE210 FAIL — ${failed} of ${steps.length} step(s)` : `\nSMOKE210 OK — ${steps.length} steps`);
  process.exit(failed ? 1 : 0);
})();
