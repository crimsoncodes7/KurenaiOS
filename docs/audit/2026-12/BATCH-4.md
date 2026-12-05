# Batch 4: what Carbon verifies

**App head: `3943d537`**. This is main `98fb4205` (sw `kos-qol-7`, live
since 4 Dec: Batch 3's fixes and Neon's mock content fixes) merged into this
branch. Batch 4 therefore ran on the live code.

Areas, all complete:
- collection (CL)
- creatives (CR)
- achievements-governor (AG)
- shop-cosmetics (SC)
- a11y-hci (AX)

There was also one pass on the user's own data (slot 7, offline,
kos-qol-7's first boot on real data).

**43 new findings: 0 P0, 3 P1, 15 P2, 25 P3.**

| Area | New | P1 | P2 | P3 |
|---|---|---|---|---|
| collection | CL-46–51, copy CL-90 | – | CL-90 | 6 |
| creatives | CR-40–47 | – | CR-40, 43, 45, 47 | 4 |
| achievements-governor | AG-32–42 | AG-32, AG-36, AG-39 | AG-33, 34, 40 | 5 |
| shop-cosmetics | SC-42–51, copy SC-90 | – | SC-42, 43, 44 | 8 |
| a11y-hci | AX-46–50, copy AX-90 | – | AX-46, 47, 48, AX-90 | 2 |

- **No P0 in Batch 4.** No finding met the README's P0 criteria. Nothing
  was deployed.
- **Findings:** `findings/<area>.json`, `.jsonl` and `.md`.
- **Copy pass:** new findings in `findings/<area>.copy.jsonl`. Measurements
  of existing findings and leads are in `findings/copy-batch4.md`.
- **Ledger:** `FINDINGS.md`, regenerated: 245 findings (5 P0, 37 P1, 105
  P2, 93 P3), 23 fixed. Your eight pre-hunt leads are in it under their own
  ids.
- CM-33 is untouched; Neon is working on it on a separate branch.

## 1. Your eight pre-hunt leads, verified on kos-qol-7

Every lead reproduced twice. None was re-filed under an area prefix.

| Lead | Verdict | What the auditor added |
|---|---|---|
| CARBON-4-pre-1 (P1) | CONFIRMED | Root cause `medview.js:1041-1047`. A link set at creation still shows on the card, Spotlight and header, but can never be edited or cleared. On the copy, 0 of 86 VN/Games rows have a link, so nothing is stranded; the user just cannot add one. |
| CARBON-4-pre-2 (P2) | CONFIRMED, both halves | Correction: the book does leave the Physical Vault view, because that view needs volumes. On the copy, no row is at risk today. |
| CARBON-4-pre-3 (P2) | CONFIRMED | Reproduced with a faked AniList link and a stubbed pull; nothing left 127.0.0.1. On the copy, the card would show only Books ("1,155 already up to date"), and the 719 Anime are never mentioned. Related but separate: CL-50. |
| CARBON-4-pre-4 (P1) | CONFIRMED, with a correction | Undo also fails after leaving the desk and coming back. Item 1 loses nothing for good: the text from before the restore is always kept as a version. The real loss is item 2: typing after Restore and before Undo is overwritten with no version kept. **The auditor proposes P2; please rule.** |
| CARBON-4-pre-5 (P2) | CONFIRMED | The study-less half is latent: no current save path creates such a row. CR-47 (the Daily Creative and the study card) and CR-40 (the pill's width on phones) build on it. |
| CARBON-4-pre-6 (P2) | CONFIRMED | Root cause `achievementspage.js:356-362`. After `#/governor` the Stage draws 1 medal until a redraw. Undo restores the old six wholesale. |
| CARBON-4-pre-7 (P1) | CONFIRMED | Root cause `goals.js:977-983`. Wider reach: `report.js:772-774` also counts the bought item's goal as missed in that period's Report. |
| CARBON-4-pre-8 (P2) | CONFIRMED, with a correction | Hover DOES hold action rows: still shown after 10 s, gone 1.5 s after leaving. "No focus pause" is moot, because the buttons cannot be focused (see AX-47). Your suggested fix, `pointer-events: auto` on every row, would make plain toasts block taps on list rows under them on phones. ⌘Z over a danger confirm and over the Handwritten desk both reproduced. |

Also re-checked:
- **CARBON-SWEEP2-1 still reproduces on kos-qol-7** (SC, Empty account).
  Trace Lab and OOP Sandbox open unlocked for 0 gold, and a cold `#/trace`
  lands on Home.

## 2. Severities and duplicates to rule on

**The three P1s** (all achievements-governor):
- **AG-39:** 153 of 254 badges (`app.badge.*`) draw a broken image at
  96 px and under. 1F's 192 px copies covered only `app.ach.*`
  (`tools/gen_badge_small.py:31-37`). **It bites on the copy:** all 153
  404, including the user's earned Maths S1 badge. Your pre-hunt's clean
  bill for the 192 px art missed this.
- **AG-36:** Route master adds each VN's progress number as routes,
  whatever its unit (`achcatalogue.js:122`). **It bites on the copy:** 111
  "routes" where the user has 4 cleared routes. Both tiers were earned on
  31 Oct and are kept forever by invariant 162, and the badge is in the
  user's Showcase. Is a wrongly earned tier P1? And should Phase 3 be
  allowed a one-off correction, given invariant 162?
- **AG-32:** Badges count work that was later undone
  (`achievements.js:146`). Each Undo frees the day's reward cap, so it can
  be repeated without limit. The user's real data has 0 undone entries.

**Lower-severity findings that may deserve more weight:**
- **CL-90 (P2, copy):** a Wishlist link stores the vault row's per-device
  id, so on another device Mark purchased could add a volume to the wrong
  title. P2 or P1?
- **AX-48 (P2):** a dozen pages drop keyboard focus to `<body>` on a
  partial redraw.

**Suspected duplicate pairs:**
- **AX-48 is the app-wide form** of CL-46 (Clear filters), CR-41 (Keep this
  version), CR-46 and CO-45. Keep the area ones as instances, or fold them
  into AX-48?
- **AX-49 and AG-34:** both report that Titles' Equip and "Take it off"
  drop focus. AX-49 also covers the strip that never moves and the double
  live region, and AG-35 the filter that keeps a hidden title's detail.
- **CR-41 and CARBON-4-pre-4 item 3:** the same focus drop in the Writing
  Desk.
- **CL-90 and GO-29:** the same per-device-id link defect, one in the
  Wishlist and one in goals.
- **CL-49, CL-20 and GO-35:** Hide amounts not honoured; CL-49 is the new
  Mark purchased toast.
- **AG-37 with HR-38, GO-33 and ST-51:** the Sample generator family.
- **SC-45** (unformatted goal figures) may overlap the goals area.
- **AX-47 and AX-50:** both build on CARBON-4-pre-8 and November's AX-02,
  and add the touch/VoiceOver half and the silent Undo.
- **SC-49** is a partial regression of November's SC-34 (the Exam pen
  red).

**The user's call, not a ruling:**
- **SC-90 (P3, copy):** the November theme refund skipped four themes
  retired in July (480–560 gold), and `KOS.repairThemes.due()` will never
  pick them up.

## 3. The copy pass (kos-qol-7's first boot on real data)

- **Clean:**
  - the CC-29 repair found nothing due;
  - Collection rows satisfy invariant 93 (no missing or repeated `syncId`
    or provider identity);
  - vault pages load in 23–203 ms, and in-vault search takes 40–63 ms;
  - no badge measures above its earned tier;
  - balances match the ledger exactly from the 2 Dec snapshot.
- **Explained, not new:**
  - Four badges measure below their earned tier. All are kept by
    invariant 162.
  - The Gold badge counts 15,873 against 3,059 in the ledger: DI-27's
    phantom pay stays in the rollup by decision B1.
- **AG-40:** the Seat shows 61 active days against 58 study days; 2 of the
  3 extra are the user's own.
- **Affect this account:** CR-42, SC-46, SC-50, AX-47 and AX-48.
- **New:** CL-90, SC-90 and AX-90 (Money's 18 px select ticks: a tap 12 px
  from the centre opens the entry; 395 rows).
- **Not exercised on the copy:** the Undo paths that would write the
  user's data (CARBON-4-pre-2, -4 and -6, and ⌘Z over Ink).
- **The copy's only write:** one reminder tick and its Undo (net zero).
  The MG-90 card was not pressed.

## 4. Phase 1 changes that check out clean

| Area | Clean |
|---|---|
| CL | the `page-vaults` lazy split (every route cold; a vault editor from a cold Home); November CL-45 (P1) fixed |
| CR | creatives #1–#4, #6, #7, #11 and #12, cold and under Save-Data; pay (once, nothing for volume or Undo); the critique's What is sent; 14 lessons read in full, all correct; November P1s CR-01 and CR-25 fixed |
| AG | Recent tier grouping; Showcase autosave; keyboard reorder (the mouse drag is AG-33); Titles tap focus; the Wall's cold routes |
| SC | all five shop-cosmetics items and the Hero's By condition; no double charge (a double Buy opens two confirms but charges once); every November P1 fixed |
| AX | Reset everything's focus; coarse-pointer `/` hiding; the route-scoped hold-⌘ sheet; `revealSelected`; the showcase keyboard reorder; November AX-07, 22–25, 27, 29, 32 and 38 fixed |

## 5. What no one could cover

- Real VoiceOver and iOS Safari: screen-reader output was read from the
  DOM, ARIA and `KOS.a11y.announce`.
- Real Pencil strokes.
- Provider flows: Find new, Steam, XML import, a VNDB Sync now, a
  connected Seasonal.
- Headless Chrome would not take a true Save-Data override, so on-demand
  loading was tested cold, before the warm-up.
- A purchase merged from two devices.
- The Reports share card's Foil texture.
- Slot 1's dense account was rewritten by stubbed pulls; reseed it before
  reuse.

## Verify first

In this order:
1. The three P1s (AG-39, AG-36, AG-32) and the ruling on
   CARBON-4-pre-4's severity.
2. CL-90 and the duplicate pairs in §2.
3. The P2s: CR-40, 43, 45, 47; AG-33, 34, 40; SC-42, 43, 44; AX-46, 47,
   48, 90.
4. The P3s, then the omission hunt over `f479433b..98fb4205` for these
   five areas.
5. Then the final 21-area consolidation.
