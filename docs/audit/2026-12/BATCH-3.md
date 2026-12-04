# Batch 3: what Carbon verifies

**App head: `9fa733c6`**. That is main `ca3f878c` (sw `kos-qol-6`: Neon's
mock-study polish, `fix/2026-12-small` with GO-28, CARBON-1-3 and
CARBON-SWEEP2-5) merged into this branch, so Batch 3 ran on the live code.

Areas: content-cs-it (CC), content-maths (CM), home-reports (HR), shell
(SH) and assistant-archive (AA), all complete, plus one pass on the user's
own data (slot 7, offline). **42 findings: 0 P0, 2 P1, 15 P2, 25 P3.**

- **Findings:** `findings/<area>.json`, `.jsonl` and `.md`.
- **Copy pass:** new findings in `findings/<area>.copy.jsonl` (SH-90, AA-90,
  both P3). Measurements of existing findings in `findings/copy-batch3.md`.
- **Ledger:** `FINDINGS.md`, regenerated with every verdict filed so far and
  `fixed.json`.

## 1. Verify first: three fix branches (none merged)

Each is cut from main `ca3f878c`, passes the full gate (184/184), and is
pushed.

| Branch | Fixes | Tests |
|---|---|---|
| `fix/2026-12-CC-29` (`4085ea28`) | **CC-29 + CM-31: the lead proposes P0** (§2). Since `kos-integrity-12` (16 Nov), every real (lazy) boot skipped deriving the worked cards' exam items. 65 content files took lazy-index's stand-ins for entries they had found (`var before = Object.keys(C)`). As a result, 1,286 exam items were missing in the browser (693 CS/IT, including all 92 F201 items, plus 593 Maths), and F201's level tables drew as nothing. **Fix:** `before` leaves out stand-ins, and the derive and flatten loops pass over a key that is still a stand-in. A lazy boot now equals the eager one: 2,301 exam items, with identical keys and notes, measured key by key. **Repair:** an automatic `repeat` repair, `exam-keys-full-layout` (`js/core/repair-examkeys.js`), moves any exam answer given in the window (a try dated on or after 16 Nov with no layout stamp) from its short-list key X to X + D, together with its schedule; `KOS.questions.answer` now stamps every try `v: 2`, so the repair is idempotent from the data alone. Answers from before 16 Nov were written in the full layout and stay put. Keeping that layout also re-attaches the user's 32 handwritten exam answers (all dated 26 Oct – 12 Nov). On the copy: 0 exam histories, typed answers or ink in the window, so the repair has nothing to move there. Invariants 168 and 111c. | smoke142 M (every key against lazy-index's eager counts; fails on main), smoke202 I (the repair: moves once, settles, leaves new answers alone) |
| `fix/2026-12-MG-61` (`d113bf5e`, `4bf52b97`) | **MG-61 (P0 by Carbon's ruling):** see `BATCH-3-PREP.md`. Replace is offered only for a covering statement; it removes only entries inside the new statement's days; Undo restores what it removed. | smoke149 M, F; smoke161 E |
| `fix/2026-12-MG-90` (`9c6672fc`) | **MG-90:** the consent repair for the statement imported twice, with a card on Money › Imports. See `BATCH-3-PREP.md`. | smoke149 N |

**Known limit (CC-29):** handwritten exam answers made in the window keep
their keys. The repair counts them (`inkInWindow`) but does not move them.
The copy has none.

## 2. Severities the lead questions

- **CC-29 and CM-31 (filed P1) → P0 proposed.** This is a core flow broken
  with no way round: every F201 leaf's Exam questions tab reads "No exam
  questions on this topic yet", six weeks before the real exam (15 Jan).
  The Pure-only Maths mock's topic practice is missing about half its
  items. On the copy, the user's most-studied leaves are missing 74 of 115
  CS items, 24 of 24 F201 items and 136 of 221 Maths items. The gate boots
  eagerly, so it never saw this.
  - The two findings are one root cause, filed once per area. Rule CONFIRMED
    or RECLASSIFY on each.
- **Same cause, filed twice:** SH-47 and HR-34 (the empty phone title bar on
  Reports); CC-37 and CM-30 (the T5 sub-part break firing mid-sentence: 11
  wrong in CS/IT, about 23 in Maths). Reject one of each pair, or keep both
  as two halves.

## 3. Content to fix before the mocks (P2, wrong answers)

- **CM-32:** S5.2's B(200, 0.015) test computes P(X ≥ 7) wrongly, and its
  conclusion is wrong.
- **CM-34:** three Pure quiz items key the wrong option (4.2, 4.5, 9.2).
- **CC-35:** 4.3.6.1 says Dijkstra works on unweighted graphs, against AQA's
  own mark scheme.
- **CC-30:** F201's 6- and 9-mark answers are marked a point per mark, not
  by level.

## 4. Carbon's pre-hunt and sweep items, checked on kos-qol-6

| Item | Verdict by the Batch 3 auditors |
|---|---|
| CARBON-3-pre-1 | Fixed (CC and CM: no raw fences, tables or lists in rendered Notes across every CS/IT/Maths key) |
| CARBON-3-pre-2 | Fixed (CM: 0 single-backslash macros in every Maths file; 0 control characters, 0 KaTeX errors) |
| CARBON-3-pre-3 | Reproduces for CS (the same 10 cards); does not for Maths (599 totals agree) |
| CARBON-3-pre-4 | Reproduces (HR) |
| CARBON-SWEEP2-1 | Reproduces (SH). New symptoms: a cold `#/trace` opens the last stored page rather than Home, and search lists no Trace Lab, OOP sandbox or Worked examples page until the labs load |
| CARBON-SWEEP2-2 | Reproduces (SH); the caller is `goals.js:303` |
| CARBON-SWEEP2-3 (2) | Reproduces (AA): each `#/data` visit adds 1 `kos-sidesync` listener and 2 `onStatus` callbacks |
| CARBON-SWEEP2-4 | Reproduces (SH, AA, HR): the bell appears 5.4–6 s after boot, and never under Save-Data |
| CARBON-SWEEP2-6 (2) | Confirmed (AA) |
| CARBON-1-1 | Fixed (SH) |
| CARBON-1-4 | The search half reproduces (SH) |

## 5. Worth knowing

- **Brief errors (the lead's):** AA's brief listed assistant-archive#3 (the
  Shift + Enter hint hidden on touch) and bk:assistant-archive#3 (a "state
  replaced" event) as Phase 1 changes. Neither shipped. PLAN.md moved them to
  W9 (AA-03) and Phase 5. Not findings.
- **kos-qol-6 on real data (copy pass):**
  - None of the 250 moved Maths cards had a schedule.
  - 1 of the 12 removed cards had one: `compsci:4.1.1.7:10`, 6 reviews,
    60-day interval. Its schedule is now an orphan.
  - Due counts did not change across the upgrade.
  - All 16 saved reports match a fresh build, except the gold of two October
    weeks. That is by design of the DI-27 clean-up.
- **The copy's limits:** it is offline, so KaTeX (from jsdelivr) does not
  load and Maths shows raw `$…$` there. It holds one checkpoint, taken by
  the lead's MG-90 test on 2 Dec.
- **The full backup round trip (AA, dense):** export took 85 ms (8.8 MB);
  Reset everything, then Import, restored every store's count exactly. On
  the copy the full backup is 56.7 MB and builds in under 0.4 s.

## Verify first

In this order:
1. The three branches in §1, with CC-29's repair and its key mapping above
   all.
2. CC-29 and CM-31's severity.
3. The P2s: CC-30, CC-31, CC-35, CM-29, CM-32, CM-33, CM-34, HR-32, HR-33,
   HR-40, HR-41, SH-48, AA-30, AA-31 and AA-38.
4. Then the P3s, and the omission hunt over `f479433b..ca3f878c` for these
   five areas.

## 6. Carbon's HOLD defects, patched (3 Dec)

Carbon's report (`carbon/report-3.md`) held all three branches. Each is
patched on the same branch with a regression test per defect, passes the
full gate (184/184) and is pushed. None is merged.

- **`fix/2026-12-CC-29`** (`f29fcfad`): the repair reads the layout
  `KOS.content.extend` RECORDS instead of inferring it. That layout is
  `_examBase`, `_examD` (items tagged `_derived`) and `_examDrop`, each
  dropped CS twin by its `qk` or place. None of these fields is enumerable,
  so nothing saves or copies them.
  - The negative `A` is gone: 4.5.5.1 and 4.5.4.5 have no bank, so they
    never move.
  - The 200 dropped twins go to their twin. Some of them carry their own
    `qk`, which never shifted.
  - A schedule moves only when no older try is left and its last rating is
    in the window.
  - Every inspected try is stamped, so the repair settles.
  - Under Save-Data it waits until the words are in, and it fetches nothing.
  - Checked against the REAL short layout (`ca3f878c` booted lazily, every
    content bundle): of 765 numeric short keys with a window answer, 568
    land on their own question and 160 on its paper twin. 0 are wrong and
    0 unplaced, and the repair settles. smoke202 I covers the five cases.
- **`fix/2026-12-MG-61`** (`bde47290`): with Replace on, the preview reads the file
  against what stays (`ignoreBatch`).
  - A row that is the same bank entry as an old one TAKES OVER that entry
    in place: the same id, the user's category, note and tags, and its
    recurring link.
  - An occurrence paid by a replaced entry that nothing takes over is open
    again for the new rows.
  - Undo restores the old versions and their occurrences.
  - Replace and Keep both re-run the preview.
  - Imports › Replace… with a file that does not cover the import says so
    and replaces nothing.
  - smoke149 M covers the shared rows, the reworded row and both Undos.
    smoke161 E runs the real flow with no "Import anyway".
- **`fix/2026-12-MG-90`** (`76296def`):
  - The card is also at the top of Money's Overview and Transactions, so an
    account with no import record reaches it. It shows on the copy (194
    entries) at mac and iphone.
  - A pair with only held rows left is not pushed, so ten or more held rows
    settle and write the receipt (smoke149 N).

## 7. Released as `kos-qol-7` (4 Dec)

Carbon's pre-deploy sign-off approved MG-61, MG-90 and Neon's
`neon/mock-content-fixes-1`, and held CC-29 on three points. All three are
patched on `fix/2026-12-CC-29` (`ac3b4cff`), each with a smoke202 J
assertion that fails on the previous code:

- A dropped twin that sits at its own short key (37 CS keys, e.g.
  `e:compsci:4.5.4.4:4`) is stamped, never moved onto itself.
- `applyAll` is two-phase: it lifts out every move's window answers and
  eligible schedule, then writes them. The chain `4.5.4.3` :0 → :3 → :9
  and the swap `4.6.1.3` :0 ↔ :1 each move one step.
- Under Save-Data the plan never calls `KOS.lazy.need`, even for a topic
  that is gone.

The four branches were merged onto main with the conflict resolutions
Carbon named. `content.js` keeps both `item.levels` and the hidden
`_derived`. F201 keeps CC-29's `before` with Neon's `L6`/`L9`. smoke149
keeps M and N. Also on main is the optional guard, `df7e2462`: the Notes
draw an F201 levels card without point chips or a Total (smoke203 D).

- **Gate:** 185/185 (smoke75 passed alone after a timeout under load).
- **Boot:** 5,391,737 bytes (5.142 MB, under 5.15 MB; `kos-qol-6` was
  5,370,588).
- **Main:** `98fb4205`.
- **Immutable:** https://9b79591a.kurenai-os.pages.dev.
- **Fresh-origin headless check** on the immutable URL and production:
  - sw `kos-qol-7`, no console errors;
  - a lazy load of the CS, IT and Maths content gives 2,301 exam items, 17
    of them F201 levels items;
  - 4.3.6.1 no longer claims Dijkstra works on unweighted graphs.

`fixed.json` closes CC-29, CM-31, MG-61, MG-90, CM-32, CM-34, CC-35, CC-30,
CM-29 and CARBON-3-1. The ledger now holds 202 findings, 23 of them fixed.
