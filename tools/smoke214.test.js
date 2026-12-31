/* Kurenai OS — smoke214.test.js
   December audit, Phase 3 Wave 2 (C2 · B, c2/money): the Money and Goals
   P2s, each pinned to its finding.

     A · MG-46  a pot below the lead shows its goal's pill and offers Open
                goal, never a second goal; a pot with no target leaves the
                goal's Target empty
     B · MG-48  Confirm all links an occurrence to the one statement entry
                that is it, so a payment is never counted twice, and says
                so before it does it
     C · MG-49  a statement row that pays a rule shows the rule's category
                (not "Other income", not "to categorise"), and a category
                the reader picks for it is the one stored
     D · MG-50  Transactions' Imports switch opens #/money/imports (with
                Transactions marked), each import records and shows how many
                rows it skipped as already here and could not read, and the
                page has one Import button beside the empty state's
     E · MG-54  bulk Set category offers income categories for money in,
                gives a mixed selection both, files each row only under a
                category of its own kind, and has Undo
     F · MG-55  New entry › In saves the In category the picker shows,
                never the Out default
     G · MG-56  "(3.45)" and "3.45 DR" read as money out, "CR" as in, and
                "=1+1" is a row that cannot be read, never £11
     H · MG-58  Budgets › Payday picked while the month starts on the 1st
                starts the month on that day
     I · MG-62  Budgets › Make this a goal measures the whole of Money's
                month (Starts on its first day), so an over-budget category
                is Over; a stay-under goal with nothing measured wears no chip
     J · MG-63  a month with spending and no income leads with what was
                spent, never a negative (or £0) "Left to spend"
     K · MG-64  Pots › Recent moves › Transactions → lists the moves,
                whatever range, source, category or search the list had
     L · MG-91  an account with entries, but none this month and no rule or
                pot, draws the Overview (with its last entry), not first run
     M · GO-35  a money goal's notice prints Money's own figures
                ("£4,500.00 of £600.00") and none while Hide amounts is on
     N · CARBON-2-2  Import › Done › Make it recurring links the payment
                just imported to the rule's first occurrence (never queued
                as unconfirmed, never a second entry) and leaves Recurring's
                own editor closed
     M2 · GO-34  a Daily 15 day counts once finished, from Mind's synced
                 state.mind.daily15, not only this device's run
     O · budget  boot JS stays at or below 5,370,002 B (smoke205), the lazy index is
                current and run_smoke finds this suite

   Not covered: GO-34 (Mind's Daily 15 days need a synced record kept by
   Mind itself, outside this branch).

   Run: node tools/smoke214.test.js */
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
async function settleN(n) { for (let i = 0; i < (n || 10); i++) await app.settle(); }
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
const MFIX = path.join(__dirname, "fixtures", "money");
const mread = (name) => K.money.csv.parse(K.money.csv.decode(new Uint8Array(fs.readFileSync(path.join(MFIX, name)))), name);
const mall = async () => (await mcb((c) => K.money.exportAll(c))).tx;
async function mwipe() {
  await mcb((c) => K.money.importAll({ tx: [], del: [] }, c));
  K.store.state.money = K.money.normalise({});
  K.store.state.goals = K.goals.normalise({});
  K.store.save();
}
function change(node, value) {
  if (typeof value === "boolean") node.checked = value; else node.value = value;
  node.dispatchEvent(new W.Event("change", { bubbles: true }));
}
function menuPick(button, label) {
  button.click();
  const item = qa("[role='menuitem']").find((b) => b.textContent.trim() === label);
  assert(item, "the menu offers " + label + ": " + qa("[role='menuitem']").map((b) => b.textContent.trim()).join(" | "));
  item.click();
}
function closeDialogs() { qa("[data-ui~='ui.dialog-overlay']").forEach((o) => o.remove()); }

/* ---------------- A · MG-46 ---------------- */
step("A · MG-46: a pot below the lead shows its goal and never makes a second", async () => {
  await fresh();
  const M = K.money;
  await mwipe();
  const laptop = M.addPot({ name: "Laptop", target: 60000, by: "2027-06-01" });
  const emergency = M.addPot({ name: "Emergency" });
  M.updatePot(laptop.id, { pinned: true });
  K.store.save();
  K.show("money", "pots"); await settleN();
  let card = qa("[data-ui~='money.pot-card']").find((c) => /Emergency/.test(c.textContent));
  assert(card, "Emergency is a card below the lead");
  assert(!q("[data-ui~='money.pot-goal']", card), "no goal yet, no pill");
  /* Make this a goal on a pot with no target: the Target is left to type */
  menuPick(q("[data-ui~='ui.menu-button']", card), "Make this a goal");
  await settleN();
  const ed = q("[data-ui~='goal.editor']");
  assert(ed, "the goal editor opens");
  const target = ed.querySelector("input[aria-label='Target']") || qa("input", ed).find((i) => /amount|target/i.test(i.getAttribute("aria-label") || ""));
  assert(target, "the Target field");
  eq(target.value, "", "no invented £100 target");
  closeDialogs();
  K.goals.add({ type: "money-save", title: "Save for Emergency", target: 200, links: { pot: emergency.id } });
  K.store.save();
  K.show("money", "pots"); await settleN();
  card = qa("[data-ui~='money.pot-card']").find((c) => /Emergency/.test(c.textContent));
  const pill = q("[data-ui~='money.pot-goal']", card);
  assert(pill && /Save for Emergency/.test(pill.textContent), "the card shows its goal");
  menuPick(q("[data-ui~='ui.menu-button']", card), "Open goal");
  await settleN();
  eq(K.goals.all().filter((g) => g.links && g.links.pot === emergency.id).length, 1, "still one goal for the pot");
  eq(app.errors, [], "errors");
});

/* ---------------- B · MG-48 ---------------- */
async function importText(text, name) {
  const parsed = K.money.csv.parse(text, name || "bank.csv");
  const pv = await mcb((c) => K.money.csv.preview(parsed, K.money.csv.guess(parsed.header), {}, c));
  await mcb((c) => K.money.csv.import(pv.rows, { file: parsed.fileName, format: parsed.format, closing: pv.closing }, c));
  return pv;
}
step("B · MG-48: Confirm all uses the statement's entry, never a second one", async () => {
  const M = K.money;
  await mwipe();
  await importText("Date,Description,Amount\n12/11/2026,NETFLIX.COM,-5.99\n03/11/2026,TESCO STORES,-12.00\n");
  const netflix = M.addRule({ name: "Netflix", kind: "out", cat: "subscriptions", amount: 5.99, start: "2026-11-12", every: { n: 1, unit: "month" } });
  const gym = M.addRule({ name: "Gym", kind: "out", cat: "health", amount: 20, start: "2026-11-15", every: { n: 1, unit: "month" } });
  K.store.save();
  const before = (await mall()).length;
  K.show("money", "recurring"); await settleN();
  const all = q("[data-ui~='money.occ-confirm-all']");
  assert(all, "Confirm all is offered for two occurrences");
  all.click(); await settleN();
  const dlg = q("[data-ui~='ui.confirm']");
  assert(dlg, "the confirm dialog opens");
  assert(/Adds 1 entry/.test(dlg.textContent) && /1 is counted from your statement/.test(dlg.textContent), "it says what it will do: " + dlg.textContent);
  q("[data-ui~='ui.confirm-yes']", dlg).click(); await settleN(20);
  const rows = await mall();
  eq(rows.length, before + 1, "one new entry (the gym), not two");
  eq(rows.filter((t) => t.minor === 599).length, 1, "Netflix's £5.99 once");
  const nf = rows.filter((t) => t.minor === 599)[0];
  eq([nf.src, nf.rule && nf.rule.id], ["csv", netflix.id], "the statement's entry stands for the occurrence");
  eq(M.rule(netflix.id).marks["2026-11-12"].s, "done", "Netflix 12 Nov is done");
  eq(M.rule(gym.id).marks["2026-11-15"].s, "done", "Gym 15 Nov is done");
  eq(app.errors, [], "errors");
});

/* ---------------- C · MG-49 ---------------- */
step("C · MG-49: a row that pays a rule shows and stores the rule's category, or the reader's", async () => {
  const M = K.money;
  await mwipe();
  const job = M.addRule({ name: "Job pay", kind: "in", cat: "job", payee: "Acme Cafe", amount: 50, start: "2026-11-14", every: { n: 1, unit: "week" } });
  const phone = M.addRule({ name: "Phone", kind: "out", cat: "subscriptions", payee: "Vodafone", amount: 10, start: "2026-10-25", every: { n: 1, unit: "month" } });
  K.store.save();
  const parsed = M.csv.parse("Date,Description,Amount\n14/11/2026,ACME CAFE LTD WAGES,50.00\n21/11/2026,ACME CAFE LTD WAGES,50.00\n25/10/2026,VODAFONE LTD,-10.00\n", "bank.csv");
  const pv = await mcb((c) => M.csv.preview(parsed, M.csv.guess(parsed.header), {}, c));
  const rows = pv.rows.slice().sort((a, b) => a.date < b.date ? -1 : 1);
  eq(rows.map((r) => [r.date, r.match && r.match.rule, r.cat, r.catFrom]), [
    ["2026-10-25", phone.id, "subscriptions", "rule"],
    ["2026-11-14", job.id, "job", "rule"],
    ["2026-11-21", job.id, "job", "rule"]], "each matched row wears its rule's category");
  /* the reader files one wage as Allowance: that choice is kept */
  const nov14 = rows[1];
  nov14.cat = "allowance"; nov14.catFrom = "you";
  await mcb((c) => M.csv.import(pv.rows, { file: "bank.csv", format: parsed.format }, c));
  const by = (await mall()).map((t) => [t.date, t.syncId.split(":")[0], t.cat]).sort();
  eq(by, [["2026-10-25", "r", "subscriptions"], ["2026-11-14", "r", "allowance"], ["2026-11-21", "r", "job"]], "stored under the rule, with the reader's pick kept");
  eq(app.errors, [], "errors");
});

/* ---------------- D · MG-50 ---------------- */
step("D · MG-50: the Imports page is reached from Transactions and names what was skipped", async () => {
  const M = K.money;
  await mwipe();
  K.show("money", "imports"); await settleN();
  eq(qa("#main button").filter((b) => /Import/.test(b.textContent)).length, 2, "an empty Imports page: the header's Import… and the empty state's, no third");
  await importText("Date,Description,Amount\n03/11/2026,TESCO STORES,-12.00\n");
  const parsed = M.csv.parse("Date,Description,Amount\n03/11/2026,TESCO STORES,-12.00\n04/11/2026,GREGGS,-3.10\n31/02/2026,BROKEN,-1.00\n", "second.csv");
  const pv = await mcb((c) => M.csv.preview(parsed, M.csv.guess(parsed.header), {}, c));
  eq(pv.errors.length, 1, "one row cannot be read");
  await mcb((c) => M.csv.import(pv.rows, { file: "second.csv", format: parsed.format, bad: pv.errors.length }, c));
  const rec = M.imports().find((r) => r.file === "second.csv");
  eq([rec.n, rec.dup, rec.bad], [1, 1, 1], "the record holds added, skipped and unreadable");
  K.moneyUI.parts.visit.tx = { search: "", cat: "", range: "all", tag: "", kind: "", source: "", mode: "entries" };
  K.show("money", "transactions"); await settleN();
  const tab = qa("[role='tab']").find((t) => t.textContent.trim() === "Imports");
  assert(tab, "Transactions offers Imports");
  tab.click(); await settleN();
  eq(q("[data-ui~='money.page']").getAttribute("data-view"), "imports", "it opens the Imports page");
  const on = qa("[role='tab'][aria-selected='true']").map((t) => t.textContent.trim());
  assert(on.includes("Transactions") && on.includes("Imports"), "Transactions stays marked, and Imports in the switch: " + on.join(", "));
  const row = qa("[data-ui~='money.batch']").find((r) => /second\.csv/.test(r.textContent));
  assert(row && /1 skipped · already here/.test(row.textContent) && /1 could not be read/.test(row.textContent), "the row says so: " + (row && row.textContent));
  qa("[role='tab']").find((t) => t.textContent.trim() === "Entries").click(); await settleN();
  eq(q("[data-ui~='money.page']").getAttribute("data-view"), "transactions", "Entries goes back");
  eq(app.errors, [], "errors");
});

/* ---------------- E · MG-54 ---------------- */
async function txPage() {
  K.moneyUI.parts.visit.tx = { search: "", cat: "", range: "all", tag: "", kind: "", source: "", mode: "entries" };
  K.show("money", "transactions"); await settleN();
}
function tick(payee) {
  const row = qa("[data-ui~='money.tx-row']").find((r) => r.textContent.includes(payee));
  assert(row, "a row for " + payee);
  change(q("[data-ui~='money.tx-tick']", row), true);
}
function menuLabels(button) {
  button.click();
  const out = qa("[data-ui~='ui.menu-panel'] .k-menu-heading, [data-ui~='ui.menu-panel'] [role='menuitem']").map((n) => n.textContent.trim());
  button.click();
  return out;
}
step("E · MG-54: bulk Set category files a row only under a category of its own kind, with Undo", async () => {
  const M = K.money;
  await mwipe();
  await mcb((c) => M.addTx({ kind: "in", minor: 3000, date: "2026-11-20", payee: "Gran", cat: "gifts-in" }, c));
  await mcb((c) => M.addTx({ kind: "out", minor: 450, date: "2026-11-21", payee: "Greggs", cat: "food" }, c));
  await txPage();
  tick("Gran");
  let labels = menuLabels(q("[data-ui~='money.bulk-cat']"));
  assert(labels.includes("Allowance") && !labels.includes("Social"), "income alone is offered income categories: " + labels.join(" | "));
  tick("Greggs");
  labels = menuLabels(q("[data-ui~='money.bulk-cat']"));
  assert(labels.includes("For spending") && labels.includes("For money in") && labels.includes("Social") && labels.includes("Allowance"), "a mixed selection is offered both: " + labels.join(" | "));
  menuPick(q("[data-ui~='money.bulk-cat']"), "Social");
  await settleN(20);
  const cats = async () => (await mall()).map((t) => [t.payee, t.kind, t.cat]).sort();
  eq(await cats(), [["Gran", "in", "gifts-in"], ["Greggs", "out", "social"]], "income is never filed under a spending category");
  const undo = qa(".k-toast-act").find((b) => b.textContent === "Undo");
  assert(undo, "the bulk change offers Undo");
  undo.click(); await settleN(20);
  eq(await cats(), [["Gran", "in", "gifts-in"], ["Greggs", "out", "food"]], "Undo puts it back");
  eq(app.errors, [], "errors");
});

/* ---------------- F · MG-55 ---------------- */
step("F · MG-55: switching a new entry to In saves the category the picker shows", async () => {
  const M = K.money;
  await mwipe();
  await txPage();
  K.moneyUI.entryEditor(null); await settleN();
  const ed = q("[data-ui~='money.editor']");
  assert(ed, "the entry editor");
  qa("[role='tab']", ed).find((t) => t.textContent.trim() === "In").click(); await settleN();
  const amount = q("input[aria-label='Amount']", ed) || qa("input", ed)[0];
  amount.value = "12.34"; amount.dispatchEvent(new W.Event("input", { bubbles: true }));
  const pick = q("select[aria-label='Category 1']", ed);
  assert(pick, "the category picker");
  const shown = pick.value;
  q("[data-ui~='money.ed-save']", ed).click(); await settleN(20);
  const rows = await mall();
  eq(rows.map((t) => [t.kind, t.minor, t.cat]), [["in", 1234, shown]], "stored as the picker showed it");
  assert(M.category(shown).kind === "in", "an In category");
  eq(app.errors, [], "errors");
});

/* ---------------- G · MG-56 ---------------- */
step("G · MG-56: brackets and DR are money out; a formula is unreadable, never a figure", async () => {
  const M = K.money, A = K.moneyImport.amount;
  eq(["(3.45)", "3.45 DR", "3.45 CR", "3.45-", "=1+1", "1.234,56", "-£1,234.56", "12,5"].map(A), [-345, -345, 345, -345, null, 123456, -123456, 1250], "each cell read as the bank meant it");
  await mwipe();
  const parsed = M.csv.parse("Date,Description,Amount\n01/11/2026,SHOP A,(3.45)\n02/11/2026,SHOP B,3.45 DR\n03/11/2026,SHOP C,=1+1\n04/11/2026,REFUND D,2.00 CR\n", "brackets.csv");
  const pv = await mcb((c) => M.csv.preview(parsed, M.csv.guess(parsed.header), {}, c));
  eq(pv.rows.map((r) => [r.date, r.kind, r.minor]).sort(), [["2026-11-01", "out", 345], ["2026-11-02", "out", 345], ["2026-11-04", "in", 200]], "two payments out and one in");
  eq(pv.errors.length, 1, "the formula's row is reported, not imported");
  eq(app.errors, [], "errors");
});

/* ---------------- H · MG-58 ---------------- */
step("H · MG-58: picking a payday while the month starts on the 1st starts it on that day", async () => {
  const M = K.money;
  await mwipe();
  eq(M.data().monthStart, 1, "the month starts on the 1st");
  K.show("money", "budgets"); await settleN();
  const pick = q("select[aria-label='Payday']");
  assert(pick, "the Payday picker");
  change(pick, "15"); await settleN();
  eq(M.data().monthStart, 15, "the month now starts on the 15th");
  const on = qa("[data-ui~='money.month-start'] [role='tab'][aria-selected='true']").map((t) => t.textContent.trim());
  eq(on, ["Payday · the 15th"], "and Payday is the choice shown");
  eq(app.errors, [], "errors");
});

/* ---------------- I · MG-62 ---------------- */
const gcompute = () => mcb((c) => K.goals.compute(c));
step("I · MG-62: a budget's goal measures the budget's whole month", async () => {
  const M = K.money;
  await mwipe();
  M.setBudget("transport", 40);
  K.store.save();
  await mcb((c) => M.addTx({ kind: "out", minor: 11890, date: "2026-11-03", payee: "Stagecoach", cat: "transport" }, c));
  K.show("money", "budgets"); await settleN();
  const row = qa("[data-ui~='money.bud-row']").find((r) => /Transport/.test(r.textContent));
  assert(row, "Transport's budget row");
  menuPick(q("[data-ui~='ui.menu-button']", row), "Make this a goal");
  await settleN();
  const ed = q("[data-ui~='goal.editor']");
  assert(ed, "the goal editor");
  eq(q("input[aria-label='Starts']", ed).value, "2026-11-01", "it starts on the first day of Money's month");
  q("[data-ui~='goal.save']", ed).click(); await settleN();
  const g = (await gcompute()).find((x) => x.type === "money-spend-under");
  assert(g, "the goal is saved");
  eq([g._current, K.goalsUI.paceKind(g)], [118.9, "over"], "the month's £118.90 is measured: Over");
  eq(K.goalsUI.paceKind({ _direction: "under", _status: "active", _current: null }), null, "nothing measured: no Under chip");
  eq(app.errors, [], "errors");
});

/* ---------------- J · MG-63 ---------------- */
step("J · MG-63: no income, no 'left': the hero shows what was spent", async () => {
  const M = K.money;
  await mwipe();
  await mcb((c) => M.addTx({ kind: "out", minor: 450, date: "2026-11-20", payee: "Greggs", cat: "food" }, c));
  await mcb((c) => M.addTx({ kind: "out", minor: 600, date: "2026-11-21", payee: "Stagecoach", cat: "transport" }, c));
  const s = await mcb((c) => M.summary(M.periodKey("2026-11-27"), c));
  const ins = M.insights(s, "2026-11-27");
  eq([ins.left, ins.safeToday], [null, null], "nothing coming in: nothing left, nothing safe to spend");
  K.show("money"); await settleN(20);
  const hero = q("[data-ui~='money.hero']");
  assert(hero, "the hero");
  assert(!q("[data-ui~='money.left']", hero), "no Left to spend figure");
  const spent = q("[data-ui~='money.spent']", hero);
  assert(spent && /£10\.50/.test(spent.textContent) && !/−/.test(spent.textContent), "it leads with £10.50 spent: " + (spent && spent.textContent));
  assert(/Add an income or a rule/.test(hero.textContent) && q("[data-ui~='money.add-income']", hero), "and says how to see what is left");
  /* with income, the figure is what is left of it */
  await mcb((c) => M.addTx({ kind: "in", minor: 5000, date: "2026-11-02", payee: "Job", cat: "job" }, c));
  K.show("money"); await settleN(20);
  assert(/£39\.50/.test(q("[data-ui~='money.left']").textContent), "£50 in, £10.50 out: £39.50 left");
  eq(app.errors, [], "errors");
});

/* ---------------- K · MG-64 ---------------- */
step("K · MG-64: Recent moves › Transactions → lists the moves whatever the list showed last", async () => {
  const M = K.money;
  await mwipe();
  const pot = M.addPot({ name: "Emergency" });
  K.store.save();
  await mcb((c) => M.addTx({ kind: "transfer", minor: 2000, date: "2026-09-02", pot: pot.id, dir: "in", payee: "" }, c));
  await mcb((c) => M.addTx({ kind: "transfer", minor: 2000, date: "2026-10-02", pot: pot.id, dir: "in", payee: "" }, c));
  await importText("Date,Description,Amount\n03/11/2026,TESCO STORES,-12.00\n");
  /* the list was left on this month, imported entries only, Food, a search */
  Object.assign(K.moneyUI.parts.visit.tx, { range: "month", source: "__csv__", cat: "food", search: "tesco", kind: "" });
  K.show("money", "pots"); await settleN(20);
  const moves = q("[data-ui~='money.moves']");
  assert(moves, "Recent moves");
  qa("button", moves).find((b) => /Transactions/.test(b.textContent)).click();
  await settleN(20);
  eq(q("[data-ui~='money.page']").getAttribute("data-view"), "transactions", "Transactions opens");
  eq(qa("[data-ui~='money.tx-row']").length, 2, "both moves are listed");
  eq(app.errors, [], "errors");
});

/* ---------------- L · MG-91 ---------------- */
step("L · MG-91: a month without entries is not an account without any", async () => {
  const M = K.money;
  await mwipe();
  K.show("money"); await settleN(20);
  assert(q("[data-ui~='money.first-step']"), "a truly empty account is first run");
  await mcb((c) => M.addTx({ kind: "out", minor: 450, date: "2026-10-12", payee: "Greggs", cat: "food" }, c));
  await mcb((c) => M.addTx({ kind: "in", minor: 2000, date: "2026-10-30", payee: "Gran", cat: "gifts-in" }, c));
  K.show("money"); await settleN(20);
  assert(!q("[data-ui~='money.first-step']"), "no set-up steps for an account with six months of entries");
  const hero = q("[data-ui~='money.hero']");
  assert(hero && /Nothing yet this month · last entry 30 Oct/.test(hero.textContent), "the Overview, saying when the last entry was: " + (hero && hero.textContent));
  eq(app.errors, [], "errors");
});

/* ---------------- M · GO-35 ---------------- */
step("M · GO-35: a money goal's notice uses Money's format, and hides the amounts with it", async () => {
  const M = K.money;
  const row = { id: "g1", title: "Save for New laptop", _status: "completed", completedAt: Date.parse("2026-11-27T09:00:00"), _current: 4500, _target: 600, _unit: "£" };
  M.setHidden(false);
  eq(K.goals.notices([row], "2026-11-27").map((n) => n.body), ["£4,500.00 of £600.00"], "Money's own figures");
  M.setHidden(true);
  const hidden = K.goals.notices([row], "2026-11-27")[0].body;
  assert(!/\d/.test(hidden), "no figure while amounts are hidden: " + hidden);
  M.setHidden(false);
  eq(K.goals.notices([{ id: "g2", title: "Read", _status: "completed", completedAt: Date.parse("2026-11-27T09:00:00"), _current: 12, _target: 10, _unit: "books" }], "2026-11-27")[0].body, "12 of 10 books", "other units as before");
  eq(app.errors, [], "errors");
});

/* ---------------- N · CARBON-2-2 ---------------- */
async function until(fn, n) { for (let i = 0; i < (n || 60) && !fn(); i++) await app.settle(); return fn(); }
/* ---------------- M2 · GO-34 ---------------- */
step("M2 · GO-34: a Daily 15 day counts once it is finished, on every device, whatever Focus was doing", async () => {
  /* the finding's case: Thursday's Daily 15 done with no Focus entry of its own, then Friday's */
  K.store.state.mind = Object.assign(K.store.state.mind || {}, { daily15: { "2026-11-26": 1 } });
  K.store.state.ui.mind = Object.assign(K.store.state.ui.mind || {}, { daily: { day: "2026-11-27", doneAt: Date.now() } });
  const gl = K.goals.add({ type: "mind-daily15", title: "Daily 15 x5", target: 5, repeat: "week" }); gl.startDate = "2026-11-23";
  K.store.save();
  const g = (await gcompute()).find((x) => x.type === "mind-daily15");
  assert(g, "the goal");
  eq(g._current, 2, "Thursday (synced) and Friday (this device's run) both count");
  /* the finished day is written to the synced record where the run is marked done */
  const src = fs.readFileSync(path.join(ROOT, "js/modules/mind.js"), "utf8");
  assert(/if \(!d\.doneAt\) \{ var sm = KOS\.store\.state\.mind; if \(sm && d\.day\) \(sm\.daily15 = sm\.daily15 \|\| \{\}\)\[d\.day\] = 1;/.test(src), "mind.js records the finished day in state.mind.daily15");
  eq(app.errors, [], "errors");
});

step("N · CARBON-2-2: a rule made from an imported payment is paid by it", async () => {
  const M = K.money;
  await mwipe();
  K.moneyUI.parts.visit.ruleEdit = null;
  K.show("money", "transactions"); await settleN();
  const f = new W.File([new Uint8Array(fs.readFileSync(path.join(MFIX, "midata-comma.csv")))], "midata-comma.csv", { type: "text/plain" });
  K.moneyUI.importDialog({ file: f });
  await until(() => q("[data-ui='money.import-preview']"));
  q("[data-ui='money.import-preview']").click();
  await until(() => q("[data-ui='money.import-go']"));
  q("[data-ui='money.import-go']").click();
  await until(() => q("[data-ui='money.import-done']"));
  const sRow = qa("[data-ui~='money.import-suggest-row']").find((r) => /Vodafone/i.test(r.textContent));
  assert(sRow, "Done suggests Vodafone's Direct Debit");
  const n0 = (await mall()).length;
  q("[data-ui~='money.import-suggest']", sRow).click(); await settleN();
  const rd = q("[data-ui~='money.suggest-rule-dialog']");
  assert(rd, "the rule dialog");
  q("[data-ui~='money.rule-save']", rd).click();
  await settleN(30);
  assert(!q("[data-ui~='money.suggest-rule-dialog']"), "the rule dialog closes on save");
  const rule = M.rules().find((r) => /Vodafone/i.test(r.name));
  assert(rule, "the rule is saved");
  const mk = rule.marks["2026-10-25"];
  assert(mk && mk.s === "done", "the 25 Oct payment is its first occurrence, done: " + JSON.stringify(rule.marks));
  const rows = await mall();
  eq(rows.length, n0, "no entry added");
  const t = rows.find((x) => x.syncId === mk.tx);
  eq([t && t.src, t && t.rule && t.rule.id], ["csv", rule.id], "the imported entry stands for it");
  eq(K.moneyUI.parts.visit.ruleEdit, null, "Recurring's own editor is left closed");
  K.ui.closeDialogs(); await settleN();
  K.show("money", "recurring"); await settleN(20);
  const queue = q("[data-ui~='money.unconfirmed']");
  assert(!queue || !qa("[data-ui='money.occ-row']", queue).some((r) => /Vodafone/i.test(r.textContent) && /25 Oct/.test(r.textContent)), "25 Oct is not waiting to be confirmed");
  eq(app.errors, [], "errors");
});

/* ---------------- P · Neon batch 3 (Money UI regressions) ---------------- */
step("P1 · 501/502/503/513: Top merchants flex row, Year scroller/dots/Wishlist legend, Add entry on every tab", async () => {
  await fresh({ clock: "2026-12-14T10:00:00" });
  const M = K.money;
  await mwipe();
  await mcb((c) => M.addTx({ date: "2026-12-05", minor: 1399, kind: "out", cat: "collection", payee: "Spice and Wolf vol. 24" }, c));
  for (const v of ["overview", "transactions", "budgets", "recurring", "pots", "month"]) {
    K.show("money", v); await settleN();
    assert(q("[data-ui~='money.add']"), "513: Add entry button present on " + v);
  }
  K.moneyUI.parts.visit.monthMode = "month";
  K.show("money", "month"); await settleN(15);
  const mBtn = q("[data-ui~='money.month-merchants'] button");
  assert(mBtn && mBtn.classList.contains("k-mn-merchrow") && !mBtn.classList.contains("k-mn-catrow"), "501: Top merchants row uses k-mn-merchrow, not k-mn-catrow");
  assert(q(".k-mn-periodpick"), "502: Month/year arrows grouped with label");
  K.moneyUI.parts.visit.monthMode = "year";
  K.show("money", "month"); await settleN(15);
  const yr = q("[data-ui~='money.year']");
  assert(yr && yr.closest("[data-ui~='ui.scroller']"), "502: Year chart wrapped in shared scroller");
  const dots = qa("[data-ui='money.year-out-fig']", yr).filter((n) => n.textContent.trim() === "·");
  eq(dots.length, 0, "502: No stray dots on empty months");
  const leg = q("[data-ui~='money.year-card'] .k-legend").textContent;
  assert(/from the Wishlist/.test(leg) && !/Budget Planner/.test(leg), "503: Year legend says Wishlist, not Budget Planner: " + leg);
  K.moneyUI.parts.visit.monthMode = "month";
  eq(app.errors, [], "errors");
});

step("P2 · 506/507/509/783: Overview axis collision, trial chip, low-data start list & Safe to spend without income", async () => {
  await fresh({ clock: "2026-12-14T10:00:00" });
  const M = K.money;
  await mwipe();
  await mcb((c) => M.addTx({ date: "2026-12-05", minor: 1399, kind: "out", cat: "food", payee: "Uniqlo" }, c));
  K.show("money", "overview"); await settleN(15);
  const labels = qa(".k-mn-days-x > span").map((s) => s.textContent).filter(Boolean);
  assert(labels.includes("Today") && !labels.includes("15"), "506: Day 15 label dropped next to Today on 14 Dec: " + JSON.stringify(labels));
  assert(!q("[data-ui~='money.next']"), "509: Empty Next 14 days card hidden when no rules");
  assert(!q("[data-ui~='money.projection']"), "509: Redundant 7-day projection note omitted under 7 days");
  assert(q("[data-ui~='money.start-list']"), "509: Next steps start list shown on low-data Overview");
  assert(q("[data-ui~='money.add-income']").classList.contains("k-btn"), "509: Add income is a visible button, not a faint link");
  /* 783: 14 days of entries with no income */
  for (let d = 1; d <= 14; d++) {
    await mcb((c) => M.addTx({ date: "2026-12-" + String(d).padStart(2, "0"), minor: 400, kind: "out", cat: "food", payee: "Greggs" }, c));
  }
  M.addRule({ name: "Crunchyroll", kind: "out", cat: "subscriptions", minor: 599, sub: true, start: "2026-12-01", trialEnd: "2026-12-19", every: { n: 1, unit: "month" } });
  K.store.save();
  K.show("money", "overview"); await settleN(15);
  const safe = q("[data-ui~='money.safe']");
  assert(safe && /Add this month's income to see this/.test(safe.textContent) && !/Appears after a week/.test(safe.textContent), "783: Safe to spend explains missing income even with 14 days: " + (safe && safe.textContent));
  assert(q("[data-ui~='money.safe-income']", safe), "783: Safe to spend offers Add income button");
  const next = q("[data-ui~='money.next']");
  assert(next && /Crunchyroll/.test(next.textContent), "507: Next 14 days shows Crunchyroll trial");
  const trialRow = q(".k-mn-next--trial", next);
  assert(trialRow && q(".k-mn-grow .k-mn-next-chip", trialRow) && !q(".k-mn-strong.k-ellipsis", trialRow), "507: Trial chip sits below whole name");
  /* 509 polish: established manual account (income + budget, or >= 7 historical entries, 0 CSV imports) does NOT resurface Next steps at start of a new month */
  await mwipe();
  M.setBudget("food", 120);
  M.addRule({ name: "Allowance", kind: "in", cat: "allowance", amount: 200, start: "2026-10-01", every: { n: 1, unit: "month" } });
  for (let d = 1; d <= 8; d++) {
    await mcb((c) => M.addTx({ date: "2026-11-" + String(d).padStart(2, "0"), minor: 400, kind: "out", cat: "food", payee: "Greggs" }, c));
  }
  await mcb((c) => M.addTx({ date: "2026-12-02", minor: 550, kind: "out", cat: "food", payee: "Tesco" }, c));
  K.store.save();
  K.show("money", "overview"); await settleN(15);
  assert(!q("[data-ui~='money.start-list']"), "509: Established manual account with 0 CSV imports does not resurface Next steps on a new month");
  /* seven purchases on the first day are not a week of entries: Next steps stays, the side is not empty */
  await mwipe();
  M.rules().slice().forEach((r) => M.removeRule(r.id));
  M.setBudget("food", null);
  for (let n = 0; n < 8; n++) await mcb((c) => M.addTx({ date: "2026-12-14", minor: 400 + n, kind: "out", cat: "food", payee: "Greggs" }, c));
  K.store.save();
  K.show("money", "overview"); await settleN(15);
  assert(q(".k-mn-side [data-ui~='money.start-list']"), "509: eight entries on day one keep Next steps");
  /* and when nothing at all stands beside the categories, they take the whole width */
  const mcss = require("fs").readFileSync(require("path").join(__dirname, "../css/views/money.css"), "utf8");
  assert(q("[data-ui~='money.overview']").classList.contains("k-mn-cols--over") && /\.k-mn-cols--over:has\(> \.k-mn-side:empty\)\s*\{\s*grid-template-columns:\s*minmax\(0, 1fr\)/.test(mcss), "50d: an empty side gives up its column");
  /* 506: pay two days from Today: Today is said, Pay is the mark and the chip */
  M.addRule({ name: "Allowance", kind: "in", cat: "allowance", amount: 200, start: "2026-12-15", every: { n: 1, unit: "month" } });
  K.store.save(); K.show("money", "transactions"); await settleN(); K.show("money", "overview"); await settleN(15);
  const near = qa(".k-mn-days-x > span").map((s) => s.textContent);
  assert(near.includes("Today") && !near.includes("Pay") && q(".k-mn-day-mark[data-k='pay']"), "506: Pay does not collide with Today: " + near.filter(Boolean));
  eq(app.errors, [], "errors");
});

step("P3 · 505/511/512/514/515/516/518/520/710: Confirm all checklist, Pots, Budgets, Filters, Toast Undo, Import touch & Pot validation", async () => {
  await fresh({ clock: "2026-12-14T10:00:00" });
  const M = K.money;
  await mwipe();
  /* 505: Confirm all lists each entry, unticking skips it */
  M.addRule({ name: "Spotify", kind: "out", cat: "subscriptions", amount: 11.99, start: "2026-11-05", every: { n: 1, unit: "month" } });
  M.addRule({ name: "Bus pass", kind: "out", cat: "transport", amount: 42, start: "2026-12-10", every: { n: 1, unit: "month" } });
  K.store.save();
  K.show("money", "recurring"); await settleN(15);
  q("[data-ui~='money.occ-confirm-all']").click(); await settleN();
  const cdlg = q("[data-ui~='money.confirm-all-dialog']");
  assert(cdlg, "505: Confirm all opens checklist dialog");
  const ticks = qa("[data-ui='money.confirm-all-tick']", cdlg);
  eq(ticks.length, 3, "505: Lists all 3 due occurrences");
  assert(ticks.every((t) => t.checked), "505: All ticked by default");
  change(ticks[0], false); await settleN();
  assert(/Adds 2 entries/.test(q("[data-ui='money.confirm-all-total']", cdlg).textContent), "505: Total updates when unticked");
  q("[data-ui~='ui.confirm-yes']", cdlg).click(); await settleN(20);
  eq((await mall()).length, 2, "505: Only the 2 ticked occurrences were confirmed");

  /* 511 & 710: Pots placeholder & empty name error */
  M.addPot({ name: "Laptop", target: 90000, by: "2027-06-01", pinned: true });
  K.store.save();
  K.show("money", "pots"); await settleN(15);
  assert(!/drop one here/i.test(q("#main").textContent), "511: No 'drop one here' placeholder on Pots");
  assert(q("[data-ui='money.picture-add']"), "511: Add a picture button shown");
  assert(q(".k-mn-side [data-ui~='money.move-form'].k-mn-move"), "512: Move money card has k-mn-move inside k-mn-side");
  q("[data-ui='money.pot-add']").click(); await settleN();
  const pdlg = q("[data-ui~='ui.dialog']");
  q("[data-ui='money.pot-save']", pdlg).click(); await settleN();
  const perr = q("[data-ui='money.pot-name-err']", pdlg);
  assert(perr && !perr.hidden && /Give the pot a name\./.test(perr.textContent), "710: Empty pot name shows inline error");
  assert(q("input[aria-invalid='true']", pdlg), "710: Name input marked aria-invalid");
  closeDialogs();

  /* 514: Budgets omits 'No rollover' */
  M.setBudget("food", 120);
  M.setBudget("transport", 45);
  M.updateCategory("food", { rollover: true });
  K.store.save();
  K.show("money", "budgets"); await settleN(15);
  assert(!/No rollover/.test(q("[data-ui~='money.budgets']").textContent), "514: 'No rollover' not repeated on rows");
  assert(/Rollover on|rolled over/.test(q("[data-ui~='money.budgets']").textContent), "514: Rollover shown when enabled");

  /* 516: Transactions Filters toggle */
  K.show("money", "transactions"); await settleN(15);
  const fbtn = q("[data-ui='money.tx-filters']");
  assert(fbtn && fbtn.getAttribute("aria-expanded") === "false", "516: Filters button present, collapsed by default");
  fbtn.click(); await settleN();
  assert(fbtn.getAttribute("aria-expanded") === "true" && K.ui.hasState(q("[data-ui='money.tx-toolbar']"), "open"), "516: Filters button toggles filter panel");
  change(q("[data-ui='money.tx-cat']"), "food"); await settleN(15);
  eq(q("[data-ui='money.tx-filters']").textContent, "Filters (1)", "516: a category picked is counted at once");
  change(q("[data-ui='money.tx-cat']"), ""); await settleN(15);
  eq(q("[data-ui='money.tx-filters']").textContent, "Filters", "516: and uncounted when cleared");

  /* 518: Saving an entry shows toast with Undo that removes it */
  const nBefore = (await mall()).length;
  K.moneyUI.entryEditor(null); await settleN();
  const ed = q("[data-ui~='money.editor']");
  const amtIn = q("input[aria-label='Amount']", ed);
  amtIn.value = "4.50"; amtIn.dispatchEvent(new W.Event("input", { bubbles: true }));
  q("[data-ui='money.ed-save']", ed).click(); await settleN(20);
  const toastEl = q("#toast");
  assert(toastEl && /£4\.50 Food added/.test(toastEl.textContent), "518: Toast confirms saved entry: " + (toastEl && toastEl.textContent));
  eq((await mall()).length, nBefore + 1, "518: Entry saved");
  const undoBtn = qa(".k-toast-act", toastEl).find((b) => b.textContent === "Undo");
  assert(undoBtn, "518: Toast includes Undo button");
  undoBtn.click(); await settleN(20);
  eq((await mall()).length, nBefore, "518: Undo removes newly added entry");

  /* 520: Import dialog wording on touch */
  const mm = W.matchMedia;
  W.matchMedia = (mq) => ({ matches: /pointer:\s*coarse/.test(mq), media: mq, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  try {
    K.moneyUI.importDialog(); await settleN();
    const idlg = q("[data-ui~='money.import-dialog']");
    assert(idlg && /Choose a statement file/.test(idlg.textContent) && !/Drop a statement/.test(idlg.textContent), "520: Touch import says 'Choose a statement file'");
    closeDialogs();
  } finally { W.matchMedia = mm; }

  /* 507 / 512 / 514 / 515 / 516 / 520 CSS contracts */
  const css = fs.readFileSync(path.join(ROOT, "css/views/money.css"), "utf8");
  assert(/\.k-mn-side\s+\.k-card-head\s+\.k-card-meta\s*\{\s*flex:\s*1\s+1\s+auto/.test(css), "507: Side card meta flex-basis auto keeps header link on one row");
  assert(/\.k-mn-move\s+\.k-seg--fill\s+\.k-seg-item\s*\{[^}]*font-size:\s*var\(--fs-13\)/.test(css), "512: Move money switch keeps >= 12.5px body text floor (--fs-13)");
  assert(/@media\s*\(max-width:\s*1240px\)\s*\{[\s\S]*?\.k-mn-potgrid\s*>\s*\.k-mn-newpot:last-child:nth-child\(odd\)\s*\{\s*grid-column:\s*1\s*\/\s*-1/.test(css), "512: Odd last pot tile spans row from 1240px down");
  assert(/@media\s*\(max-width:\s*1240px\)\s*\{[\s\S]*?\.k-mn-potgrid\s*>\s*\.k-mn-newpot:last-child:nth-child\(even\)\s*\{\s*grid-column:\s*auto;\s*min-block-size:\s*var\(--mn-pot-tile-min\)/.test(css), "512: Even last pot tile resets to single column from 1240px down");
  assert(/\.k-mn-potgrid\s*>\s*\.k-mn-newpot:where\(:last-child:nth-child\(3n\s*\+\s*1\):nth-child\(n\s*\+\s*4\)\)\s*\{\s*grid-column:\s*1\s*\/\s*-1/.test(css), "512: Desktop 3-col incomplete final row uses :where() so <=1240px overrides it");
  assert(/\.k-dialog\.k-mn-dialog\s*\{[^}]*overflow:\s*hidden/.test(css) && /\.k-mn-dialog-body\s*\{[^}]*overflow-y:\s*auto/.test(css), "515: Dialog body scrolls with sticky foot");
  assert(/\.k-mn:has\(>\s*\.k-mn-fab\)\s*\{\s*padding-block-end:/.test(css), "516: Space reserved for phone FAB");
  assert(/\.k-mn-drop\s*\{[^}]*padding:/.test(css), "520: Import drop zone has padding");
  eq(app.errors, [], "errors");
});

/* ---------------- O · budget ---------------- */
step("O · boot JS <= 5,370,002 B, the lazy index current, run_smoke finds smoke214", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const held = new Set();
  for (const m of html.matchAll(/<template data-lazy="([^"]+)">([\s\S]*?)<\/template>/g)) {
    for (const s of m[2].matchAll(/<script src="([^"]+)"><\/script>/g)) held.add(s[1]);
  }
  const all = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]).filter((s) => !/^https?:/.test(s) && s !== "js/env.local.js");
  const bootBytes = all.filter((s) => !held.has(s)).reduce((n, s) => n + fs.statSync(path.join(ROOT, s)).size, 0);
  assert(bootBytes <= BOOT_CAP, "boot JS must stay <= " + BOOT_CAP + " B: got " + bootBytes);
  assert(held.has("js/modules/money.js") && held.has("js/modules/moneyimp.js"), "Money's pages stay lazy");
  const gl = spawnSync(process.execPath, [path.join(ROOT, "tools/gen_lazy_index.mjs"), "--check"], { cwd: ROOT, encoding: "utf8" });
  assert(gl.status === 0, "gen_lazy_index --check failed: " + gl.stdout + gl.stderr);
  const ls = spawnSync(process.execPath, [path.join(ROOT, "tools/run_smoke.mjs"), "--list"], { cwd: ROOT, encoding: "utf8" });
  assert(ls.status === 0 && /smoke214/.test(ls.stdout), "run_smoke --list must discover smoke214");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 4).join("\n       ")); }
  }
  if (app && app.window) app.window.close();
  console.log(failed ? `\nSMOKE214 FAIL — ${failed} of ${steps.length} step(s)` : `\nSMOKE214 OK — ${steps.length} steps`);
  process.exit(failed ? 1 : 0);
})();
