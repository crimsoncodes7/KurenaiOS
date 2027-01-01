/* Kurenai OS — smoke204.test.js
   CM-33 Moved-Cards Cleanup regressions (neon/moved-cards-cleanup-1).

     A · Boot budget <= 5,391,737 B (delta <= 0 vs 98fb4205, < 5.15 MB),
         gen_moved_cards --check, gen_lazy_index --check & run_smoke discovery
     B · Zero generic moved-card auto-stubs anywhere in Maths; zero non-Maths moved cards
     C · All 28 curated qk:"c<i>" keepers schema, mark sums, clean LaTeX,
         maths:9.5:c11 ctx table, maths:2.4:c14 y-values & maths:S5.2:c17 guard
     D · Broken & redundant stubs pruned (4.2:c10, 9.4:c15, 2.3:c13, S4.1:c24, 5.7:c13)
     E · Zero flashcard SRS key shift across all 69 Maths topics vs 98fb4205
         & zero null-bloat entries in js/data/lazy-index.js
     F · migrate(), idempotent moveCards(), & lazy content-maths boot parity
     G · CARBON-4-1: Log self-mark on a Topic's Exam questions tab keeps the
         mark scheme open, disables Log self-mark, keeps Shuffle and never
         focuses a hidden control, even through a later redraw

   Run: node tools/smoke204.test.js */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { execFileSync, spawnSync } = require("child_process");
const { boot } = require("./lib/app-harness");

const ROOT = path.resolve(__dirname, "..");
const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
function eq(a, b, m) {
  if (JSON.stringify(a) !== JSON.stringify(b)) {
    throw new Error(m + ": got " + JSON.stringify(a) + ", want " + JSON.stringify(b));
  }
}

let app, K, doc;

step("boot", async () => {
  app = await boot({ eager: true, clock: "2026-12-04T12:00:00" });
  K = app.KOS;
  doc = app.document;
  await app.settle();
  eq(app.errors, [], "boot errors");
});

/* ---------------- A · Boot budget, generators & discovery ---------------- */
step("A · Boot budget <= 5,391,737 B, generators current & run_smoke discovery", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const held = new Set();
  for (const m of html.matchAll(/<template data-lazy="([^"]+)">([\s\S]*?)<\/template>/g)) {
    for (const s of m[2].matchAll(/<script src="([^"]+)"><\/script>/g)) held.add(s[1]);
  }
  assert(held.has("js/data/content/maths-moved-exam.js"), "maths-moved-exam.js is lazy in content-maths");
  const all = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)]
    .map((m) => m[1])
    .filter((s) => !/^https?:/.test(s) && s !== "js/env.local.js");
  const bootBytes = all.filter((s) => !held.has(s)).reduce((n, s) => n + fs.statSync(path.join(ROOT, s)).size, 0);
  assert(bootBytes <= 5391737, "bootBytes must not exceed 98fb4205 baseline 5,391,737 B: got " + bootBytes);
  assert(bootBytes < 5.15 * 1024 * 1024, "bootBytes under 5.15 MB cap: got " + bootBytes);

  const gm = spawnSync(process.execPath, [path.join(ROOT, "tools/gen_moved_cards.mjs"), "--check"], { cwd: ROOT, encoding: "utf8" });
  assert(gm.status === 0, "gen_moved_cards --check failed: " + gm.stdout + gm.stderr);

  const gl = spawnSync(process.execPath, [path.join(ROOT, "tools/gen_lazy_index.mjs"), "--check"], { cwd: ROOT, encoding: "utf8" });
  assert(gl.status === 0, "gen_lazy_index --check failed: " + gl.stdout + gl.stderr);

  const listOut = execFileSync(process.execPath, [path.join(ROOT, "tools/run_smoke.mjs"), "--list"], { cwd: ROOT, encoding: "utf8" });
  assert(listOut.split(/\r?\n/).includes("smoke204.test.js"), "run_smoke --list includes smoke204.test.js");
});

/* ---------------- B · Zero generic stubs & zero non-Maths moved cards ---------------- */
step("B · Zero generic moved-card auto-stubs in Maths & zero non-Maths moved cards", () => {
  const M = app.window.KOS_MOVED_CARDS || {};
  const topics = Object.keys(M);
  assert(topics.length === 21, "expected 21 topics in KOS_MOVED_CARDS, got " + topics.length);
  assert(topics.every((t) => t.startsWith("maths:")), "KOS_MOVED_CARDS contains Maths topics only");

  const C = app.window.KOS_CONTENT;
  const genericRe = /^(M1 A correct method|A1 The correct answer|M1 A correct first step|M1 The argument carried through)$/;
  for (const k of Object.keys(C)) {
    if (!k.startsWith("maths:")) continue;
    for (const ex of (C[k].exam || [])) {
      const lines = (ex.ms || []).concat(...(ex.parts || []).map((p) => p.ms || []));
      for (const ln of lines) {
        assert(!genericRe.test(String(ln).trim()), "generic stub mark-scheme line found in " + k + " (" + (ex.qk || ex.oi || "?") + "): " + ln);
      }
    }
  }
});

/* ---------------- C · All 28 curated keepers contract ---------------- */
step("C · All 28 curated qk:'c<i>' keepers schema, mark sums, clean LaTeX & spot checks", () => {
  const M = app.window.KOS_MOVED_CARDS || {};
  const C = app.window.KOS_CONTENT;
  let total = 0, pure = 0, mech = 0, stats = 0;

  for (const k of Object.keys(C)) {
    if (!k.startsWith("maths:")) continue;
    const kept = (C[k].exam || []).filter((e) => e.qk && /^c\d+$/.test(e.qk));
    const want = (M[k] || []).map((i) => "c" + i);
    eq(kept.map((e) => e.qk), want, "qk list matches KOS_MOVED_CARDS for " + k);

    for (const e of kept) {
      total++;
      if (/^maths:M/.test(k)) mech++;
      else if (/^maths:S/.test(k)) stats++;
      else pure++;

      const idx = e.qk.slice(1);
      eq(e.moved, k + ":" + idx, "moved provenance for " + k + ":" + e.qk);
      assert(typeof e.q === "string" && e.q.trim().length >= 20, "substantive stem for " + k + ":" + e.qk);
      assert(Number.isInteger(e.marks) && e.marks >= 2, "valid marks for " + k + ":" + e.qk);
      assert(Array.isArray(e.ms) && e.ms.length >= 2, "ms array present for " + k + ":" + e.qk);
      assert(e.ms.some((m) => /^\*\*Answer:\*\*/.test(m)), "model **Answer:** present for " + k + ":" + e.qk);

      /* Sum explicit M/A/B/dM mark codes and confirm exact match to e.marks */
      let msSum = 0;
      for (const ln of e.ms) {
        if (/^\*\*Answer:\*\*/.test(ln)) continue;
        const m = ln.match(/^(?:d?d?[MAB])(\d+)/);
        assert(m, "explicit mark code prefix on ms line in " + k + ":" + e.qk + ": " + ln);
        msSum += Number(m[1]);
      }
      eq(msSum, e.marks, "mark-scheme sum equals marks for " + k + ":" + e.qk);

      /* Clean LaTeX: no accidental single-backslash control chars (\t, \f, \r, \b) and balanced $ / {} */
      for (const txt of [e.ctx || "", e.q, ...e.ms]) {
        assert(!/[\t\f\r\b]/.test(txt), "control character (likely unescaped LaTeX macro) in " + k + ":" + e.qk + ": " + JSON.stringify(txt));
        const unescapedDollars = txt.replace(/\\\$/g, "").match(/\$/g);
        assert(!unescapedDollars || unescapedDollars.length % 2 === 0, "unbalanced $ in " + k + ":" + e.qk);
        for (const m of txt.matchAll(/\$([^$\n]+?)\$/g)) {
          let depth = 0;
          for (const ch of m[1].replace(/\\[{}]/g, "")) {
            if (ch === "{") depth++;
            else if (ch === "}") depth--;
            assert(depth >= 0, "unmatched } in TeX of " + k + ":" + e.qk + ": " + m[1]);
          }
          eq(depth, 0, "unclosed { in TeX of " + k + ":" + e.qk + ": " + m[1]);
        }
      }
    }
  }
  eq([total, pure, mech, stats], [28, 22, 3, 3], "exact keeper counts [total, pure, mech, stats]");

  /* Spot-check maths:9.5:c11 ctx table + rich() rendering */
  const q95 = C["maths:9.5"].exam.find((e) => e.qk === "c11");
  assert(q95 && q95.ctx && /\|\s*\$x\$\s*\(m\)/.test(q95.ctx) && !/\|/.test(q95.q), "maths:9.5:c11 table lives in ctx, not q");
  assert(/<table\b/.test(K.content.rich(q95.ctx)), "maths:9.5:c11 ctx renders HTML <table> via KOS.content.rich()");

  /* Spot-check maths:2.4:c14 includes both y-values */
  const q24 = C["maths:2.4"].exam.find((e) => e.qk === "c14");
  const q24Text = (q24 && q24.ms || []).join("\n");
  assert(/-8 \+ 4\\sqrt\{10\}/.test(q24Text) && /-8 - 4\\sqrt\{10\}/.test(q24Text), "maths:2.4:c14 states both y-values");

  /* Spot-check maths:S5.2:c17 matches smoke203 contract */
  const s52 = C["maths:S5.2"].exam.find((e) => e.qk === "c17");
  const s52Text = (s52 && s52.ms || []).join("\n");
  assert(s52 && s52.moved === "maths:S5.2:17" && /B\(200,\s*0\.015\)/.test(s52.q), "maths:S5.2:c17 preserved");
  assert(/X\s*\\ge\s*8/.test(s52Text) && /0\.0113/.test(s52Text) && /P\(X\s*\\ge\s*7\)\s*=\s*0\.0324\s*>\s*0\.025/.test(s52Text), "maths:S5.2:c17 mark scheme preserved");
});

/* ---------------- D · Broken & redundant stubs pruned ---------------- */
step("D · Broken & redundant stubs pruned cleanly (4.2:c10, 9.4:c15, 2.3:c13, S4.1:c24, 5.7:c13)", () => {
  const C = app.window.KOS_CONTENT;
  const pruned = [
    ["maths:4.2", 10],
    ["maths:9.4", 8],
    ["maths:9.4", 13],
    ["maths:9.4", 15],
    ["maths:2.3", 13],
    ["maths:S4.1", 24],
    ["maths:5.7", 13]
  ];
  for (const [topic, idx] of pruned) {
    assert(!(C[topic].exam || []).some((e) => e.qk === "c" + idx), topic + ":c" + idx + " absent from exam");
    const fcKeys = (C[topic].flashcards || []).map((c, i) => (c[2] != null ? c[2] : i));
    assert(!fcKeys.includes(idx), topic + ":" + idx + " absent from flashcards");
  }
});

/* ---------------- E · Zero SRS key shift vs 98fb4205 & zero null bloat ---------------- */
step("E · Zero flashcard SRS key shifts vs 98fb4205 & zero null bloat in lazy-index.js", () => {
  let hasBase = false;
  try { execFileSync("git", ["cat-file", "-e", "98fb4205^{commit}"], { cwd: ROOT, stdio: "ignore" }); hasBase = true; } catch (e) {}
  if (hasBase) {
    const oldMovedSrc = execFileSync("git", ["show", "98fb4205:js/data/moved-cards.js"], { cwd: ROOT, encoding: "utf8" });
    const oldWin = {};
    vm.runInNewContext(oldMovedSrc, { window: oldWin });
    const oldMoved = oldWin.KOS_MOVED_CARDS;
    const oldMovedCount = Object.keys(oldMoved).reduce((n, k) => n + oldMoved[k].length, 0);
    eq(oldMovedCount, 250, "98fb4205 had 250 moved cards");

    /* Load 98fb4205 Maths flashcards before moveCards */
    const baseFiles = fs.readdirSync(path.join(ROOT, "js/data/content"))
      .filter((f) => /^(maths-(pure|mech|stats)|bank-maths-).*\.js$/.test(f))
      .sort((a, b) => (a.startsWith("bank-") - b.startsWith("bank-")) || a.localeCompare(b));

    const loadDeck = (reader) => {
      const C = {};
      const extend = (k, ext) => {
        if (!C[k]) C[k] = {};
        if (ext.flashcards) C[k].flashcards = (C[k].flashcards || []).concat(ext.flashcards);
      };
      const ctx = {
        window: { KOS_CONTENT: C, KOS: { content: { extend, examFromWorked: () => [] }, lazy: {} } },
        KOS: { content: { extend, examFromWorked: () => [] }, lazy: {} },
        Object, Array, Math, String, Number, Boolean, RegExp
      };
      for (const f of baseFiles) vm.runInNewContext(reader(f), ctx);
      return C;
    };

    const oldC = loadDeck((f) => execFileSync("git", ["show", "98fb4205:js/data/content/" + f], { cwd: ROOT, encoding: "utf8" }));
    const newC = loadDeck((f) => fs.readFileSync(path.join(ROOT, "js/data/content/" + f), "utf8"));

    let removedTotal = 0;
    for (const k of Object.keys(oldC)) {
      const drop = new Set(oldMoved[k] || []);
      const oldMap = new Map();
      (oldC[k].flashcards || []).forEach((c, i) => {
        const key = c[2] != null ? c[2] : i;
        if (drop.has(key)) removedTotal++;
        else oldMap.set(key, [c[0], c[1]]);
      });
      const newMap = new Map();
      (newC[k].flashcards || []).forEach((c, i) => {
        const key = c[2] != null ? c[2] : i;
        assert(!newMap.has(key), "duplicate flashcard key " + key + " in " + k);
        newMap.set(key, [c[0], c[1]]);
      });
      eq(newMap.size, oldMap.size, "surviving flashcard count matches for " + k);
      for (const [key, pair] of oldMap.entries()) {
        eq(newMap.get(key), pair, "exact key & text preserved for " + k + ":" + key);
      }
    }
    eq(removedTotal, 250, "exact 250 moved cards removed");

    /* Confirm zero null entries in lazy-index.js row.f across all 69 touched topics */
    const lazyWin = {};
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, "js/data/lazy-index.js"), "utf8"), { window: lazyWin });
    const byTopic = new Map(lazyWin.KOS_LAZY_INDEX.content.map(([k, row]) => [k, row]));
    for (const k of Object.keys(oldMoved)) {
      const f = byTopic.get(k).f;
      if (Array.isArray(f)) {
        assert(!f.includes(null), "lazy-index.js has null bloat in " + k);
      }
    }
  }
});

/* ---------------- F · migrate(), idempotency & lazy-boot parity ---------------- */
step("F · migrate(), idempotent moveCards(), & lazy content-maths boot parity", async () => {
  const S = K.store.state;
  const from = "maths:2.4:9", to = K.questions.movedKey("maths:2.4", 9);
  delete S.srs[to];
  S.srs[from] = { due: "2026-12-10", last: "2026-12-01", views: 2, reps: 1, lapses: 0, s: 5, d: 5, ivl: 9, lastRating: 2, fl: "2026-12-01" };
  eq(K.questions.migrate(), 1, "migrate copies keeper schedule once");
  eq(S.srs[to].due, "2026-12-10", "keeper exam key inherits schedule");
  eq(K.questions.migrate(), 0, "migrate is idempotent");

  /* Re-invoking moveCards must not duplicate any curated qk:"c<i>" item */
  const beforeLen = app.window.KOS_CONTENT["maths:9.5"].exam.length;
  delete app.window.KOS_CONTENT["maths:9.5"]._moved;
  K.questions.moveCards("maths");
  eq(app.window.KOS_CONTENT["maths:9.5"].exam.length, beforeLen, "moveCards does not duplicate authored keepers");

  /* Lazy boot parity for maths:9.5 (exam tab) */
  const lazyApp = await boot({ lazy: true, clock: "2026-12-04T12:00:00" });
  try {
    lazyApp.KOS.show("ref", { subject: "maths", ref: "9.5", tab: "exam" });
    await lazyApp.settle();
    eq(lazyApp.errors, [], "lazy boot errors");
    eq(lazyApp.KOS.lazy.misses(), [], "zero lazy misses");
    eq(lazyApp.window.KOS_CONTENT["maths:9.5"].exam.length, beforeLen, "lazy exam count matches eager");
    const c11 = lazyApp.window.KOS_CONTENT["maths:9.5"].exam.find((e) => e.qk === "c11");
    assert(c11 && /<table\b/.test(lazyApp.KOS.content.rich(c11.ctx)), "lazy maths:9.5:c11 ctx table renders");
  } finally {
    if (lazyApp && lazyApp.window) lazyApp.window.close();
  }
});

/* ---------------- G · CARBON-4-1 (Carbon's Report 4) ---------------- */
step("G · CARBON-4-1: Log self-mark on a Topic Exam questions tab stays put", async () => {
  const W = app.window, S = K.store.state;
  const q = (sel) => doc.querySelector("#main " + sel);
  const hiddenish = (n) => !!n && (n.hidden || !!n.closest("[hidden]"));
  K.show("ref", { subject: "maths", ref: "8.3", tab: "exam" });
  await app.settle();
  let redraws = 0;
  const realRerender = K.rerender;
  K.rerender = function () { redraws++; return realRerender.apply(this, arguments); };
  try {
    const shuf = [...doc.querySelectorAll("#main [data-ui~='quiz.chip']")].find((b) => b.textContent === "Shuffle");
    assert(shuf, "Shuffle pill drawn");
    shuf.click();
    eq(shuf.getAttribute("aria-pressed"), "true", "Shuffle on");
    const prompt0 = q("[data-ui~='quiz.exam']").textContent;
    q("[data-ui~='quiz.reveal']").click();
    const ms = q("[data-ui~='quiz.ms']"), log = q("[data-ui~='quiz.log']");
    assert(ms && !ms.hidden && log && !log.hidden, "mark scheme and Log self-mark shown");
    const exams0 = S.sessions.filter((e) => e.type === "exam").length;
    log.focus();
    log.click();
    /* nothing ticked: a mark of 0 is asked first (195) */
    const zero = [...doc.querySelectorAll("[data-ui~='ui.dialog'] button")].find((b) => /^Log 0 of/.test(b.textContent));
    assert(zero && !log.disabled, "a mark of 0 is asked before it is logged");
    zero.click();
    await new Promise((r) => setTimeout(r, 700));
    await app.settle();
    eq(redraws, 0, "logging does not redraw the topic page");
    assert(ms.isConnected && !ms.hidden, "the mark scheme stays open");
    assert(log.isConnected && log.disabled, "Log self-mark is switched off once logged");
    assert(/^Logged \d+\/\d+$/.test(q("[data-ui~='quiz.logged']").textContent), "the card says what was logged");
    eq(shuf.getAttribute("aria-pressed"), "true", "Shuffle stays on");
    eq(q("[data-ui~='quiz.exam']").textContent.slice(0, 80), prompt0.slice(0, 80), "the same question stays on screen");
    eq(S.sessions.filter((e) => e.type === "exam").length, exams0 + 1, "one exam session logged");
    const insp = q("[data-ui~='topic.insp-exam'] strong");
    assert(insp && insp.textContent === String(exams0 + 1), "the inspector's count moves in place: " + (insp && insp.textContent));
    assert(!hiddenish(doc.activeElement), "focus is not on a hidden control");

    /* a later redraw (a sync, another tab) remounts from what was kept */
    doc.activeElement && doc.activeElement.blur && doc.activeElement.blur();
    q("[data-ui~='quiz.log']").removeAttribute("disabled");
    q("[data-ui~='quiz.log']").focus();
    realRerender.call(K);
    await app.settle();
    assert(!hiddenish(doc.activeElement), "a redraw never focuses the hidden Log self-mark");
    const shuf2 = [...doc.querySelectorAll("#main [data-ui~='quiz.chip']")].find((b) => b.textContent === "Shuffle");
    eq(shuf2.getAttribute("aria-pressed"), "true", "Shuffle survives a redraw");
    eq(q("[data-ui~='quiz.exam']").textContent.slice(0, 80), prompt0.slice(0, 80), "the same question after a redraw");
    assert(/^Logged /.test(q("[data-ui~='quiz.logged']").textContent), "logged survives a redraw");
    q("[data-ui~='quiz.reveal']").click();
    assert(q("[data-ui~='quiz.log']").disabled, "Log self-mark stays off after a redraw: no second log");

    /* an unlogged question: its Log self-mark is drawn hidden again by a
       redraw, so focus must not be handed back to it (redraw.js) */
    q("[data-ui~='quiz.next']").click();
    q("[data-ui~='quiz.reveal']").click();
    const log2 = q("[data-ui~='quiz.log']");
    assert(log2 && !log2.hidden && !log2.disabled, "the next question's Log self-mark is live");
    log2.focus();
    eq(doc.activeElement, log2, "Log self-mark focused");
    realRerender.call(K);
    await app.settle();
    assert(q("[data-ui~='quiz.log']").hidden, "the remounted Log self-mark is hidden");
    assert(!hiddenish(doc.activeElement), "a redraw never focuses a hidden control: " + (doc.activeElement && doc.activeElement.getAttribute("data-ui")));
  } finally {
    K.rerender = realRerender;
  }
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 4).join("\n       ")); }
  }
  if (app && app.window) app.window.close();
  console.log(failed ? `\nSMOKE204 FAIL — ${failed} of ${steps.length} step(s)` : `\nSMOKE204 OK — ${steps.length} steps`);
  process.exit(failed ? 1 : 0);
})();
