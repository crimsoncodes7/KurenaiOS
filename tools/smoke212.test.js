/* Kurenai OS — smoke212.test.js
   December audit, Phase 3 Wave 4b (N4b — final 25 C2-disjoint P3s across
   3-way split: Coordinator + 2 Hydrogen workers).

     A · budget/lint   boot JS <= 5,370,002 B (and <= 5,369,778 B net <= 0 B),
                       gen_lazy_index --check, card_lint --check, run_smoke
                       discovers smoke212.
     B · home/reports  ST-90 (Home Cards learnt counts real flashcards via
                       KOS.srs.allCards), AP-26 (reportcard._k shared with
                       reports.js), HR-34 (phone title bar non-empty on report
                       & overview routes + no duplicate HOME kicker), HR-36
                       (peakShare < 50 & 1 day says busiest hour, not Most),
                       HR-37 (Home Week's plan foot splits behind vs this week),
                       HR-39 (month compare new says 'new this month', not prev
                       month), HR-42 (.k-rp-cmp overflow/ellipsis at 820 px).
     C · shell/notify  SH-46 (hold-Cmd Anywhere adds ⌘Z & ⌘[/⌘] + per-page
                       This page group + KOS.desk.keys API), AA-35 (native
                       requestPermission once-guard + Scheduled denied state),
                       MI-25 (today Mind review item opens #/mind/cards),
                       MI-26 (3-check Mind lesson shows 4-slot 'All three done'
                       matching leafPercent).
     D · productivity  PR-50 (.k-check input flex:none), PR-51 (Shift plan
                       anchored summary capitalised + 'and' join), SY-32 (Shift
                       Step 2 refreshes preview on remote pacing change + stale
                       notice).
     E · money/goals   MG-53 ('Pay due today' on day 0), MG-65 (phone import
                       preview date on row 1, raw ▾ inline beside merchant),
                       GO-36 ('about one a day' + formatted/masked money pace),
                       GO-37 (Goals hero excludes 'early' from on track now),
                       SC-45 (gov-gold kind+num options, read-only item target,
                       formatted gold figures).
     F · col/cr/asst   CL-47 (Spotlight hero <=700px min-inline-size:max-content),
                       CL-49 (Mark purchased dialog/toast/announce use formatShown
                       + mention Money › Collection), CL-51 (invalid watch-link
                       preserves prior URL and blocks Save), CR-44 (project
                       milestone wraps <=560px), AA-36 (perm select widened +
                       end padding), AA-37 (user-facing tool blurbs for every tool, no LLM
                       prompt copy).

   Run: node tools/smoke212.test.js */
"use strict";
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { boot } = require("./lib/app-harness");

const ROOT = path.resolve(__dirname, "..");
const BOOT_CAP = 5370002;
const N4A_BOOT = 5369778;
const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(cond, msg) { if (!cond) throw new Error(msg); }
function eq(a, b, msg) {
  if (JSON.stringify(a) !== JSON.stringify(b)) {
    throw new Error(msg + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b));
  }
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const p = (fn) => new Promise((res, rej) => fn((err, out) => (err ? rej(err) : res(out))));

/* ================= A · budget & lint ================= */
step("A · boot JS <= 5,369,778 B (<= 5,370,002 B cap), lazy index, card lint, run_smoke", async () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const held = new Set();
  for (const m of html.matchAll(/<template data-lazy="[^"]+">([\s\S]*?)<\/template>/g)) {
    for (const x of m[1].matchAll(/src="([^"]+)"/g)) held.add(x[1]);
  }
  const bootBytes = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)]
    .map((m) => m[1])
    .filter((s) => !/^https?:/.test(s) && s !== "js/env.local.js" && !held.has(s))
    .reduce((n, s) => n + fs.statSync(path.join(ROOT, s)).size, 0);
  assert(bootBytes <= BOOT_CAP, "boot JS exceeded smoke205 cap " + BOOT_CAP + ": " + bootBytes);
  assert(bootBytes <= N4A_BOOT, "boot JS grew above N4a baseline " + N4A_BOOT + ": " + bootBytes);

  for (const cmd of [["tools/gen_lazy_index.mjs", "--check"], ["tools/card_lint.mjs", "--check"]]) {
    const r = spawnSync(process.execPath, cmd, { cwd: ROOT, encoding: "utf8" });
    assert(r.status === 0, cmd.join(" ") + " failed: " + (r.stderr || r.stdout));
  }
  const suites = fs.readdirSync(path.join(ROOT, "tools")).filter((f) => /^smoke\d*\.test\.js$/.test(f));
  assert(suites.includes("smoke212.test.js"), "smoke212.test.js must be discovered");
});

/* ================= B · Home & Reports ================= */
step("B · ST-90, AP-26, HR-34, HR-36, HR-37, HR-39, HR-42", async () => {
  const app = await boot({ clock: "2026-11-05T12:00:00", before: (w) => {
    const origMM = w.matchMedia;
    w.matchMedia = (q) => {
      if (/max-width:\s*700px/.test(q)) {
        return { matches: true, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} };
      }
      return origMM ? origMM.call(w, q) : { matches: false, media: q, addEventListener() {}, removeEventListener() {} };
    };
  } });
  const K = app.KOS, doc = app.document;
  await app.settle();

  /* ST-90: Home Cards learnt counts real flashcards only, skipping q:/e:/x: and orphans */
  const realCard = K.srs.allCards()[0];
  assert(realCard && realCard.key, "ST-90: at least one real flashcard exists");
  K.store.state.srs = {};
  K.store.state.srs[realCard.key] = { due: "2026-11-10", ivl: 5, reps: 2, lapses: 0 };
  K.store.state.srs["q:code:1.1:0"] = { due: "2026-11-10", ivl: 5, reps: 3, lapses: 0 };
  K.store.state.srs["compsci:9.9.9.9:0"] = { due: "2026-11-10", ivl: 5, reps: 5, lapses: 0 };
  K.store.save();
  K.show("home");
  await app.settle();
  const cardFact = [...doc.querySelectorAll("[data-ui~='home.fact']")].find((n) => /Cards/.test(n.textContent));
  assert(cardFact && /Cards · 1 learnt/.test(cardFact.textContent), "ST-90: expected 'Cards · 1 learnt', got: " + (cardFact && cardFact.textContent));

  /* AP-26: reportcard._k shared by reports.js with no duplicate defs */
  assert(K.reportsHomeCard && K.reportsHomeCard._k, "AP-26: KOS.reportsHomeCard._k exported");
  for (const fn of ["parse", "dm", "range", "weekOf", "mono"]) {
    assert(typeof K.reportsHomeCard._k[fn] === "function", "AP-26: _k." + fn + " missing");
    assert(K.reportsKit[fn] === K.reportsHomeCard._k[fn], "AP-26: reportsKit." + fn + " must alias reportcard._k." + fn);
  }
  const repSrc = fs.readFileSync(path.join(ROOT, "js/modules/reports.js"), "utf8");
  for (const fn of ["parse", "dm", "range", "weekOf", "mono"]) {
    assert(!new RegExp("function\\s+" + fn + "\\s*\\(").test(repSrc), "AP-26: duplicate function " + fn + " still in reports.js");
  }

  /* HR-34: phone title bar non-empty on report & overview routes, no duplicate HOME kicker */
  const W = { period: "week", id: "week:2026-10-19", start: "2026-10-19", end: "2026-10-25" };
  const facts = K.report.compute({ ledger: [], rows: [], tally: {}, reminders: [], habits: [] }, W);
  await p((cb) => K.reportStore.putReport({ id: W.id, period: "week", start: W.start, end: W.end, savedAt: Date.now(), facts, words: { mode: "template" } }, cb));
  K.show("reports");
  await app.settle(); await wait(30);
  const idxKicker = doc.querySelector("[data-ui~='reports.page'] .k-kicker");
  assert(idxKicker && !/^home$/i.test(idxKicker.textContent.trim()), "HR-34: #/reports header kicker must not duplicate 'Home', got: " + (idxKicker && idxKicker.textContent));

  K.show("reports", { period: "week", start: W.start });
  await app.settle(); await wait(30);
  const pTitle1 = doc.querySelector("[data-ui~='shell.phone-title'] h1");
  assert(pTitle1 && /Week of 19 Oct/.test(pTitle1.textContent.trim()), "HR-34: saved report phone h1 must be 'Week of 19 Oct', got: " + (pTitle1 && pTitle1.textContent));
  assert([...doc.querySelectorAll("#main h1")].every((h) => h.textContent.trim().length > 0), "HR-34: no empty h1 on saved report");

  K.show("reports", { period: "week", start: W.start, section: "study" });
  await app.settle(); await wait(30);
  const pTitle2 = doc.querySelector("[data-ui~='shell.phone-title'] h1");
  assert(pTitle2 && /^Study$/.test(pTitle2.textContent.trim()), "HR-34: overview phone h1 must be 'Study', got: " + (pTitle2 && pTitle2.textContent));

  /* HR-36: peakShare < 50 with 1 day in peak hour says busiest hour, not Most Focus */
  const spreadFacts = Object.assign({}, facts, {
    study: Object.assign({}, facts.study, { mins: 156, sessions: 6, days: 6, of: 7, bySubject: { compsci: 156 } }),
    focus: { blocks: 6, peakHour: 1, peakShare: 24, longest: 38, heatFrom: 0, heat: [[0, 38], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0]] }
  });
  const spreadW = K.reportWords.template(spreadFacts);
  assert(/Your busiest Focus hour was 01:00/.test(spreadW.narrative) && !/Most Focus came around/.test(spreadW.narrative),
    "HR-36: 24% 1-day peak must say busiest hour, got: " + spreadW.narrative);
  const majFacts = Object.assign({}, spreadFacts, { focus: Object.assign({}, spreadFacts.focus, { peakShare: 55 }) });
  assert(/Most Focus came around 01:00/.test(K.reportWords.template(majFacts).narrative), "HR-36: >=50% peak keeps 'Most Focus came around'");

  /* HR-39: month compare 'new' says 'new this month', not previous month name */
  eq(K.reportWords.compare(2, 0, "Oct"), { dir: "new", text: "new this month" }, "HR-39: month new chip says 'new this month'");
  eq(K.reportWords.compare(2, 0, "last wk"), { dir: "new", text: "new this wk" }, "HR-39: week new chip stays 'new this wk'");

  /* HR-37: Home Week's plan card puts this week's rows first and the earlier ones behind one link, with no count (471) */
  const keepP = K.store.state.pacing.entries.slice();
  const baseRows = [];
  for (let i = 0; i < 7; i++) baseRows.push({ id: "c" + i, source: "personal", subject: "compsci", wb: "2026-10-12", title: "Carried " + i, refs: [], done: false });
  for (let i = 0; i < 4; i++) baseRows.push({ id: "w" + i, source: "personal", subject: "compsci", wb: "2026-11-02", title: "ThisWk " + i, refs: [], done: false });
  K.store.state.pacing.entries = baseRows;
  const pc = K.pacingHomeCard();
  K.store.state.pacing.entries = keepP;
  const rowsNow = [...pc.querySelectorAll(".k-plan-title-t")].map((n) => n.textContent);
  eq(rowsNow, ["ThisWk 0", "ThisWk 1", "ThisWk 2", "ThisWk 3"], "HR-37: this week's four rows, none of the carried ones among them");
  assert(pc.querySelector("[data-ui~='pace.catch-up']") && !/behind|\b7\b/.test(pc.textContent), "HR-37: the seven earlier rows are one link with no count, got: " + pc.textContent);

  /* HR-42: a tile's .k-rp-cmp is capped at the tile and wraps inside it (kos-qol-14's rule, never an ellipsis) */
  const repCss = fs.readFileSync(path.join(ROOT, "css/views/reports.css"), "utf8");
  const tileCmp = (repCss.match(/\.k-rp-tile\s*>\s*\.k-rp-cmp\s*\{([^}]*)\}/) || [])[1] || "";
  assert(/max-inline-size:\s*100%/.test(tileCmp) && /white-space:\s*normal/.test(tileCmp) && /flex-wrap:\s*wrap/.test(tileCmp), "HR-42: .k-rp-tile > .k-rp-cmp must cap at 100% and wrap");
  assert(/\.k-rp-cmp\s*\{[^}]*display:\s*inline-flex/.test(repCss), "HR-42: .k-rp-cmp stays inline-flex so the tile's chip can wrap");
  eq(app.errors.filter((e) => !/env\.local\.js/.test(e)), [], "Step B runtime errors");
});

/* ================= C · Shell, Notify, Mind ================= */
step("C · SH-46, AA-35, MI-25, MI-26", async () => {
  const app = await boot({ clock: "2026-11-05T12:00:00" });
  const K = app.KOS, doc = app.document, win = app.window;
  await app.settle();

  /* SH-46: Anywhere includes ⌘Z & ⌘[/⌘], per-page groups on ref/money, KOS.desk.keys works */
  K.show("ref", { subject: "compsci", ref: "4.1.1.1" });
  await app.settle();
  const refGroups = K.desk.shortcuts();
  const anyKeys = refGroups[0][1].map((x) => x[0]).join(" ");
  assert(/⌘Z/.test(anyKeys) && /⌘\[/.test(anyKeys), "SH-46: Anywhere missing ⌘Z or ⌘[: " + anyKeys);
  assert(refGroups.some((g) => g[0] === "This page"), "SH-46: ref page missing 'This page' shortcuts group");
  K.desk.keys("home", [["G", "Custom test key"]]);
  K.show("home");
  await app.settle();
  assert(K.desk.shortcuts().some((g) => g[0] === "This page" && g[1][0][0] === "G"), "SH-46: KOS.desk.keys dynamic registration failed");

  /* AA-35 (core half): requestPermission invoking both callback AND promise calls cb once */
  win.Notification = function () {};
  win.Notification.permission = "default";
  win.Notification.requestPermission = function (cb) {
    if (cb) cb("denied");
    return Promise.resolve("denied");
  };
  let reqCalls = 0;
  K.notify.native.request(() => { reqCalls++; });
  await wait(20);
  eq(reqCalls, 1, "AA-35: requestPermission callback+promise must invoke cb exactly once");

  /* AA-35 (UI half): Assistant > Scheduled hides button when permission is denied */
  win.Notification.permission = "denied";
  K.show("assistant", { tab: "scheduled" });
  await app.settle();
  const alertBox = doc.querySelector("[data-ui~='asst.schedule-alerts']");
  assert(alertBox && /Blocked in this browser's settings/.test(alertBox.textContent), "AA-35: Scheduled should say blocked: " + (alertBox && alertBox.textContent));
  assert(!alertBox.querySelector("button"), "AA-35: Scheduled must not render active alert button when denied");

  /* MI-25: Today Mind review item routes to #/mind/cards even when Daily 15 is done */
  const today = K.srs.todayISO();
  const f11 = K.mind.lesson("F1.1");
  const cid = f11.concepts[0];
  const cardKey = K.mind.cardKeys(cid)[0];
  K.mind.peek().cards[cardKey] = { due: today, ivl: 1, reps: 1, lapses: 0, g: 3 };
  K.store.state.ui.mind = { daily: { day: today, doneAt: Date.now() } };
  K.store.save();
  const built = K.today.build();
  const mindSpace = (built.spaces || []).find((s) => s.sid === "mind");
  const mindRev = mindSpace && mindSpace.review;
  assert(mindRev && typeof mindRev.go === "function", "MI-25: Mind review item missing in today.build()");
  mindRev.go();
  await app.settle();
  assert(/#\/mind\/cards/.test(win.location.hash), "MI-25: Mind review go() must open #/mind/cards, got hash: " + win.location.hash);

  /* MI-26: 3-check Mind lesson (F1.5, no written prompt) shows 4-slot count matching leafPercent */
  const f15 = K.mind.lesson("F1.5");
  assert(f15 && !K.mind.hasPrompt("F1.5"), "MI-26: F1.5 should be a no-prompt Mind lesson");
  const pages15 = K.mind.pages("F1.5");
  const lrec = K.store.state.mind.lessons["F1.5"] = { pages: {}, check: {} };
  pages15.forEach((_, i) => { lrec.pages[i] = true; });
  K.mind.checkItems("F1.5").forEach((_, i) => { lrec.check[i] = { ok: true }; });
  K.mind.syncChecks("F1.5");
  K.show("ref", { subject: "mind", ref: "F1.5" });
  await app.settle();
  const statusEl = doc.querySelector("[data-ui~='mind.status']");
  assert(statusEl && /2 of 4 checks/.test(statusEl.textContent) && /50%/.test(statusEl.textContent),
    "MI-26: expected '2 of 4 checks' with '50%', got: " + (statusEl && statusEl.textContent));
  assert(/All three done/.test(statusEl.textContent), "MI-26: 4th 'All three done' row missing");
  eq(app.errors.filter((e) => !/env\.local\.js/.test(e)), [], "Step C runtime errors");
});

/* ================= D · Productivity ================= */
step("D · PR-50, PR-51, SY-32", async () => {
  /* PR-50: .k-check input flex: none */
  const compCss = fs.readFileSync(path.join(ROOT, "css/components.css"), "utf8");
  assert(/\.k-check\s+input\s*\{[^}]*flex:\s*none/.test(compCss), "PR-50: .k-check input missing flex: none");

  const app = await boot({ clock: "2026-11-05T12:00:00" });
  const K = app.KOS, doc = app.document;
  await app.settle();

  K.show("pacing");
  await app.settle();
  const shiftBtn = doc.querySelector("[data-ui~='pace.shift']");
  assert(shiftBtn, "PR-51/SY-32: Shift plan button missing");
  /* SY-32: count the KOS.changes listeners the dialog adds and lets go */
  const realOn = K.changes.on;
  let liveSubs = 0;
  K.changes.on = function (fn) {
    const off = realOn.call(K.changes, fn); liveSubs++; let done = false;
    return function () { if (!done) { done = true; liveSubs--; } return off(); };
  };
  shiftBtn.click();
  await app.settle();

  /* PR-51: pick 'Both' -> capitalised anchored sentence with 'and' join */
  const bothBtn = [...doc.querySelectorAll("[data-ui~='pace.dlg'] button")].find((b) => /^Both$/i.test(b.textContent.trim()));
  assert(bothBtn, "PR-51: 'Both' register button missing");
  bothBtn.click();
  await app.settle();
  const sumEl = doc.querySelector("[data-ui~='pace.shift-preview']");
  assert(sumEl && /Ticked rows and exam-planner rows stay anchored\./.test(sumEl.textContent),
    "PR-51: expected capitalised 'Ticked rows and exam-planner rows stay anchored.', got: " + (sumEl && sumEl.textContent));

  /* SY-32: advance to Step 2 preview, mutate pacing remotely, verify preview updates + stale notice */
  const nextBtn = doc.querySelector("[data-ui~='pace.shift-next']");
  assert(nextBtn && !nextBtn.disabled, "SY-32: Preview button should be enabled");
  nextBtn.click();
  await app.settle();
  const goBtn = doc.querySelector("[data-ui~='pace.shift-go']");
  const m1 = goBtn.textContent.match(/(\d+)/);
  assert(m1, "SY-32: initial confirm count missing: " + goBtn.textContent);
  const beforeCount = Number(m1[1]);

  K.store.state.pacing.entries.push({ id: "remote-sy32", source: "personal", subject: "compsci", wb: "2026-11-09", title: "Remote sync row", refs: [], done: false });
  K.changes.note(["pacing"], { source: "device" });
  await app.settle();
  const staleEl = doc.querySelector("[data-ui~='pace.shift-stale']");
  assert(staleEl && /The plan changed on another device — preview updated\./.test(staleEl.textContent),
    "SY-32: stale preview notice missing: " + (staleEl && staleEl.textContent));
  const afterCount = Number(goBtn.textContent.match(/(\d+)/)[1]);
  eq(afterCount, beforeCount + 1, "SY-32: confirm button count should increment to match updated live preview");
  assert(liveSubs === 1, "SY-32: the open dialog listens to KOS.changes once, got " + liveSubs);
  doc.dispatchEvent(new app.window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  await app.settle();
  assert(!doc.querySelector("[data-ui~='pace.dlg']"), "SY-32: Escape closes Shift plan");
  eq(liveSubs, 0, "SY-32: closing Shift plan leaves no KOS.changes listener behind");
  K.changes.on = realOn;
  eq(app.errors.filter((e) => !/env\.local\.js/.test(e)), [], "Step D runtime errors");
});

/* ================= E · Money & Goals ================= */
step("E · MG-53, MG-65, GO-36, GO-37, SC-45", async () => {
  const app = await boot({ clock: "2026-11-27T12:00:00" });
  const K = app.KOS, doc = app.document, win = app.window;
  await app.settle();

  /* MG-53: recurring income due today shows 'Pay due today', not 'in 0 days' */
  K.money.addRule({ name: "Student Finance", kind: "in", amount: 50000, freq: "monthly", anchor: "2026-11-27", day: 27, cat: "income" });
  K.show("money");
  await app.settle(); await wait(30);
  const mainTxt = doc.getElementById("main").textContent;
  assert(/Pay due today/.test(mainTxt) && !/in 0 days/.test(mainTxt), "MG-53: expected 'Pay due today', got: " + mainTxt.slice(0, 400));

  /* MG-65: phone CSS grid-template-areas "d a" "m m" "c b" + rawBtn flex:none and inline after <b> */
  const monCss = fs.readFileSync(path.join(ROOT, "css/views/money.css"), "utf8");
  assert(/grid-template-areas:\s*"d a"\s*"m m"\s*"c b"/.test(monCss), "MG-65: phone grid-template-areas missing");
  assert(/\.k-mn-pm\s*>\s*\.k-mn-rawbtn\s*\{\s*flex:\s*none/.test(monCss), "MG-65: .k-mn-rawbtn flex:none missing");
  const impSrc = fs.readFileSync(path.join(ROOT, "js/modules/moneyimp.js"), "utf8");
  assert(/class:\s*"k-mn-pm"\s*\},\s*\[\s*\n\s*el\("b",[^\n]+\n\s*rawBtn,/.test(impSrc), "MG-65: rawBtn must sit immediately after <b> inside .k-mn-pm");

  /* GO-37: Goals hero excludes 'early' goals from 'on track now' */
  K.store.state.goals.items = [];
  K.goals.add({ type: "study-hours", title: "Early goal", target: 10, startDate: "2026-11-27", deadline: "2026-12-31" });
  K.goals.add({ type: "study-hours", title: "On track goal", target: 2, startDate: "2026-11-20", deadline: "2026-11-30" });
  K.store.state.sessions.push({ id: "s-go37", type: "focus", date: "2026-11-22", ts: Date.now() - 864e5 * 5, subject: "compsci", dur: 5400, metrics: { complete: true } });
  K.store.save();
  K.show("goals");
  await app.settle(); await wait(40);
  const heroTxt = (doc.querySelector("[data-ui~='goals.hero']") || doc.getElementById("main")).textContent;
  assert(/1\s*on track/.test(heroTxt) && !/2\s*on track/.test(heroTxt), "GO-37: expected 1 on track (excluding early), got: " + heroTxt.slice(0, 300));

  /* GO-36 & SC-45: open Goal editor for weekly routine (1-day singular), money goal (formatted/masked), and gov-gold */
  const newBtn = [...doc.querySelectorAll("#main button")].find((b) => /New goal/i.test(b.textContent));
  assert(newBtn, "GO-36/SC-45: New goal button missing");
  newBtn.click();
  await app.settle();

  /* Pick gov-gold */
  const goldPick = [...doc.querySelectorAll("[data-ui~='ui.dialog'] button")].find((b) => /Save gold/i.test(b.textContent));
  assert(goldPick, "SC-45: 'Save gold' type button missing");
  goldPick.click();
  await app.settle();
  const shopSel = doc.querySelector("[data-ui~='goal.shop-item']");
  assert(shopSel, "SC-45: shop item select missing");
  const itemOpt = [...shopSel.options].find((o) => o.value && /·.*·.*gold/.test(o.textContent));
  assert(itemOpt, "SC-45: shop item option must show kind and formatted gold price: " + [...shopSel.options].slice(0, 4).map((o) => o.textContent).join(" | "));
  shopSel.value = itemOpt.value;
  shopSel.dispatchEvent(new win.Event("change", { bubbles: true }));
  await app.settle();
  const follows = doc.querySelector("[data-ui~='goal.target-follows']");
  assert(follows && /follows item price/.test(follows.textContent), "SC-45: selecting shop item must replace target stepper with read-only price");
  const chosenItem = K.governor.item(itemOpt.value);
  const saveGoalBtn = doc.querySelector("[data-ui~='goal.save']");
  assert(saveGoalBtn, "SC-45: Save button missing in goal dialog");
  saveGoalBtn.click();
  await app.settle();
  const savedGold = K.goals.all().find((x) => x.type === "gov-gold" && x.params && x.params.item === itemOpt.value);
  assert(savedGold && savedGold.target === chosenItem.price, "SC-45: saved gold goal target must equal item price");

  /* GO-36: check 1-day singular & money goal formatted rate (and masked when hidden) */
  K.goals.add({ type: "study-hours", title: "Weekly 5", target: 5, repeat: "week", startDate: "2026-11-27" });
  K.goals.add({ type: "money-save", title: "Save pot", target: 600, startDate: "2026-11-27", deadline: "2027-03-01" });
  const g5 = K.goals.all().find((x) => x.title === "Weekly 5");
  K.goalEditor(g5);
  await app.settle();
  const dlgTxt1 = doc.querySelector("[data-ui~='ui.dialog']").textContent;
  assert(/about one a day/.test(dlgTxt1) && !/every 1 days/.test(dlgTxt1), "GO-36: 5/week must say 'about one a day', got: " + dlgTxt1);
  doc.querySelector("[data-ui~='ui.dialog'] button").click();
  await app.settle();

  const gm = K.goals.all().find((x) => x.title === "Save pot");
  K.money.setHidden(false);
  K.goalEditor(gm);
  await app.settle();
  const dlgMoneyShow = doc.querySelector("[data-ui~='ui.dialog']").textContent;
  assert(/£\d+\.\d{2} a day/.test(dlgMoneyShow), "GO-36: money goal pace must include £ formatting, got: " + dlgMoneyShow);
  doc.querySelector("[data-ui~='ui.dialog'] button").click();
  await app.settle();

  K.money.setHidden(true);
  K.goalEditor(gm);
  await app.settle();
  const dlgMoneyHide = doc.querySelector("[data-ui~='ui.dialog']").textContent;
  assert(!/£\d/.test(dlgMoneyHide), "GO-36: money goal pace must mask amounts when Hide amounts is on, got: " + dlgMoneyHide);
  doc.querySelector("[data-ui~='ui.dialog'] button").click();
  await app.settle();
  K.money.setHidden(false);
  eq(app.errors.filter((e) => !/env\.local\.js/.test(e)), [], "Step E runtime errors");
});

/* ================= F · Collection, Creatives, Assistant ================= */
step("F · CL-47, CL-49, CL-51, CR-44, AA-36, AA-37", async () => {
  /* CSS checks: CL-47, CR-44, AA-36 */
  const colCss = fs.readFileSync(path.join(ROOT, "css/views/collection.css"), "utf8");
  assert(/\.k-vhero-actions\s*>\s*\.k-btn:not\(\.k-vhero-more\)\s*\{[^}]*min-inline-size:\s*max-content/.test(colCss), "CL-47: collection hero button min-inline-size:max-content missing");
  const crCss = fs.readFileSync(path.join(ROOT, "css/views/creatives.css"), "utf8");
  assert(/\.k-cr-milestones\s*>\s*li\s*\{[^}]*flex-wrap:\s*wrap/.test(crCss) && /\.k-cr-ms-t\s*\{\s*flex:\s*1 1 100%/.test(crCss), "CR-44: creatives milestone mobile wrap missing");
  const asstCss = fs.readFileSync(path.join(ROOT, "css/views/assistant.css"), "utf8");
  assert(/--asst-perm-sel-w:\s*14\.5rem/.test(asstCss) && /\.k-asst-perm\s+\.k-input\s*\{[^}]*padding-inline-end:\s*var\(--sp-28\)/.test(asstCss), "AA-36: assistant perm select width/padding missing");

  const app = await boot({ clock: "2026-11-27T12:00:00" });
  const K = app.KOS, doc = app.document, win = app.window;
  await app.settle();

  /* CL-49: Mark purchased hides price when Hide amounts is on and mentions Money › Collection */
  K.money.setHidden(true);
  K.wishlist.add({ title: "Hollow Knight", module: "games", price: 1250 });
  K.show("wishlist");
  await app.settle(); await wait(30);
  const buyBtn = [...doc.querySelectorAll("#main button")].find((b) => /Mark purchased/i.test(b.textContent));
  assert(buyBtn, "CL-49: Mark purchased button missing");
  buyBtn.click();
  await app.settle();
  const dlg = doc.querySelector("[data-ui~='ui.dialog']");
  assert(dlg && !/£12\.50/.test(dlg.textContent), "CL-49: Mark purchased dialog leaked £12.50 with Hide amounts on");
  const confirmBuy = [...dlg.querySelectorAll("button")].find((b) => /Mark purchased|Confirm/i.test(b.textContent) && !/Cancel/i.test(b.textContent));
  assert(confirmBuy, "CL-49: confirm button missing in Mark purchased dialog");
  confirmBuy.click();
  await app.settle(); await wait(60);
  const toastTxt = (doc.getElementById("toast") || {}).textContent || "";
  assert(/to Money › Collection/.test(toastTxt) && !/£12\.50/.test(toastTxt) && /Undo/.test(toastTxt),
    "CL-49: toast must mask price, mention Money › Collection, and keep Undo; got: " + toastTxt);
  K.money.setHidden(false);

  /* CL-51: invalid watch-link edit keeps prior watchUrl and blocks Save */
  const origUrl = "https://www.crunchyroll.com/series/GXYZ";
  const putRes = await p((cb) => K.mediadb.put({ module: "anime", title: "CL51 Anime", status: "watching", watchUrl: origUrl, watchLabel: "Crunchyroll" }, cb));
  const animeId = typeof putRes === "object" ? putRes.id : putRes;
  K.show("anime");
  await app.settle(); await wait(40);
  const row = await p((cb) => K.mediadb.get(animeId, cb));
  K.mediaEditors.anime(row, () => {});
  await app.settle();
  const watchIn = doc.querySelector("[data-ui~='vault.watch-field'] input[type='url'], [data-ui~='vault.watch-field'] input");
  assert(watchIn, "CL-51: watch-link input missing");
  watchIn.value = "crunchyroll/series/x";
  watchIn.dispatchEvent(new win.Event("input", { bubbles: true }));
  await app.settle();
  const saveEdBtn = doc.querySelector("[data-ui~='vault.save-actions'] button[data-intent='primary']");
  assert(saveEdBtn, "CL-51: editor Save button missing");
  saveEdBtn.click();
  await app.settle();
  assert(doc.querySelector("[data-ui~='ui.dialog']"), "CL-51: dialog must stay open when watch URL is invalid");
  assert(/Check the link address/.test(doc.getElementById("toast").textContent), "CL-51: invalid watch-link toast missing");
  const afterBad = await p((cb) => K.mediadb.get(animeId, cb));
  eq(afterBad.watchUrl, origUrl, "CL-51: prior watchUrl must be preserved when invalid edit is blocked");
  doc.querySelector("[data-ui~='vault.save-actions'] button:not([data-intent='primary'])").click();
  await app.settle();

  /* AA-37: Permissions renders user-facing tool blurbs, never raw LLM prompt instructions */
  K.show("assistant", { tab: "permissions" });
  await app.settle();
  const permDescs = [...doc.querySelectorAll("[data-ui~='asst.perm-row'] .k-asst-perm-d")].map((n) => n.textContent.trim());
  assert(permDescs.length >= 40, "AA-37: expected >=40 permission tool rows, got " + permDescs.length);
  const badDesc = permDescs.find((t) => /Call this BEFORE|the user's|studyTargets|same as the user clicking/i.test(t));
  assert(!badDesc, "AA-37: raw LLM prompt leaked into Permissions UI: " + badDesc);
  /* AA-37 (Carbon): every tool the Assistant has gets its own blurb, never the generic fallback */
  const toolNames = K.ai.tools.list().map((t) => t.name).sort();
  const rowsByName = new Map([...doc.querySelectorAll("[data-ui~='asst.perm-row']")].map((r) => [r.querySelector("[data-ui~='asst.technical-id']").textContent.trim(), r]));
  eq(toolNames.filter((n) => !rowsByName.has(n)), [], "AA-37: every tool has a Permissions row");
  const generic = toolNames.filter((n) => /Assistant action in /.test(rowsByName.get(n).textContent));
  eq(generic, [], "AA-37: tools still on the generic 'Assistant action in …' blurb");
  assert(toolNames.length >= 188, "AA-37: expected all 188 tools, got " + toolNames.length);
  eq(app.errors.filter((e) => !/env\.local\.js/.test(e)), [], "Step F runtime errors");
});

(async () => {
  let fails = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok  " + name); }
    catch (e) { fails++; console.log("FAIL  " + name + "\n      " + (e && (e.stack || e.message))); }
  }
  console.log(fails ? "\nSMOKE212: " + fails + " failure(s)" : "\nSMOKE212 OK — " + steps.length + " steps");
  process.exit(fails ? 1 : 0);
})();
