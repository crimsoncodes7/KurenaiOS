/* Kurenai OS — smoke203.test.js
   Mock Content Fixes & Quiz/Exam UI regressions (neon/mock-content-fixes-1).
   DO NOT touch smoke198–smoke202.

     A · CM-32: maths:S5.2 B(200, 0.015) two-tailed 5% test & critical region
     B · CM-34: maths:4.2, maths:4.5, maths:9.2 MCQ options, ans, oi & why
     C · CC-35: compsci:4.3.6.1 Dijkstra weighted/unweighted alignment
     D · CC-30: it:F201.* 17 6/9-mark OCR L6/L9 levels & quiz-extra self-mark UI
     E · CM-29: Markdown tables/lists in exam ctx via rich() in quiz-extra, exampaperview & examdeep
     F · CARBON-3-1: Topic Quiz afterLog redraw preserves graded final Q; summary Enter & History key guards
     G · Zero SRS key shifts vs ca3f878c, boot cap <= 5.15 MB & run_smoke discovery

   Run: node tools/smoke203.test.js */
"use strict";
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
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
const q = (s, r) => (r || doc).querySelector(s);
const qa = (s, r) => [...(r || doc).querySelectorAll(s)];
function click(n) { assert(n, "nothing to click"); n.dispatchEvent(new app.window.MouseEvent("click", { bubbles: true })); }

step("boot", async () => {
  app = await boot({ eager: true, clock: "2026-11-29T00:00:00" });
  K = app.KOS;
  doc = app.document;
  await app.settle();
  eq(app.errors, [], "boot errors");
});

/* ---------------- A · CM-32 ---------------- */
step("A · CM-32: maths:S5.2 B(200, 0.015) critical region and Edexcel 2025 P3 Q3 part 2", async () => {
  const s52 = K.content.get("maths", "S5.2");
  const cr = s52.exam.find((e) => /B\(200,\s*0\.015\)/.test(e.q || ""));
  assert(cr, "B(200, 0.015) item present in maths:S5.2");
  assert(cr.moved === "maths:S5.2:17", "moved key maths:S5.2:17 preserved");
  const ans = (cr.ms || []).join("\n");
  assert(/X\s*\\ge\s*8/.test(ans) && /0\.0113/.test(ans) && /P\(X\s*\\ge\s*7\)\s*=\s*0\.0324\s*>\s*0\.025/.test(ans),
    "B(200, 0.015) upper CR is X >= 8 (0.0113; P(X >= 7) = 0.0324 > 0.025)");

  const p3q3 = s52.exam.find((e) => /Edexcel 2025\s*·\s*P3 Q3/.test(e.src || ""));
  assert(p3q3 && p3q3.parts && p3q3.parts[1], "Edexcel 2025 P3 Q3 part 2 present");
  const ms2 = p3q3.parts[1].ms.join("\n");
  assert(/0\.9676/.test(ms2) && /0\.0324\s*>\s*0\.025/.test(ms2) && /do not reject H₀/.test(ms2),
    "Edexcel 2025 P3 Q3 part 2 uses P(X <= 6) = 0.9676, 0.0324 > 0.025, do not reject H0");
});

/* ---------------- B · CM-34 ---------------- */
step("B · CM-34: maths:4.2, maths:4.5, maths:9.2 MCQs key exact right options and oi", async () => {
  const q42 = K.content.get("maths", "4.2").quiz.find((x) => /period-3 sequence/.test(x.q || ""));
  assert(q42 && q42.opts[q42.ans] === "103" && /103/.test(q42.why || ""), "maths:4.2 keys 103");

  const q45 = K.content.get("maths", "4.5").quiz.find((x) => /1\.05\^\{n-1\}/.test(x.q || ""));
  assert(q45 && q45.opts[q45.ans] === "34" && /n\s*=\s*34/.test(q45.why || ""), "maths:4.5 keys 34");

  const q92 = K.content.get("maths", "9.2").quiz.find((x) => /e\^\{8\/x_n - 1\}/.test(x.q || ""));
  assert(q92 && q92.opts[q92.ans] === "3.62" && q92.oi === 7 && /3\.62/.test(q92.why || ""), "maths:9.2 keys 3.62 with oi: 7");
});

/* ---------------- C · CC-35 ---------------- */
step("C · CC-35: compsci:4.3.6.1 aligns with AQA 2022 P1 Q04.1", async () => {
  const cs = K.content.get("compsci", "4.3.6.1");
  const fc13 = cs.flashcards.find((c) => c[2] === 13);
  assert(fc13 && /weighted graphs with non-negative/i.test(fc13[1]) && /BFS for unweighted/i.test(fc13[1]),
    "flashcard key 13 states weighted non-negative + BFS for unweighted");
  const q6 = cs.quiz.find((x) => x.oi === 6);
  assert(q6 && q6.opts[q6.ans] === "edges have negative weights" && !q6.opts.some((o) => /unweighted/i.test(o)),
    "quiz oi:6 has no unweighted distractor ambiguity");
  const src = fs.readFileSync(path.join(ROOT, "js/data/content/bank-cs-43.js"), "utf8");
  assert(/weighted graphs with non-negative/.test(src) && !/unweighted graphs as having every edge weight equal to 1/.test(src),
    "bank-cs-43.js notes aligned with AQA 2022 P1 Q04.1");
});

/* ---------------- D · CC-30 ---------------- */
step("D · CC-30: all 17 F201 6/9-mark items carry OCR levels and quiz-extra renders levels UI", async () => {
  const f201 = Object.keys(app.window.KOS_CONTENT).filter((k) => /^it:F201\./.test(k));
  const big = [];
  f201.forEach((k) => {
    const it = K.content.get("it", k.slice(3));
    (it.exam || []).forEach((e) => {
      const m = Number(e.marks) || 0;
      if (m >= 6) big.push({ k, e, m });
    });
  });
  eq(big.length, 17, "17 F201 items with marks >= 6");
  eq(big.filter((x) => x.m === 6).length, 8, "8 x 6-mark F201 items");
  eq(big.filter((x) => x.m === 9).length, 9, "9 x 9-mark F201 items");
  big.forEach((x) => {
    assert(Array.isArray(x.e.levels) && x.e.levels.length === 4, x.k + " has 4-entry levels");
  });
  /* the Notes draw a levels card as levels too: no point chips, no Total */
  const lvCards = [];
  f201.forEach((k) => (app.window.KOS_CONTENT[k].notes || []).forEach((b) => { if (b && b.worked && b.worked.levels) lvCards.push(b); }));
  eq(lvCards.length, 17, "17 F201 worked cards carry levels");
  const nh = doc.createElement("div");
  nh.innerHTML = K.content.renderBlocks(lvCards);
  eq([qa(".k-n-wsteps .k-n-wmk", nh).length, qa("[data-ui='content.worked-total']", nh).length], [0, 0], "Notes show no [1] chips or Total on a levels card");
  const pointCard = Object.values(app.window.KOS_CONTENT).map((e) => (Array.isArray(e.notes) ? e.notes : []).find((b) => b && b.worked && !b.worked.levels && (b.worked.steps || []).some((s) => s && s.mk))).find(Boolean);
  nh.innerHTML = K.content.renderBlocks([pointCard]);
  assert(qa(".k-n-wmk", nh).length > 0, "a point-marked card still shows its chips");

  for (const targetMarks of [6, 9]) {
    const sample = big.find((x) => x.m === targetMarks);
    const host = doc.createElement("div");
    doc.body.appendChild(host);
    let loggedEvt = null;
    K.quiz.mountExam(host, "it", sample.k.slice(3), [sample.e], { onLog: (ev) => { loggedEvt = ev; } });
    click(q("[data-ui='quiz.reveal']", host));
    const lvBtns = qa("[data-ui='quiz.level']", host);
    eq(lvBtns.length, 4, targetMarks + "-mark renders 4 level buttons (Level 3/2/1 + 0 marks)");
    eq(qa("[data-ui='quiz.point-w']", host).length, 0, targetMarks + "-mark hides [1] point weights");
    click(lvBtns[0]); // Level 3 -> top mark (6 or 9)
    eq(q("[data-ui='quiz.award']", host).textContent, String(targetMarks), "Level 3 sets award to " + targetMarks);
    const chips = qa("[data-ui='quiz.level-mark']", host);
    assert(chips.length >= 2, "band mark chips rendered");
    click(chips[0]); // bottom of Level 3 (5 or 7)
    const chosen = chips[0].textContent;
    eq(q("[data-ui='quiz.award']", host).textContent, chosen, "chip updates quiz.award");
    assert(q("[data-ui='quiz.sum']", host).textContent.startsWith(chosen + " / " + targetMarks), "quiz.sum synced");
    const cb = q(".k-qz-point input", host);
    if (cb) {
      click(cb);
      eq(q("[data-ui='quiz.award']", host).textContent, chosen, "indicative tick does NOT overwrite award");
    }
    click(q("[data-ui='quiz.log']", host));
    assert(loggedEvt && loggedEvt.got === Number(chosen) && loggedEvt.max === targetMarks, "logged chosen award");
    host.remove();
  }
});

/* ---------------- E · CM-29 ---------------- */
step("E · CM-29: Markdown tables/lists in exam ctx render via rich() inside <div>", async () => {
  const host = doc.createElement("div");
  doc.body.appendChild(host);
  for (const ref of ["S2.1", "S2.3"]) {
    const items = K.content.get("maths", ref).exam.filter((x) => /\|/.test(x.ctx || ""));
    assert(items.length >= 1, ref + " has table ctx");
    K.quiz.mountExam(host, "maths", ref, [items[0]]);
    assert(qa("table", host).length >= 1, ref + " ctx renders <table>");
  }
  const s51 = K.content.get("maths", "S5.1").exam.filter((x) => /\n- /.test(x.ctx || ""));
  assert(s51.length >= 1, "S5.1 has list ctx");
  K.quiz.mountExam(host, "maths", "S5.1", [s51[0]]);
  assert(qa("ul", host).length >= 1, "S5.1 ctx renders <ul>");
  host.remove();

  // Also check exampaperview.js & examdeep.js render ctx via rich() inside <div>
  const epv = fs.readFileSync(path.join(ROOT, "js/modules/exampaperview.js"), "utf8");
  const edp = fs.readFileSync(path.join(ROOT, "js/modules/examdeep.js"), "utf8");
  assert(epv.includes('html("div", "k-ex-pq-ctx k-prose", rich(q.ctx))') &&
         epv.includes('html("div", "k-ex-tq-ctx k-prose", rich(q.ctx))') &&
         epv.includes('html("div", "k-ex-mstem k-prose", rich(q.ctx))'),
    "exampaperview.js renders q.ctx & stem via rich() inside <div>");
  assert(edp.includes('v.ctx ? html("div", "k-prose", rich(v.ctx))') &&
         edp.includes('p.ctx ? html("div", "k-prose", rich(p.ctx))'),
    "examdeep.js renders v.ctx & p.ctx via rich() inside <div>");
});

/* ---------------- F · CARBON-3-1 ---------------- */
step("F · CARBON-3-1: Topic Quiz afterLog redraw preserves graded final Q; summary Enter & History guards", async () => {
  const ref = Object.keys(app.window.KOS_CONTENT).find((k) => k.startsWith("compsci:") && (app.window.KOS_CONTENT[k].quiz || []).length >= 2).slice(8);
  K.show("ref", { subject: "compsci", ref, tab: "quiz" });
  await app.settle();
  const total = K.content.get("compsci", ref).quiz.length;
  const sessBefore = (K.store.state.sessions || []).length;

  for (let i = 0; i < total - 1; i++) {
    const opts = qa("[data-ui~='quiz.option']");
    click(opts[i % opts.length]);
    click(q("[data-ui~='quiz.next']"));
  }
  const lastOpts = qa("[data-ui~='quiz.option']");
  click(lastOpts[lastOpts.length - 1]);
  await new Promise((r) => setTimeout(r, 25));
  await app.settle();

  const stage = q(".k-qz-stage");
  const res = q("[data-ui~='quiz.result']");
  const next = q("[data-ui~='quiz.next']");
  assert(!stage.hidden && res.hidden, "graded final question stays visible after afterLog redraw");
  assert(!next.hidden && /See your score/.test(next.textContent), "See your score button visible");
  const runRec = K.sessions.run.get("quiz:compsci:" + ref);
  assert(runRec && runRec.done === true && runRec.inSummary === false, "run record has done:true, inSummary:false");
  eq((K.store.state.sessions || []).length, sessBefore + 1, "exactly one quiz session logged");

  click(next);
  assert(!res.hidden && stage.hidden, "summary opens when See your score is clicked");
  assert(K.sessions.run.get("quiz:compsci:" + ref).inSummary === true, "inSummary persisted as true");

  K.rerender();
  await app.settle();
  assert(!q("[data-ui~='quiz.result']").hidden && q(".k-qz-stage").hidden, "redraw while on summary stays on summary");
  eq((K.store.state.sessions || []).length, sessBefore + 1, "zero duplicate logs on redraw");

  const sum = q("[data-ui~='quiz.result'] details summary");
  if (sum) {
    const ev = new app.window.KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true });
    sum.dispatchEvent(ev);
    assert(!ev.defaultPrevented, "Enter on summary <details><summary> is not swallowed");
  }

  // History view ignores quiz hotkeys
  const histBtn = q("[data-ui~='quiz.history-btn']");
  if (histBtn) {
    click(histBtn);
    const evH = new app.window.KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true });
    doc.body.dispatchEvent(evH);
    assert(!evH.defaultPrevented, "History view ignores quiz hotkeys");
  }
});

/* ---------------- G · Zero SRS key shift, boot cap & run_smoke ---------------- */
step("G · Zero SRS key shift vs ca3f878c, boot cap <= 5.15 MB & run_smoke discovery", async () => {
  const listOut = execFileSync(process.execPath, [path.join(ROOT, "tools/run_smoke.mjs"), "--list"], { encoding: "utf8" });
  assert(listOut.split(/\r?\n/).includes("smoke203.test.js"), "run_smoke --list includes smoke203.test.js");

  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const held = new Set();
  for (const m of html.matchAll(/<template data-lazy="([^"]+)">([\s\S]*?)<\/template>/g)) {
    for (const s of m[2].matchAll(/<script src="([^"]+)"><\/script>/g)) held.add(s[1]);
  }
  const all = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]).filter((s) => !/^https?:/.test(s) && s !== "js/env.local.js");
  const bootBytes = all.filter((s) => !held.has(s)).reduce((n, s) => n + fs.statSync(path.join(ROOT, s)).size, 0);
  assert(bootBytes <= 5.15 * 1024 * 1024, "bootBytes under 5.15 MB: " + bootBytes);

  // Compare edited content files against ca3f878c if reachable
  let hasBase = false;
  try { execFileSync("git", ["cat-file", "-e", "ca3f878c^{commit}"], { cwd: ROOT }); hasBase = true; } catch (e) {}
  if (hasBase) {
    const edited = [
      "js/data/content/bank-maths-stats.js",
      "js/data/content/bank-maths-pure-c.js",
      "js/data/content/maths-pure-p4.js",
      "js/data/content/bank-cs-43.js",
      "js/data/content/it-f201a.js",
      "js/data/content/it-f201b.js",
      "js/data/content/it-f201c.js"
    ];
    const extractShape = (code) => {
      const vm = require("vm");
      const topics = {};
      const record = (k, v) => { topics[k] = v; };
      const kosObj = { content: { extra: record, extend: record, patch: () => {}, examFromWorked: () => [] } };
      const ctx = {
        window: { KOS_CONTENT: topics, KOS: kosObj },
        KOS: kosObj,
        X: record,
        Object, Array, Math, String, Number, Boolean, RegExp
      };
      vm.runInNewContext(code, ctx);
      const out = {};
      Object.keys(topics).forEach((k) => {
        const t = topics[k];
        out[k] = {
          fcPairs: (t.flashcards || []).map((c, i) => [c[0], c[1], c[2] != null ? c[2] : null, i]),
          quizOi: (t.quiz || []).map((x) => x.oi != null ? x.oi : null),
          examLen: (t.exam || []).length
        };
      });
      return out;
    };
    const baseFilesFor = {
      "js/data/content/bank-maths-stats.js": ["maths-stats-s1.js", "maths-stats-s2.js", "maths-stats-s3.js", "maths-stats-s4.js", "maths-stats-s5.js"],
      "js/data/content/bank-maths-pure-c.js": ["maths-pure-p7.js", "maths-pure-p8.js", "maths-pure-p9.js", "maths-pure-p10.js"]
    };
    const oldBaseLens = (f) => {
      const lens = {};
      for (const bf of (baseFilesFor[f] || [])) {
        let code = "";
        try { code = execFileSync("git", ["show", "ca3f878c:js/data/content/" + bf], { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); } catch (e) { continue; }
        const s = extractShape(code);
        Object.keys(s).forEach((k) => { lens[k] = s[k].fcPairs.length; });
      }
      return lens;
    };
    for (const f of edited) {
      const oldCode = execFileSync("git", ["show", "ca3f878c:" + f], { cwd: ROOT, encoding: "utf8" });
      const newCode = fs.readFileSync(path.join(ROOT, f), "utf8");
      const oldS = extractShape(oldCode), newS = extractShape(newCode), baseLens = oldBaseLens(f);
      eq(Object.keys(newS), Object.keys(oldS), "same topics in " + f);
      for (const k of Object.keys(oldS)) {
        eq(newS[k].quizOi, oldS[k].quizOi, "zero quiz oi shift in " + f + " " + k);
        eq(newS[k].examLen, oldS[k].examLen, "same examLen in " + f + " " + k);
        const offset = baseLens[k] || 0;
        const byText = new Map(oldS[k].fcPairs.map(([q, a, exp, i]) => [q + "\0" + a, exp != null ? exp : offset + i]));
        for (const [q, a, exp, i] of newS[k].fcPairs) {
          const newKey = exp != null ? exp : offset + i;
          if (byText.has(q + "\0" + a)) {
            eq(newKey, byText.get(q + "\0" + a), "zero SRS key shift on surviving card in " + f + " " + k);
          }
        }
      }
    }
  }
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); }
    catch (e) { failed++; console.log("  FAIL " + name + "\n       " + String(e && e.stack || e).split("\n").slice(0, 4).join("\n       ")); }
  }
  if (app && app.window) app.window.close();
  console.log(failed ? `\nSMOKE203 FAIL — ${failed} of ${steps.length} step(s)` : `\nSMOKE203 OK — ${steps.length} steps`);
  process.exit(failed ? 1 : 0);
})();
