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

## Achievements and the Governor on the real account

What the copy holds: Governor Level 77 (152,591 XP), 4,632 gold, HP 0
(Critical — the copy has been idle since 26 Nov), study streak 0 (best 33),
rest streak 0. The ledger holds 533 entries from 27 Sep (412 carry an
`award`), no duplicate ids; the ledger archive is empty. 5 corrections:
the DI-27 clean-up (9 Nov, −74,888 XP / −19,536 gold), the theme refund
(15 Nov, +4,720 gold) and three Undo corrections made by Batch 3's probes
on the copy (3 Dec). Badges: 254 defined, 42 with an earned tier (15 at
their top tier), Showcase 6 (all earned), no title equipped, monthly
rollup Sep-Nov. No new finding.

- **Balances against the ledger:** the ledger cannot rebuild the absolute
  balances — the 12 Oct snapshot already held 140,972 XP, history from
  before the ledger's first entry. Measured instead from each saved
  report snapshot to today (snapshot + every later `award`): from the
  2 Dec snapshot 0 XP / 0 gold apart; from the 23 Nov and 16 Nov
  snapshots 13 XP / 3 gold apart — pay that reached the balance after
  23 Nov 00:15 on entries dated before it (a late cloud merge or a
  session paid by difference; 15 entries carry a receipt). Before
  9 Nov the snapshots differ by the DI-27 correction, as designed. Shop
  spending leaves no ledger entry (governor.js:644 spends directly); the
  16 → 23 Nov snapshots show the balance falling by 25.8 k gold more than
  that week's pay, the week the user bought items.
- **Every earned tier against today's measure:** 0 tiers due and not
  awarded (no badge measures above its earned tier). 4 badges measure
  below what was earned, all kept by invariant 162 and each explained
  by its measure: Rest is work too (a current rest streak, now 0),
  Into the green (Green topics fall as memory decays: 2 now), Library
  (Files: 23 now, 25 then) and Collector (shop items owned: 41 now —
  the theme cull removed 28 owned themes from the catalogue).
- **Gold badge:** 'Gold earned, in all' reads 15,873 (tier I, 10,000,
  earned 31 Oct) from the monthly rollup (Oct 11,008, Nov 4,862); the
  ledger's own non-correction gold since 27 Sep is 3,059. The difference
  is the phantom sync pay the DI-27 clean-up took back from the balance
  but, by decision B1, not from the rollup (repair-di27.js:27, invariant
  162) — designed, recorded here for scale.
- **Showcase and titles:** 6 badges, every one earned and defined; no
  title equipped. The Seat prints '61 active days' and the Milestone
  ledger draws (see AG-40 / AG-41 below).
- **Term/year story badge lines:** no term or year report is saved yet
  (13 weeks, 3 months), so no badge line exists to check; 72 tiers were
  earned Sep-Dec (57 in October, 15 in November), none since the backup.

### Existing findings and Carbon leads, measured on the copy

- **AG-36 (P1, Route master counts hours/percent/chapters as routes):**
  it bites. Route master reads 111 'routes cleared'; the user's 11 VNs
  hold 4 cleared routes (1 + 3 on the two routes-mode VNs). The other
  107 are 4 + 3 chapters on two chapter-mode VNs and 100 from one VN
  tracked by percent. Both tiers (10 and 50) were earned on 31 Oct and
  are kept forever (162); the badge sits in the user's Showcase.
- **AG-32 (P1, badges count undone work):** the user's own data holds
  0 undone entries (the copy's 3 are Batch 3's probes), so no badge is
  inflated by an Undo today; on the copy those 3 probes are still
  counted (3 more reminders ticked for Done and dusted, and 3 Dec as
  one of Regular's 77 days).
- **AG-39 (P1, small Units-and-paths medals 404):** it bites: on
  #/achievements, 153 of 253 medal images are `sm/app.badge.*`, every one
  404s (fetched: 0 of 153 found) and draws broken after scrolling; the
  user's earned Maths S1 badge is one of them. The Governor page (17
  images) and the Shop (94) have none broken.
- **AG-40 (Seat cadence counts non-study days):** it bites lightly: the
  Seat prints '61 active days'; the streak's own rule finds 58 study days.
  2 of the 3 are the user's (a September day with only a todo tick, an
  October day with a tick and a Focus ended early), 1 is Batch 3's undone
  probe.
- **AG-41 (Milestone ledger fills with undone ticks):** on the copy the
  card shows 3 'undone' rows of 5 — all Batch 3's probes; the user's own
  data has none.
- **CARBON-4-pre-6 (Showcase Undo across a redraw):** the Showcase holds
  6 badges; no impact until the user removes one.
- **AG-33, AG-34, AG-35, AG-38, AG-42:** interaction and layout; the
  user has no title equipped (AG-34/AG-38 show on any plaque).

## Shop and cosmetics on the real account

What the copy holds: 69 owned ids — 41 in today's catalogue (lab 8, seal
7, frame 6, banner 5, shelf skin 4, Shrine style 4, paper 2, scene 2,
finish 1, outfit 1, unlock 1 — the picture upload) and 28 retired themes.
Today's prices of the 41 sum to 34,560 gold. Worn: every slot names an
owned, catalogued item (seal, banner, shelf, Shrine, paper, scene,
finish, outfit, frame) except the theme, which is the free Atelier Dusk;
the avatar is the user's own picture. Nothing pinned (`shopPin` null).
New: **SC-90** (four July-retired themes never refunded).

- **Art:** all 26 owned items with art load (26 of 26 fetched from
  127.0.0.1); the Shop (#/governor/shop, scrolled through) draws 94
  images, 0 broken; the Seat 17, 0 broken.
- **Gold against purchases:** no ledger entry records a purchase (by
  design); the refund correction (15 Nov, 24 themes, 4,720 gold) matches
  `governor.refunds` (24 keys, all still owned, invariant 33's union keeps
  them). See SC-90 for the four the refund missed.

### Existing findings and Carbon leads, measured on the copy

- **CARBON-4-pre-7 (gov-gold goal stuck after buying):** measured on the
  copy: 0 'Save gold for' goals among the 10 goals — no impact.
- **SC-44 (saving-for bars never fill):** nothing pinned — not visible
  on this account.
- **SC-46 ('1 seals' chips / '+N more'):** the Stage reads 7 seals, 6
  frames, 4 shelves, 4 Shrine cards, 5 banners, 2 papers and '+5 more':
  the user's singular kinds (1 finish, 1 outfit, 1 unlock) all sit behind
  '+5 more', whose kinds are only in its title.
- **SC-49 (Exam pen set):** 0 pen sets owned — no impact.
- **SC-50 ('Upload a picture' opens the old mode):** the user owns the
  picture unlock and wears their own picture — it applies.
- **SC-43 (no Kurenai in Try on at 1080 px and below):** the user owns
  and wears one outfit; applies on the iPad portrait and phone.

## Accessibility on the user's long pages

Measured at mac (fine pointer, 32 px rule) and iphone (coarse, 44 px):
focusable elements in `#main`, their accessible names, positive tabindex,
hit areas and ARIA buttons holding interactive children. New: **AX-90**
(Money's 18 px select ticks).

| Page (real size) | Tab stops mac / iphone | Unnamed | Under the hit-area rule mac / iphone |
|---|---|---|---|
| Books Digital (1,155, 60 drawn) | 204 / 198 | 0 | 29 / 0 |
| Anime (719, 60 drawn) | 206 / 204 | 0 | 24 / 0 |
| Money Transactions, Everything (395) | 815 / 805 | 0 | 410 / 399 (395 row ticks — AX-90) |
| Reminders (53 open) | 177 / 118 | 0 | 124 / 53 (53 tick circles 32x32 — PR-18, open Phase 3) |
| Notifications (200) | 231 / 215 | 0 | 30 / 0 |
| Badge Wall (254) | 264 / 260 | 0 | 10 / 2 (known: ach.list-view 34x20, ach.filter 32 tall) |

- No positive tabindex and no ARIA button wrapping a control on any of
  them. The mac 'small' counts on the vaults are the cards' title links
  (inline text).
- **A real action and its toast:** ticking the first real reminder (then
  Undo through the toast, net 0 XP / 0 gold / 0 HP, two ledger entries
  kept): two polite announcements for the one tick (the Governor's pay
  line '+5 XP · +1 gold', then the reminder's own '… · done · +5 XP ·
  +1 gold · Command Z to undo.', which says the pay again), and
  '… · undone' after Undo, so AX-50's silent Undo does not apply to
  Reminders. Focus falls to `<body>` after the tick and again after the
  Undo (AX-48). `#toast` is aria-hidden with the Undo button inside it
  (AX-47).

### Existing findings and Carbon leads, measured on the copy

- **AX-48 (in-place redraws drop focus):** bites on the user's Reminders
  (above).
- **AX-47 (toast Undo unreachable for VoiceOver):** the user's reminder
  tick's Undo is inside the aria-hidden `#toast`.
- **AX-49 (Titles strip):** no title equipped; applies as filed.
- **CARBON-4-pre-8 (toast hover/focus pause, ⌘Z across dialogs):** the
  account has 140 ink pages and 23 files, so ⌘Z over an Ink canvas is a
  real path here; not exercised (it would write ink).
- **AX-46 (Code cards' focus ring):** not data dependent.

## What this pass wrote to the copy, and what it did not cover

- Writes: one reminder tick and its Undo (AX section; net 0, two ledger
  entries added, now 535). Nothing else was saved; no repair ran and the
  MG-90 card was not pressed.
- Not covered: CARBON-4-pre-2/4/6's Undo-across-a-redraw paths and
  CARBON-4-pre-8's ⌘Z over Ink were not exercised (each would write the
  user's Collection, drafts, Showcase or ink); the signed-in Sync & Import
  card (CARBON-4-pre-3) cannot render offline and signed out, so its text
  is derived from the stored facts; screen-reader output was measured
  through `KOS.a11y.announce` and the DOM, not with VoiceOver itself; the
  split and slide sizes were not run for this batch (mac, ipad and iphone
  only).
