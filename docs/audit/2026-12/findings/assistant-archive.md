# assistant-archive — December 2026 audit (Batch 3, slot 5)

10 findings (0 P0, 0 P1, 3 P2, 7 P3). The full round trip on the dense account restores every store exactly; restores are not authoritative for four stores (AA-30, AA-31), Storage drops blob bytes (AA-38). November's P1s (AA-01, AA-02, AA-11) are fixed. CARBON-SWEEP2-4, -3 (2) and -6 (2) confirmed.

## Findings

- **AA-30** (P2, data) A restore keeps this device's older sessions, mined Japanese lines, saved Reports and exam attempts whenever the backup or checkpoint was made with none of them
- **AA-31** (P2, data) Restoring a backup adds its exam attempts to this device's instead of replacing them: attempts recorded after the backup survive every restore
- **AA-32** (P3, copy) In the Empty and Sample accounts, Account & Cloud Sync gives developer set-up instructions ('Copy js/env.example.js to js/env.local.js…') and Backup & Restore says cloud sync is 'not set up'
- **AA-33** (P3, data) 'Stored on this device' on Backup & Restore is the whole browser origin, so the Empty account says 77.4 MB and every account shows the checkpoints' size as its own
- **AA-34** (P3, copy) Notification bodies freeze 'today' and 'N days away' at the moment they fire, so the feed and the bell say 'Its suggested start-by date is today' and 'Exam · today at 14:00' under Yesterday
- **AA-35** (P3, bug) Asking for device alerts runs its answer twice: 'Notifications were not allowed.' (Notifications) and 'The browser didn't allow alerts.' (Assistant › Scheduled) each show two toasts, and Scheduled offers the button while the browser blocks alerts
- **AA-36** (P3, layout) Permissions' mode menus are too narrow for 'Default · runs, undoable': the text runs under the menu's arrow on mac and iPad
- **AA-37** (P3, copy) Permissions shows each tool's model-facing description ('Navigate the app to a view (same as the user clicking — history and rail state stay correct). 'subject' …') as its user-facing sub-line
- **AA-38** (P2, bug) Storage's 'By kind of data' drops every stored binary: Files with a 4 MB file reads '1016 B', and PDFs, pictures and Creatives' images count only their metadata
- **AA-39** (P3, copy) Reset everything and its failure toast say the safety copy is in 'Archive › Storage', but that checkpoint is listed (with Download and Restore) on Backup & Restore

## Carbon pre-hunt

- **CARBON-SWEEP2-4**: CONFIRMED on kos-qol-6 (lazy boot, mac, dense): no [data-ui~='notify.bell'] until page-notifications lands at 5.8–6.0 s, DOMContentLoaded at 0.40–0.55 s (two runs); under Save-Data the bell never mounts (9 s, two runs; cold #/data, #/assistant/*, #/storage, #/connections all bell:false, only #/notifications mounts it). Evidence: /Users/fj/Developer/KurenaiOS-519/audit-evidence/2026-12/shots/assistant-archive/bell-results.txt, data-mac-dense-report.png (no bell in the header).
- **CARBON-SWEEP2-3 (2)**: CONFIRMED on kos-qol-6: 5 visits to #/data added 5 'kos-sidesync' window listeners and 10 cloudsync.onStatus callbacks, none removed; each KOS.rerender of #/data adds one more listener and two callbacks (3 redraws: +3/+6). Evidence: /Users/fj/Developer/KurenaiOS-519/audit-evidence/2026-12/shots/assistant-archive/leak.js.
- **CARBON-SWEEP2-6 (part 2)**: CONFIRMED: CLAUDE.md § Persistence still omits kurenai-os-creatives and kurenai-os-reports (grep count 0), both in KOS.stores and in the full backup.
- **CARBON-3-pre-1..4**: Not in this area (content, Home); not verified here.

## Coverage

- **accounts**: dense (seeded + every store filled: 3 files incl. 4 MB, 5 money tx, 7 reviews, 2 ink pages, 4 Journal entries, 2 Creatives pieces, 3 archived sessions, 2 mined lines, 2 attempts), sample, empty
- **sizes**: #/data: all six (mac, ipadl, ipad, iphone, split, slide) on dense, mac+iphone on empty, ipad on sample. #/notifications: mac, ipad, iphone, slide (dense), mac (empty). Bell panel: mac, iphone. Assistant: all seven tabs at mac; chat at ipadl, ipad, iphone, split, slide; drawer at mac, ipad, iphone, slide; numeric overflow and touch-size sweep of every tab and every Archive route at iphone and ipad. Storage, Connections: mac, iphone.
- **roundTrip**: Export full backup (lines layout, 8.8 MB, 85 ms) → Reset everything (typed RESET; verified checkpoint; reload, every store 0, plan reseeded 252) → Import (confirm; 322 ms to the report toast) → every count equal before and after: state tally (600 sessions, 595 cards, 16 assignments, 34 reminders, 46 events, 16 exams, 9 goals, 252 plan rows, 19 wishlist), xp 71,802, gold 12,476, media 1,880, files 3 (4,194,304 B intact), money 5, reviews 7, ink 2, mind 4, creatives 2, ledger 3, jaMined 2, reports 16, attempts 2. Checkpoint restores: empty-device checkpoint 525 ms (found AA-30), full checkpoint back 404 ms. Partial backup (money read failure simulated): export toast 'Backup saved without: money.', the file's missing:[{part:'money'}]; its restore says 'Not restored: money …' and keeps this device's 5 transactions.
- **dialogs**: Reset everything: Cancel, Escape and scrim each return focus to 'Reset everything…' (assistant-archive#4 works), Enter never confirms, alertdialog + aria-modal. Import confirm and checkpoint Restore confirm: danger, Cancel focused. Welcome after Reset (cloud configured).
- **coldAndSaveData**: Cold reload under Save-Data onto #/data, #/assistant/scheduled, #/assistant/permissions, #/notifications, #/storage, #/connections: every page draws (no wait, no failure, 0 misses); all backup modules present at boot; revision summary export prints 619 rows cold.
- **assistant**: Chat send path with KOS.ai.chat stubbed (never a model call): tool call ran, Undo offered and worked; a scheduled message created, listed and deleted (Run now never pressed); Permissions, Settings, Memory, History, Activity drawn (no 'Check availability & usage' press).
- **notifications**: Bell: five newest, row opens its view and marks read (18 → 17 unread); filters keep focus; device alerts toggle against a denied permission (AA-35); closed-app card signed out and in review namespaces.
- **notCovered**: Signed-in paths (never signed in): cloud first link, the 'Download a copy of this device first' button's real link, closed-app push, Connections connect. Device alerts with a granted permission (headless Chrome kept 'denied' after the first prompt). Consent repairs di27-phantom-sync / reports-rebuild-di27 have no UI (console-run one-offs), not run. The copy account (slot 7) is the lead's pass. Export revision summary printed only via a stubbed window.open.
- **phase1Notes**: The brief lists assistant-archive#3 and bk:assistant-archive#1/#3 as Phase 1 changes; docs/qol/PLAN.md moved #3 to W9 (AA-03) and the bk helpers to Phase 5. On kos-qol-6 there is no 'state replaced' event (afterRestore does the AA-17 refresh on the Data page only).

## November re-check

- **AA-01** — fixed: KOS.ai.chat stubbed: todo_add_task ran, the receipt offered '↶ Undo', which removed the reminder (state no longer holds it).
- **AA-02** — fixed: Reopening the drawer lands at the end of the thread; after a send the view follows the user's message and a 'New message ↓' pill marks the reply below (chat-stub2-mac.png, drawer-iphone-dense.png).
- **AA-11** — fixed: Import reads the first line, opens a danger confirm (Cancel focused) with the backup's date and counts against this device, then takes a verified checkpoint before replacing (import-confirm-mac-dense.png).
- **AA-12** — fixed: Restoring the empty-device checkpoint took handwriting 2 pages → 0 (ink replaced, not merged).
- **AA-13** — fixed: Saved reports (16) and Money's pics ride the file and come back; the registry names every store.
- **AA-15** — fixed: Toggling the Calendar filter keeps focus on the same connected switch.
- **AA-17** — fixed: After the restore the rail card reads Level 53 / ◆12,476 and KOS.files.all() holds 3 at once (afterRestore).
- **AA-26** — fixed: 'What a backup covers' lists every registry store with its count and a 'Not in the file' line.
- **AA-27** — fixed: Storage prints '13 B', '11 B' for small files (one formatter). But see AA-38: the per-database figures drop blob bytes.
- **AA-29** — fixed: A fresh Empty account's feed holds only today's review notice; no backdated carry-over.
- **AA-03** — still open: Open (Phase 3, W9 via assistant-archive#3 → AA-03 in docs/qol/PLAN.md). On kos-qol-6 the hint is hidden only under 700 px; on ipadl and ipad (touch, no hover) 'Shift + Enter for a new line' still shows (css/views/assistant.css:589). Not re-filed.
- **AA-14** — fixed: Day toggles are 44×44 circles on touch (asst-scheduled-iphone-dense.png; css/views/assistant.css:606-608).
- **AA-20** — still open: ipad: 'Conversation project' 93×21, 'Pin current conversation' 45×21. Phase 3; not re-filed.
- **AA-22** — still open: iphone Permissions: the area chevron (.k-asst-chev) still overflows the viewport. Phase 3; not re-filed.
- **AA-18** — still open: 'Simple data requests · Ollama · no model set' still shown. Phase 3.
- **AA-21** — still open: Morning review still reads '… 10 days away.. A good first task'. Phase 3.
- **AA-28** — still open: Kickers still differ: 'The archive · 蔵/通' vs 'Settings · 庫/繋'. Phase 3.
