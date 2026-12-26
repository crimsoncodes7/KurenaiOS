/* Kurenai OS — smoke280.test.js
   The Assistant from the box you type in to the reply on screen
   (invariant 171), with Claude and Google played by fakes.

   Run:  node tools/smoke280.test.js

   E · tool routing: what a request is offered, how much of it there is, how
       hard the model is asked to think, and the way to a tool left out.
   F · the loop: app_find_tools and app_run_tool pass every gate the tool
       itself has; the instructions and tools stay byte for byte the same
       from step to step, so the service's cache is hit.
   G · the thread: words appear as they arrive, a step's words give way to
       the answer, Stop keeps what came, and each reply names its model.
   H · settings: a key goes in, is never shown again, is checked, comes out;
       Automatic needs no model or fallback chosen. */
"use strict";
const { JSDOM } = require("jsdom");
const fs = require("fs"), path = require("path"), ROOT = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const { window } = new JSDOM(html, { url: "http://localhost/index.html", runScripts: "outside-only", pretendToBeVisual: true });
const { indexedDB, IDBKeyRange } = require("fake-indexeddb");
Object.assign(window, { indexedDB, IDBKeyRange, TextDecoder, confirm: () => true, __kosAutoConfirm: true, requestAnimationFrame: (cb) => setTimeout(cb, 0) });
window.HTMLCanvasElement.prototype.getContext = () => new Proxy({}, { get: (t, k) => (k === "measureText" ? () => ({ width: 10 }) : () => {}), set: () => true });
const escaped = [], errors = [];
window.addEventListener("error", (e) => errors.push(e.message));
window.fetch = (u) => { escaped.push(String(u)); return Promise.resolve({ ok: true, status: 200, headers: { get: () => null }, json: () => Promise.resolve({}), text: () => Promise.resolve("") }); };
for (const [, src] of html.matchAll(/<script src="([^"]+)"><\/script>/g)) { try { window.eval(fs.readFileSync(path.join(ROOT, src), "utf8")); } catch (e) { errors.push(src + ": " + e.message); } }
const K = window.KOS, doc = window.document, O = K.ai.orchestrator, T = K.ai.tools, S = K.assistant.state || K.assistant.S;
if (K.autosync) K.autosync.stop(); if (K.cloudsync) K.cloudsync.stop();
O._config({ auditApi: { insert: (r, cb) => cb(null), update: (i, p, cb) => cb(null) } });
const tick = (ms) => new Promise((r) => setTimeout(r, ms || 0));
const until = async (f, m) => { for (let i = 0; i < 300; i++) { if (f()) return; await tick(10); } throw new Error("waited for: " + m); };
const steps = [], step = (n, f) => steps.push([n, f]);
const assert = (c, m) => { if (!c) throw new Error(m); };
const A_KEY = "sk-ant-api03-" + "Fake0Test1Key2".repeat(4), G_KEY = "AIzaFAKE" + "testkey0123".repeat(3);
const HAIKU = "claude-haiku-5-5", HELIUM = "gemini-helium";
const q = (s, r) => (r || doc).querySelector("[data-ui~='" + s + "']"), qa = (s) => [...doc.querySelectorAll("[data-ui~='" + s + "']")];

/* a stream the test feeds by hand */
let calls = [], queue = [];
const enc = (e) => new Uint8Array(Buffer.from("data: " + JSON.stringify(e) + "\n\n"));
function pipe(sig) {
  const buf = []; let wake = null, over = false, dead = null;
  const p = { push: (...e) => { e.forEach((x) => buf.push(enc(x))); if (wake) wake(); }, end: () => { over = true; if (wake) wake(); }, aborted: () => !!dead };
  if (sig) sig.addEventListener("abort", () => { dead = Object.assign(new Error("aborted"), { name: "AbortError" }); if (wake) wake(); });
  p.res = { ok: true, status: 200, headers: { get: () => null }, body: { getReader: () => ({ cancel: () => Promise.resolve(), read: async () => {
    while (!buf.length && !over && !dead) await new Promise((r) => { wake = r; });
    if (dead) throw dead; return buf.length ? { done: false, value: buf.shift() } : { done: true }; } }) } };
  return p;
}
const START = { type: "message_start", message: { usage: { input_tokens: 40, cache_read_input_tokens: 3000, cache_creation_input_tokens: 0, output_tokens: 1 } } };
const text0 = { type: "content_block_start", index: 0, content_block: { type: "text", text: "" } };
const td = (t) => ({ type: "content_block_delta", index: 0, delta: { type: "text_delta", text: t } });
const fin = (r) => [{ type: "content_block_stop", index: 0 }, { type: "message_delta", delta: { stop_reason: r || "end_turn" }, usage: { output_tokens: 12 } }, { type: "message_stop" }];
const say = (t) => (p) => { p.push(START, text0, td(t), ...fin()); p.end(); };
const use = (name, input, words) => (p) => { p.push(START, text0, td(words || "One moment."), { type: "content_block_stop", index: 0 },
  { type: "content_block_start", index: 1, content_block: { type: "tool_use", id: "tu" + calls.length, name, input: {} } }, { type: "content_block_delta", index: 1, delta: { type: "input_json_delta", partial_json: JSON.stringify(input) } },
  { type: "content_block_stop", index: 1 }, { type: "message_delta", delta: { stop_reason: "tool_use" }, usage: { output_tokens: 5 } }, { type: "message_stop" }); p.end(); };
const gsay = (t) => (p) => { p.push({ candidates: [{ content: { role: "model", parts: [{ text: t }] }, finishReason: "STOP" }], usageMetadata: { promptTokenCount: 9, candidatesTokenCount: 2 } }); p.end(); };
const err = (status, body) => ({ status, body });
let last = null;
function fake(url, o) {
  calls.push({ url: String(url), body: o.body ? JSON.parse(o.body) : null });
  const n = queue.shift();
  if (!n) return Promise.reject(new TypeError("nothing scripted"));
  if (n.status) return Promise.resolve({ ok: false, status: n.status, headers: { get: () => null }, text: () => Promise.resolve(JSON.stringify(n.body)) });
  last = pipe(o.signal); n(last); return Promise.resolve(last.res);
}
const hold = () => {};
const kv = (k, v) => new Promise((r) => (v ? K.mediadb.setKV(k, v, r) : K.mediadb.delKV(k, r)));
async function fresh(a = A_KEY, g = G_KEY) {
  if (O.isBusy()) { K.assistant.cancel(); await tick(20); }
  await kv("assistant.key.anthropic", a); await kv("assistant.key.gemini", g); await new Promise((r) => K.ai.keys.saved(r));
  calls = []; queue = []; K.ai._config({ fetch: fake, rested: null }); K.assistant.newConversation(); await tick(10);
}
const send = (o) => new Promise((res) => { const ev = { results: [], ask: null, texts: [] };
  O.send(o, { onText: (p) => ev.texts.push(p), onToolResult: (p) => ev.results.push(p), onConfirmationNeeded: (p) => { ev.ask = p; res(ev); }, onError: (p) => { ev.error = p.message; }, onDone: (p) => { ev.done = p; res(ev); } }); });

/* ---------------- E · routing ---------------- */
const all = { has: () => true };
const pick = (t, o) => T.route(Object.assign({ text: t, view: "home", category: "complex", allowed: all }, o));
step("E · each request is offered the tools it needs, few and small", async () => {
  assert(!errors.length, errors.join(" | "));
  const want = [
    ["remind me to email my teacher tomorrow at 5pm", "todo_add_task", "routine"], ["what's due this week?", "assignments_list", "routine"],
    ["delete the dentist appointment", "calendar_delete_event", "routine"], ["I spent £12 on lunch", "money_add_transaction", "routine"],
    ["mark episode 5 of Frieren as watched", "collection_update_entry", "routine"], ["start a 25 minute focus session", "focus_start_session", "routine"],
    ["add a goal to finish 10 books this year", "goals_add", "routine"], ["make 8 flashcards on hash tables", "study_propose_flashcards", "study"],
    ["explain Dijkstra's algorithm", "study_read_notes", "study"], ["Why is quicksort O(n log n) on average?", "study_read_notes", "study"],
    ["how ready am I for my CS mock", "exam_detail", null], ["am I ahead or behind in maths", "pacing_get_week", null]
  ];
  const miss = [], names = T.names();
  for (const [t, tool, eff] of want) {
    if (!names.includes(tool)) { miss.push("(no such tool " + tool + ")"); continue; }
    const r = pick(t), size = JSON.stringify(T.schemas(r.names).concat(T.META)).length, e = O._effort(t, "complex", r.groups);
    if (!r.names.includes(tool)) miss.push(t + " lacks " + tool + ": " + r.names.join(" "));
    if (r.names.length + T.META.length > T.ROUTE_MAX) miss.push(t + ": " + r.names.length);
    if (size > 12000) miss.push(t + ": " + size + " characters of tools");
    if (eff && e !== eff) miss.push(t + ": " + e);
  }
  assert(!miss.length, miss.join(" | "));
});
step("E · every tool can be reached, and only what is allowed is offered or found", async () => {
  const groups = new Set(Object.values(T.GROUPS).flatMap((g) => g[1]).concat(["app_get_context", "app_navigate", "search_app"]));
  assert(!T.names().filter((n) => !groups.has(n)).length, "in no group: " + T.names().filter((n) => !groups.has(n)));
  const lost = T.names().filter((n) => !T.find(n.replace(/_/g, " "), all).includes(n));
  assert(!lost.length, "not found by its own name: " + lost);
  const only = { has: (n) => n === "app_get_context" || n === "money_overview" };
  assert(pick("I spent £12", { allowed: only }).names.every((n) => only.has(n)) && T.find("money transaction add", only).every((n) => only.has(n)), "permissions hold in both");
  assert(JSON.stringify(pick("what's due?").names) === JSON.stringify(pick("what's due?").names), "the same every time");
});

step("E · the tool for the verb is always offered", async () => {
  const has = (t, n, o) => assert(pick(t, o).names.includes(n), t + " lacks " + n + ": " + pick(t, o).names.join(" "));
  has("remove Frieren from my anime list", "collection_delete_entry"); has("delete the lunch transaction", "money_delete_transaction"); has("delete the flashcard about stacks", "study_delete_flashcard");
  has("delete it", "collection_delete_entry", { used: ["collection_add_entry"] }); has("delete it", "study_delete_flashcard", { used: ["study_add_flashcard"] });
  has("change my maths exam date", "exam_update"); has("delete absolutely everything in my plan in pacing", "pacing_delete_rows"); has("clear all my notifications", "notifications_clear"); has("rename my morning routine", "routine_update"); has("mark binary trees as done", "study_set_topic_status"); has("remove Frieren from my anime list", "collection_list_entries");
});

/* ---------------- F · the loop ---------------- */
step("F · Stop on an approval card stops what came after it too", async () => {
  await fresh(); K.show("home"); const made = K.reminders.add({ title: "Keep me" }), text = () => JSON.stringify([K.store.state.todo, K.store.state.reminders]);
  queue = [(p) => { p.push(START); [["todo_delete_task", { id: String(made.id) }], ["todo_add_task", { text: "after the stop" }]].forEach(([name, input], i) => p.push({ type: "content_block_start", index: i, content_block: { type: "tool_use", id: "t" + i, name, input: {} } },
    { type: "content_block_delta", index: i, delta: { type: "input_json_delta", partial_json: JSON.stringify(input) } }, { type: "content_block_stop", index: i })); p.push({ type: "message_delta", delta: { stop_reason: "tool_use" }, usage: {} }, { type: "message_stop" }); p.end(); }];
  let id; const ev = await new Promise((res) => { const e = {}; id = O.send({ userText: "delete a reminder", category: "complex", conversationKey: "f6" }, { onConfirmationNeeded: () => res(e), onDone: (p) => { e.done = p; res(e); } }); });
  assert(!ev.done, "the card is up"); O.cancel(id); await tick(80);
  assert(ev.done && ev.done.status === "cancelled" && !/after the stop/.test(text()) && /Keep me/.test(text()) && !O.isBusy(), "nothing more ran");
});
step("F · a tool name nobody has is an error, not a hang; an earlier tool is known in a reopened chat", async () => {
  await fresh(); queue = [use("constructor", {}), say("Sorry.")];
  const ev = await send({ userText: "hello", category: "complex", conversationKey: "f7" });
  assert(ev.done && ev.done.status === "complete" && calls[1].body.messages[2].content[0].is_error, "answered");
  assert(/\[used tool \[a-z_\]\+\//.test(fs.readFileSync(path.join(ROOT, "js/core/aiorchestrator.js"), "utf8")), "“[used tool x — ok]” is read as well as “[used tool x]”");
});
step("F · a tool left out is found and run, through its own gates", async () => {
  await fresh(); K.show("home");
  queue = [use("app_find_tools", { query: "add a task reminder" }), use("app_run_tool", { tool: "todo_add_task", input: JSON.stringify({ text: "Buy ink" }) }), say("Added.")];
  const ev = await send({ userText: "hello there", category: "complex", conversationKey: "f1" });
  assert(ev.done && ev.done.status === "complete" && ev.texts[0].text === "Added.", ev.error || "finished");
  assert(JSON.stringify(K.store.state).includes("Buy ink"), "it ran");
  assert(ev.results.some((r) => r.tool === "todo_add_task"), "and is receipted by its own name: " + JSON.stringify(ev.results.map((r) => r.tool)));
  const found = JSON.stringify(calls[1].body.messages[2]);
  assert(/todo_add_task/.test(found) && /parameters|properties/.test(found), "found with what it takes");
  const fixed = (c) => JSON.stringify([c.body.system, c.body.tools, c.body.output_config]);
  assert(calls.length === 3 && fixed(calls[0]) === fixed(calls[1]) && fixed(calls[1]) === fixed(calls[2]), "instructions, tools and effort the same at every step");
  assert(calls[0].body.system[0].cache_control && !/\d{4}-\d\d-\d\d|\d\d:\d\d/.test(calls[0].body.system[0].text), "nothing that changes with the clock is in the cached part");
});
step("F · app_run_tool opens no side door: asking first, permissions, bad arguments, itself", async () => {
  await fresh();
  const tasks = () => JSON.stringify([K.store.state.todo, K.store.state.reminders]);
  const found = []; (function walk(o) { if (!o || typeof o !== "object") return; if (o.id != null && /Buy ink/.test(String(o.text || o.title || ""))) found.push(o.id); Object.values(o).forEach(walk); })([K.store.state.todo, K.store.state.reminders]);
  const id = found[0];
  assert(id != null, "the task made above");
  assert(T.get("todo_delete_task").tier === "consequential", "a deletion asks first");
  queue = [use("app_run_tool", { tool: "todo_delete_task", input: JSON.stringify({ id: String(id) }) }), say("Left alone.")];
  let ev = await send({ userText: "hello", category: "complex", conversationKey: "f2" });
  assert(ev.ask && ev.ask.tool === "todo_delete_task" && !ev.done, "it stops and asks, naming the real tool: " + JSON.stringify(ev));
  assert(/Buy ink/.test(tasks()), "nothing has run");
  O.reject(ev.ask.confirmationId); await until(() => !O.isBusy(), "the end"); assert(/Buy ink/.test(tasks()), "nor after a no");
  for (const [args, why] of [[{ tool: "app_run_tool", input: JSON.stringify({ tool: "todo_add_task", input: "{\"text\":\"loop\"}" }) }, "itself"], [{ tool: "no_such_tool", input: "{}" }, "unknown"], [{ tool: "todo_add_task", input: "{\"nonsense\":1}" }, "bad arguments"], [{ tool: "todo_add_task", input: "{\"text\":" }, "broken JSON"], [{ input: "{}" }, "no name"]]) {
    await fresh(); const before = tasks();
    queue = [use("app_run_tool", args), say("No.")];
    ev = await send({ userText: "hello", category: "complex", conversationKey: "f3" + why });
    assert(calls.length === 2 && calls[1].body.messages[2].content[0].is_error === true, why + " comes back as an error");
    assert(tasks() === before, why + ": nothing changed");
  }
});
step("F · a request stays with the model that took over", async () => {
  await fresh();
  queue = [err(529, { type: "error", error: { type: "overloaded_error", message: "Overloaded" } }),
    (p) => { p.push({ candidates: [{ content: { role: "model", parts: [{ functionCall: { id: "g1", name: "app_get_context", args: {} }, thoughtSignature: "SG" }] }, finishReason: "STOP" }] }); p.end(); }, gsay("Home.")];
  K.ai._config({ rested: null });
  const ev = await send({ userText: "where am I", category: "complex", conversationKey: "f4" });
  assert(ev.texts[0] && ev.texts[0].model === HELIUM && ev.texts[0].failover.length === 1, "told: " + JSON.stringify(ev));
  assert(calls.length === 3 && /helium/.test(calls[2].url) && JSON.stringify(calls[2].body).includes("SG"), "its own signature back to it");
});

step("F · a tool the user switched off is neither found nor run", async () => {
  await fresh(); O.setPermission("todo_add_task", "never");
  try {
    queue = [use("app_find_tools", { query: "add a task" }), use("app_run_tool", { tool: "todo_add_task", input: "{\"text\":\"sneaky\"}" }), say("No.")];
    await send({ userText: "hello", category: "complex", conversationKey: "f5" });
    assert(!/todo_add_task/.test(JSON.stringify(calls[1].body.messages[2])), "not found");
    assert(calls[2].body.messages[4].content[0].is_error && !/sneaky/.test(JSON.stringify([K.store.state.todo, K.store.state.reminders])), "not run");
  } finally { O.setPermission("todo_add_task", "auto"); }
});

/* ---------------- G · the thread ---------------- */
const rows = () => qa("asst.assistant").filter((n) => n.closest("[data-ui~='asst.page']"));
step("G · the reply is on screen while it is being written", async () => {
  await fresh(); K.show("assistant", { tab: "chat" }); await tick(60);
  queue = [hold]; K.assistant.submit("tell me about stacks");
  await until(() => last && calls.length, "the request");
  last.push(START, text0, td("A **stack** is last in,")); await until(() => rows().length === 1 && /last in,/.test(rows()[0].textContent), "the first words");
  const row = rows()[0];
  assert(row.dataset.state === "is-streaming" && row.getAttribute("aria-busy") === "true" && q("asst.stream-caret", row), "marked as still coming");
  assert(!q("asst.by", row), "no model line yet");
  last.push(td(" first out.")); await until(() => /first out/.test(rows()[0].textContent), "more words");
  assert(rows()[0] === row, "drawn in place, not the whole thread again");
  last.push(...fin()); last.end(); await until(() => !O.isBusy() && q("asst.by", rows()[0] || doc), "the end");
  assert(rows().length === 1 && !q("asst.stream-caret") && rows()[0].getAttribute("aria-busy") !== "true", "one row, finished");
  assert(q("asst.by", rows()[0]).textContent === "Claude Haiku 5.5" && !q("asst.by", rows()[0]).dataset.state, "the model, quietly");
  assert(/3,040 tokens in \(3,000 from cache\)/.test(q("asst.by", rows()[0]).title), "tokens on hover: " + q("asst.by", rows()[0]).title);
});
step("G · words before a tool give way to the answer; a switch of model is told once", async () => {
  await fresh(); queue = [use("app_get_context", {}, "Let me look at that."), say("You are on the Assistant.")];
  K.assistant.submit("where am I"); await until(() => !O.isBusy() && rows().length, "the answer");
  assert(rows().length === 1 && !/Let me look/.test(doc.body.textContent), "only the answer stays");
  await fresh(); queue = [err(429, { error: { type: "rate_limit_error", message: "x" } }), gsay("From the second.")];
  K.assistant.submit("hello again"); await until(() => !O.isBusy() && rows().length, "the answer");
  const by = q("asst.by", rows()[0]);
  assert(by.dataset.state === "is-failover" && /^Answered by Gemini Helium\. Claude Haiku 5\.5: /.test(by.textContent), by.textContent);
  assert(!/fallback you enabled/.test(doc.body.textContent), "no second notice in the thread");
});
step("G · half an answer from a model that drops out is taken away", async () => {
  await fresh(); queue = [(p) => { p.push(START, text0, td("Half a sent")); p.end(); }, gsay("Whole.")];
  K.assistant.submit("go"); await until(() => !O.isBusy() && rows().length, "the answer");
  assert(rows().length === 1 && /Whole\./.test(rows()[0].textContent) && !/Half a sent/.test(doc.body.textContent), rows().map((r) => r.textContent).join("|"));
});
step("G · Stop keeps what came, says so, and frees the box", async () => {
  await fresh(); queue = [hold]; K.assistant.submit("a long one");
  await until(() => calls.length && last, "the request"); last.push(START, text0, td("It begins")); await until(() => rows().length && /It begins/.test(rows()[0].textContent), "words");
  const p = last; K.assistant.cancel(); await until(() => !O.isBusy(), "the stop"); await tick(120);
  assert(p.aborted(), "the connection is closed, so nothing more is billed");
  assert(rows().length === 1 && /It begins/.test(rows()[0].textContent) && /Stopped before the end/.test(q("asst.by", rows()[0]).textContent) && !q("asst.stream-caret"), "kept and marked");
  queue = [say("Fine.")]; K.assistant.submit("next"); await until(() => !O.isBusy() && rows().length === 2, "the next reply");
});
step("G · another conversation during a reply: the old one stops and none of it lands", async () => {
  await fresh(); K.show("assistant", { tab: "chat" }); await tick(40); queue = [hold]; last = null; K.assistant.submit("a long one");
  await until(() => last, "the request"); last.push(START, text0, td("Old words")); await until(() => /Old words/.test(doc.body.textContent), "words");
  const p = last; K.assistant.newConversation(); p.push(td(" and more"), ...fin()); p.end(); await tick(150);
  assert(p.aborted() && !O.isBusy() && !/Old words|and more/.test(doc.body.textContent) && rows().length === 0, "gone");
  queue = [say("Fresh.")]; assert(K.assistant.submit("hello") !== false, "the box is free"); await until(() => !O.isBusy() && rows().length === 1, "the new reply"); assert(/Fresh/.test(rows()[0].textContent), "its own");
});
step("G · no model at all: the card says so and opens settings", async () => {
  await fresh(null, null); K.show("assistant", { tab: "chat" }); await tick(40);
  K.assistant.submit("hello"); await until(() => q("asst.open-settings"), "the way out");
  assert(calls.length === 0, "nothing sent"); q("asst.open-settings").click(); await tick(60);
  assert(q("asst.keys"), "settings open on the keys");
});

/* ---------------- H · settings ---------------- */
const keyRow = (p) => doc.querySelector("[data-ui~='asst.key-row'][data-key='" + p + "']");
step("H · a key goes in, is checked, is never shown again, and comes out", async () => {
  await fresh(null, null); K.show("assistant", { tab: "settings" }); await until(() => keyRow("gemini"), "the rows");
  const inp = q("asst.key-input", keyRow("anthropic"));
  assert(inp.type === "password" && inp.autocomplete === "off" && inp.getAttribute("aria-label"), "a hidden, named field");
  const put = (v) => { const r = keyRow("anthropic"), f = q("asst.key-input", r); f.value = v; f.form.dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true })); };
  put(G_KEY); await until(() => q("asst.key-status", keyRow("anthropic")).textContent, "a reason");
  assert(q("asst.key-input", keyRow("anthropic")).value === "" && !doc.body.innerHTML.includes(G_KEY), "cleared at once, not repeated");
  let asked = 0; K.ai._config({ fetch: (u) => { asked++; assert(/\/v1\/models\//.test(u), u); return Promise.resolve({ ok: true, status: 200 }); } });
  put(A_KEY); await until(() => q("asst.key-check", keyRow("anthropic")) && /works/.test(q("asst.key-status", keyRow("anthropic")).textContent), "saved and checked");
  assert(asked === 1 && !q("asst.key-input", keyRow("anthropic")) && !doc.documentElement.outerHTML.includes(A_KEY), "nowhere on the page");
  assert(doc.activeElement === q("asst.key-check", keyRow("anthropic")), "focus stays in the row");
  assert(/Haiku/.test(q("asst.page").textContent) && !JSON.stringify(K.store.state).includes(A_KEY), "the foot names the model; the state holds no key");
  q("asst.key-remove", keyRow("anthropic")).click(); await until(() => q("asst.key-input", keyRow("anthropic")), "removed");
  assert(await new Promise((r) => K.mediadb.getKV("assistant.key.anthropic", (e, v) => r(!v))), "gone from the device");
});
step("H · Automatic chooses for itself; a route you fix keeps its own model", async () => {
  const r = qa("asst.route-row")[0], [prov, fb] = r.querySelectorAll("select"), model = r.querySelector("input");
  assert(prov.value === "auto" && model.disabled && fb.disabled, "nothing to choose");
  const set = (v) => { prov.value = v; prov.dispatchEvent(new window.Event("change", { bubbles: true })); };
  set("anthropic"); assert(!model.disabled && model.value === HAIKU && K.ai.config().routing.tutor.model === HAIKU, "its own default, ready to change");
  set("gemini"); assert(model.value === HELIUM, "never the last one's id");
  set("auto"); assert(model.disabled && K.ai.config().routing.tutor.provider === "auto", "and back");
});

(async () => {
  let failed = 0; await tick(50);
  for (const [n, f] of steps) { try { await f(); console.log("  ok  " + n); } catch (e) { failed++; console.log("  FAIL " + n + "\n       " + e.message); } }
  const out = escaped.filter((u) => /anthropic\.com|googleapis/.test(u));
  if (out.length) { failed++; console.log("  FAIL a request got past the fakes: " + out.length); }
  console.log(failed ? "SMOKE280 FAILED — " + failed + " step(s)" : "SMOKE280 PASS — " + steps.length + " steps");
  process.exit(failed ? 1 : 0);
})();
