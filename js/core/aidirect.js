/* Kurenai OS — core/aidirect.js
   The two model services Kurenai calls with the user's OWN key, straight
   from this device (invariant 171): Anthropic's Messages API and Google's
   Gemini API. Loaded on first use (bundle "ai-direct", invariant 168);
   ai.js decides WHICH model answers, this file only speaks to it.

   What was checked against the official documentation (26 December 2026):
   · claude-haiku-5-5 — POST /v1/messages, anthropic-version 2026-10-21.
     Sampling fields are refused, effort sits in output_config, thinking is
     adaptive and counts towards max_tokens. A thinking block goes back
     untouched, or not at all. cache_control marks what may be cached, in
     the order tools → system → messages.
   · gemini-helium — thinks at "high" unless told otherwise, so a level is
     ALWAYS sent. It refuses explicit cachedContents: nothing here creates
     or names one, its caching is Google's own (implicit), which is why the
     unchanging text always comes first. Temperature is left out.
   · gemini-3.5-flash-lite — the same shape, "minimal" to "high".

   THE KEY goes in a request header to its own service and nowhere else:
   never in an address, a log line, an error message or the state.

   KOS.aiDirect.send(provider, o, cb) → one streamed request
     o: {key, model, request, effort, fetch, signal, onText(delta), onLive(),
         mkErr(kind, message, retryable)}
     cb(err | null, {text, toolCalls, usage, finishReason, raw})
     err carries: kind, busy (nothing ran; another model may take it), restMs
   KOS.aiDirect.check(provider, key, fetch, cb) → is the key accepted?
   KOS.aiDirect.shape(provider, key) → null, or why it cannot be that key   */
(function () {
  "use strict";
  var KOS = window.KOS = window.KOS || {};

  var ANTHROPIC = "https://api.anthropic.com/v1", ANTHROPIC_VERSION = "2026-10-21";
  var GOOGLE = "https://generativelanguage.googleapis.com/v1beta";
  /* the answer's budget is the caller's; thinking gets its own room on top */
  var ANSWER = 6000, THINK_ROOM = { minimal: 2000, low: 4000, medium: 8192 };
  var MINUTE = 60000;

  /* ---------------- shared ---------------- */
  /* a service's words may quote the key or a token: neither is ever shown */
  function scrub(text, key) {
    var t = String(text == null ? "" : text);
    if (key) t = t.split(key).join("…");
    return t.replace(/[A-Za-z0-9_-]{25,}/g, "…").replace(/\s+/g, " ").trim().slice(0, 200);
  }
  function head(res, name) { try { return res.headers && res.headers.get ? res.headers.get(name) : null; } catch (e) { return null; } }
  function parse(t) { try { return JSON.parse(t); } catch (e) { return null; } }
  function sys(s) { return s && typeof s === "object" ? s : { fixed: "", now: s || "" }; }
  function fail(o, kind, message, extra) {
    return Object.assign(o.mkErr(kind, scrub(message, o.key), kind === "network"), extra || {});
  }

  /* Server-sent events: hands each event's data on as it arrives. A chunk can
     end anywhere, inside a line or inside a character. */
  function readEvents(res, onLive, onData) {
    var buf = "", data = [];
    function line(l) {
      if (l === "") { if (data.length) { var d = data.join("\n"); data = []; onData(d); } return; }
      if (l.indexOf("data:") === 0) data.push(l.slice(l.charAt(5) === " " ? 6 : 5));
    }
    function take(text, end) {
      buf += text;
      var m, at = 0, rx = /\r\n|\n|\r/g;
      while ((m = rx.exec(buf))) {
        /* a lone \r at the very end may be half of \r\n: wait for the rest */
        if (m[0] === "\r" && m.index === buf.length - 1 && !end) break;
        line(buf.slice(at, m.index));
        at = m.index + m[0].length;
      }
      buf = buf.slice(at);
      if (end) { if (buf) line(buf); buf = ""; line(""); }
    }
    if (!res.body || !res.body.getReader) return res.text().then(function (t) { onLive(); take(t, true); });
    var reader = res.body.getReader(), dec = new TextDecoder("utf-8");
    return (function pump() {
      return reader.read().then(function (r) {
        if (r.done) { take(dec.decode(), true); return; }
        onLive();
        take(dec.decode(r.value, { stream: true }));
        return pump();
      });
    })().catch(function (e) { try { reader.cancel().catch(function () {}); } catch (e2) { /* already closed */ } throw e; });
  }

  /* ---------------- Anthropic ---------------- */
  function anthropicHeaders(key) {
    return { "content-type": "application/json", "x-api-key": key, "anthropic-version": ANTHROPIC_VERSION,
      "anthropic-dangerous-direct-browser-access": "true" };
  }
  /* structured output takes closed objects and no ranges; what it cannot
     hold, the caller's own validation still checks. Required fields come
     first: this model cannot go back for one it passed. */
  function closed(s) {
    if (!s || typeof s !== "object") return s;
    var out = {};
    ["type", "description", "enum", "const"].forEach(function (k) { if (s[k] !== undefined) out[k] = s[k]; });
    if (s.items) out.items = closed(s.items);
    if (s.anyOf) out.anyOf = s.anyOf.map(closed);
    if (s.minItems === 0 || s.minItems === 1) out.minItems = s.minItems;
    if (s.properties || s.type === "object") {
      var need = s.required || [], keys = Object.keys(s.properties || {});
      out.properties = {};
      need.concat(keys.filter(function (k) { return need.indexOf(k) < 0; })).forEach(function (k) {
        if (s.properties && s.properties[k]) out.properties[k] = closed(s.properties[k]);
      });
      out.required = need.slice();
      out.additionalProperties = false;
    }
    return out;
  }
  function okId(id) { return String(id || "call").replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 64); }
  function toAnthropic(o, noThoughts) {
    var r = o.request, out = [], s = sys(r.system);
    function add(role, blocks) {
      if (!blocks.length) return;
      var last = out[out.length - 1];
      if (last && last.role === role) last.content = last.content.concat(blocks);
      else out.push({ role: role, content: blocks });
    }
    r.messages.forEach(function (m) {
      if (m.role === "tool") {
        var p = parse(m.content), b = { type: "tool_result", tool_use_id: okId(m.toolCallId), content: String(m.content || "") || "{}" };
        if (p && p.error) b.is_error = true;
        add("user", [b]);
      } else if (m.role === "assistant") {
        if (m.raw && m.raw.model === o.model && m.raw.blocks) {
          add("assistant", noThoughts ? m.raw.blocks.filter(function (x) { return !/thinking/.test(x.type); }) : m.raw.blocks);
          return;
        }
        var bl = String(m.content || "").trim() ? [{ type: "text", text: String(m.content) }] : [];
        (m.toolCalls || []).forEach(function (t) { bl.push({ type: "tool_use", id: okId(t.id), name: t.name, input: t.args || {} }); });
        add("assistant", bl);
      } else {
        var ub = (m.images || []).map(function (im) { return { type: "image", source: { type: "base64", media_type: im.mime, data: im.data } }; });
        if (String(m.content || "").trim()) ub.push({ type: "text", text: String(m.content) });
        add("user", ub);
      }
    });
    /* a conversation opens with the user; a trimmed history may not */
    if (out.length && out[0].role !== "user") out.unshift({ role: "user", content: [{ type: "text", text: "(Earlier messages were left out.)" }] });
    /* cached from the second turn of a tool loop on, when it is read again */
    if (r.messages.some(function (m) { return m.role === "tool"; })) {
      var lm = out[out.length - 1], c = lm.content.slice(), k = c.length - 1;
      c[k] = Object.assign({}, c[k], { cache_control: { type: "ephemeral" } });
      out[out.length - 1] = { role: lm.role, content: c };
    }
    var body = { model: o.model, stream: true, max_tokens: (r.maxTokens || ANSWER) + (THINK_ROOM[o.effort] || THINK_ROOM.medium),
      output_config: { effort: o.effort }, messages: out };
    var sb = [];
    if (s.fixed) sb.push({ type: "text", text: s.fixed, cache_control: { type: "ephemeral" } });
    if (s.now) sb.push({ type: "text", text: s.now });
    if (sb.length) body.system = sb;
    if (r.tools && r.tools.length) body.tools = r.tools.map(function (t) { return { name: t.name, description: t.description, input_schema: t.parameters }; });
    if (r.structured && !body.tools) body.output_config.format = { type: "json_schema", schema: closed(r.structured.schema) };
    return body;
  }
  function anthropicError(o, status, type, message, code, retryAfter) {
    var wait = Number(retryAfter) > 0 ? Math.min(Number(retryAfter) * 1000, 60 * MINUTE) : MINUTE;
    if (status === 401 || type === "authentication_error") {
      return /CORS requests are not allowed/i.test(message)
        ? fail(o, "config", "This Anthropic account does not allow requests from a browser.", { busy: true, restMs: 60 * MINUTE })
        : fail(o, "auth", "Anthropic didn't accept the key. Check it in the Assistant's settings.", { busy: true, restMs: 10 * MINUTE });
    }
    if (status === 402 || type === "billing_error" || /credit balance/i.test(message || "")) return fail(o, "config", "The Anthropic account needs credit.", { busy: true, restMs: 10 * MINUTE });
    if (status === 403 || type === "permission_error") return fail(o, "auth", "The Anthropic key isn't allowed to use this model.", { busy: true, restMs: 10 * MINUTE });
    if (status === 404 || type === "not_found_error") return fail(o, "config", "Anthropic doesn't offer this model to the key.", { busy: true, restMs: 60 * MINUTE });
    if (status === 429 || type === "rate_limit_error") {
      return code === "enforced_spend_limit_reached"
        ? fail(o, "rate", "The Anthropic spending limit is reached.", { busy: true, restMs: 60 * MINUTE })
        : fail(o, "rate", "Anthropic's rate limit is reached.", { busy: true, restMs: wait });
    }
    if (status >= 500 || type === "overloaded_error" || type === "api_error" || type === "timeout_error")
      return fail(o, "provider", status === 529 || type === "overloaded_error" ? "Anthropic is overloaded." : "Anthropic had a problem" + (status ? " (HTTP " + status + ")" : "") + ".", { busy: true, restMs: wait });
    return fail(o, "provider", "Anthropic refused the request" + (status ? " (HTTP " + status + ")" : "") + (message ? ": " + scrub(message, o.key) : "."), { busy: true, status: status, detail: scrub(message, o.key) });
  }
  function sendAnthropic(o, cb, noThoughts) {
    var body = toAnthropic(o, noThoughts), blocks = [], text = "", stop = null, ended = false, bad = null, u = {};
    function usage(x) { Object.keys(x || {}).forEach(function (k) { if (typeof x[k] === "number") u[k] = x[k]; }); }
    function event(d) {
      var e = parse(d);
      if (!e || bad) return;
      if (e.type === "message_start") usage(e.message && e.message.usage);
      else if (e.type === "content_block_start") { blocks[e.index] = Object.assign({}, e.content_block); if (e.content_block.type === "tool_use") blocks[e.index]._json = ""; }
      else if (e.type === "content_block_delta") {
        var b = blocks[e.index], x = e.delta || {};
        if (!b) return;
        if (x.type === "text_delta") { b.text = (b.text || "") + x.text; text += x.text; if (x.text) o.onText(x.text); }
        else if (x.type === "input_json_delta") b._json += x.partial_json || "";
        else if (x.type === "thinking_delta") b.thinking = (b.thinking || "") + (x.thinking || "");
        else if (x.type === "signature_delta") b.signature = (b.signature || "") + (x.signature || "");
      } else if (e.type === "message_delta") { usage(e.usage); if (e.delta && e.delta.stop_reason) stop = e.delta.stop_reason; }
      else if (e.type === "message_stop") ended = true;
      else if (e.type === "error") bad = anthropicError(o, 0, e.error && e.error.type, e.error && e.error.message);
    }
    o.fetch(ANTHROPIC + "/messages", { method: "POST", headers: anthropicHeaders(o.key), body: JSON.stringify(body), signal: o.signal }).then(function (res) {
      if (!res.ok) return res.text().then(function (t) {
        var j = parse(t), er = (j && j.error) || {};
        var err = anthropicError(o, res.status, er.type, er.message || "", er.details && er.details.error_code, head(res, "retry-after"));
        /* a thinking block the service no longer accepts: the same request
           once more without any, which it documents as allowed. Nothing ran. */
        if (res.status === 400 && !noThoughts && /thinking|signature/i.test(err.detail || "") && o.request.messages.some(function (m) { return m.raw; })) { sendAnthropic(o, cb, true); return; }
        cb(err);
      });
      return readEvents(res, o.onLive, event).then(function () {
        if (bad) { cb(bad); return; }
        if (!ended) { cb(fail(o, "network", "The connection to Anthropic dropped.", { busy: true })); return; }
        if (stop === "refusal") { cb(fail(o, "refused", "Claude declined to answer that. Try putting it another way.")); return; }
        var calls = [], unread = false;
        blocks.forEach(function (b) {
          if (b.type !== "tool_use") return;
          var args = b._json ? parse(b._json) : b.input || {};
          delete b._json;
          if (!args || typeof args !== "object") { unread = true; return; }
          b.input = args;
          calls.push({ id: b.id, name: b.name, args: args });
        });
        /* a call cut off by the length limit is never run */
        if (stop !== "tool_use") calls = [];
        else if (unread) { cb(fail(o, "provider", "Claude's tool call couldn't be read.", { busy: true })); return; }
        if (!calls.length && !text.trim()) { cb(fail(o, "provider", "Claude's answer came back empty.", { busy: true })); return; }
        cb(null, { text: text, toolCalls: calls, finishReason: stop || "end_turn",
          raw: { model: o.model, blocks: blocks.filter(function (b) { return b && (b.type !== "text" || b.text); }) },
          usage: { prompt: (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0), cached: u.cache_read_input_tokens || 0,
            wrote: u.cache_creation_input_tokens || 0, completion: u.output_tokens == null ? null : u.output_tokens } });
      });
    }).catch(function (e) { cb(netError(o, e, "Anthropic")); });
  }
  function netError(o, e, who) {
    if (e && e.kind) return e;
    if (e && e.name === "AbortError") return e;   // ai.js knows whether that was Stop or the clock
    return fail(o, "network", "Couldn't reach " + who + ".", { busy: true });
  }

  /* ---------------- Gemini ---------------- */
  var G_KEYS = { type: 1, format: 1, title: 1, description: 1, nullable: 1, "enum": 1, "default": 1, items: 1, properties: 1, required: 1,
    minItems: 1, maxItems: 1, minLength: 1, maxLength: 1, pattern: 1, minimum: 1, maximum: 1, anyOf: 1, propertyOrdering: 1 };
  function geminiSchema(s) {
    if (Array.isArray(s)) return s.map(geminiSchema);
    if (!s || typeof s !== "object") return s;
    var out = {};
    Object.keys(s).forEach(function (k) {
      if (!G_KEYS[k]) return;
      if (k === "properties") { out[k] = {}; Object.keys(s[k]).forEach(function (p) { out[k][p] = geminiSchema(s[k][p]); }); }
      else out[k] = k === "items" || k === "anyOf" ? geminiSchema(s[k]) : s[k];
    });
    return out;
  }
  function toGemini(o) {
    var r = o.request, out = [], s = sys(r.system), own = {};
    function add(role, parts) {
      if (!parts.length) return;
      var last = out[out.length - 1];
      if (last && last.role === role) last.parts = last.parts.concat(parts);
      else out.push({ role: role, parts: parts });
    }
    r.messages.forEach(function (m) {
      if (m.role === "tool") {
        var p = parse(m.content), f = { name: m.name || "tool", response: { result: p === null ? String(m.content || "") : p } };
        if (own[m.toolCallId]) f.id = own[m.toolCallId];
        add("user", [{ functionResponse: f }]);
      } else if (m.role === "assistant") {
        (m.toolCalls || []).forEach(function (t) { if (t.wireId) own[t.id] = t.wireId; });
        if (m.raw && m.raw.model === o.model && m.raw.parts) { add("model", m.raw.parts); return; }
        var parts = String(m.content || "").trim() ? [{ text: String(m.content) }] : [];
        (m.toolCalls || []).forEach(function (t) {
          var c = { functionCall: { name: t.name, args: t.args || {} } };
          if (t.thoughtSignature) c.thoughtSignature = t.thoughtSignature;
          parts.push(c);
        });
        add("model", parts);
      } else {
        var up = String(m.content || "").trim() ? [{ text: String(m.content) }] : [];
        (m.images || []).forEach(function (im) { up.push({ inlineData: { mimeType: im.mime, data: im.data } }); });
        add("user", up);
      }
    });
    var body = { contents: out }, sp = [];
    if (s.fixed) sp.push({ text: s.fixed });
    if (s.now) sp.push({ text: s.now });
    if (sp.length) body.systemInstruction = { parts: sp };
    if (r.tools && r.tools.length) body.tools = [{ functionDeclarations: r.tools.map(function (t) {
      var d = { name: t.name, description: t.description };
      /* a tool with no fields goes without a schema: an empty object is refused */
      if (t.parameters && Object.keys(t.parameters.properties || {}).length) d.parameters = geminiSchema(t.parameters);
      return d;
    }) }];
    var g = {};
    if (o.effort) g.thinkingConfig = { thinkingLevel: o.effort.toUpperCase() };
    g.maxOutputTokens = (r.maxTokens || ANSWER) + (THINK_ROOM[o.effort] || THINK_ROOM.medium);
    if (r.structured && !body.tools) { g.responseMimeType = "application/json"; g.responseJsonSchema = geminiSchema(r.structured.schema); }
    body.generationConfig = g;
    return body;
  }
  /* Google's free daily allowance starts again at midnight in California */
  function toPacificMidnight(now) {
    try {
      var p = {};
      new Intl.DateTimeFormat("en-GB", { timeZone: "America/Los_Angeles", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" })
        .formatToParts(new Date(now)).forEach(function (x) { p[x.type] = Number(x.value); });
      return 86400000 - ((p.hour * 60 + p.minute) * 60 + p.second) * 1000;
    } catch (e) { return 60 * MINUTE; }
  }
  function geminiError(o, status, body) {
    var j = Array.isArray(body) ? body[0] : body, er = (j && j.error) || {}, msg = er.message || "", det = JSON.stringify(er.details || []);
    if (status === 429 || er.status === "RESOURCE_EXHAUSTED") {
      if (/PerDay/i.test(det) || /per day|daily/i.test(msg)) return fail(o, "rate", "Today's free Gemini allowance for this model is used up.", { busy: true, daily: true, restMs: toPacificMidnight(Date.now()) });
      var d = det.match(/"retryDelay":"(\d+(?:\.\d+)?)s"/);
      return fail(o, "rate", "Gemini's rate limit is reached.", { busy: true, restMs: d ? Math.min(Math.ceil(Number(d[1]) * 1000), 60 * MINUTE) : MINUTE });
    }
    if (status === 401 || status === 403 || /API_KEY_INVALID|API key not valid|API key expired/i.test(det + msg))
      return fail(o, "auth", "Google didn't accept the key. Check it in the Assistant's settings.", { busy: true, restMs: 10 * MINUTE });
    if (status === 404) return fail(o, "config", "Google doesn't offer this model to the key.", { busy: true, restMs: 60 * MINUTE });
    if (status >= 500 || /UNAVAILABLE|INTERNAL|DEADLINE/.test(er.status || "")) return fail(o, "provider", status === 503 ? "Gemini is overloaded." : "Gemini had a problem" + (status ? " (HTTP " + status + ")" : "") + ".", { busy: true, restMs: MINUTE });
    return fail(o, "provider", "Gemini refused the request" + (status ? " (HTTP " + status + ")" : "") + (msg ? ": " + scrub(msg, o.key) : "."), { busy: true, status: status });
  }
  var DECLINED = /^(SAFETY|RECITATION|BLOCKLIST|PROHIBITED_CONTENT|SPII|LANGUAGE)$/;
  function sendGemini(o, cb) {
    var parts = [], text = "", calls = [], finish = null, bad = null, blocked = false, u = {};
    var tag = "kg" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    function event(d) {
      var e = parse(d);
      if (!e || bad) return;
      if (e.error || (Array.isArray(e) && e[0] && e[0].error)) { bad = geminiError(o, (e.error || e[0].error).code || 0, e); return; }
      if (e.usageMetadata) u = e.usageMetadata;
      if (e.promptFeedback && e.promptFeedback.blockReason) blocked = true;
      var c = e.candidates && e.candidates[0];
      if (!c) return;
      if (c.finishReason) finish = c.finishReason;
      ((c.content && c.content.parts) || []).forEach(function (p) {
        if (typeof p.text === "string" && !p.thought) { text += p.text; if (p.text) o.onText(p.text); }
        if (p.functionCall && p.functionCall.name) {
          var call = { id: tag + "-" + calls.length, name: p.functionCall.name, args: p.functionCall.args || {} };
          if (p.functionCall.id) call.wireId = p.functionCall.id;
          if (p.thoughtSignature) call.thoughtSignature = p.thoughtSignature;
          calls.push(call);
        }
        /* kept as it came, signature and all, to go back unchanged; plain
           text split across chunks is joined */
        var last = parts[parts.length - 1], plain = function (x) { return x && typeof x.text === "string" && !x.thoughtSignature && !x.functionCall; };
        if (plain(p) && plain(last) && !!p.thought === !!last.thought) last.text += p.text;
        else parts.push(Object.assign({}, p));
      });
    }
    o.fetch(GOOGLE + "/models/" + encodeURIComponent(o.model) + ":streamGenerateContent?alt=sse", {
      method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": o.key }, body: JSON.stringify(toGemini(o)), signal: o.signal
    }).then(function (res) {
      if (!res.ok) return res.text().then(function (t) { cb(geminiError(o, res.status, parse(t))); });
      return readEvents(res, o.onLive, event).then(function () {
        if (bad) { cb(bad); return; }
        if (blocked || DECLINED.test(finish || "")) { cb(fail(o, "refused", "Gemini declined to answer that. Try putting it another way.")); return; }
        if (!finish) { cb(fail(o, "network", "The connection to Gemini dropped.", { busy: true })); return; }
        if (finish !== "STOP" && finish !== "MAX_TOKENS") { cb(fail(o, "provider", "Gemini's answer couldn't be used (" + finish + ").", { busy: true })); return; }
        if (!calls.length && !text.trim()) { cb(fail(o, "provider", "Gemini's answer came back empty.", { busy: true })); return; }
        cb(null, { text: text, toolCalls: calls, finishReason: finish === "MAX_TOKENS" ? "max_tokens" : "stop", raw: { model: o.model, parts: parts },
          usage: { prompt: u.promptTokenCount == null ? null : u.promptTokenCount, cached: u.cachedContentTokenCount || 0, wrote: 0,
            completion: u.candidatesTokenCount == null ? null : u.candidatesTokenCount + (u.thoughtsTokenCount || 0) } });
      });
    }).catch(function (e) { cb(netError(o, e, "Gemini")); });
  }

  /* ---------------- the keys ---------------- */
  /* a key is only ever sent to the service it belongs to, so one that is
     plainly another service's is refused before it is kept */
  function shape(provider, key) {
    if (!key) return "Paste the key first.";
    if (/\s/.test(key) || key.length < 20 || key.length > 400 || /[^\x21-\x7e]/.test(key)) return "That doesn't look like a whole key. Copy it again.";
    if (provider === "anthropic") {
      if (/^sk-ant-admin/.test(key)) return "That is an Admin key. Kurenai needs an ordinary API key.";
      if (!/^sk-ant-/.test(key)) return "An Anthropic key begins with sk-ant-.";
    } else if (/^sk-/.test(key)) return "That is another service's key. A Gemini key comes from Google AI Studio.";
    return null;
  }
  /* reads one model's public details: free, and proves the key is accepted.
     cb({ok, why}); why is null when the answer never came. */
  function check(provider, key, fetchFn, cb) {
    var a = provider === "anthropic", o = { key: key, mkErr: function (k, m) { var e = new Error(m); e.kind = k; return e; } };
    var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 12000);
    fetchFn(a ? ANTHROPIC + "/models/claude-haiku-5-5" : GOOGLE + "/models/gemini-helium",
      { method: "GET", headers: a ? anthropicHeaders(key) : { "x-goog-api-key": key }, signal: ctl.signal }).then(function (res) {
      if (res.ok) { clearTimeout(t); cb({ ok: true, why: null }); return; }
      return res.text().then(function (b) {
        clearTimeout(t);
        var j = parse(b), er = (j && j.error) || {}, e = a ? anthropicError(o, res.status, er.type, er.message || "") : geminiError(o, res.status, j);
        cb({ ok: false, refused: e.kind === "auth", why: e.message });
      });
    }).catch(function () { clearTimeout(t); cb({ ok: false, why: "Couldn't reach " + (a ? "Anthropic" : "Google") + " to check it." }); });
  }

  KOS.aiDirect = {
    send: function (provider, o, cb) {
      /* handed on outside the request's own promise, so a fault in whoever
         takes it is theirs and seen, not taken for a dropped connection */
      var over = false, later = typeof queueMicrotask === "function" ? function (f) { queueMicrotask(f); } : function (f) { setTimeout(f, 0); };
      var once = function (e, r) { if (!over) { over = true; later(function () { cb(e, r); }); } };
      try { (provider === "anthropic" ? sendAnthropic : sendGemini)(o, once); } catch (e) { once(fail(o, "provider", "The request couldn't be built.", { busy: true })); }
    },
    check: check, shape: shape,
    _body: function (provider, o) { return provider === "anthropic" ? toAnthropic(o) : toGemini(o); },
    _toPacificMidnight: toPacificMidnight
  };
})();
