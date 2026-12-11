/* Kurenai OS — smoke218.test.js
   December audit, final batch, group B (final/b): Money, Japanese, Mind
   and Code findings, each pinned to its id.

     A · MG-45   Overview's late-income card names the rule as written
                 ("Job pay has not arrived yet"), never "the job pay pay"
     B · money polish 1  the import preview's "Always put … in …?" is not
                 offered on a row a rule already places (a recurring
                 payment's match or a payee rule), and still is on a free row
     C · money polish 2  a month with no entry shows no "£0.00" as spent:
                 "Nothing spent yet", no Out row and no "0 days so far"
                 (invariant 77)
     D · MG-59  November's Money P3s: Transactions search finds a
                category's name and an amount (MG-35); a closed pot is listed
                with Reopen (MG-36); a new amount on a rule with payments
                behind it asks From when? and records a price rise, or
                corrects it Always (MG-42); an exported cell a spreadsheet
                would run starts with ' and reads back whole (MG-44); the
                Year view counts the pots money went into (MG-41)
     E · MG-66  cross-app search has a Money group: a pot, a recurring
                rule and a merchant by name, each opening its Money page, no
                figure in any result (Hide amounts on or off), no single
                entry by its note; Money's sub-pages (Imports) are pages
     F · JM-48  one immersion reader (KOS.ja.input: the old tally and
                Focus's immersion sessions) feeds the desk, the Immersion
                badge (released, re-measured by a Focus session) and planDay
                (Input runs in the app: in the total and the Today bar, its
                Start opens Focus when nothing else is left); About to Study
                suggests "Start watching in Japanese" for a Watching session
     G · MI-23  the Daily 15's review set is capped at 15 for the SET: with
                21 cards due, rating 5 and remounting the run (a reload, a
                redraw) leaves 10, never 15 more
     H · MI-90  Mind's card deck counts a card a lesson introduced (never
                rated) as new, not learnt: the deck line reads "4 new",
                never "4 due · 4 learnt"
     I · CO-41  a Check timeout card prints the stop's own words with the
                case ("Stopped after 4 seconds in case 1.", the step budget's
                message likewise), never a hard-coded "2 seconds"; Code
                settings' limit is the runner's own
     J · CO-42  a Run/Check button the page holds (busy) keeps its own label
                and stays disabled while the runner says ready between cases;
                the task's Check and Run, and the capstone's Run all tests,
                hold their buttons
     K · CO-47  a lesson listing's editor knows its lesson, so the live help
                checks a unit 7+ listing with nullable on
     L · SH-90 (verify only; fixed by HR-33)  a habit ticked while HP is
                Critical returns and toasts the HP the Governor restored (the
                ledger entry's award), with '+' before gold
   MG-47 (verify only) is covered by N4b's GO-36 (goals.js, the dialog's
   line()), not touched here.
     Z · budget  boot JS at or below 5,370,002 B (smoke205), the lazy index
                 current, run_smoke finds this suite

   Run: node tools/smoke218.test.js */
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
async function fresh(opts) {
  if (app && app.window) app.window.close();
  app = await boot(Object.assign({ eager: true, clock: "2026-11-27T12:00:00" }, opts || {}));
  K = app.KOS; doc = app.document; W = app.window;
  await app.settle();
  eq(app.errors, [], "boot errors");
}
const q = (s, r) => (r || doc).querySelector(s);
const qa = (s, r) => Array.from((r || doc).querySelectorAll(s));
const text = (n) => (n ? n.textContent.replace(/\s+/g, " ").trim() : "");
async function settleN(n) { for (let i = 0; i < (n || 10); i++) await app.settle(); }
async function until(fn, n) { for (let i = 0; i < (n || 60) && !fn(); i++) await app.settle(); return fn(); }
function settled(promise) {
  return (async () => {
    let done = false, val, err;
    promise.then((v) => { done = true; val = v; }, (e) => { done = true; err = e; });
    for (let i = 0; i < 2000 && !done; i++) await app.settle();
    if (!done) throw new Error("a promise never settled");
    if (err) throw err;
    return val;
  })();
}
const mcb = (fn) => settled(new Promise((res, rej) => fn((e, v) => e ? rej(e) : res(v))));
async function mwipe() {
  await mcb((c) => K.money.importAll({ tx: [], del: [] }, c));
  K.store.state.money = K.money.normalise({});
  K.store.save();
  K.ui.closeDialogs();
}

step("boot", async () => { await fresh(); });

/* ---------------- A · MG-45 ---------------- */
step("A · MG-45: the late-income card names the rule as written", async () => {
  const M = K.money;
  await mwipe();
  M.addRule({ name: "Job pay", kind: "in", cat: "job", amount: 50, start: "2026-11-14", every: { n: 2, unit: "week" } });
  K.store.save();
  K.show("money"); await settleN(20);
  const late = q("[data-ui~='money.late']");
  assert(late, "the late card");
  assert(/Job pay has not arrived yet/.test(text(late)), "the rule's own name: " + text(late));
  assert(!/pay pay/i.test(text(late)), "never 'pay pay'");
  eq(app.errors, [], "errors");
});

/* ---------------- B · polish 1 ---------------- */
step("B · polish: no 'Always put … in …?' on a row a rule already places", async () => {
  const M = K.money;
  await mwipe();
  M.addRule({ name: "Phone", kind: "out", cat: "bills", payee: "Vodafone", amount: 10, start: "2026-11-05", every: { n: 1, unit: "month" } });
  M.learnPayee("Greggs", "food");
  K.store.save();
  const csv = "Date,Description,Amount\n05/11/2026,VODAFONE LTD,-10.00\n06/11/2026,GREGGS,-3.10\n07/11/2026,BOBS BIKE SHED,-12.00\n";
  K.show("money", "transactions"); await settleN();
  K.moneyUI.importDialog({ file: new W.File([csv], "b.csv", { type: "text/plain" }) });
  await until(() => q('[data-ui="money.import-preview"]'));
  q('[data-ui="money.import-preview"]').click();
  await until(() => q('[data-ui="money.import-go"]'));
  const rowOf = (name) => qa('[data-ui="money.import-row"]').find((r) => text(q(".k-mn-pm > b", r)) === name);
  const pick = async (name, cat) => {
    const sel = q('[data-ui="money.import-cat"]', rowOf(name));
    sel.value = cat; sel.dispatchEvent(new W.Event("change")); await settleN(3);
  };
  assert(q('[data-ui="money.import-match"]', rowOf("Vodafone")), "Vodafone pays the Phone rule");
  await pick("Vodafone", "subscriptions");
  assert(!q('[data-ui="money.import-learn"]'), "a recurring payment's row is not offered a payee rule");
  await pick("Greggs", "other");
  assert(!q('[data-ui="money.import-learn"]'), "a row a payee rule placed is not offered another");
  await pick("Bobs Bike Shed", "transport");
  assert(/Always put Bobs Bike Shed in Transport\?/.test(text(q('[data-ui="money.import-learn"]'))), "a free row still is");
  K.ui.closeDialogs(); await settleN();
  eq(app.errors, [], "errors");
});

/* ---------------- C · polish 2 ---------------- */
step("C · polish: a month with no entry shows nothing spent, not £0.00", async () => {
  const M = K.money;
  await mwipe();
  await mcb((c) => M.addTx({ kind: "out", minor: 450, date: "2026-10-12", payee: "Greggs", cat: "food" }, c));
  K.show("money"); await settleN(20);
  const hero = q("[data-ui~='money.hero']");
  assert(hero, "the Overview's hero");
  assert(!q("[data-ui~='money.spent']", hero), "no spent figure");
  assert(q("[data-ui~='money.spent-none']", hero) && /Nothing spent yet/.test(text(hero)), "it says nothing was spent: " + text(hero));
  assert(!/£0\.00/.test(text(hero)), "no £0.00 anywhere in the hero: " + text(hero));
  assert(!/0 days so far/.test(text(hero)), "no '0 days so far'");
  /* a month with an entry still leads with what was spent */
  await mcb((c) => M.addTx({ kind: "out", minor: 600, date: "2026-11-21", payee: "Stagecoach", cat: "transport" }, c));
  K.show("money"); await settleN(20);
  assert(/£6\.00/.test(text(q("[data-ui~='money.spent']"))), "£6.00 spent");
  eq(app.errors, [], "errors");
});

/* ---------------- D · MG-59 ---------------- */
step("D1 · MG-35: Transactions search finds a category's name and an amount", async () => {
  const M = K.money;
  await mwipe();
  await mcb((c) => M.addTx({ kind: "out", minor: 2020, date: "2026-11-20", payee: "Costa", cat: "food" }, c));
  await mcb((c) => M.addTx({ kind: "out", minor: 300, date: "2026-11-21", payee: "Stagecoach", cat: "transport" }, c));
  await mcb((c) => M.addTx({ kind: "out", minor: 1500, date: "2026-11-22", payee: "Card shop", cat: "gifts" }, c));
  const find = async (search) => (await new Promise((res) => M.list({ search: search }, (e, rows) => res(rows || [])))).map((t) => t.payee);
  eq(await settled(find("Transport")), ["Stagecoach"], "by category");
  eq(await settled(find("gifts")), ["Card shop"], "by category, any case");
  eq(await settled(find("20.20")), ["Costa"], "by amount");
  const tot = await mcb((c) => M.listTotals({ search: "Transport" }, c));
  eq(tot.count, 1, "This view's totals agree");
  eq(app.errors, [], "errors");
});
step("D2 · MG-36: a closed pot is listed and can be reopened", async () => {
  const M = K.money;
  await mwipe();
  const keep = M.addPot({ name: "Emergency" }), shut = M.addPot({ name: "Laptop" });
  K.store.save();
  await mcb((c) => M.addTx({ kind: "transfer", minor: 2000, date: "2026-11-02", pot: shut.id, dir: "in", payee: "" }, c));
  M.updatePot(shut.id, { archived: true });
  K.show("money", "pots"); await settleN(20);
  const card = q("[data-ui~='money.closed-pots']");
  assert(card && /Laptop/.test(text(card)) && /£20\.00/.test(text(card)), "the closed pot is listed with what it holds: " + text(card));
  q("[data-ui~='money.pot-reopen']", card).click(); await settleN(20);
  eq(M.pot(shut.id).archived, false, "Reopen brings it back");
  assert(!q("[data-ui~='money.closed-pots']"), "nothing closed is left");
  /* every pot closed: the card still shows */
  M.updatePot(keep.id, { archived: true }); M.updatePot(shut.id, { archived: true });
  K.show("money", "pots"); await settleN(20);
  eq(qa("[data-ui~='money.closed-pot']").length, 2, "both, on a page with no open pot");
  eq(app.errors, [], "errors");
});
step("D3 · MG-42: a new amount asks From when? — a price rise, or Always", async () => {
  const M = K.money;
  await mwipe();
  const r = M.addRule({ name: "Netflix", kind: "out", cat: "subscriptions", amount: 5.99, start: "2026-09-12", every: { n: 1, unit: "month" } });
  K.store.save();
  K.moneyUI.parts.visit.ruleEdit = r.id;
  K.show("money", "recurring"); await settleN(20);
  let ed = q("[data-ui~='money.rule-editor']");
  const amountIn = () => q("[data-ui~='money.amount-input']", q("[data-ui~='money.rule-editor']"));
  amountIn().value = "6.99"; amountIn().dispatchEvent(new W.Event("input", { bubbles: true })); await settleN(3);
  ed = q("[data-ui~='money.rule-editor']");
  assert(/From when\?/.test(text(ed)), "it asks From when?: " + text(ed));
  const from = q("input[aria-label='New amount from']", ed);
  eq(from.value, "2026-12-12", "the next payment by default");
  q("[data-ui~='money.rule-save']", ed).click(); await settleN(20);
  let got = M.rule(r.id);
  eq(got.prices, [{ from: "2026-09-12", minor: 599 }, { from: "2026-12-12", minor: 699 }], "the rise is recorded");
  eq([M.amountOn(got, "2026-11-12"), M.amountOn(got, "2026-12-12")], [599, 699], "earlier payments keep theirs");
  /* Always: a correction, every payment the new amount */
  K.moneyUI.parts.visit.ruleEdit = r.id;
  K.show("money", "recurring"); await settleN(20);
  amountIn().value = "7.49"; amountIn().dispatchEvent(new W.Event("input", { bubbles: true })); await settleN(3);
  const always = qa("button", q("[data-ui~='money.rule-editor']")).find((b) => b.textContent.trim() === "Always");
  always.click(); await settleN(3);
  assert(!q("input[aria-label='New amount from']"), "Always asks for no date");
  q("[data-ui~='money.rule-save']").click(); await settleN(20);
  got = M.rule(r.id);
  eq([got.prices, got.minor, M.amountOn(got, "2026-10-12")], [[], 749, 749], "every payment is the new amount");
  /* a new rule, or an unchanged amount, never asks */
  K.moneyUI.parts.visit.ruleEdit = r.id;
  K.show("money", "recurring"); await settleN(20);
  assert(!/From when\?/.test(text(q("[data-ui~='money.rule-editor']"))), "an unchanged amount does not ask");
  eq(app.errors, [], "errors");
});
step("D4 · MG-44: an exported formula cell is neutralised and reads back whole", async () => {
  const M = K.money;
  await mwipe();
  await mcb((c) => M.addTx({ kind: "out", minor: 100, date: "2026-11-20", payee: '=HYPERLINK("http://x")', note: "+44 7700", cat: "other" }, c));
  const csv = await mcb((c) => M.csv.export(null, null, c));
  const line = csv.split("\n")[1];
  assert(/,"'=HYPERLINK\(""http:\/\/x""\)",'\+44 7700,/.test(line), "the cells start with ': " + line);
  await mwipe();
  const parsed = M.csv.parse(csv, "kurenai.csv");
  const pv = await mcb((c) => M.csv.preview(parsed, M.csv.guess(parsed.header), {}, c));
  eq(pv.rows.map((r) => [r.payee, r.note]), [['=HYPERLINK("http://x")', "+44 7700"]], "read back as written");
  eq(app.errors, [], "errors");
});
step("D5 · MG-41: the Year view counts the pots the year's money went into", async () => {
  const M = K.money;
  await mwipe();
  const em = M.addPot({ name: "Emergency" });
  M.addPot({ name: "Laptop" });
  K.store.save();
  await mcb((c) => M.addTx({ kind: "transfer", minor: 6500, date: "2026-11-02", pot: em.id, dir: "in", payee: "" }, c));
  K.moneyUI.parts.visit.monthMode = "year";
  K.show("money", "month"); await settleN(20);
  const figs = qa(".k-mn-fig").map(text).find((t) => /Set aside/.test(t));
  assert(figs && /£65\.00/.test(figs) && /1 pot\b/.test(figs) && !/2 pots/.test(figs), "Set aside £65.00 · 1 pot: " + figs);
  K.moneyUI.parts.visit.monthMode = "month";
  eq(app.errors, [], "errors");
});

/* ---------------- E · MG-66 ---------------- */
const srun = (qq) => settled(new Promise((res) => { K.search.run(qq, (g, done) => { if (done) res(g); }); }));
const grp = (gs, id) => gs.find((g) => g.id === id);
step("E · MG-66: search finds Money's pots, rules and merchants by name, never a figure", async () => {
  const M = K.money;
  await mwipe();
  M.addPot({ name: "Laptop", target: 60000 });
  M.addRule({ name: "Netflix", kind: "out", cat: "subscriptions", amount: 5.99, start: "2026-11-12", every: { n: 1, unit: "month" }, sub: true });
  M.addRule({ name: "Phone", kind: "out", cat: "bills", payee: "Vodafone", amount: 10, start: "2026-11-05", every: { n: 1, unit: "month" } });
  K.store.save();
  await mcb((c) => M.addTx({ kind: "out", minor: 310, date: "2026-11-20", payee: "Greggs", note: "zebrafish lunch", cat: "food" }, c));
  for (const hidden of [false, true]) {
    M.setHidden(hidden);
    const lap = grp(await srun("Laptop"), "money");
    assert(lap && lap.items.some((i) => i.title === "Laptop" && i.sub === "Pot"), "the Laptop pot (hidden " + hidden + ")");
    const nf = grp(await srun("Netflix"), "money");
    assert(nf && nf.items[0].title === "Netflix" && nf.items[0].sub === "Subscription", "the Netflix rule");
    const vf = grp(await srun("Vodafone"), "money");
    assert(vf && vf.items[0].title === "Phone", "a rule by its payee");
    const gg = grp(await srun("Greggs"), "money");
    assert(gg && gg.items[0].title === "Greggs" && gg.items[0].sub === "Merchant", "the merchant");
    for (const g of [lap, nf, vf, gg]) for (const i of g.items) assert(!/\d/.test(i.title + i.sub + i.meta), "no figure: " + JSON.stringify([i.title, i.sub, i.meta]));
  }
  M.setHidden(false);
  assert(!grp(await srun("zebrafish"), "money"), "an entry is not found by its note");
  const gg = grp(await srun("Greggs"), "money");
  gg.items[0].open(); await settleN(20);
  assert(q("[data-ui~='money.merchant']"), "the merchant's page opens");
  const nf = grp(await srun("Netflix"), "money");
  nf.items[0].open(); await settleN(20);
  eq(q("[data-ui~='money.page']").getAttribute("data-view"), "recurring", "a rule opens Recurring");
  assert(q("[data-ui~='money.rule-editor']") && /Netflix/.test(text(q("[data-ui~='money.rule-editor']"))), "with the rule open");
  const lap = grp(await srun("Laptop"), "money");
  lap.items[0].open(); await settleN(20);
  eq(q("[data-ui~='money.page']").getAttribute("data-view"), "pots", "a pot opens Pots");
  const pg = grp(await srun("imports"), "pages");
  assert(pg && pg.items.some((i) => i.title === "Statement imports"), "the Imports page is a page");
  K.moneyUI.parts.visit.ruleEdit = null;
  eq(app.errors, [], "errors");
});

/* ---------------- F · JM-48 ---------------- */
step("F · JM-48: immersion logged through Focus reaches the badge, the plan and About to Study", async () => {
  const today = "2026-11-27";
  K.store.state.japanese = K.ja.normalise({});
  K.store.state.sessions = K.store.state.sessions.filter((e) => !(e.type === "focus" && e.subject === "ja"));
  K.store.save();
  let p = K.ja.planDay(today);
  eq([p.input.inApp, p.input.done], [true, 0], "Input is a block the app runs");
  eq(p.total, Math.round(p.reviews.min + (p.learn ? p.learn.min : 0) + p.input.min), "its minutes are in the total");
  K.sessions.log({ type: "focus", subject: "ja", dur: 3 * 3600, metrics: { immersion: "watch" } });
  K.ja.addInput("read", 60, today);
  const all = K.ja.input("0000-01-01", "9999-12-31");
  eq([all.watch, all.read, all.total], [180, 60, 240], "one reader: Focus's watching and the tally's reading");
  p = K.ja.planDay(today);
  eq([p.input.done, p.total], [240, Math.round(p.reviews.min + (p.learn ? p.learn.min : 0))], "today's input is done, so nothing is left of it");
  const d = K.achievements.defs().find((x) => x.id === "immersion");
  assert(d && !d.soon, "the badge is released");
  eq(d.v({}), 4, "four hours");
  assert(d.owners.indexOf("focus") >= 0, "a Focus session re-measures it");
  /* the desk's Input this week reads the same */
  K.show("subject", "ja"); await settleN(10);
  const wk = q("[data-ui~='ja.input-week']");
  assert(wk && /4 h 00/.test(text(wk)), "Input this week: " + text(wk));
  /* About to Study: a Watching session starts the watching */
  K.store.state.ui.focusPreflight = true;
  await K.lazy.need(["page-player"]).catch(() => {});
  const rp = K.routinePlayer;
  assert(rp && rp.preflight, "the About to Study sheet");
  rp.preflight({ subject: "ja", refs: [], cfg: { subject: "ja", immersion: "watch" }, onStart: () => {} }); await settleN(3);
  const act = q("[data-ui~='preflight.action']");
  eq(act && act.placeholder, "Start watching in Japanese", "the first action");
  K.ui.closeDialogs(); await settleN(3);
  rp.preflight({ subject: "ja", refs: [], cfg: { subject: "ja" }, onStart: () => {} }); await settleN(3);
  assert(/Open the notes for Japanese/.test(q("[data-ui~='preflight.action']").placeholder), "a study session still opens the notes");
  K.ui.closeDialogs(); await settleN(3);
  eq(app.errors, [], "errors");
});

/* ---------------- G · MI-23 ---------------- */
async function rateMind(wrapSel, n) {
  const wrap = () => q("[data-ui~='" + wrapSel + "']");
  const think = qa("button", wrap()).find((b) => b.textContent.trim() === "Think");
  if (think) { think.click(); await settleN(2); }
  for (let i = 0; i < n; i++) {
    q("[data-ui~='fc.card']", wrap()).click(); await settleN(2);
    qa("[data-ui~='fc.r']", wrap())[2].click(); await settleN(2);
  }
}
step("G · MI-23: a Daily 15 set stays 15 cards across a reload or redraw", async () => {
  K.store.state.mind = K.mind.normalise({});
  if (K.store.state.ui && K.store.state.ui.mind) delete K.store.state.ui.mind.daily;
  K.mind.concepts().slice(0, 12).forEach((c) => K.mind.introduce(c.id, "2026-11-20"));
  K.store.save();
  assert(K.mind.due("2026-11-27", true).length > 15, "more than 15 cards due");
  K.show("mind", { page: "daily" }); await settleN(3);
  q("[data-ui~='mind.daily-go']").click(); await settleN(3);
  const pips = () => qa("[data-ui~='mind.daily-card'] [data-ui~='fc.pip']").length;
  eq(pips(), 15, "the set starts at 15");
  await rateMind("mind.daily-card", 5);
  eq(K.mind.ui().daily.results.length, 5, "five rated");
  K.show("mind", { page: "daily" }); await settleN(3);
  eq(pips(), 10, "after a remount, what is left of the 15");
  assert(/10 left of 10/.test(text(q("[data-ui~='mind.daily-card']"))), "the count agrees");
  K.show("home"); await settleN(3);
  eq(app.errors, [], "errors");
});

/* ---------------- H · MI-90 ---------------- */
step("H · MI-90: an introduced, never-rated Mind card is new, not learnt", async () => {
  K.store.state.mind = K.mind.normalise({});
  if (K.store.state.ui && K.store.state.ui.mind) delete K.store.state.ui.mind.daily;
  K.mind.concepts().slice(0, 3).forEach((c) => K.mind.introduce(c.id, "2026-11-20"));
  K.store.save();
  const keys = K.mind.due("2026-11-27", true);
  const n = keys.length;
  assert(n >= 4, "a few cards introduced: " + n);
  K.mind.rateCard(keys[0], 3); K.mind.rateCard(keys[1], 3);
  K.show("mind", { page: "cards" }); await settleN(3);
  const deck = text(q("[data-ui~='mind.review-card'] .k-fc-deck"));
  /* the two rated are not due today; the rest were never rated: new, none of them learnt */
  assert(!/learnt/.test(deck) && new RegExp("\\b" + (n - 2) + " new\\b").test(deck), "the deck line: " + deck);
  K.show("home"); await settleN(3);
  eq(app.errors, [], "errors");
});

/* ---------------- I · CO-41 ---------------- */
step("I · CO-41: a Check timeout says what stopped it, in which case", async () => {
  const U = K.codeUI;
  const card = (msg) => text(U.errorCard({ kind: "timeout", code: "TIMEOUT", msg: msg, line: 0 }, { caseNo: 1 }));
  const a = card("Stopped after 4 seconds.");
  assert(/Stopped after 4 seconds in case 1\./.test(a) && !/2 seconds/.test(a), "the runner's limit: " + a);
  const b = card("Your program ran for more than 3,000,001 steps without finishing.");
  assert(/3,000,001 steps without finishing in case 1\./.test(b), "the step budget's words: " + b);
  const runCard = text(U.errorCard({ kind: "timeout", code: "TIMEOUT", msg: "Stopped after 9 seconds.", line: 0 }, {}));
  assert(/Stopped after 9 seconds\./.test(runCard) && !/in case/.test(runCard), "Run's card, with no case: " + runCard);
  await K.lazy.need(["page-code"]).catch(() => {});
  K.show("code", { page: "settings" }); await settleN(5);
  const lim = K.codeRun.runnerStatus("interp").limitMs / 1000;
  assert(new RegExp("time limit " + lim + " seconds a run").test(text(q("#main"))), "settings name the runner's " + lim + " s");
  K.show("home"); await settleN(3);
  eq(app.errors, [], "errors");
});

/* ---------------- J · CO-42 ---------------- */
step("J · CO-42: a held Check keeps 'Checking…' while the runner is ready between cases", async () => {
  const btn = doc.createElement("button"); btn.textContent = "✓ Check · 4 tests";
  const host = doc.createElement("div"); host.appendChild(btn); doc.body.appendChild(host);
  let held = false;
  const bind = K.codeUI.bindRun(btn, { lesson: "1.1", label: "✓ Check · 4 tests", limit: false, busy: () => held });
  held = true; btn.textContent = "Checking…"; btn.disabled = true;
  bind.sync();   /* the runner is ready: case 1 answered, case 2 not yet sent */
  eq([btn.textContent, btn.disabled], ["Checking…", true], "the check holds its button");
  held = false; bind.sync();
  eq([btn.textContent, btn.disabled], ["✓ Check · 4 tests", false], "and lets go when it ends");
  bind.off(); host.remove();
  const code = fs.readFileSync(path.join(ROOT, "js/modules/code.js"), "utf8"), cap = fs.readFileSync(path.join(ROOT, "js/modules/codecap.js"), "utf8");
  assert(/bindRun\(runBtn, \{[^}]*busy: held \}\)/.test(code) && /bindRun\(checkBtn, \{[^}]*busy: held \}\)/.test(code), "the task's Run and Check are held by the check");
  assert(/checking = true; checkBtn\.disabled = true/.test(code) && /checking = false;\s*runBind\.sync\(\)/.test(code), "for the whole check");
  assert(/bindRun\(allBtn, \{[^}]*busy: held \}\)/.test(cap), "the capstone's Run all tests too");
  eq(app.errors, [], "errors");
});

/* ---------------- K · CO-47 ---------------- */
step("K · CO-47: a lesson listing's live help knows its lesson (nullable from unit 7)", async () => {
  await K.lazy.need(["page-code"]).catch(() => {});
  const H = K.codeHelp;
  assert(H && H.attach, "the live help");
  const real = H.attach, seen = [];
  H.attach = (c) => { seen.push(c.opts.lesson); return real(c); };
  try {
    const node = K.codeUI.listing({ id: "co47", src: "string s = null;" }, { lesson: "7.1" });
    doc.body.appendChild(node); node.remove();
  } finally { H.attach = real; }
  eq(seen, ["7.1"], "the listing's editor carries the lesson");
  eq(K.code.runnerFor("7.1"), "wasm", "a unit 7 lesson runs on .NET, so the live help turns nullable on");
  eq(app.errors, [], "errors");
});

/* ---------------- L · SH-90 (verify) ---------------- */
step("L · SH-90: a Critical-mode habit tick reports the HP actually restored", async () => {
  K.store.state.governor.hp = 0;   /* Critical: restoreHp halves */
  K.store.save();
  const h = K.routines.addHabit("SH-90 probe");
  const r = K.routines.tick(h.id, h.steps[0].id, true);
  const e = K.sessions.all()[K.sessions.all().length - 1];
  assert(r && r.award, "the tick returns its award");
  eq([r.award.hp, K.store.state.governor.hp], [e.award.hp, e.award.hp], "the award said is the award paid");
  assert(e.award.hp < K.governor.routineAward(e.metrics).hp, "Critical halved it");
  await K.lazy.need(["page-routines"]).catch(() => {});
  const txt = K.rtUI.rewardText(r.award);
  assert(new RegExp("\\+" + e.award.hp + " HP").test(txt) && (!r.award.gold || /\+\d+ gold/.test(txt)), "the words: " + txt);
  eq(app.errors, [], "errors");
});

/* ---------------- Z · the boot budget ---------------- */
step("Z · boot JS <= 5,370,002 B, the lazy index current, run_smoke finds smoke218", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8"), held = new Set();
  for (const m of html.matchAll(/<template data-lazy="([^"]+)">([\s\S]*?)<\/template>/g)) for (const x of m[2].matchAll(/<script src="([^"]+)"><\/script>/g)) held.add(x[1]);
  const all = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]).filter((x) => !/^https?:/.test(x) && x !== "js/env.local.js");
  const bytes = all.filter((x) => !held.has(x)).reduce((n, x) => n + fs.statSync(path.join(ROOT, x)).size, 0);
  assert(bytes <= 5370002, "boot JS must stay <= 5,370,002 B (smoke205): got " + bytes);
  const gl = spawnSync(process.execPath, [path.join(ROOT, "tools/gen_lazy_index.mjs"), "--check"], { cwd: ROOT, encoding: "utf8" });
  assert(gl.status === 0, "gen_lazy_index --check: " + gl.stdout + gl.stderr);
  const ls = spawnSync(process.execPath, [path.join(ROOT, "tools/run_smoke.mjs"), "--list"], { cwd: ROOT, encoding: "utf8" });
  assert(ls.status === 0 && /smoke218/.test(ls.stdout), "run_smoke --list finds smoke218");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 5).join("\n       ")); }
  }
  if (app && app.window) app.window.close();
  console.log(failed ? `\nSMOKE218 FAIL — ${failed} of ${steps.length} step(s)` : `\nSMOKE218 OK — ${steps.length} steps`);
  process.exit(failed ? 1 : 0);
})();
