# Shell — December 2026 audit (Batch 3, slot 4)

No P0, no P1 of the shell's own: 1 P2, 2 P3. The Carbon pre-hunt items in this area reproduce on kos-qol-6 (SWEEP2-1 with a cold #/trace opening the stored last page and the labs missing from search, SWEEP2-2, SWEEP2-4: no header bell for ~5.4 s on every cold boot and never under Save-Data; CARBON-1-4's search half); CARBON-1-1 is fixed. 1A's toast queue, shell#2, shell#5 and revealSelected work; shell#4 is partial (SH-46) and shell#5 left an empty phone title bar on Reports (SH-47).

## Findings

- **SH-46** (P3, a11y) Hold-⌘ sheet (shell#4) lists only 'Anywhere' on nearly every page: the per-page group covers three cases, and 'Anywhere' omits ⌘Z Undo and ⌘[ / ⌘] — `js/core/desk.js:39-57`
- **SH-47** (P3, ui) Phone title bar on Reports is stuck empty: 'HOME' alone over the page's own 'HOME / Reports' header (iPhone, Split View, Slide Over) — `js/modules/mobile-shell.js:550-555`
- **SH-48** (P2, layout) Slide Over (375 px) in the Empty or Sample account: the 'Empty account · back to mine' chip pushes the header bell 27 px off-screen (badge invisible, sync dot gone) — `js/main.js:328-333 inserts the nowrap 'k-datamode' chip first in .k-topbar-end; css/layout.css:38 (.k-topbar-end { flex: 0 0 auto }) and css/layout.css:151 (.k-datamode { white-space: nowrap }) leave no shrink at the phone tier`

## Carbon pre-hunt items

- **CARBON-SWEEP2-1**: REPRODUCES on kos-qol-6 (mac + iphone, dense, Save-Data and default). trace/oop/worked are still not in lazy.js PAGES (static scan: the only three lazy-only views with no stand-in). A cold #/trace, #/oop or #/worked does NOT reach Home: router.boot (router.js:425-438) treats the unparsable hash as no hash and opens the STORED last view (landed on #/sims after a #/sims load, on #/home after #/home). After KOS.lazy.need(['labs']) with 0 of 180 gold paid (unlocked {}), KOS.show('trace') and ('oop') draw the full labs with no gov.lock though KOS.governor.viewAccess('trace') = {ok:false}. Extra symptom in this area: global search's Pages domain skips views that are not registered (searchmore.js:85), so 'trace lab', 'oop' and 'worked examples' find nothing before the labs bundle loads (probe on a Save-Data boot).
- **CARBON-SWEEP2-2**: REPRODUCES: KOS.show('tasks') -> #/tasks, currentNav 'tasks', 0 subnav pills lit; pressing Routines then pushes a second history entry (depth +1). Caller still at js/modules/goals.js:303.
- **CARBON-SWEEP2-4**: REPRODUCES: on a cold lazy boot the header bell is absent until ~5.4 s (mac 5400 ms, iphone 5418 ms, when the warm-up reaches page-notifications); under Save-Data it never appears (20 s, and 95 of 96 cold routes — present only on #/notifications). Seen in screenshots money-ipad-dense.png, toast-stack-iphone-dense.png.
- **CARBON-1-1**: FIXED: an assessment title ('Revision block 11') is found under Exams & Papers on a Save-Data boot.
- **CARBON-1-4**: REPRODUCES (search part, the part in this area): an Error Log entry added with a unique title ('Zebrafish quadrature…') is not found; 'error log' finds only the page row. The Assistant/tally/merge/Undo parts were not re-checked here.
- **CARBON-4-pre-8**: Cited, not re-filed (Batch 4 a11y owns it). Observed: ⌘Z ran the newest Undo (2 of 2) and the live region said 'Two · Command Z to undo.'
- **CARBON-3-pre-1..4**: Not in this area (content and Home); not re-checked.

## Coverage

Code: the Phase 1 diff f479433b..9fa733c6 of ui.js (toast queue, revealSelected, SECTION_OF/SUBNAV, scrollTop), router.js (errorlog codec), searchmore.js, lazy.js (PAGES/NEEDS/placeholder), components.css (toast), layout.css (shell#2), desk.js (shell#4); mobile-shell.js title bar/destinations; static scan of every KOS.views registration in a lazy bundle against lazy.js PAGES (trace/oop/worked the only ones without stand-ins) and of KOS.views against SECTION_OF (none unmapped). Cold routes (coldroutes.mjs): all 79 view-surfaces routes + 17 sub-routes cold-loaded on a LAZY boot with no warm-up — mac under Save-Data (2.5 s) and iphone default (2 s): no console error, no page left on 'Loading…', no lazy miss; every route lands on itself except trace/oop/worked (CARBON-SWEEP2-1), the canonical aliases (#/tasks, #/planner, #/exams/readiness -> All exams, #/reports/week -> #/reports) and #/nonsense (-> stored last page); the subnav lights the right pill on every sectioned route (none by design on Governor, Achievements, Assistant, Home/Reports, Labs, Personal deck); the rail lights the right section everywhere, Home on Reports. Lazy first use: Loading… then the real page, focus moves to #main and the page is named only after the draw (money, Save-Data); offline with the bundle uncached the page says it could not be loaded, and a redraw once online loads it. Toasts: three-row stack at all six sizes (geometry and screenshots), Undo by tap (iphone, ipad touch) and by ⌘Z, the spoken half. Hold-⌘ sheet on 12 routes. '/' focuses search on mac; badge hidden at every touch size. Tab strips reveal the picked tab (topic tabs at 402). Search: exams, Error Log, pages, ranking, sub-lines, the phone sheet and chips. Header at six sizes on dense, empty and sample; bell popover at slide and ipad; phone title bar on all 95 routes at 402 (titles.mjs). November P1s and a sample of fixed P2/P3s re-checked (novRecheck). Accounts: dense (mine), empty, sample. Sizes: mac, ipadl, ipad, iphone, split, slide. Not covered: the copy account (slot 7, the lead's pass); iPad rail overlay and the collapsed-rail toggle beyond tooltips; Pencil/keyboard on a real iPad (the hold-⌘ sheet and '/' badge are emulated only); Assistant app_navigate (needs a model call).

## November re-check

- SH-02: fixed — Backspace on #/money/transactions leaves the hash and opens no dialog (main.js:15-31: Alt+←/→ and ⌘[ / ⌘] only)
- SH-20: fixed — Enter on the focused Cancel of a non-danger confirm did not confirm
- SH-21: fixed — Skip link from #/calendar: hash stays, focus on #main
- SH-05: fixed — #stage at 700 stays 700 after KOS.rerender() on mac and iphone (redraw.js:353-385); a navigation resets to 0. Back does not restore the old position (returns at 0) — the part of the old fix text that was not done
- SH-22: still open — iphone/split/slide: #/money shows 2 of 8 tabs, #/goals 0 of 4
- SH-01: fixed — the toast stack is full-width at 402 (row 370 px) and centred
- SH-28: fixed — ⌘Z runs the newest Undo and the spoken half says how (1A)
- SH-36: fixed — three rows stack; an Undo row survives a later plain toast
- SH-23: fixed — KOS.show of the page on screen adds no history entry (depth +0)
- SH-25: fixed — an open confirm is closed by navigation (0 overlays left)
- SH-41: fixed — KOS.show('nonsense') -> #/home
- SH-06: fixed — phone search chips by section: All, Pages, Study, Governor, Productivity (Goals' items under Productivity)
- SH-07: fixed — 'settings', 'notifications', 'bell', 'error' find their pages
- SH-18: fixed — reminder sub-line 'Overdue · Sat 28 Nov'
- SH-29: fixed — 'binary' ranks Binary search, Binary tree search, Trees first
- SH-43: fixed — Home is lit on #/reports at all six sizes (shell#5)
- SH-40: still open — partly: shell#4 filters the four fixed groups; see SH-46
- SH-17: still open — collapsed and tile rail: 0 of 7 rail items carry a title (shell#1 is Phase 3)
- SH-26: still open — the bell popover opens with focus on '✓ Mark all as read' (slide, ipad)
- SH-16: still open — and on a COLD boot an unknown or not-yet-registered hash (#/nonsense, #/trace) opens the stored last page, not Home (router.js:425-438); Phase 1 made it reachable from three real routes (CARBON-SWEEP2-1)
- SH-39: still open — #node-count still announces the bare number at boot

Evidence and helper scripts: `/Users/fj/Developer/KurenaiOS-519/audit-evidence/2026-12/shots/shell/` (coldroutes.mjs, probe.mjs, toast.mjs, keys.mjs, sizes.mjs, titles.mjs, offline.mjs, search.mjs; coldroutes-*.json).
