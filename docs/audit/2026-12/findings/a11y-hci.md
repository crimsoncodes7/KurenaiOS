# a11y-hci (AX) — Batch 4, kos-qol-7

a11y-hci on kos-qol-7: 5 new findings (0 P0, 0 P1, 3 P2, 2 P3). The app's names, roles, ids, dialogs, skip link, view focus and Phase 1's reorder/reveal/'/'-hiding are sound; the weak point is local redraws that throw keyboard focus to <body> across a dozen pages (AX-48), plus the toast's Undo for touch screen-reader users and its silence (AX-47, AX-50), Code's invisible focus on 15 cards (AX-46) and the Titles strip (AX-49). CARBON-4-pre-8 confirmed with a correction.

## Findings

| id | sev | title |
|---|---|---|
| AX-46 | P2 | Code: the 15 Deepening and Track cards show no focus indicator at all — the card's own dashed outline overrides the shared focus ring |
| AX-47 | P2 | Toast Undo is still unreachable for VoiceOver on iPhone/iPad without a keyboard, and the spoken hint tells them to press 'Command Z'; the key works for 8 s only |
| AX-48 | P2 | In-place redraws throw keyboard focus to <body> across the app: Calendar's ‹ › / Today / Week·Month, every Reminders list, Card stats' scope tabs, Home's Up next tabs, vault status rails, Shrine filters, Goals' domains, Collection's tabs, Assignments' pin/status, Pacing's Move, Notifications' and Reports' tabs, Wishlist's tabs |
| AX-49 | P3 | Wall › Titles: the All/Unlocked/Locked strip never changes its selection, Equip/Take it off drops focus to <body>, and the detail panel is a second live region read twice |
| AX-50 | P3 | Undo by ⌘Z (or the toast button) says nothing: the action is announced with '· Command Z to undo', the undo itself is silent on most surfaces |

## Carbon lead

- **CARBON-4-pre-8**: CONFIRMED with one correction. Reproduced twice: (1) plain and error rows inherit pointer-events:none (components.css:437) and were dropped at 3.5 s while the mouse sat on them; (2) with a danger confirm open (focus on Cancel) ⌘Z ran the background toast's Undo and left the dialog open; on a topic's Handwritten desk with an Undo toast showing, ⌘Z ran the toast's Undo and the ink stroke stayed (inksurface.js:1507 never sees the key: ui.js:139 stopImmediatePropagation on the earlier document listener). Correction: on ACTION rows hover does hold (the timer checks row.hover, ui.js:96) — measured, still shown after 10 s hovered, gone 1.5 s after leaving; 'no focus pause' is moot because the buttons are tabindex -1 under aria-hidden. Build: the suggested fix ('pointer-events:auto on every row') would make plain toasts swallow taps on phone content beneath them (toast-iphone-dense.png: the pill sits over list rows) — keep plain rows pass-through on coarse pointers. Related new: AX-47 (touch screen-reader route), AX-50 (Undo silent).

## Phase 1 changes exercised

- **toast queue 61e3d832 / 286eb3fe**: exercised at all six sizes: action rows hold under the pointer and leave 1.5 s after; plain/error rows do not (pointer-events none, dropped at 3.5 s while hovered); ⌘Z and Ctrl+Z run the newest Undo; across a navigation and a KOS.rerender the Undo still runs (correct, the row is still showing); after 8.6 s the key does nothing; toast sits above the phone tab bar. New: AX-47, AX-50; verified CARBON-4-pre-8.
- **Reset everything cancel focus**: clean: initial focus is the type-RESET field by design (initialFocus), Enter there confirms nothing, Escape returns focus to the trigger.
- **coarse-pointer '/' hiding**: clean: .k-search-key display none at ipadl/ipad, block at mac.
- **route-scoped hold-⌘ sheet**: scoping works (Review/Due show Flashcards; Home shows Anywhere); content gaps are SH-46. The headless timer occasionally fired after 1 s under load — harness timing, not filed.
- **revealSelected (topic tabs on phone)**: clean: Files, Quiz, Specification each end inside the strip at iphone.
- **showcase keyboard reorder 545fa7a6**: clean: Space lifts, ↓ moves, Space drops (announced '…dropped at 2 of 3'), focus returns to the moved row's grip, Escape puts back, no dialog interference.
- **Titles detail focus d4a9b204**: scroll+focus works at ≤1080 and respects reduced motion; problems around it in AX-49.

## What was covered

slot 5 (CDP 9305), sw kos-qol-7 confirmed after reset; dense account seeded; Empty and Sample via KOS.dataMode. Real CDP key/mouse/touch events (cdp.mjs), an axe-style DOM scan of my own (scan.js: names, placeholder-as-name, duplicate ids, dangling aria refs, role=button cards with interactive children, nested interactive, focusables under aria-hidden, positive tabindex, hit areas, centre hit-test overlap, img alt, live regions, text contrast from computed styles via canvas sRGB), a per-control focus-indicator scan (ringscan.mjs), Tab walks, a dialog open/trap/Escape/restore runner, a Save-path runner and a focus-drop sweep that presses every in-page button by keyboard.

**Routes:** home, subject, ref (topic + all 7 tabs), review, due, cardstats, exams, assignments, pacing, focus, calendar, reminders, routines, money, goals, matrix, anime, books, vn, game, shrine, wishlist, mediasync, code, japanese, mind, creatives, achievements (+ /recent /titles /showcase), governor (+ /shop, /edit), data, storage, connections, notifications, reports, files, assistant, help, tracker, pen.

**Sizes and accounts:** mac (Graphite and Dawn) on dense for every scan; ipad and iphone (coarse) for hit areas and the focus-drop repros; ipadl/ipad for the '/' badge; iphone, slide, split, ipad and mac for the toast stack; slide on Sample; mac on Empty (every route). The copy account was not used (the lead's pass).

- **names/roles/ids/aria refs**: 38 routes × mac (Graphite) on dense and Empty; 14 routes at slide on Sample — 0 unnamed controls, 0 placeholder-only names, 0 duplicate ids, 0 dangling aria refs, 0 role=button cards with interactive children (67), 0 nested interactive, 0 focusables under aria-hidden.
- **contrast**: 38 routes in Graphite and Dawn (dense) + Empty: every failure found is an already-filed open item (AX-04 chips, AX-11 danger button in Dawn, AX-21 calendar fades, AX-28, AX-43 Files 55%); the toast (13.6–14.4:1) and its Undo (15.6–16.4:1) pass in both; the focus ring is 5.4–6.2:1 (Graphite) and 4.8–5.7:1 (Dawn).
- **focus indicator**: every focusable on 38 routes (Graphite) and 17 (Dawn): only AX-46 (Code branch cards) is new; text fields in AX-12.
- **keyboard/Tab walks**: 17 routes; navigation by the rail focuses #main and names the view; skip link moves to #main; roving stones on Japanese; no traps.
- **dialogs**: 24 dialogs/menus (Home picture, bell, Calendar Show/New event, Money, Goals, Exams ×3, Assignments, vault editor and hero menu, Reset everything, Import, Wishlist, topic menu, Governor shop…): focus enters, Tab never escapes in 25 presses, Escape closes, focus returns. Save paths: Money/Assignments/Wishlist restore focus; Calendar 'Add event' drops it (AX-48).
- **focus drops**: every in-page button on 32 routes (up to 18 each) by keyboard: AX-48.
- **hit areas**: coarse sweep at ipad (26 routes) and iphone (8): only known items (AX-05 pill selects/checkboxes, AX-06 portrait rail, AX-18 calendar +, rail toggle dense by design); Phase 1 controls pass (toast Undo 59×44 on touch, showcase grip 44×44 coarse / 32×32 fine).
- **reduced motion**: prefers-reduced-motion emulated: toast transition 0.01 ms, no running animation on the Wall; Phase 1's Titles scroll honours it.
- **phone/iPad shell (72)**: iphone: data-shell=ready; More sheet (trap holds, Escape restores), search sheet (restores), vault Filters sheet (moved rail, restores).

## November re-check

- AX-07: fixed — Backspace on a button in the New goal dialog and on a page button: no navigation, dialog stays
- AX-22: fixed — Edit seat with a change → navigate: 'Leave without saving?' with Stay focused; Enter stays
- AX-23: fixed — Buy opens a confirm, gold unchanged
- AX-24: fixed — #/achievements/recent, /titles, /showcase each open their tab
- AX-27: fixed — leaving the Wall at once: no dialog over Money after 6 s
- AX-38: fixed — Money's New entry open, navigate to Home: no dialog left
- AX-32: fixed — header search finds 'Gold Shop' and 'Badge Wall' as pages, 'Night owl' under Governor
- AX-29: fixed — Seat '20 / 254 badges earned' = Wall 'Earned 20 / 254'
- AX-25: fixed — partly in Nov; the Wall now draws in ~120 ms on the dense account
- AX-39: not reproducible — the shop's recolour themes were retired (invariant 26a)
- AX-02: still open — keyboard half fixed by 61e3d832; touch screen-reader half and the 8 s limit → AX-47
- AX-14: still open — not worse: Phase 1's one new smooth scroll (Titles) honours reduced motion
- AX-12: still open — rem-quick and assistant composer still show no focus change; not worse
- AX-04: still open — chips 3.6–4.4:1 in both themes; not worse
- AX-21: still open — calendar faded events 1.7–2.4:1; not worse
- AX-33: not re-checked — sampled only (First day 18 Jul 2026 shown)
- AX-36: not re-checked

## Not covered

- copy account (slot 7) — the lead's copy pass
- real VoiceOver/iOS Safari (the harness is headless Chrome; screen-reader behaviour inferred from DOM/ARIA and the live-region text)
- Ink canvases beyond the ⌘Z check
- the focus-drop sweep stops at 18 controls a page and skips destructive buttons
- Save-Data lazy loads (cold reloads onto Calendar, Reminders, Card stats and Titles checked: focus on body after boot as on every page; document.title constant = AX-08/SH-15)

## Possible overlaps

- AX-48 is the app-wide form of CL-46, CR-41, CR-46 and CO-45 (same missing focus hand-back after a local redraw); those stay with their areas.
- AX-49 touches the achievements-governor auditor's Titles surface (the strip's selection is a functional bug too).
- AX-47/AX-50 build on CARBON-4-pre-8 and Nov AX-02; not duplicates.

Evidence: /Users/fj/Developer/KurenaiOS-519/audit-evidence/2026-12/shots/a11y-hci/ (screenshots, scan JSON, the helper scripts).
