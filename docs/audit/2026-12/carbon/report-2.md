# Report 1 — Batch 2 Verification, Hotfix Sign-Off & Omission Hunt

## Sign-Off Table

| Target | Range / Commit | Verdict | Verification Summary |
| --- | --- | --- | --- |
| **SY-38 Follow-Up** | `34e21d43..19afe3f0` | **`CONFIRMED CLOSED`** | Verified `store.js:821-866` (`assignList` origin-stamp check across `ts`, `created`, `createdAt`, `addedAt`, `added`), `cloudmerge.js:403-425` (`rekeyCollisions` dirty-tab `MOVED` pass), all 6 `KOS.cloudmerge.merge` call sites (`cloudsync.js:784` + 5 in `store.js:670-1184` all forwarding `renames`), `assignments.js:196-346` live `rid()` resolution, and `smoke196.test.js` (`28/28` PASS on `0c93408a`; G3 reproduced failure in-memory against `34e21d43`). Minor non-destructive residual: `assignments.js:345` (`Focus on this`) still passes `assignmentId: id` rather than `rid()` if a legacy numeric assignment re-keys while its detail modal is open. |
| **`origin/fix/2026-12-GO-28`** | `0c93408a..42682ed6` | **`APPROVE`** | `goals.js:54-61` `liveId(g)` checks `createdAt` across all 12 row-copy action sites (`linkExam`, `+1`/`−1`, `missedCard`, `restart`, `done`, `detail` `Archive`/`Restore`/`Delete…`/`Pin`/`Edit`, `Remove link`). In-memory repro on `0c93408a` deleted `"THEIR goal"` (`[[851, "MY goal"]]` left); on `42682ed6` deleted `"MY goal"` (`[[850, "THEIR goal"]]` preserved). Non-blocking follow-up notes: goal IDs remain numeric counters so `notify` (`goal:<id>:…`), `extgcal` (`go:<id>:<date>`), and open `#/goals/<oldId>` hashes after non-navigating actions still see old IDs; if `liveId(g)` returns `null` (concurrent deletion), store mutators safely no-op (`Number(null) === 0`), though callers emit a second status toast after `liveId`'s warning toast. |
| **`origin/fix/2026-12-small`** | `42682ed6..893b8ffa` | **`APPROVE`** | Closes `ST-47`/`AP-22` + lazy half of `EX-57` in `errorlog.js:167` (`KOS.lazy.need(["page-errorlog"]).then(openNow, ...)`), `CARBON-1-1` in `searchmore.js:106` (`KOS.exams.all()` fallback), and `MI-91` in `mindrun.js:193-352` (`saved` / `dSaved` guards). Note that `EX-57`'s second half (`examreview.js:116-124` missing `topicRef` and `sub: "a:" + e.uid`) remains open for Phase 3. Verified in-memory across 10 suites (`smoke196` 29/29 incl. G4, `smoke55`, `smoke56`, `smoke92`, `smoke109`, `smoke110`, `smoke111`, `smoke139`, `smoke142`, `smoke199` — `10/10` PASS). |

## Explicit MG-61 Severity Ruling

**Ruling: `RECLASSIFY` from `P1` to `P0`.**

Against `README.md` § Severity (*"`P0`: data loss or corruption, or a core flow broken with no way round"*), `MG-61` is textbook irreversible data loss:

1. **False trigger on routine boundary-day statements:** `js/core/money.js:1316` flags `sameRange` whenever `r.from <= out.to && r.to >= out.from` — any 1-day overlap (e.g. importing `31 Oct – 30 Nov` after `1 Oct – 31 Oct`).
2. **Deceptive copy with zero danger confirmation (invariant 49):** `js/modules/moneyimp.js:224-226` tells the user `"Covers the same days as <file> (<range>) · Replace it"` rather than warning that non-overlapping days and months from the earlier import will be wiped, and commits without a destructive confirmation dialog.
3. **Irreversible destruction + cloud tombstone propagation (invariant 5a):** `js/core/money.js:1550-1589` calls `undoBatch(opts.replaces)` (`deleteRaw(..., true)`), permanently tombstoning **every** entry in the earlier batch (including user-curated categories, notes, tags, and splits) and queuing cloud deletion tombstones on `kos_money` via `soonSync()`. Clicking `Undo import` on the new Done screen deletes only the new batch, leaving **both** imports wiped (reproduced in Node: 4-row Oct import + 2-row Oct 31–Nov 1 replace left 2 rows; `undoBatch` on the new batch left 0 of 6 rows).

## Batch 2 Verdicts & Phase 1 Omissions (`carbon/verdicts-2.json`)

*(JSON filed as `carbon/verdicts-*.json`.)*

**Unreached IDs:** None — all 67/67 Batch 2 findings verified, plus 3 reproduced Phase 1 omissions (`CARBON-2-1`..`CARBON-2-3`).

---
