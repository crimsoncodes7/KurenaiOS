/* Kurenai OS — tools/gen_lazy_index.mjs
   Generates js/data/lazy-index.js: the STRUCTURE of what the lazily loaded
   bundles register (quality W2, AP-01; js/core/lazy.js explains the design).

   It boots the whole app in jsdom (every bundle in, as a test boot is), reads
   the registries the lazy files fill, and writes for each object the light
   facts kept and the names of the heavy fields left out:

     KOS_CONTENT["<sid>:<ref>"] of a lazy subject
       p   pages (KOS.content.splitPages over the shipped notes)
       f   flashcards: a count, or [third elements] where any card carries one
           (a card's schedule key comes from it, invariant 87)
       q/e quiz and exam item counts
       r   Code: the ids of the runnable listings, in one string; pr its
           practice ids, as "3.1.1" (p1–p3, f1, b1) when they run in order
       l   light fields kept whole (sims, gens, aqa, _examN)
       h   the heavy fields left out (a Code lesson's usual four are not said)
     KOS_CODE.CONCEPTS / TASKS / CARDS / CAPSTONES / PROJECTS / DATASETS
     KOS_JA's lessons, units and checkpoints, whole; a lesson's voiced lines
     KOS_MIND's CONCEPTS / LESSONS / CHECKPOINTS / TENSIONS and KOS_CR's LESSONS
       and UNITS that a lazy file registers (SPACES below names the light
       fields; a new unit's file needs only a regenerate)
     KOS_EXAMS.index (all but its topic packs) and KOS_EXAMS.deep (papers → leaves)

   Run after changing any file inside a <template data-lazy> block of
   index.html:   node tools/gen_lazy_index.mjs
   smoke142 fails when the checked-in file is stale:  --check               */
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "js/data/lazy-index.js");
const { boot } = require("./lib/app-harness.js");

/* a field is LIGHT when it is small; the rest are named and left out */
const LIGHT_MAX = 400;
/* a subject's usual heavy fields go unsaid (js/core/lazy.js USUAL) */
const USUAL = { code: "notes,practice,flashcards,quiz", creatives: "pages,flashcards", ja: "pages" };
const size = (v) => (typeof v === "function" ? Infinity : (JSON.stringify(v) || "").length);

function lazyBundles(html) {
  const out = {};
  for (const m of html.matchAll(/<template data-lazy="([^"]+)">([\s\S]*?)<\/template>/g)) {
    (out[m[1]] = out[m[1]] || []).push(...[...m[2].matchAll(/<script src="([^"]+)"><\/script>/g)].map((x) => x[1]));
  }
  return out;
}

/* Mind's and Creatives' registries. For each: the LIGHT fields a computation
   reads (evidence, the ladder and its reach, the due queue, the Daily 15 and
   the Daily Creative, locks, the spine, badges, goals), and the parts whose
   structure counts:
     keep    kept whole
     list    a list of objects: its length, and each row's light fields
     count   a list of texts: its length
     one     one object, packed the same way
   Everything else in a row is heavy and named. A new field a computation
   must read before its bundle is in is added HERE (smoke257 fails on the miss). */
const SPACES = {
  mind: { global: "KOS_MIND", file: "js/data/mind.js", bundle: "content-mind", regs: {
    CONCEPTS: { keep: ["id", "name", "lesson"], list: { cards: [] }, count: ["keyPoints"],
      one: { routes: { keep: [], list: { apply: [] }, one: { explain: { keep: [] }, evaluate: { keep: [], count: ["rubric"] } } } } },
    LESSONS: { keep: ["id", "n", "unit", "title", "kind", "can", "concepts", "main", "sittings"],
      list: { pages: ["kind"], check: ["apply", "concept"], field: [] }, one: { prompt: { keep: [] } } },
    CHECKPOINTS: { keep: ["unit", "title", "concepts"], list: { apply: ["concept"] },
      one: { synthesis: { keep: [], list: { rubric: ["concept", "rung"] } } } },
    TENSIONS: { keep: ["id", "a", "b"] }
  } },
  creatives: { global: "KOS_CR", file: "js/data/creatives.js", bundle: "content-creatives", regs: {
    LESSONS: { keep: ["id", "unit", "title", "min", "skill"], list: { studies: ["id", "t", "min", "tool"] } }
  }, unit: { keep: [], one: { project: { keep: ["t", "after", "milestones"] } } } }
};
/* pack(object, shape) → [light, heavy, parts], trailing empties dropped
   (js/core/lazy.js unpack reads it back) */
function pack(o, shape) {
  const light = {}, heavy = [], parts = {}, list = shape.list || {}, one = shape.one || {}, count = shape.count || [];
  Object.keys(o).forEach((k) => {
    const v = o[k];
    if (v == null || (shape.keep || []).includes(k)) light[k] = v;
    else if (list[k] && Array.isArray(v)) {
      const h = [], rows = v.map((x) => {
        const r = {};
        Object.keys(x).forEach((f) => { if (list[k].includes(f)) r[f] = x[f]; else if (!h.includes(f)) h.push(f); });
        return r;
      });
      parts[k] = { h: h.join(","), l: rows.some((r) => Object.keys(r).length) ? rows : rows.length };
    } else if (count.includes(k) && Array.isArray(v)) parts[k] = v.length;
    else if (one[k]) parts[k] = pack(v, one[k]);
    else heavy.push(k);
  });
  const out = [light, heavy.join(","), parts];
  if (!Object.keys(parts).length) { out.pop(); if (!heavy.length) out.pop(); }
  return out;
}
/* a registry as its boot file alone leaves it: what it holds is at boot, the
   rest came from a lazy file */
function atBoot(space) {
  const win = {};
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, space.file), "utf8"), { window: win });
  return win[space.global];
}
function spaceRows(w, space) {
  const all = w[space.global], base = atBoot(space), out = {};
  const row = (id, o) => o.id || o.unit || id;
  Object.keys(space.regs).forEach((reg) => {
    const have = new Set(Object.keys(base[reg]).map((k) => row(k, base[reg][k])));
    out[reg] = Object.keys(all[reg]).filter((k) => !have.has(row(k, all[reg][k]))).map((k) => pack(all[reg][k], space.regs[reg]));
  });
  if (space.unit) {
    /* what a lazy file laid over a unit (its lessons are listed by lesson()) */
    out.UNITS = [];
    Object.keys(all.UNITS).forEach((id) => {
      const d = {};
      Object.keys(all.UNITS[id]).forEach((k) => {
        if (k !== "lessons" && JSON.stringify(all.UNITS[id][k]) !== JSON.stringify(base.UNITS[id][k])) d[k] = all.UNITS[id][k];
      });
      if (!Object.keys(d).length) return;
      const p = pack(d, space.unit);
      if (p[1]) throw new Error("KOS_CR.UNITS." + id + " has fields SPACES.creatives.unit does not name: " + p[1]);
      out.UNITS.push([id, p]);
    });
  }
  Object.keys(out).forEach((k) => { if (!out[k].length) delete out[k]; });
  return out;
}

export async function build() {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const bundles = lazyBundles(html);
  const app = await boot();
  if (app.errors.length) throw new Error("the app did not boot clean: " + app.errors[0]);
  const w = app.window, KOS = app.KOS;
  /* ORDER IS KEPT everywhere (never sorted): the due queue, a deck and a
     task list break ties by the order their registry was filled in */
  const ix = { v: 1, content: [], code: {}, exams: {} };

  /* ---- curriculum content, by subject bundle ---- */
  const C = w.KOS_CONTENT;
  Object.keys(C).forEach((key) => {
    const sid = key.slice(0, key.indexOf(":"));
    const bundle = "content-" + sid;
    if (!bundles[bundle]) return;                    /* an eager subject */
    const e = C[key], row = {};
    if (e.notes) row.p = KOS.content.splitPages(e.notes).length;
    else if (Array.isArray(e.pages)) row.p = e.pages.length;          /* Creatives' lessons are written in pages */
    if (e.flashcards) {
      const third = e.flashcards.map((c) => (c[2] == null ? null : c[2]));
      row.f = third.some((x) => x != null) ? third : third.length;
    }
    if (e.quiz) row.q = e.quiz.length;
    if (e.exam) row.e = e.exam.length;
    if (sid === "code") {
      const runs = [];
      (function walk(blocks) {
        (blocks || []).forEach((b) => {
          if (!b || typeof b !== "object") return;
          if (b.run) runs.push(b.run.id);
          if (b.callout && Array.isArray(b.callout.body)) walk(b.callout.body);
        });
      })(e.notes);
      if (runs.length) row.r = runs.join(" ");
      if (e.practice) {
        const pr = {};
        ["predict", "fill", "bug"].forEach((k) => { if (e.practice[k] && e.practice[k].length) pr[k] = e.practice[k].map((it) => it.id); });
        const n = [["predict", "p"], ["fill", "f"], ["bug", "b"]].map(([k, c]) => ((pr[k] || []).every((x, i) => x === c + (i + 1)) ? (pr[k] || []).length : -1));
        row.pr = n.includes(-1) ? pr : n.join(".");
      }
    }
    const light = {}, heavy = [];
    Object.keys(e).forEach((k) => {
      if (["notes", "pages", "flashcards", "quiz", "exam", "practice"].includes(k) || size(e[k]) > LIGHT_MAX) heavy.push(k);
      else light[k] = e[k];
    });
    /* Japanese: the lines a lesson voices, since what was heard is kept by a line's text */
    if (sid === "ja") light.voiced = KOS.ja.linesOf(key.slice(3));
    if (Object.keys(light).length) row.l = light;
    /* the bundle is always content-<subject>, so lazy.js works it out */
    if (heavy.join(",") !== (USUAL[sid] || "")) row.h = heavy.join(",");
    ix.content.push([key, row]);
  });

  /* ---- Mind's and Creatives' registries ---- */
  ix.spaces = {};
  Object.keys(SPACES).forEach((sid) => { if (bundles[SPACES[sid].bundle]) ix.spaces[sid] = spaceRows(w, SPACES[sid]); });

  /* ---- Japanese: the lessons, units and checkpoints a lazy file adds, whole ---- */
  if (bundles["content-ja"]) {
    const all = w.KOS_JA, base = atBoot({ global: "KOS_JA", file: "js/data/ja.js" });
    const ids = (J) => new Set([].concat(...J.STAGES.map((s) => s.units.map((u) => u.id)))), had = ids(base);
    ix.spaces.ja = {
      LESSONS: Object.keys(all.LESSONS).filter((k) => !base.LESSONS[k]).map((k) => all.LESSONS[k]),
      UNITS: [].concat(...all.STAGES.map((s) => s.units.filter((u) => !had.has(u.id)).map((u) => [s.id, u]))),
      CHECKPOINTS: Object.keys(all.CHECKPOINTS).filter((k) => !base.CHECKPOINTS[k]).map((k) => all.CHECKPOINTS[k])
    };
  }

  /* ---- Code's registries ---- */
  const K = w.KOS_CODE;
  const KEEP = {
    CONCEPTS: null,                                   /* whole: every field is small */
    TASKS: ["id", "lesson", "tier", "concepts", "title", "requires", "minutes", "phone", "db"],
    CARDS: null,
    CAPSTONES: null,
    PROJECTS: null
  };
  const BIG_OK = { PROJECTS: { milestones: true } };  /* structure the evidence reads */
  Object.keys(KEEP).forEach((reg) => {
    const rows = {};
    Object.keys(K[reg] || {}).forEach((id) => {
      const o = K[reg][id], light = {}, heavy = [];
      /* the practice banks (Daily 20, katas, weekend steps) load with their
         bundle and are never read before it, so they take no boot bytes */
      if (reg === "TASKS" && o.bank) return;
      Object.keys(o).forEach((k) => {
        if (k === "id" && o.id === id) return;           /* the key is the id (lazy.js puts it back) */
        if (k === "requires" && Array.isArray(o[k]) && !o[k].length) return;   /* every reader has || [] */
        const keep = KEEP[reg] ? KEEP[reg].includes(k) : size(o[k]) <= LIGHT_MAX || (BIG_OK[reg] && BIG_OK[reg][k]);
        if (keep && typeof o[k] !== "function") light[k] = o[k]; else heavy.push(k);
      });
      /* a row is [light, heavy, heavy's own bundles] (lazy.js); a card's heavy
         part is its generator, the default */
      const h = heavy.length && !(reg === "CARDS" && heavy.join(",") === "vary") ? heavy.join(",") : "";
      /* a project's scaffold files are their own bundle */
      const hb = reg === "PROJECTS" && heavy.includes("files") ? { files: "code-projects" } : null;
      rows[id] = hb ? [light, h, hb] : h ? [light, h] : [light];
    });
    /* the many small rows (concepts, tasks, cards) name their fields once,
       in code.F, and each row's light part is the values in that order
       (absent = null, trailing ones dropped; lazy.js reads it back) */
    if (reg === "CONCEPTS" || reg === "TASKS" || reg === "CARDS") {
      const F = [];
      Object.keys(rows).forEach((id) => Object.keys(rows[id][0]).forEach((k) => { if (!F.includes(k)) F.push(k); }));
      Object.keys(rows).forEach((id) => {
        const v = F.map((k) => (k in rows[id][0] ? rows[id][0][k] : null));
        while (v.length && v[v.length - 1] === null) v.pop();
        rows[id][0] = v;
      });
      (ix.code.F = ix.code.F || {})[reg] = F;
    }
    ix.code[reg] = rows;
  });
  ix.code.DATASETS = Object.keys(K.DATASETS || {});

  /* ---- the Exams hub's evidence ---- */
  const X = w.KOS_EXAMS || {};
  /* the index's papers, questions and A-level-only leaves stay at boot:
     readiness, a scope and a goal are computed from them. The topic-pack
     list (two thirds of the file) is the part left out. */
  if (bundles["exam-index"] && X.index) {
    const light = {};
    Object.keys(X.index).forEach((k) => { if (k !== "packs") light[k] = X.index[k]; });
    ix.exams.index = { l: light, h: "packs" };
  }
  /* the examiner's reports: the papers that have one, and the fields each
     holds, so a read of its notes before the bundle is in is a miss */
  if (bundles["exam-index"] && X.reports) {
    ix.exams.reports = {};
    Object.keys(X.reports).forEach((pid) => { ix.exams.reports[pid] = Object.keys(X.reports[pid]).join(","); });
  }
  if (bundles["exams-deep"]) {
    ix.exams.deep = {};
    Object.keys(X.deep || {}).forEach((pid) => {
      const P = X.deep[pid], light = {}, heavy = [];
      Object.keys(P).forEach((k) => {
        if (k === "leaves") return;
        if (size(P[k]) <= LIGHT_MAX) light[k] = P[k]; else heavy.push(k);
      });
      const leaves = {};
      Object.keys(P.leaves || {}).forEach((ref) => { leaves[ref] = Object.keys(P.leaves[ref]).join(","); });
      ix.exams.deep[pid] = { l: light, h: heavy.join(","), leaves };
    });
  }

  const body = JSON.stringify(ix);
  return "/* GENERATED by tools/gen_lazy_index.mjs — do not edit by hand.\n" +
    "   The structure of what the lazily loaded bundles register (W2, AP-01):\n" +
    "   which topics have content, card keys, page and listing counts, Code's\n" +
    "   tasks, concepts and cards. js/core/lazy.js turns each row into a stub\n" +
    "   until its bundle loads. Regenerate after changing a lazy file. */\n" +
    "window.KOS_LAZY_INDEX = " + body + ";\n" +
    "if (window.KOS && window.KOS.lazy) window.KOS.lazy.install(window.KOS_LAZY_INDEX);\n";
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const text = await build();
  if (process.argv.includes("--check")) {
    const have = fs.existsSync(OUT) ? fs.readFileSync(OUT, "utf8") : "";
    if (have !== text) { console.error("js/data/lazy-index.js is stale: run node tools/gen_lazy_index.mjs"); process.exit(1); }
    console.log("lazy-index.js is current (" + Math.round(text.length / 1024) + " KB)");
  } else {
    fs.writeFileSync(OUT, text);
    console.log("wrote js/data/lazy-index.js (" + Math.round(text.length / 1024) + " KB)");
  }
  process.exit(0);
}
