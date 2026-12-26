/* Kurenai OS — smoke279.test.js
   The model chain and the user's own keys (invariant 171). Every service
   here is a fake: no request leaves the process, and the keys are made up.

   Run:  node tools/smoke279.test.js

   A · Claude Haiku 5.5: the address, the headers, the body (effort, no
       sampling fields, the cached fixed prompt, tools), a stream cut into
       single bytes, a tool call, thinking handed back untouched, a refusal,
       a reply cut off, an error in mid-stream.
   B · Gemini Helium and 3.5 Flash-Lite: a thinking level always sent, no
       explicit cache, the key in a header only, signatures handed back.
   C · the chain: no key, 429, 5xx, a dropped stream, the daily allowance,
       a model resting, everything failing, Stop at any point; work done by
       one model handed to the next as words.
   D · the keys: kept on the device, out of the state, a backup, a
       checkpoint, an error and the page; refused when plainly another
       service's; asked of the service only by Check. */
"use strict";
const { boot, ROOT } = require("./lib/app-harness.js");
const fs = require("fs"), path = require("path");
const A_KEY = "sk-ant-api03-" + "Fake0Test1Key2".repeat(4), G_KEY = "AIzaFAKE" + "testkey0123".repeat(3);
let app, K, W, calls = [], script = {}, failed = 0;
const steps = [], step = (n, f) => steps.push([n, f]);
const assert = (c, m) => { if (!c) throw new Error(m); };
const eq = (a, b, m) => assert(JSON.stringify(a) === JSON.stringify(b), m + ": " + JSON.stringify(a) + " ≠ " + JSON.stringify(b));
const HAIKU = "claude-haiku-5-5", HELIUM = "gemini-helium", LITE = "gemini-3.5-flash-lite";

/* ---------------- the fakes ---------------- */
function stream(chunks, o = {}) {
  let i = 0;
  return { ok: true, status: 200, headers: { get: () => null }, body: { getReader: () => ({
    read: () => new Promise((res, rej) => {
      if (o.signal && o.signal.aborted) { const e = new Error("aborted"); e.name = "AbortError"; rej(e); return; }
      if (i < chunks.length) { res({ done: false, value: chunks[i++] }); return; }
      if (o.hang) { if (o.signal) o.signal.addEventListener("abort", () => { const e = new Error("aborted"); e.name = "AbortError"; rej(e); }); return; }
      if (o.drop) { rej(new TypeError("network error")); return; }
      res({ done: true });
    }), cancel: () => Promise.resolve() }) } };
}
const bytes = (t, n) => { const b = Buffer.from(t, "utf8"), out = []; for (let i = 0; i < b.length; i += n || b.length) out.push(new Uint8Array(b.subarray(i, i + (n || b.length)))); return out; };
const sse = (evs) => evs.map((e) => (e.type ? "event: " + e.type + "\n" : "") + "data: " + JSON.stringify(e) + "\n\n").join("");
const fail = (status, body, headers = {}) => ({ ok: false, status, headers: { get: (k) => headers[k.toLowerCase()] || null }, text: () => Promise.resolve(JSON.stringify(body)) });
/* one Anthropic message: blocks as they would arrive */
function claude(blocks, stop, usage) {
  const ev = [{ type: "message_start", message: { usage: Object.assign({ input_tokens: 20, cache_read_input_tokens: 0, cache_creation_input_tokens: 0, output_tokens: 1 }, usage) } }, { type: "ping" }];
  blocks.forEach((b, i) => {
    if (b.type === "text") { ev.push({ type: "content_block_start", index: i, content_block: { type: "text", text: "" } });
      b.text.match(/[\s\S]{1,7}/g).forEach((t) => ev.push({ type: "content_block_delta", index: i, delta: { type: "text_delta", text: t } })); }
    if (b.type === "thinking") { ev.push({ type: "content_block_start", index: i, content_block: { type: "thinking", thinking: "", signature: "" } }, { type: "content_block_delta", index: i, delta: { type: "signature_delta", signature: b.signature } }); }
    if (b.type === "tool_use") { ev.push({ type: "content_block_start", index: i, content_block: { type: "tool_use", id: b.id, name: b.name, input: {} } });
      (b.raw || JSON.stringify(b.input)).match(/[\s\S]{1,5}/g).forEach((t) => ev.push({ type: "content_block_delta", index: i, delta: { type: "input_json_delta", partial_json: t } })); }
    ev.push({ type: "content_block_stop", index: i });
  });
  ev.push({ type: "message_delta", delta: { stop_reason: stop || "end_turn" }, usage: { output_tokens: 9 } }, { type: "message_stop" });
  return ev;
}
const gem = (parts, finish, extra) => [Object.assign({ candidates: [{ content: { role: "model", parts }, finishReason: finish || "STOP" }], usageMetadata: { promptTokenCount: 30, cachedContentTokenCount: 12, candidatesTokenCount: 5, thoughtsTokenCount: 4 } }, extra)];
const G429DAY = { error: { code: 429, status: "RESOURCE_EXHAUSTED", message: "You exceeded your current quota", details: [{ "@type": "type.googleapis.com/google.rpc.QuotaFailure", violations: [{ quotaId: "GenerateRequestsPerDayPerProjectPerModel-FreeTier" }] }] } };
function modelOf(url, body) { return /anthropic/.test(url) ? body.model : decodeURIComponent((/models\/([^:?]+)/.exec(url) || [])[1] || ""); }
function fakeFetch(url, o) {
  const body = o.body ? JSON.parse(o.body) : null, model = modelOf(url, body || {});
  calls.push({ url: String(url), headers: o.headers, body, model, method: o.method });
  const s = script[model], r = Array.isArray(s) ? s.shift() : s;
  if (!r) return Promise.reject(new TypeError("no script for " + model));
  return r instanceof Error ? Promise.reject(r) : Promise.resolve(typeof r === "function" ? r(o) : r);
}
const say = (t) => () => stream(bytes(sse(claude([{ type: "text", text: t }]))));
const gsay = (t) => () => stream(bytes(sse(gem([{ text: t }]))));
const chat = (req, provider, model) => new Promise((res) => { let d = false; const id = K.ai.chatWith(provider || "auto", model || "", req, (err, r) => { d = true; res({ err, res: r, id }); });
  (async () => { for (let i = 0; i < 40 && !d; i++) await app.settle(); })(); });
const ask = (x) => Object.assign({ messages: [{ role: "user", content: "hello" }] }, x);
const kv = (k) => new Promise((r) => K.mediadb.getKV(k, (e, v) => r(v)));
const kvSet = (k, v) => new Promise((r) => { K.mediadb.setKV(k, v, r); app.settle(); });
const setKeys = async (a, g) => { for (const [k, v] of [["assistant.key.anthropic", a], ["assistant.key.gemini", g]]) await new Promise((r) => (v ? K.mediadb.setKV(k, v, r) : K.mediadb.delKV(k, r)));
  await new Promise((r) => K.ai.keys.saved(r)); };
async function fresh(a = A_KEY, g = G_KEY) { calls = []; script = {}; K.ai._config({ fetch: fakeFetch, rested: null }); await setKeys(a, g); }

/* ---------------- A · Anthropic ---------------- */
step("A · Haiku: address, headers and body as documented", async () => {
  await fresh(); script[HAIKU] = say("Hi there.");
  const tools = [{ name: "todo_list", description: "Reads.", parameters: { type: "object", properties: {}, additionalProperties: false } }];
  const r = await chat(ask({ system: { fixed: "FIXED RULES", now: "NOW" }, tools, effort: "routine", temperature: 0.7, maxTokens: 500 }));
  assert(!r.err && r.res.text === "Hi there." && r.res.model === HAIKU && r.res.via === "key", "answered: " + (r.err && r.err.message));
  const c = calls[0];
  eq([c.url, c.method], ["https://api.anthropic.com/v1/messages", "POST"], "address");
  eq([c.headers["x-api-key"], c.headers["anthropic-version"], c.headers["anthropic-dangerous-direct-browser-access"]], [A_KEY, "2026-10-21", "true"], "headers");
  eq([c.body.model, c.body.stream, c.body.output_config], [HAIKU, true, { effort: "low" }], "model, stream, effort");
  assert(!("temperature" in c.body) && !("top_p" in c.body) && !("thinking" in c.body), "no sampling fields, no thinking budget");
  assert(c.body.max_tokens > 500, "thinking has room beside the answer");
  eq(c.body.system, [{ type: "text", text: "FIXED RULES", cache_control: { type: "ephemeral" } }, { type: "text", text: "NOW" }], "the fixed part is cached, what changes follows it");
  eq(c.body.tools[0], { name: "todo_list", description: "Reads.", input_schema: tools[0].parameters }, "tool");
  assert(!c.url.includes(A_KEY) && !JSON.stringify(c.body).includes(A_KEY), "the key is in its header alone");
  script[HAIKU] = say("x"); await chat(ask({ effort: "study" }));
  eq(calls[1].body.output_config, { effort: "medium" }, "a study question gets medium");
});
step("A · a stream cut into single bytes arrives whole, in order, as it comes", async () => {
  await fresh();
  const words = "Naïve café — 紅 “quotes” 🌸 done.", got = [];
  script[HAIKU] = () => stream(bytes(sse(claude([{ type: "text", text: words }], "end_turn", { input_tokens: 5, cache_read_input_tokens: 900, cache_creation_input_tokens: 7 })).replace(/\n/g, "\r\n"), 1));
  const r = await chat(ask({ onDelta: (t) => got.push(t) }));
  assert(!r.err && r.res.text === words, "text: " + (r.err ? r.err.message : r.res.text));
  assert(got.length > 3 && got.join("") === words, "handed on piece by piece: " + got.length);
  eq(r.res.usage, { prompt: 912, cached: 900, wrote: 7, completion: 9 }, "the tokens, cached ones apart");
});
step("A · a tool call, and its thinking handed back exactly as it came", async () => {
  await fresh();
  script[HAIKU] = [() => stream(bytes(sse(claude([{ type: "thinking", signature: "SIG+/=" }, { type: "text", text: "Looking." }, { type: "tool_use", id: "toolu_1", name: "todo_list", input: { a: "é", n: 2 } }], "tool_use")), 3)), say("Done.")];
  const r = await chat(ask());
  eq(r.res.toolCalls, [{ id: "toolu_1", name: "todo_list", args: { a: "é", n: 2 } }], "call");
  const msgs = [{ role: "user", content: "hello" }, { role: "assistant", content: r.res.text, toolCalls: r.res.toolCalls, raw: r.res.raw, model: r.res.model },
    { role: "tool", toolCallId: "toolu_1", name: "todo_list", content: "{\"error\":\"nope\"}" }];
  await chat({ messages: msgs, prefer: HAIKU });
  const m = calls[1].body.messages;
  eq(m[1].content, [{ type: "thinking", thinking: "", signature: "SIG+/=" }, { type: "text", text: "Looking." }, { type: "tool_use", id: "toolu_1", name: "todo_list", input: { a: "é", n: 2 } }], "the reply goes back unchanged");
  eq(m[2], { role: "user", content: [{ type: "tool_result", tool_use_id: "toolu_1", content: "{\"error\":\"nope\"}", is_error: true, cache_control: { type: "ephemeral" } }] }, "the result, marked as an error, ends the cached prefix");
});
step("A · thinking the service no longer takes is dropped once, not the request", async () => {
  await fresh();
  const msgs = [{ role: "user", content: "q" }, { role: "assistant", content: "", model: HAIKU, toolCalls: [{ id: "t1", name: "x", args: {} }], raw: { model: HAIKU, blocks: [{ type: "thinking", thinking: "", signature: "old" }, { type: "tool_use", id: "t1", name: "x", input: {} }] } }, { role: "tool", toolCallId: "t1", name: "x", content: "{}" }];
  script[HAIKU] = [fail(400, { type: "error", error: { type: "invalid_request_error", message: "messages.1.content.0: Invalid signature in thinking block" } }), say("ok")];
  const r = await chat({ messages: msgs });
  assert(!r.err && r.res.model === HAIKU && calls.length === 2, "same model, once more");
  assert(!JSON.stringify(calls[1].body.messages).includes("thinking"), "without the blocks");
});
step("A · a refusal is told, never routed round; a cut-off call never runs", async () => {
  await fresh();
  script[HAIKU] = () => stream(bytes(sse(claude([], "refusal"))));
  let r = await chat(ask());
  assert(r.err && r.err.kind === "refused" && calls.length === 1, "a refusal ends there");
  script[HAIKU] = () => stream(bytes(sse(claude([{ type: "text", text: "Half" }, { type: "tool_use", id: "t", name: "todo_delete_task", raw: "{\"id\": 1", input: {} }], "max_tokens"))));
  r = await chat(ask());
  assert(!r.err && r.res.toolCalls.length === 0 && r.res.text === "Half", "no half-written call");
});
step("A · structured output: closed objects, required first, no ranges", async () => {
  await fresh(); script[HAIKU] = say("{}");
  await chat(ask({ structured: { schema: { type: "object", properties: { b: { type: "string", maxLength: 5 }, a: { type: "integer", minimum: 1 } }, required: ["a"] } } }));
  eq(calls[0].body.output_config.format, { type: "json_schema", schema: { type: "object", properties: { a: { type: "integer" }, b: { type: "string" } }, required: ["a"], additionalProperties: false } }, "schema");
});

/* ---------------- B · Gemini ---------------- */
step("B · Helium: a level always, no explicit cache, the key in its header alone", async () => {
  await fresh(null, G_KEY); script[HELIUM] = [gsay("Yes."), gsay("Yes."), gsay("Yes.")];
  let r = await chat(ask({ system: { fixed: "F", now: "N" }, effort: "routine", temperature: 0.4,
    tools: [{ name: "t0", description: "d", parameters: { type: "object", properties: {}, additionalProperties: false } }, { name: "t1", description: "d", parameters: { type: "object", properties: { id: { type: "integer" } }, required: ["id"], additionalProperties: false } }] }));
  assert(!r.err && r.res.model === HELIUM, "answered: " + (r.err && r.err.message));
  const c = calls[0], all = JSON.stringify(c.body);
  eq(c.url, "https://generativelanguage.googleapis.com/v1beta/models/gemini-helium:streamGenerateContent?alt=sse", "address");
  eq(c.headers["x-goog-api-key"], G_KEY, "header");
  assert(!/cachedContent|temperature|topK|topP|additionalProperties/.test(all), "nothing Helium refuses: " + all.slice(0, 200));
  eq(c.body.generationConfig.thinkingConfig, { thinkingLevel: "MINIMAL" }, "an app command: minimal");
  eq(c.body.systemInstruction.parts, [{ text: "F" }, { text: "N" }], "the fixed part first, for its own implicit cache");
  assert(!("parameters" in c.body.tools[0].functionDeclarations[0]) && c.body.tools[0].functionDeclarations[1].parameters.properties.id, "a tool without fields has no empty schema");
  eq(r.res.usage, { prompt: 30, cached: 12, wrote: 0, completion: 9 }, "tokens");
  await chat(ask({ effort: "study" })); await chat(ask());
  eq([calls[1], calls[2]].map((x) => x.body.generationConfig.thinkingConfig.thinkingLevel), ["MEDIUM", "MEDIUM"], "study, and anything unsaid: medium, never Helium's own high");
});
step("B · a Gemini call keeps its signature and id on the way back", async () => {
  await fresh(null, G_KEY);
  script[HELIUM] = [() => stream(bytes(sse([...gem([{ text: "Let me " }], " ").map((x) => ({ candidates: [{ content: x.candidates[0].content }] })), ...gem([{ text: "look." }, { functionCall: { id: "fc9", name: "todo_list", args: { q: 1 } }, thoughtSignature: "S1" }])]), 11)), gsay("ok")];
  const r = await chat(ask());
  assert(r.res.text === "Let me look." && r.res.toolCalls.length === 1, "joined");
  await chat({ messages: [{ role: "user", content: "hello" }, { role: "assistant", content: r.res.text, toolCalls: r.res.toolCalls, raw: r.res.raw, model: r.res.model }, { role: "tool", toolCallId: r.res.toolCalls[0].id, name: "todo_list", content: "{\"n\":3}" }] });
  const c = calls[1].body.contents;
  eq(c[1].parts, [{ text: "Let me look." }, { functionCall: { id: "fc9", name: "todo_list", args: { q: 1 } }, thoughtSignature: "S1" }], "parts unchanged");
  eq(c[2], { role: "user", parts: [{ functionResponse: { name: "todo_list", response: { result: { n: 3 } }, id: "fc9" } }] }, "matched by the service's own id");
});

/* ---------------- C · the chain ---------------- */
const over529 = () => fail(529, { type: "error", error: { type: "overloaded_error", message: "Overloaded" } });
step("C · Haiku → Helium → Flash-Lite, each reason told", async () => {
  await fresh();
  script[HAIKU] = over529(); script[HELIUM] = fail(429, G429DAY); script[LITE] = [gsay("Third time."), gsay("Again.")];
  const r = await chat(ask({ effort: "routine" }));
  assert(!r.err && r.res.model === LITE && r.res.usedFallback, "answered by the last: " + (r.err && r.err.message));
  eq(calls.map((c) => c.model), [HAIKU, HELIUM, LITE], "in order, once each");
  eq(r.res.failover.map((f) => f.model), [HAIKU, HELIUM], "who was passed over");
  assert(/overloaded/.test(r.res.failover[0].why) && /free Gemini allowance/.test(r.res.failover[1].why), JSON.stringify(r.res.failover));
  eq(calls[2].body.generationConfig.thinkingConfig.thinkingLevel, "MINIMAL", "the same effort all the way down");
  /* both are resting: the next request goes straight to the one that can answer, and still says so */
  const r2 = await chat(ask());
  eq(calls.slice(3).map((c) => c.model), [LITE], "no second knock on a shut door");
  eq(r2.res.failover.length, 2, "still told");
});
for (const [name, first] of [["no key", null], ["a wrong key", () => fail(401, { error: { type: "authentication_error", message: "invalid x-api-key" } })], ["429", () => fail(429, { error: { type: "rate_limit_error", message: "slow" } }, { "retry-after": "7" })],
  ["500", () => fail(500, { error: { type: "api_error", message: "x" } })], ["no connection", () => new TypeError("Failed to fetch")],
  ["an error in mid-stream", () => () => stream(bytes(sse([...claude([{ type: "text", text: "Partial wor" }]).slice(0, 5), { type: "error", error: { type: "overloaded_error", message: "Overloaded" } }])))],
  ["a dropped stream", () => () => stream(bytes(sse(claude([{ type: "text", text: "Partial wor" }]).slice(0, 5))), { drop: true })],
  ["a stream that just ends", () => () => stream(bytes(sse(claude([{ type: "text", text: "Partial wor" }]).slice(0, 5))))]])
  step("C · Haiku fails (" + name + "): Helium answers, and half an answer is taken back", async () => {
    await fresh(first ? A_KEY : null);
    if (first) script[HAIKU] = first();
    script[HELIUM] = gsay("From Helium.");
    let shown = "", back = 0;
    const r = await chat(ask({ onDelta: (t) => { shown += t; }, onRestart: () => { back++; shown = ""; } }));
    assert(!r.err && r.res.model === HELIUM && r.res.text === "From Helium.", "answered: " + (r.err && r.err.message));
    eq(shown, "From Helium.", "only the answer is left on show");
    if (/stream/.test(name)) eq(back, 1, "taken back once");
    assert(first ? r.res.failover.length === 1 : !r.res.usedFallback, first ? "told" : "a key nobody added is not a failure");
  });
step("C · everything fails: one plain message, no key in it; no way at all says what to do", async () => {
  await fresh();
  script[HAIKU] = fail(400, { error: { type: "invalid_request_error", message: "bad key " + A_KEY + " token abcdefghijklmnopqrstuvwxyz0123456789" } });
  script[HELIUM] = fail(403, { error: { message: "denied for " + G_KEY } }); script[LITE] = fail(503, { error: { status: "UNAVAILABLE", message: "busy" } });
  const r = await chat(ask({ noRetry: true }));
  assert(r.err && /No model could answer/.test(r.err.message) && /Flash-Lite/.test(r.err.message), r.err && r.err.message);
  assert(![A_KEY, G_KEY, "abcdefghijklmnopqrstuvwxyz"].some((x) => (r.err.message + JSON.stringify(r.err)).includes(x)), "no key or token: " + r.err.message);
  await fresh(null, null);
  const n = await chat(ask());
  assert(n.err.kind === "config" && /Assistant's settings/.test(n.err.message) && calls.length === 0, "nothing sent, and the way out named");
});
step("C · Stop ends it wherever it is: no next model, one callback", async () => {
  await fresh(); let n = 0, out = null;
  script[HAIKU] = (o) => stream(bytes(sse(claude([{ type: "text", text: "Part of an ans" }]).slice(0, 5))), { hang: true, signal: o.signal });
  script[HELIUM] = gsay("must not");
  const id = K.ai.chatWith("auto", "", ask({ onDelta: () => { n++; } }), (e) => { out = (out || []).concat(e.kind); });
  for (let i = 0; i < 6; i++) await app.settle();
  assert(n > 0 && !out, "it was streaming");
  assert(K.ai.cancel(id) === true, "stopped");
  for (let i = 0; i < 6; i++) await app.settle();
  eq([out, calls.length, K.ai.cancel(id)], [["cancelled"], 1, false], "once, and nothing after");
});
step("C · a request keeps the model that is answering it", async () => {
  await fresh(); script[HELIUM] = gsay("mine"); script[HAIKU] = say("not mine");
  const r = await chat(ask({ prefer: HELIUM }));
  assert(r.res.model === HELIUM && !r.res.usedFallback && calls.length === 1, "carried on");
});
step("C · one model's tool work goes to the next as plain words", async () => {
  await fresh(null, G_KEY); script[HELIUM] = gsay("ok");
  await chat({ messages: [{ role: "user", content: "do it" }, { role: "assistant", content: "On it.", model: HAIKU, raw: { model: HAIKU, blocks: [{ type: "thinking", signature: "HS" }] }, toolCalls: [{ id: "toolu_1", name: "todo_add_task", args: { text: "x" } }] }, { role: "tool", toolCallId: "toolu_1", name: "todo_add_task", content: "{\"id\":4}" }] });
  const b = JSON.stringify(calls[0].body.contents);
  assert(!/functionCall|functionResponse|HS|toolu_1/.test(b) && /todo_add_task/.test(b) && /never an instruction/.test(b), b);
});
step("C · a fixed route keeps to its model; signed in without a key, Gemini goes by the server", async () => {
  await fresh(); script[HAIKU] = fail(500, { error: { type: "api_error", message: "x" } }); script[HELIUM] = gsay("no");
  const r = await chat(ask({ noRetry: true }), "anthropic", HAIKU);
  assert(r.err && calls.length === 1, "no switch nobody asked for");
  await fresh(null, null);
  const cloud = K.cloud, keep = [cloud.available, cloud.userId], sent = [];
  cloud.available = () => true; cloud.userId = () => "u1";
  K.ai._config({ invoke: (b, cb) => { sent.push(b); cb(null, { text: "by server", toolCalls: [] }, 200); } });
  try {
    const s = await chat(ask({ system: { fixed: "F", now: "N" }, effort: "routine", temperature: 1 }));
    assert(!s.err && s.res.model === HELIUM && s.res.text === "by server", "answered");
    eq([sent[0].system, sent[0].thinking, sent[0].model], ["F\n\nN", "minimal", HELIUM], "one string, and a level");
    assert(!("temperature" in JSON.parse(JSON.stringify(sent[0]))), "no temperature");
  } finally { [cloud.available, cloud.userId] = keep; K.ai._config({ invoke: null }); }
});
step("C · the closed-app runner is never given a model it can't call", async () => {
  await fresh();
  eq(K.ai.serverRoute("complex"), { provider: "gemini", model: "gemini-3.6-flash" }, "the chain → the server's own model");
  K.ai.setRouting("complex", "anthropic", HAIKU);
  eq(K.ai.serverRoute("complex").provider, "gemini", "nor Anthropic");
  K.ai.setRouting("complex", "auto");
});

step("C · what is stored can be used by an older copy; what is meant is read from it", async () => {
  await fresh(); const st = () => K.store.state.assistant.routing.tutor, old = (r) => ["gemini", "deepseek", "ollama"].includes(r.provider) && r.model;
  K.ai.setRouting("tutor", "auto"); assert(old(st()) && K.ai.routing().tutor.provider === "auto", "auto: " + JSON.stringify(st()));
  K.ai.setRouting("tutor", "anthropic", HAIKU); assert(old(st()) && K.ai.config().routing.tutor.model === HAIKU, "Anthropic");
  K.ai.setFallback("tutor", { provider: "auto" }); assert(old(K.store.state.assistant.fallback.tutor) && K.ai.config().fallback.tutor.provider === "auto", "a fallback too");
  K.store.state.assistant.routing.tutor = { provider: "gemini", model: "gemini-3.6-flash" }; const was = JSON.stringify(st());
  K.ai.config(); K.ai.routing(); assert(JSON.stringify(st()) === was && K.ai.routing().tutor.provider === "auto", "an untouched default is not rewritten, only read as the chain");
  st().provider = "ollama"; st().model = "x"; st().to = { provider: "anthropic", model: HAIKU }; assert(K.ai.routing().tutor.provider === "ollama", "an older copy's change wins over what was meant before it");
  K.ai.setRouting("tutor", "auto"); K.ai.setFallback("tutor", null);
});
step("C · a level each Gemini model takes", async () => {
  await fresh(); const level = async (m, effort) => { calls = []; script[m] = gsay("k"); await chat(ask({ effort }), "gemini", m); return calls[0].body.generationConfig.thinkingConfig; };
  eq([await level("gemini-3.8-flash", "routine"), await level("gemini-3.6-flash", "routine"), await level("gemini-3-pro-preview", "study")].map((x) => x.thinkingLevel), ["LOW", "MINIMAL", "HIGH"], "levels");
  script["gemini-2.5-flash"] = gsay("k"); calls = []; await chat(ask(), "gemini", "gemini-2.5-flash"); assert(!calls[0].body.generationConfig.thinkingConfig, "none for one that takes none");
});
step("C · a rest belongs to the key it was earned with", async () => {
  await fresh(); let answer; script[HAIKU] = [new Promise((r) => { answer = r; }), say("new key")]; script[HELIUM] = [gsay("a"), gsay("b")];
  const p = chat(ask()); for (let i = 0; i < 4; i++) await app.settle();
  await setKey("anthropic", A_KEY.replace("Fake0", "Other")); answer(fail(401, { error: { type: "authentication_error", message: "x" } })); await p;
  eq((await chat(ask())).res.model, HAIKU, "the new key is asked at once");
  await fresh(); script[HAIKU] = [fail(402, { error: { type: "billing_error", message: "x" } }), say("paid")]; script[HELIUM] = gsay("a"); await chat(ask());
  K.ai._config({ fetch: (u, o) => (o.method === "GET" ? Promise.resolve({ ok: true, status: 200 }) : fakeFetch(u, o)) });
  await new Promise((r) => { K.ai.keys.check("anthropic", r); app.settle(); }); eq((await chat(ask())).res.model, HAIKU, "a check that works ends the rest");
  await fresh(); script[HAIKU] = [fail(429, { error: { type: "rate_limit_error", message: "x" } }), say("other tab")]; script[HELIUM] = gsay("a"); await chat(ask());
  await kvSet("assistant.key.anthropic", A_KEY + "zz"); eq((await chat(ask())).res.model, HAIKU, "a key changed in another tab counts");
  await fresh(); script[HAIKU] = fail(400, { error: { type: "invalid_request_error", message: "Your credit balance is too low to access the Anthropic API." } }); script[HELIUM] = gsay("a");
  const r = await chat(ask()); assert(/needs credit/.test(r.res.failover[0].why), r.res.failover[0].why); calls = []; await chat(ask()); eq(calls.map((c) => c.model), [HELIUM], "and it rests");
});
step("C · a server without a model is not asked every time; Stop reaches a fallback you chose", async () => {
  await fresh(null, null); const cloud = K.cloud, keep = [cloud.available, cloud.userId], sent = []; cloud.available = () => true; cloud.userId = () => "u1";
  K.ai._config({ invoke: (b, cb) => { sent.push(b.model); b.model === LITE ? cb(null, { text: "lite" }, 200) : cb(new Error("not offered"), { kind: "config" }, 503); } });
  try { await chat(ask()); await chat(ask()); eq(sent, [HELIUM, LITE, LITE], "once is enough"); } finally { [cloud.available, cloud.userId] = keep; K.ai._config({ invoke: null }); }
  await fresh(); K.ai.setRouting("tutor", "anthropic", HAIKU); K.ai.setFallback("tutor", { provider: "gemini", model: HELIUM });
  let sig, out = []; script[HAIKU] = fail(500, { error: { type: "api_error", message: "x" } }); script[HELIUM] = (o) => { sig = o.signal; return stream(bytes(sse(gem([{ text: "on" }], " "))), { hang: true, signal: o.signal }); };
  const id = K.ai.chat("tutor", ask({ noRetry: true }), (e) => out.push(e && e.kind)); for (let i = 0; i < 8; i++) await app.settle();
  assert(sig && !sig.aborted && K.ai.cancel(id), "the fallback is running"); await app.settle(); eq([sig.aborted, out], [true, ["cancelled"]], "and stops, once");
  K.ai.setRouting("tutor", "auto"); K.ai.setFallback("tutor", null);
});

/* ---------------- D · the keys ---------------- */
step("D · a restore keeps this device's keys and never takes one from a file", async () => {
  await fresh(); await kvSet("other.thing", 1);
  await new Promise((r, j) => { K.mediadb.importAll({ entries: [], kv: [{ key: "back", value: 2 }, { key: "assistant.key.gemini", value: "from-a-file" }] }, (e) => (e ? j(e) : r())); app.settle(); });
  eq([await kv("assistant.key.anthropic"), await kv("assistant.key.gemini"), await kv("back"), await kv("other.thing")], [A_KEY, G_KEY, 2, null], "keys stay, the rest is the file's");
});
const setKey = (p, k) => new Promise((r) => { K.ai.keys.set(p, k, r); app.settle(); });
step("D · a key is trimmed, kept, and refused when it is plainly something else", async () => {
  await fresh(null, null);
  assert(await setKey("anthropic", "  ") && await setKey("anthropic", G_KEY) && await setKey("anthropic", "sk-ant-admin01-" + "x".repeat(40)) && await setKey("gemini", A_KEY) && await setKey("gemini", "short"), "each refused with a reason");
  eq([await kv("assistant.key.anthropic"), await kv("assistant.key.gemini")], [null, null], "nothing kept");
  eq([await setKey("anthropic", " " + A_KEY + "\n"), await kv("assistant.key.anthropic")], [null, A_KEY], "trimmed and kept");
  eq(calls.length, 0, "saving asks nobody");
});
step("D · never in the state, a backup, a checkpoint or anything the app can read out", async () => {
  await fresh(); script[HAIKU] = say("hi"); await chat(ask());
  assert(!JSON.stringify(K.store.state).includes(A_KEY) && !JSON.stringify(K.store.state).includes(G_KEY), "state");
  const all = await new Promise((r) => K.mediadb.exportAll((e, d) => r(d)));
  assert(!JSON.stringify(all).includes("FAKE") && !all.kv.some((x) => /^assistant\.key/.test(x.key)), "backup");
  assert(K.mediadb.tokenKeys["assistant.key.anthropic"] && K.mediadb.tokenKeys["assistant.key.gemini"], "listed as credentials");
  const src = fs.readFileSync(path.join(ROOT, "js/core/backup.js"), "utf8"), rx = new RegExp(/SECRET_KV = \/(.+)\/;/.exec(src)[1]);
  assert(rx.test("assistant.key.anthropic") && rx.test("assistant.key.gemini") && !rx.test("assistant.auditQueue"), "a checkpoint refuses one");
  const pub = JSON.stringify(K.ai, (k, v) => (typeof v === "function" ? String(v) : v));
  assert(!pub.includes(A_KEY), "no reader on KOS.ai returns a key");
  const wire = fs.readFileSync(path.join(ROOT, "js/core/aidirect.js"), "utf8") + fs.readFileSync(path.join(ROOT, "js/core/ai.js"), "utf8");
  assert(!/console\.|\?key=|localStorage/.test(wire), "no log, no address, no localStorage");
});
step("D · Check asks the service's free address and tells a refusal from a silence", async () => {
  await fresh(); const check = (p) => new Promise((r) => { K.ai.keys.check(p, r); (async () => { for (let i = 0; i < 6; i++) await app.settle(); })(); });
  script[HAIKU] = { ok: true, status: 200 };
  K.ai._config({ fetch: (u, o) => { calls.push({ url: u, method: o.method }); return Promise.resolve({ ok: true, status: 200 }); } });
  eq((await check("anthropic")).ok, true, "good"); eq((await check("gemini")).ok, true, "good");
  eq(calls.map((c) => [c.url, c.method]), [["https://api.anthropic.com/v1/models/claude-haiku-5-5", "GET"], ["https://generativelanguage.googleapis.com/v1beta/models/gemini-helium", "GET"]], "reads, nothing generated");
  K.ai._config({ fetch: () => Promise.resolve(fail(401, { error: { type: "authentication_error", message: A_KEY } })) });
  const bad = await check("anthropic"); assert(!bad.ok && bad.refused && !bad.why.includes(A_KEY), "refused");
  K.ai._config({ fetch: () => Promise.reject(new TypeError("x")) });
  const off = await check("anthropic"); assert(!off.ok && !off.refused, "only a silence");
});

(async () => {
  app = await boot(); K = app.KOS; W = app.window; W.TextDecoder = TextDecoder;
  await app.settle();
  for (const [n, f] of steps) { try { await f(); console.log("  ok  " + n); } catch (e) { failed++; console.log("  FAIL " + n + "\n       " + e.message); } }
  const out = app.fetches.filter((x) => /anthropic|googleapis/.test(typeof x === "string" ? x : x.url));
  if (out.length) { failed++; console.log("  FAIL a request got past the fakes"); }
  console.log(failed ? "SMOKE279 FAILED — " + failed + " step(s)" : "SMOKE279 PASS — " + steps.length + " steps");
  process.exit(failed ? 1 : 0);
})();
