# achievements-governor — December 2026 audit (Batch 4)

achievements-governor on kos-qol-7: 11 new findings (P1 3, P2 3, P3 5). Two wrong badge counts (AG-32 undone work counted, AG-36 Route master counts hours/percent as routes) and 153 of 254 badges broken at small sizes after 1F (AG-39) are the P1s. CARBON-4-pre-6 confirmed. The showcase reorder's drag lands one short going down (AG-33, a shared KOS.ui.reorder bug). No P0.

Code: main `98fb4205` (sw `kos-qol-7`) on `audit/2026-12`. Harness slot 3, dense / sample / empty accounts; the copy account is the lead's pass.

## Findings

| Id | Sev | Title |
|---|---|---|
| AG-32 | P1 | Badges count work that was Undone: the ledger scan ignores metrics.undone, so Routine, Done and dusted, Gold, Regular and The witching hour climb on every tick-and-Undo |
| AG-33 | P2 | Dragging a row DOWN lands one place short in every KOS.ui.reorder list: the Wall's new Showcase order cannot be dragged down one place, nor to the last place |
| AG-34 | P2 | Titles: Equip and 'Take it off' rebuild the detail panel and drop keyboard focus to <body> |
| AG-35 | P3 | Titles: filtering to Unlocked (or Locked) keeps showing the detail of a title the filter hid, with no plaque pressed |
| AG-36 | P1 | Route master counts a VN's hours, percent or chapters as routes cleared: one VN tracked by time at 40 h adds 40 'routes' |
| AG-37 | P3 | Sample account: no ledger entry carries an award, so the Gold badge reads 0 earned beside a 640-gold balance and Level 26 |
| AG-38 | P3 | Titles detail: the requirement line names the title's tier but the count under it is the progress to the badge's NEXT tier ('Shipped III · 13 projects' over '0 / 1 projects') |
| AG-39 | P1 | Every Units-and-paths badge (153 of 254) draws a broken image at 96 px and under: 1F's 192 px copies were made for app.ach.* art only, but the medal asks sm/ for app.badge.* too |
| AG-40 | P2 | The Seat's 'Study cadence' counts days with only a habit/reminder tick or an abandoned Focus as study days |
| AG-41 | P3 | The Seat's Milestone ledger fills with undone ticks: each tick-and-Undo becomes a 'milestone' row reading 'undone' |
| AG-42 | P3 | iPad landscape Titles: the 'LOCKED · <BADGE> III' line runs under the plaque's glyph disc on 14 of 16 plaques |

## Carbon lead

- **CARBON-4-pre-6**: CONFIRMED on kos-qol-7, root cause as filed (js/modules/achievementspage.js:356-362). Repro 1 (mac, dense): showcase [regular, early-bird], remove Early bird, go to #/governor (1 medal), press the toast's Undo -> state [regular, early-bird] while the Stage still draws 1 medal until a KOS.rerender() (then 2). Repro 2: remove Early bird, pick Night owl ([regular, night-owl]), Undo -> [regular, early-bird]: Night owl silently dropped. Reach: every size; also the ⌘Z path (toastUndoNewest runs the same run()). Related new defects filed as AG-33 (drag) and AG-34 (Titles focus).

## Coverage

Routes:
- #/governor (Status: the Stage, the Wall glass card, cadence, milestone ledger, five states, recovery dispatch)
- #/governor/edit (Showcase, Background, Title, Sigil; leave guard)
- #/governor/history (Session Log)
- #/achievements (Sets, grid and list view, filter)
- #/achievements/recent
- #/achievements/showcase (tray, order card, earned grid, Clear, Undo)
- #/achievements/titles (filter, detail, Equip / Take it off)
- #/achievements/set/<id>[/<badge>] (the carousel dialog, cold and on redraw)

Sizes: mac, ipadl, ipad, iphone, split, slide

Accounts:
- **dense**: every route at all six sizes
- **sample**: Seat, Edit seat, set dialog and Showcase at all six; Session Log mac; badge values against the ledger
- **empty**: every route at mac and iphone (empty states)
- **copy**: not covered (the lead's copy pass)

Phase 1 changes exercised (cold route, redraw, navigation between an action and its Undo, unwarmed load):
- achievements-governor#2 Recent tier grouping (fe8e43f0): works: same-sweep tiers group as 'Regular I–III', one row, newest date; Recent cold route OK
- achievements-governor#3 Showcase autosave + Undo (a41c4675): autosave works; Undo defects are CARBON-4-pre-6 (confirmed)
- rm:showcase-reorder (545fa7a6): keyboard path works (focus returns to the grip, numbers update, Stage arc follows); pointer/touch drag downward lands one short -> AG-33
- achievements-governor#4 Titles detail focus (d4a9b204): tap path works at iphone/split (detail scrolled into view and focused) and mac (focus to the new plaque); Equip path drops focus -> AG-34
- 1F page-achievements split (05f7de85): cold reload of every Wall/Seat route lands right (set dialog opens once, closes back to the tab, a redraw never reopens it); an unwarmed load (Save-Data path: page-achievements not ready at boot) loads on demand from #/governor, #/governor/edit and #/achievements; misses []
- 1F 192 px sm/ badge art (05f7de85): copies exist for the 101 app.ach badges only; 153 app.badge.* medals 404 -> AG-39
- money-goals#7 Bookkeeper distinct entries (64248eb9): read; no Money rows on dense/sample to measure (money-goals' area)
- ja-mind#4 Hiragana checkpoint name (94f99ee8): catalogue change read, name shows
- shop-cosmetics items in governor-ui (6576a7a1 etc.): left to SC

Numbers: Checked against owners: Regular/Days journeyed = distinct ledger dates (138 dense, 139 sample); Hours of focus = sum of sessions.parts secs (31 h); In the zone/Unbroken/Kept going against the ledger and streaks(); Bookshelf/Reader/Player/Shrine against the vault tally; Level against the Governor. Wrong: AG-32 (undone entries), AG-36 (Route master), AG-37 (Sample Gold).

Badge evaluation (163): first sweep silent (Empty account switch: no overlay, no ping); after the silent window 10 Focus sessions earned four badges -> one notification per change record (ach:<id>:<tier>), a second evaluate adds none, overlay shown once; a jump of two tiers in one sweep notifies the top tier only (consistent with Recent grouping; not filed). Earned never taken back: route-master II stays.

## November re-check

- AG-03: fixed — #/achievements/<tab> and set/<id>/<badge> open cold
- AG-07: fixed — Seat, Wall header and panels all count earned (any tier): 20 / 254 dense
- AG-10: fixed — Edit seat Background shows the locked 'Your own banner' tile without the unlock
- AG-14: fixed — First day 18 Jul 2026 = KOS.sessions.since()
- AG-19: fixed — Session Log reads each entry's award; re-prices only entries with none (the Sample's, AG-37)
- AG-20: fixed — recovery tasks are Focus, review/quiz, an overdue task
- AG-25: fixed — Wall autosaves; Edit seat asks 'Leave without saving?' (Stay/Leave)
- AG-17: not re-checked here — Gold Shop (SC); Carbon 4-pre found the confirm clean
- AG-31: not re-checked here — Gold Shop (SC)
- AG-28: still open — open (Phase 3): date drops to its own line on slide/iphone Recent; Phase 1 grouping reduced the row count, not worse
- AG-09: still open — open (Phase 3): Edit seat picker medals unnamed
- AG-16: still open — open (Phase 3): partial showcase fills the arc from bottom-left
- AG-27: still open — open (Phase 3): 'current access state', 'Healthy · all open'

## Not covered

- the copy account (lead's pass)
- cloud merge of achievements (MONO_PATH) beyond reading DI-31
- the Gold Shop and Avatar tabs (shop-cosmetics)
- VoiceOver itself (ARIA and focus read from the DOM only)
- real Save-Data: navigator.connection could not be overridden in headless Chrome, so the unwarmed path was exercised by loading before the warm-up

Possible duplicates: AG-33 is in the shared `KOS.ui.reorder` (shell / study-core lists too); AG-37 is the Sample generator family (HR-38, GO-33, ST-51); DI-31 already holds the showcase's cloud merge.

Evidence and helper scripts: `/Users/fj/Developer/KurenaiOS-519/audit-evidence/2026-12/shots/achievements-governor/` (scripts in `scripts/`).
