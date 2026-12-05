# shop-cosmetics (SC) — December 2026, Batch 4

Audited on kos-qol-7 (main `98fb4205`, merged into `audit/2026-12`), harness slot 4, read-only.
Evidence: `/Users/fj/Developer/KurenaiOS-519/audit-evidence/2026-12/shots/shop-cosmetics/`.

**10 new findings: P0 0, P1 0, P2 3, P3 7.**

| Id | Sev | Title |
|---|---|---|
| SC-42 | P2 | Phone preview sheet: three footer buttons squeezed to 52–61px; 'Add to Goals' / 'Pin as a goal' spill out of their pills (Phase 1 #2) |
| SC-43 | P2 | Try on an outfit at ≤1080px shows no Kurenai: the Stage's mannequin is display:none |
| SC-44 | P2 | The 'Saving for' bars (Stage pin, preview sheet) never fill: `.k-bar` has no `<i>` |
| SC-45 | P3 | Save gold goal form: Target editable but ignored with an item; item list ambiguous and unformatted; goal figures unformatted |
| SC-46 | P3 | Stage chips '1 seals', '1 frames'; '+N more' names its kinds only in a tooltip (Phase 1 #1) |
| SC-47 | P3 | Only Outfits centre a short last row; every other department stays left (Phase 1 #4) |
| SC-48 | P3 | 'Add to Goals' beside 'Pin as a goal': two 'goal' actions for different things |
| SC-49 | P3 | Exam pen set's red ≈ the default accent (ΔE_ok 2.5), 'black pen' is near-white (regression of SC-34, partly) |
| SC-50 | P3 | A bought unlock's 'Upload a picture' opens the drawer on its old mode, not Your own |
| SC-51 | P3 | Outfit sheet says where it shows twice, differently |

## Carbon leads

- **CARBON-4-pre-7 (P1): CONFIRMED.** Reproduced twice. In Sample, a Washi goal was made through Shop › Add to Goals, with gold set to 900 and Washi bought through the confirm. The goal then read 'active' at 100/800 (13%). In dense, a goal completed at 1,000 gold kept 'completed' after Foil was bought, but read 200/800 (25%). A goal past its deadline went to 'failed'. The root cause is as filed: `js/core/goals.js:977-983`.
- **Wider reach than filed:** `js/core/report.js:772-774` lists the failed goal as *missed* in that period's Report.
- **CARBON-SWEEP2-1 (P1, from sweep 2): still reproduces on kos-qol-7.** In the Empty account, Trace Lab and OOP Sandbox open with no lock for 0 gold: `installGates` ran before the lazy `labs` bundle replaced the views. A cold reload onto `#/trace` lands on Home. Not re-filed.

## Phase 1 items, exercised end to end

- **#1 `+N more`:** works. Its tooltip cannot be reached on touch (SC-46).
- **#2 Save gold for X / Add to Goals:** the whole flow works: the sheet → the prefilled form → Save → 'View in Goals' on the sheet and 'In Goals →' on the Stage → the goal page. Back to the shop works too. Defects: CARBON-4-pre-7, SC-42, SC-45 and SC-48.
- **#3 Unpin in the sheet:** works.
- **#4 Outfits centred:** works at all six sizes. It is inconsistent with the other departments (SC-47).
- **#5 Edit seat upload tile:** spans the row when it is the only tile (Empty, mac and slide).
- **T1 By condition rows:** clean at mac, ipad and slide.

## Covered

**Routes:**
- `#/governor/shop`: every department, the rail, the Stage, the preview sheet, the Buy confirm, Try on, Buy all, Pin/Unpin and the goal links.
- `#/governor/avatar`: the Wardrobe, Collection cosmetics and Decorative art.
- `#/governor/status`: the Seat.
- `#/governor/edit`: Background.
- `#/home`: the hero frame and the picture drawer in every mode, including the Your own lock → shop.
- `#/goals` and the goal page.
- The `#/reports` share dialog: the Finish row.
- `#/sims`, `#/trace`, `#/oop` and `#/books` (the skin code path).

**Sizes and accounts:**
- Sizes: mac, ipadl, ipad, iphone, split and slide.
- Accounts: dense (seeded), Sample and Empty.

**States:**
- A cold reload onto the shop.
- `KOS.rerender()` while trying things on.
- Navigating away and Back: the try-on ends and the theme is restored.
- A double-pressed Buy: two confirms, but one charge.

**Art:** 75 art references across 104 items: 0 failures and 0 broken images. No SVG stand-ins.

**Gold:** a purchase is one deduction in `KOS.governor.buy` with no ledger session (by design). No double charge was found in the app. A same-item purchase merged from two devices with equal balances charges once.

## Not covered

- The copy account (the lead's pass).
- A two-device merge with different earnings on each side before buying the same item: it sums both charges (sync area).
- Whether the Foil picture texture loads in the Reports dialog.
- Real pen strokes. The palette was checked instead; smoke117 and smoke151 cover strokes.
- The Books shelf layout drawn with a skin.

## November re-check

- **Fixed:** SC-01–08, 20, 21 (all P1s), plus sampled SC-09, 12, 17, 18, 24, 26, 27, 32, 33 and 38.
- **Partly regressed:** SC-34, filed as SC-49.
- **Still open (Phase 3):** SC-29, 39 and 40.
