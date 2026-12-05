# Batch 4, the copy-account pass

The user's full backup of 26 Nov restored into harness slot 7 (offline,
signed out, default namespace, 533 sessions), now served `kos-qol-7`
(main `98fb4205`, the worker active, cache `kos-static-kos-qol-7`) — the
first boot of kos-qol-7 on real data. The CC-29 exam-key repair ran on that
boot and reported nothing due (0 exam-question keys to move: the account has
no CS, IT or Maths exam-question history, as Batch 3 measured). Measured
5 Dec 2026 at mac and at least one touch size per area. Shapes only: no
titles, notes, Journal text, messages, names, written text or Money
amounts. New findings are in `<area>.copy.jsonl` (CL-90, CR-90, AG-90,
SC-90, AX-90 up).

## Collection on the real vaults

What the copy holds: 1,960 rows — Anime 719, Books 1,155, Visual Novels 11,
Games 75; ids 1-2,024 (64 gaps). Every row has a `syncId`, no `syncId`
repeats, and no provider identity repeats within a module (Anime 719
AniList ids / 718 MAL ids, Books 1,155 AniList / 1,090 MAL, VN 11 VNDB,
Games 75 Steam): invariant 93 holds. Sources: Anime and Books all AniList,
10 VNs VNDB + 1 manual, 75 Games manual. 1 physical Books row (owned).
Favourites (the Shrine) 3, one each Anime, Books, VN, three different
scores: no tied score, so no stored Shrine order (`KOS.media.shrineOrder`
empty for every score; Shrine prefs `{sort: score, module: all}`). The
one-time AniList fold (`maint.dedupeAnilist`, 19 Sep) removed 40 duplicate
rows; the 3-hour dedupe (18 Jul) removed none. New: **CL-90** (Wishlist
links are per-device row ids; both purchased items' links point at nothing).

- **Load times** (KOS.show from Home to the last DOM mutation, twice each):
  mac — Overview 130-203 ms, Anime 70-75, Books 62-76 (opens on the
  Physical Vault tab), VN 75-86, Games 23-32, Shrine 71-83, Wishlist 66-77,
  Sync & Import 49-54; iphone — Overview 114-134, Anime 79, Books 63-83,
  VN 82-83, Games 26-39, Shrine 73, Wishlist 76-77, Sync 49-51. No
  horizontal overflow at 402 px. Overview's figures agree with the rows:
  1,960 titles, 177 in progress (19 + 156 + 1 + 1), 3 in the Shrine.
- **Lazy batches past 60:** scrolling `#stage` adds 60 at a time — Anime
  60 → 719 in 11 steps (1.7 s for the whole vault), Books Digital 60 →
  1,155 in 19 steps (2.7 s), Games 60 → 75. The DOM starts at 60 cards
  (Anime 1,234 nodes, Games 1,126).
- **In-vault search** (four queries of 1-4 letters, timed after the 220 ms
  debounce): Anime 40-53 ms, Books Digital 62-63 ms, Games 43-51 ms; the
  count line follows (e.g. Books 1,155 → 1,132 → 228 → 0 with the
  filtered empty state).
- **Wishlist and Money:** 3 items, all Books — 2 Purchased (6 Aug, handed
  to the Collection, each with its Money mirror: 2 `src: wishlist`
  transactions, both naming a live item) and 1 Want to buy (unlinked). Both
  purchased items' `linkedEntryId`s resolve to no row (CL-90).
- **Sync & Import's facts as stored:** `sync.result.anilist.anime` {0
  added, 0 updated, 719 unchanged}, `.books` {0, 0, 1,155} 9 s later,
  `sync.result.vndb.vn` {0, 0, 10}; all of 26 Nov. Signed out, the page
  shows 'Connect AniList to begin' / 'Connect VNDB to begin' and none of
  the three facts, so the stored values are what a signed-in device reads.

### Existing findings and Carbon leads, measured on the copy

- **CARBON-4-pre-1** (VN/Games editors lose 'Where I play it'): measured on
  the copy: 0 of the 86 VN and Games rows (and 0 of all 1,960) carry a
  `watchUrl` or `watchLabel`, so no stored link is stranded today; the
  user simply cannot add one to any of the 86 saved VN/Games rows.
- **CARBON-4-pre-2** (Mark purchased Undo: no redraw elsewhere; a digital
  Book left physical): measured on the copy: the one item that can still
  be purchased is unlinked, so Undo would not touch an AniList row; the
  redraw half applies to any purchase. No row carries the flipped shape
  today (1 physical row, owned, with volumes).
- **CARBON-4-pre-3** ('What it changed' shows only the newest AniList
  module): measured on the copy: the stored facts would print '0 added,
  0 updated, 1,155 already up to date' (Books, the newer) above 'Items
  imported' 1,874 (719 + 1,155): the 719 Anime are never mentioned on a
  signed-in device. Nothing moved in the last pull, so only the count is
  wrong today.
- **CL-49** (Mark purchased toast shows the price under Hide amounts):
  1 item can still be purchased; no impact until it is.
- **CL-50** ('kept because they have your own data attached' after a
  Manga pull): `kept` is 0 in all three stored results — no impact on the
  last pull.
- **CL-51** (a non-web watch link is deleted on Save): 0 rows have a
  watch link, so nothing to lose today.
- **CL-46, CL-47, CL-48:** focus, phone layout and Sample-only; not data
  dependent (CL-47 needs a watch link, which the copy has none of).

## Creatives on the real account

What the copy holds: `state.creatives` v-stamped with 2 lessons opened
(an Art lesson on 19 Nov, pages 0-1 read; a Writing lesson on 15 Nov, page
0) and nothing else — 0 works (Practice Log), 0 projects, 0 `paid`, 0
`firsts`. `kurenai-os-creatives` holds 0 records (`files` store), so 0
Writing Desk drafts, 0 versions and 0 sketches. The ledger has 0 Creatives
entries (session kinds: media 241, focus 129, due-review 48, todo 37, code
35, exam 17, flashcards 10, quiz 7, correction 5, mind 3, tracker 1), so
pay against evidence is 0 = 0 (invariant 154). No new finding.

- Creatives home, Practice Log, Writing Desk and Portfolio open at mac and
  iphone with an h1, no horizontal overflow and no exception; the last
  three show their empty states.

### Existing findings and Carbon leads, measured on the copy

- **CARBON-4-pre-4** (Writing Desk Restore/Undo across a redraw):
  measured on the copy: 0 drafts and 0 versions — no impact yet.
- **CARBON-4-pre-5** (the 'Check to do' pill over a completed 'Not
  yet'): measured on the copy: 0 Practice Log rows, so 0 mislabelled.
- **CR-42** (two identical 'New draft' buttons on an empty Desk): it
  bites — the user's Desk is empty and shows both (2 buttons).
- **CR-40, CR-41, CR-43, CR-44, CR-45, CR-46, CR-47:** need a work, a
  draft, a project, a sketch or a check; the copy has none — no impact
  yet.
