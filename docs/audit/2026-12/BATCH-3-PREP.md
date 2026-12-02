# Before Batch 3 (2 December 2026)

**App head for Batch 3: `audit/2026-12` at `9fa733c6`** — main `ca3f878c`
(sw `kos-qol-6`) merged in, so Batch 3 audits the live code. `kos-qol-6`
holds Neon's mock-study polish, `fix/2026-12-small` (with GO-28) and
CARBON-1-3 / CARBON-SWEEP2-5.

## Closed on main — do not re-file

`fixed.json` lists them and `harness/consolidate.py` marks them (FINDINGS.md's
Fixed column): GO-28, ST-47, AP-22, EX-57 (partial: the exam Review's capture
still saves topicRef null and the paper title), CARBON-1-1, MI-91, CARBON-1-3,
CARBON-SWEEP2-5, CARBON-3-pre-1, CARBON-3-pre-2, ST-56. The last three
CARBON ids wait in `fixed.json` until their reports are filed.

## For Carbon to verify alongside Batch 3 (not merged)

| Branch | Fixes | Tests |
|---|---|---|
| `fix/2026-12-MG-61` (`d113bf5e`, `4bf52b97`, from `ca3f878c`) | **MG-61 (P0):** Replace is offered only when the new statement covers every day of the earlier import (a partial overlap is named, with no Replace); the Import button turns red and names the file it replaces; only the earlier entries dated inside the new statement's days go (a shorter file via Imports › Replace… leaves the rest, the record counting them); an import records its statement's own first and last day; Undo of the replacing import brings back the entries, the occurrences they paid, adopted identities and the old record (kept in media kv `money.replaced.<batch>`, in the full backup; device-local). Invariant 5a. | smoke149 M (new), F (updated: Undo now restores); smoke161 E (updated: the Santander fixture covers 27–29 Oct of a 25–29 Oct import, so it no longer offers Replace) |
| `fix/2026-12-MG-90` (`9c6672fc`, from `ca3f878c`) | **MG-90:** consent repair `money-mg90-double-import` (`js/modules/moneyrepair.js`, page-money): finds record-less CSV imports where every row of one has a partner (date, amount, kind) in another, removes the copy, keeps rows a Confirm points at, moves a category or tag to the twin. A card on Money › Imports; its danger confirm runs it with the previewed hash after a verified checkpoint; synced receipt. On the restored copy (offline): 194 removed (the payee-less first import), 199 kept, re-plan not needed. Invariant 1a. | smoke149 N (new) |

Known limit (MG-61): what a replace removed is kept on the device that
imported, so Undo of a replacing import on ANOTHER device removes the new
entries without restoring the old ones.

## Carbon's pause reports (filed 2 December)

- `carbon/verdicts-2.json` + `report-2.md`: Batch 2, 67 of 67 verified (61
  CONFIRMED; RECLASSIFY MG-61 → P0, MG-57 / MG-60 / GO-30 → P1, MG-50 → P2;
  MG-47 REJECTED as a duplicate of GO-36), the SY-38 follow-up CONFIRMED
  CLOSED, GO-28 and the small-fixes branch APPROVED; NEW CARBON-2-1 (P1,
  Transactions' Select all keeps hidden rows for bulk Delete), CARBON-2-2,
  CARBON-2-3.
- `carbon/verdicts-sweep2.json` + `report-sweep2-3pre.md`: Horizontal Sweep
  2, CARBON-SWEEP2-1 (P1, Trace Lab and OOP Sandbox open unlocked for 0 gold
  on a lazy boot; cold deep links bounce home), -2, -3, -4 (P1, the header
  bell is missing until warm-up, never under Save-Data), -5 (fixed in
  kos-qol-6), -6.
- `carbon/verdicts-3pre.json`: Batch 3 pre-hunt, CARBON-3-pre-1 and -2
  (both fixed in kos-qol-6, checked on main), -3 (worked-example totals),
  -4 (Hide amounts on Home's goal rows). Batch 3's auditors VERIFY these
  rather than find them again.
- `carbon/verdicts-4pre.json` + `report-4pre.md`: Batch 4 pre-hunt,
  CARBON-4-pre-1 … -8 (P1: VN/Games "Where I play it" unreachable on saved
  entries; Writing Desk restore Undo; gov-gold goal after buying the item).

Carbon's residual notes, not filed as findings: `assignments.js:345` (Focus
on this) still passes the row's id, not `rid()`; GO-28's follow-ups
(numeric goal ids in notification and Google Calendar ids, a second toast
when `liveId` returns null); EX-57's second half stays open.
