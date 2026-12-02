# Walkthrough — Mock Study Polish & Content Quality (`neon/mock-study-polish-1`)

**Branch:** `neon/mock-study-polish-1` (cut from `origin/main` @ `0c93408a`)  
**Orchestrator:** Gemini 4 Neon (High) with 2 Hydrogen (Medium) workers (`content-auditor`, `ui-auditor`)  
**Date:** 29 November 2026  
**Scope:** User-authorised Mock Study Polish & Content Quality (`T1` → `T9b`) — boot lazy split, Quiz score summary, Flashcard spacing, Topic `New only (N)` filter, Study-wide sub-part breaks & typography, Maths/CS/IT/Code content & active-recall cleanup, friction fixes P1–P5, and `smoke202` regression suite.

---

## 1. Commit Log & Verification Order (R1 · R2 · R3)

Every ticket ran targeted verification **before** committing, staged files strictly by name, and carried `(user-authorised)` + `Agent: Gemini 4 Neon (Antigravity)`.

| Ticket | Commit | Summary | Pre-Commit Targeted Checks |
|---|---|---|---|
| **T1** | `ae6323fb` | Split `mountExam`, `splitPoints`, `weightOf`, and `_renderSummary` hook into lazy `<template data-lazy="quiz-extra">` (`js/engines/quiz-extra.js`); wire `EXAMS`, `PAGES.ref`, `PAGES.code`, and `review`/`due` (`run === "questions"`) in `js/core/lazy.js` + `tools/smoke142.test.js` Step F | `node --check`, `gen_lazy_index --check`, `smoke142` (12/12, **29.16 KB saved at boot**), `smoke55`, `smoke139`, `smoke155`, `smoke183`, `smoke185`, `smoke200` |
| **T2** | `d6227b56` | Decouple Quiz completion logging from summary transition (`See your score →` with preserved `<kbd>↵</kbd>` hides `stage`, opens dedicated `.k-qz-result` summary in `quiz-extra.js` with score/%, best score, missed-question review, `+ Log mistake`, Retry / Retry N missed / Shuffle / Review / History); hide dead `See your score →` on `bare` runs; fix P1 (`mountExam` Shuffle re-shuffling on `‹`/`›`); update `smoke140` Step F | `node --check`, `smoke55`, `smoke105`, `smoke138`, `smoke139`, `smoke140`, `smoke155`, `smoke183`, `smoke185`, `smoke192`, `smoke199`, `smoke200` |
| **T3** | `1bf02360` | Fix Flashcard top spacing (`.k-fc-modes` `margin-block-end: var(--sp-16)` / `--sp-12` at `<=700px`; `.k-fc > .k-held-line` `margin-block-end: var(--sp-12)`) and bottom ink toolbar overlap (`.k-fc-answer` `margin-block-start: var(--sp-20)` clearing `.k-fc-under`'s `-8px` overhang) | `smoke55`, `smoke119`, `smoke198`, `smoke201` |
| **T4** | `4c56bc8f` | Add `"New only (N)"` filter toggle (`data-ui="fc.new-only"`) in Topic Flashcards (`js/engines/flashcards.js`), backed by `KOS.view.memo` (zero persisted state keys, A4), unseen = `!m || !m.due`, auto-hides at `0` new cards and in `Deck` mode, isolated `:new` `runKey`, clean reset on `onFinish` / `onRestart` | `node --check`, `smoke55`, `smoke119`, `smoke139`, `smoke148`, `smoke155` |
| **T5** | `2565948d` | Safe post-code/post-math `.k-subpart-br` insertion in `KOS.content.inline()` (`js/core/content.js`) before non-leading `(a)`–`(h)` and `(i)`–`(vii)` markers (protecting `f(x)`, `$…$`, code spans, `smoke200 A`); switch worked-example `w.q` & `st.m` (`content.js:441,448`) from `para()` to `rich()`; preserve `\n` sub-parts in `examFromWorked`; Study typography & `--prose-w: 680px` upgrade; update `smoke153` to read `quiz-extra.js` | `node --check`, `smoke55`, `smoke119`, `smoke153`, `smoke200` |
| **T8** | `fe819c69` | Friction fixes P2–P5: `Due › Questions back` `Enter`/`ArrowRight` via `KOS.view.listen` + `quiz-extra` load guard (`due.js`); `Exams › Questions` in-place pip & "Last time" update without `KOS.rerender()` (`examquestions.js`); Topic `Exam questions` `onLog: KOS.view.redrawIfStill()` (`topic.js:789`); multi-page Notes `[`/`]` keyboard paging via `KOS.view.listen` + page count in `.k-note-foot` (`topic.js`) | `node --check`, `smoke55`, `smoke119`, `smoke139`, `smoke155`, `smoke185`, `smoke199`, `smoke201` |
| **T6** | `8e5a8ac6` | Purge Maths multi-step flashcards via `tools/gen_moved_cards.mjs` + `js/data/moved-cards.js` (78 → **250 cards across 69 topics**, including the 6 `Sketch…` cards and `maths:2.6[2]`, keeping quick mental `maths:2.2[11]`); remove 2 string-`c[2]` `maths:S4.2` multi-step cards in `bank-maths-stats.js`; rewrite `maths:S3.2[1]` standalone prompt; fix all **29 single-backslash LaTeX escapes** in `maths-stats-s2.js` (27 `\text{–}`) & `maths-stats-s5.js` (2 `\pm`/`\le`); regenerate `lazy-index.js` | `node --check`, `gen_moved_cards --check`, `gen_lazy_index --check`, zero SRS key shift check vs `0c93408a`, `smoke138`, `smoke142`, `smoke155`, `smoke200` |
| **T7** | `74d0d544` | CS: 10 removals (`c[2]` pinned on all trailing cards, all leaves `>= 10` vs `smoke65/66 >= 8`) + 25 vague/context-free cue rewrites; IT: 5 vague/context-free cue rewrites; Code: 19 error-code flashcards replaced in-place with conceptual C# active-recall cards (`smoke75 >= 5` and integer `row.f` preserved), `code:3.6[4]` & `code:10.1[1]` rewritten, 10 parenthetical `(CSxxxx)` backs stripped, 6 odd-`$` quiz options backticked, 25 error-code quiz MCQs rewritten with balanced lengths; regenerate `lazy-index.js` | `node --check` (31 files), `gen_lazy_index --check`, `quiz_bias` (CS 17%, Maths 10%, Code 18% — 0 flagged), zero SRS key shift check vs `0c93408a`, `smoke65`, `smoke66`, `smoke75`, `smoke138`, `smoke142`, `smoke156`, `smoke198` (`dotnet` SDK not on PATH → `cs_diff.mjs` skipped; `smoke75` verified all Code lessons/tasks/cards) |
| **T9** | `a3b8eb57` | Add `tools/smoke202.test.js` covering T1–T8 & zero-SRS-key-shift check vs `0c93408a`; register in `docs/SMOKE.md` (`run_smoke.mjs` auto-discovers `smoke202.test.js`) | `smoke202` (all steps green), `gen_moved_cards --check`, `gen_lazy_index --check`, `quiz_bias`, `smoke142` |
| **T9b** | `6f7a3f68` | Visual screenshot catch + full-gate updates: guard `k-prose` on `.k-qz-part-t` (`quiz-extra.js:170`) with `isBlockText(partQ)` and wrap string `w.q` in `<div class="k-n-wq">` (`content.js:441`) so inline `<code>`/`<strong>` stay inline rather than stacking as flex items; extend `.k-prose code` styling to `.k-qz-part-t code, .k-n-wq code, .k-n-wm code`; add `data-ui="quiz.why"` on summary explanations; update `smoke2` (`quiz.next` on final question), `smoke50` (`KOS_MOVED_CARDS` offset on `maths:S5.2`), and `tools/baselines/render-purity.renames.json` (`179` → `176` due / `141 overdue` after T6/T7) | `node --check`, `smoke2`, `smoke50`, `smoke55`, `smoke56`, `smoke119`, `smoke142`, `smoke200`, `smoke202`, `gen_moved_cards --check`, `gen_lazy_index --check`, `quiz_bias`, **Full Gate: `SMOKE_JOBS=3 npm test` → 184 / 184 passed** |

---

## 2. Boot Budget & Invariant Compliance

- **Baseline (`0c93408a`):** `5,395,619` bytes (`5.1457 MB`) · Headroom: `4,547.4` bytes (`4.44 KB`)
- **Final (`6f7a3f68`):** `5,369,767` bytes (`5.1210 MB`) · Cap: `5,400,166.4` bytes (`5.1500 MB`)
- **Final Headroom:** **`30,399.4` bytes (`29.69 KB`)** — **net −25,852 bytes (−25.25 KB) saved at boot**
- **`lazyBytes`:** `14,634,579` bytes (`13.96 MB`)
- **Invariants verified:**
  - **26 / 26a / 47 / 48 / 55 / 119:** All CSS uses Graphite/Dawn semantic tokens (`var(--*)`), `k-` classes, 5 breakpoints widest-first (`smoke55` & `smoke119` green).
  - **87 / 111c:** Zero SRS key shifts across every surviving flashcard in Maths, CS, IT, Code, and Mind verified programmatically against `0c93408a` (`smoke202` Step F).
  - **166:** All new keyboard listeners (`due.js` `Enter`/`ArrowRight`, `topic.js` `[`/`]`) register through `KOS.view.listen` and guard inputs and open dialogs.
  - **167 / A4:** Zero new persisted state keys (`New only` filter lives in `KOS.view.memo`; run key isolated with `:new` suffix).
  - **168:** `quiz-extra` lazy bundle wired on every entry view and dynamic `Due › Questions back` path; `smoke142` reports zero lazy misses and `gen_lazy_index.mjs --check` passes.

---

## 3. Final Gate Results

| Check | Result |
|---|---|
| `node tools/gen_moved_cards.mjs --check` | **PASS** (`current (250 cards)`) |
| `node tools/gen_lazy_index.mjs --check` | **PASS** (`402 KB`) |
| `node tools/quiz_bias.mjs` | **PASS** (CS 17% 0 flagged, Maths 10% 0 flagged, Code 18% 0 flagged, IT untouched) |
| `node tools/smoke142.test.js` | **PASS** (12/12, `5.1210 MB / 5.1500 MB`, 0 misses) |
| `node tools/smoke202.test.js` | **PASS** (all steps including zero-SRS-key-shift vs `0c93408a`) |
| `SMOKE_JOBS=3 npm test` | **PASS — 184 / 184 suites** (`172.2 s` wall, 0 retries, 0 failures) |

---

## 4. Live Chrome Verification (`1470×832` & `820×1180`, Graphite + Atelier Dawn)

Verified via headless Google Chrome CDP against `python3 tools/dev_server.py` after `T9b` (`6f7a3f68`), visually inspected across both themes (`Graphite` `oklch(0.165 0.008 265)` and true `Atelier Dawn` `data-theme="atelier-dawn"` `oklch(0.955 0.008 80)`) with **0 page/console errors** and **0 horizontal overflow**:

- **Quiz dedicated score screen (`#/ref/compsci/4.1.1.1` → Quiz):** Answering the final question keeps `result.hidden === true` and displays `"See your score →"` with `<kbd>↵</kbd>`; clicking it transitions to `stage.hidden === true`, `result.hidden === false`, showing score (`3 / 11 · 27%`), best score/attempts, missed-question review (`Your answer` vs `Correct`), explanations, `+ Log mistake` pills, and footer actions in both Graphite (`1470×832`) and Atelier Dawn (`820×1180`).
- **Flashcard spacing & `New only (N)` (`#/ref/maths/2.3` → Flashcards, `Write` mode + held-updates banner):** `New only (13)` toggle renders cleanly and filters (`aria-pressed="true"`); `[data-run-line]` (`2 updates · it applies when this run ends`) sits cleanly above `Type | Write | Think` with zero overlap onto the card top border, and `.k-fc-under` clears the Ink toolbar (`Pen | Highlight | Eraser | …`) by **`12px`** with zero overlap in both themes and viewports.
- **Exam inline `<code>` & Notes/Worked Examples (`#/ref/compsci/4.1.1.1` Exam & `#/ref/maths/S2.1` Notes):** Confirmed `RB123456789GB` renders inline (`display: inline`, height `19px`, `parentIsProse: false`, teal inline code pill) after T9b's catch; confirmed `maths:S2.1` Notes render clean 16px typography, generous tables, and zero broken `ext{–}` LaTeX artifacts.

## 5. Noticed, Not Touched (R3 / E3)

- `smoke75` WASM runner verified all Code lessons/tasks/cards; `node tools/cs_diff.mjs` was not run because the .NET 10 SDK (`dotnet`) is not installed in this shell PATH.
- IT quiz length bias (`it-f204.js` / `it-f206.js`, 130 flagged under `smoke138` ratchet ≤ 164) and 1-mark past-paper starter exam items were intentionally left untouched per user decision.
- `sw.js` `VERSION` was not bumped (left for Claude's production release step).
