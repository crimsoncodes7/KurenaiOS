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

## Still to file

Carbon's three pause reports (Batch 2 verdicts with the omission hunt,
Horizontal Sweep 2 with the Batch 3 pre-hunt, the Batch 4 pre-hunt) did not
reach the lead: file them as `carbon/verdicts-2.json`,
`carbon/sweep-2.json`, `carbon/prehunt-3.json`, `carbon/prehunt-4.json`
(all `{id: {verdict, severity?, note, finding?}}`; NEW findings carry
`finding`) and re-run `harness/consolidate.py`.
