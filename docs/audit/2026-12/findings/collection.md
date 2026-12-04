# Collection — December 2026 audit (Batch 4)

No P0, no P1 of my own. All three Carbon leads reproduced in real Chrome and stand (CARBON-4-pre-1 P1, -2 P2, -3 P2). Six new P3s, all on Phase 1 surfaces: Clear filters drops focus (CL-46), the Spotlight hero crushed by the watch icon on phones (CL-47), Sample provider links to placeholder ids (CL-48), the purchase toast shows the price under Hide amounts and no longer mentions Money (CL-49), the 'kept' wording of What it changed (CL-50), an invalid watch-link edit silently deletes the link (CL-51). The 1F page-vaults split is clean.

## Findings

- **CL-46** (P3, a11y) Clear filters (the filtered empty state's primary action) drops keyboard focus to <body> on all four vaults, with nothing announced
- **CL-47** (P3, layout) Spotlight hero on a phone/Slide Over: the watch-link icon squeezes '+1' and 'Open entry' below their content width (text runs into the button edges)
- **CL-48** (P3, content) Sample account: 'Open on AniList / VNDB' icons link to placeholder ids, so every Sample title opens a page that is not that title
- **CL-49** (P3, copy) Mark purchased's new Undo toast prints and speaks the price with Hide amounts on, and no longer says the outgoing went to Money (the 'View in Transactions' shortcut was dropped)
- **CL-50** (P3, copy) Sync & Import's 'What it changed' after a Manga pull says 'N kept because they have your own data attached' for every shelf-only or unlinked Book, every time
- **CL-51** (P3, bug) Editing a saved 'Where I watch it' link into anything that is not a full web address and pressing Save deletes the link and toasts 'Saved.'

## Carbon leads

- **CARBON-4-pre-1**: CONFIRMED (P1 stands). Real Chrome, dense and Sample: saved Anime → field in 'personal', saved Books (manual and AniList) → 'ownership', saved VN (1801; all 5 Sample VNs) and Game (1811; 3 Sample games) → no field on any tab. New VN/Game: the field mounts in the 'Shrine' (ownership) section of the Record tab and is gone once saved. Root cause medview.js:1041-1047 as stated. Reach: every saved VN and Game on every size; a link set at creation (or by put) still shows on the card, list row, Spotlight and editor head but can never be changed or cleared.
- **CARBON-4-pre-2**: CONFIRMED (P2 stands). Both halves in Chrome: (1) after Mark purchased → #/money/transactions → Undo, the page still lists the purchase (awayHas/awayAfter true); (2) linked AniList Books 1004 and 1005: Undo leaves ownership 'physical' and physical {owned:true, volumes:[]} (before: 'unset', owned:false). Correction: the row drops out of the Physical Vault lens (it needs volumes) but keeps the 'physical' ownership and the owned flag that hasLocalData reads. Related new: CL-49 (the toast's amount and lost Money wording).
- **CARBON-4-pre-3**: CONFIRMED (P2 stands). Sample with stubbed provider: Sync now — Anime ('6 added, 4 updated, 7 already up to date') and autosync runOnce left 'Last successful sync' 'Not yet', 'What it changed' '—' and 'Items imported' 18 until the page was reopened; then 'What it changed' showed Manga's '0 added, 0 updated, 7 already up to date, 2 kept …' (anime 6 added/4 updated hidden). Related new: CL-50.

## Coverage

Build: main 98fb4205 (sw kos-qol-7) on audit/2026-12; harness slot 1, reset first (fetch('sw.js') → kos-qol-7). Accounts: dense, sample, empty. Sizes: mac, ipadl, ipad, iphone, split, slide.

- `#/matrix (Overview)`: dense, sample, empty × 6 sizes
- `#/anime, #/books (Digital + Physical Vault), #/vn, #/game`: dense, sample, empty × 6 sizes; editors on every module (saved and new), list and grid layouts, filtered empty state
- `#/shrine`: dense, sample, empty × 6 sizes; tied-order merge (CL-17) checked in code
- `#/wishlist`: dense, sample, empty × 6 sizes; Mark purchased dialog, Undo (toast, after navigating to Money and to Books), Hide amounts
- `#/mediasync`: dense, sample, empty × 6 sizes; AniList card with a fake connection and stubbed KOS.anilist.syncList behind a fetch/XHR guard (0 requests left 127.0.0.1): Sync now — Anime/Manga, autosync runOnce, reopen
- `#/mangaka, #/seasonal`: dense × 6 sizes; #/aniprofile, #/vndbprofile cold-loaded only (not connected)

### Phase 1 changes exercised

- 1C collection#1/#2 watch link (fb012db7): field on Anime (Your layer) and Books (Physical vault) saved entries, VN/Games new entries only (CARBON-4-pre-1); card (phone), list row, Spotlight, editor action row; service detection on 12 hosts; provider links on Sample (AniList, VNDB) and synthetic ids (MAL, Steam); watchUrl kept through a bulkUpsert pull; invalid input (CL-51); hero squeeze (CL-47); Sample ids (CL-48)
- 1D collection#4 Mark purchased Undo (5ed02778): linked digital Book (twice), created Game, Hide amounts; Undo after navigating to #/books and #/money/transactions (CARBON-4-pre-2, CL-49)
- 1D collection#5 Clear filters (0abd74a7): all four vaults, search filter; rerender; focus (CL-46)
- 1A bk:collection#2 What it changed (339c1d69): CARBON-4-pre-3 reproduced in Chrome; kept wording (CL-50)
- 1F page-vaults split (9bb62ce5, e4b97462): cold reload onto all 10 collection routes (all render, no stand-in left, no errors); KOS.mediaEditor from a cold #/home loads the bundle and opens the VN editor; no boot module draws medview pieces outside routes that load the bundle
- bk:goals#2 Make this a goal (7456781b): from the Anime editor with and without a total: the goal dialog opens pre-filled and linked

### Not covered

- the copy account (the lead's copy pass)
- Find new / Steam / XML import file flows (need a provider or a user file)
- VNDB 'Sync now' run (same code path as AniList's, read only)
- Shrine order dialog drag in the browser (merge checked in code)
- seasonal / profile pages connected

## November re-check

- CL-45: fixed — a metadata-only pull (genres, cover) on Book 1001 left activityAt unchanged; 'recently updated' order follows activityAt
- CL-08: fixed — editor open on #/anime, history.back() → #/matrix with no editor left
- CL-09: fixed — Physical Vault lens: rail All 222 = 222 series
- CL-10: fixed — Hide amounts: no amounts on #/wishlist or #/mangaka (see CL-49 for the new purchase toast)
- CL-17: fixed — shrine.js:806-813 mergeOrder refills only the shown titles' slots (code; dialog not dragged)
- CL-24: fixed — +1 on the 6th row keeps index 5 after the save
- CL-25: fixed — medview.js:1314-1337 delete toast has Undo and restores Wishlist links (code; Carbon found it clean)
- CL-32: fixed — sync report says '7 already up to date' for matched-unchanged rows

Evidence (outside git): `/Users/fj/Developer/KurenaiOS-519/audit-evidence/2026-12/shots/collection/` (screens per route/size/account; t*.js are the eval scripts).
