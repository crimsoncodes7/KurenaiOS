# Batch 3, the copy-account pass

The user's full backup of 26 Nov restored into harness slot 7 (offline,
signed out, default namespace, 527 sessions), now served `kos-qol-6`
(main `ca3f878c`, the worker active, cache `kos-static-kos-qol-6`) over data
last saved under `kos-qol-4`. Measured 2-3 Dec 2026, at mac and at least one touch size per area. Shapes only: no titles,
notes, Journal text, messages or amounts. New findings are in
`<area>.copy.jsonl` (CC-90, CM-90, HR-90, SH-90, AA-90 up). The pre-upgrade
state was read from the backup file's first line (the state document as
saved under `kos-qol-4`) and compared with the slot's live state.

## Content (CS, IT, Maths) on the real schedules

What the copy holds: 293 schedules (172 CS cards, 56 Maths cards, 40 Code
cards, 25 Code quiz questions), identical before and after the upgrade.
Maths schedules exist on two leaves only (S1.1, S2.1). 481 review-log rows;
the most-reviewed leaves are seven Paper 1 CS leaves (4.1.1.2-4.1.1.8, 20-45
rows each), 4.5.2.1, S2.1 and S1.1. 3 forks (a Mechanics notes fork, two
CS flashcard forks of 14 and 15 rows). No Error Log record (`state.errorLog`
absent before and after). 13 assignments with 33 topic refs; per-topic study
tallies (`study.fc` 61 topics, `study.quiz` 54) hold counts only.
`state.questions.items` holds 25 Code quiz histories, nothing for CS, IT or
Maths, and no ink doc is keyed to an exam question.

- **kos-qol-6's 172 newly moved Maths cards (250 in all):** 0 of the 250
  had a schedule on this account (none on S1.1/S2.1 is in the list), so
  `KOS.questions.migrate` had nothing to copy: 0 `e:maths:*:c*` keys, 0
  misses. A dry run of migrate's own test over the live state also gives 0.
- **The 12 removed cards (10 CS, 2 Maths S4.2):** 1 of the 12 carried a
  real schedule — `compsci:4.1.1.7:10` (the string-reversal card, T6/T7):
  6 reviews, 0 lapses, 60-day interval, last reviewed 20 Nov, next due 19
  Jan. It is now an orphan (kept, never shown): the user loses a mature
  card's history without being told. Orphan card schedules rose from 56 to
  57 of 268 (42 of them overdue, all from the earlier clean-up). No Maths
  S4.x schedule exists, so the two S4.2 removals cost nothing.
- **Forks:** neither CS flashcard fork (4.1.1.6, 4.1.1.8) is on a leaf
  kos-qol-6 changed, and the Maths fork is notes-only on a Mechanics leaf
  with no moved card — 0 duplicates (a forked card that is also an exam
  question) and 0 lost cards. The Mechanics notes fork shows the 'updated
  after you edited them' notice, as designed.
- **Due counts across the upgrade:** unchanged. On 3 Dec the live count is
  36 cards (CS 2, Maths 5, Code 29) + 10 questions back (Code, cap 10, 15
  waiting); the only schedule the upgrade touched is not due until January,
  so the old code would read the same 36. Review's hero, the Review tab and
  the Study rail badge all read 36; Home's Due today reads 'Review 51'
  (36 flashcards + 5 Code retrieval + 10 Mind cards — a different grouping,
  not a mismatch). Cold reload at #/home: 51 at 2.3 s with 448 of 500
  content keys still stand-ins, 51 again at 12.6 s with all loaded — the
  cold-zero of ST-52 (27 Nov) no longer happens on this account.
- **Error Log / Assignments links:** none can break — 0 Error Log entries,
  and every one of the 33 assignment refs still resolves through
  `KOS.spec.normaliseRefs`; no assignment, tracker entry or tally names a
  card or a quiz item by position.
- **Topic pages the user studies** (19 leaves: the 9 most-reviewed CS
  leaves, 4.1.2.3/4.5.4.4 by Focus time, F201.1.1-1.2, 7 Maths incl. the
  forked M7.3) open in 8-54 ms each at mac and 16-37 ms at iphone (no
  horizontal overflow at 402 px) with no exception, no `.katex-error`
  and no literal `**`. Their Maths formulas show as raw `$…$` on the copy
  ONLY because KaTeX is loaded from cdn.jsdelivr.net (index.html:49-51) and
  the copy's Chrome is offline by design and never cached it — not a
  defect of the user's devices (the worker keeps jsdelivr files once
  fetched, sw.js:50).

### Existing findings, measured on the copy

- **CC-29 / CM-31** (worked-example exam questions skipped on a lazy boot;
  fixed on `fix/2026-12-CC-29`, not on this branch): measured on the copy,
  the user's most-studied leaves against `KOS_LAZY_INDEX`'s eager count:
  - CS, 11 leaves with exam questions (4.1.1.2, .3, .6, .7, .8, 4.5.2.1,
    4.1.2.3, 4.5.4.4, 4.5.4.1, 4.5.5.1, 4.1.1.1): 41 present of 115 —
    **74 missing** (4.5.2.1 3/12, 4.5.4.4 5/21, 4.1.2.3 4/16, 4.5.4.1 1/11,
    4.5.5.1 1/9, 4.1.1.3 7/12, 4.1.1.2 5/10, 4.1.1.6 4/8; 4.1.1.4/.5 have
    none either way).
  - IT F201, the 4 leaves with Focus time (F201.1.1, 1.2, 2.5, 2.6): 0 of
    24 — **all 24 missing**; their Exam questions tab shows no count. The
    real F201 exam is on 15 Jan.
  - Maths, the 12 leaves with most Focus time (S2.1, S1.1, 5.1, S3.1, 1.1,
    2.2, 2.1, S4.1, 2.6, M7.1, 2.3, 2.8): 85 of 221 — **136 missing**
    (S2.1 4/13, S1.1 4/15, 5.1 5/19, S3.1 5/14, 1.1 14/44, S4.1 6/26, 2.6
    8/22, 2.3 14/24). Nine of the twelve are Pure, the December mock's
    paper.
  The account has no exam-question history, typed answer or ink on CS,
  IT or Maths exam items, so the fix's `oi` shift costs this account
  nothing.
- **CC-31** (13 F201 recall cards removed as quiz duplicates): measured on
  the copy: 0 F201 card schedules existed (the 172 CS + 56 Maths + 40 Code
  are all the card schedules), so no F201 schedule was orphaned here; the
  user had studied F201.1.1-1.4 in quiz and card-browse mode only.
- **CM-33** (moved cards that read as flashcard prompts): measured on the
  copy: 0 of the 250 had a schedule, so none carries review history into
  an exam question; the user meets them only as new exam questions.

## Home and Reports on the real account

What the copy holds: 16 saved reports (12 weeks 31 Aug – 23 Nov, months
Sep, Oct, Nov; 14 came in the backup, the week of 23 Nov and November were
saved on the copy on 2 Dec, their first morning after the boundary) and 9
snapshots. 9 reports carry the DI-27 rebuild (`fix.di27`, `factsRev` 1);
one (October) has Kurenai's words, the rest the template's. No new finding.

- **Every saved figure against today's ledger:** each report was rebuilt
  with `KOS.report.build` over the live state and compared with what is
  saved — study minutes, reviews, sessions, study days, XP, gold, study
  streak, best streak and rest streak are identical for all 16, and Focus
  minutes equal the ledger's Focus `dur` sum in every period with Focus
  entries. One designed exception: gold in the weeks of 19 Oct (saved 666,
  a fresh build 570) and 26 Oct (596 / 568). Root cause: the DI-27 clean-up
  removed phantom sync-reward entries but by design kept the
  streak-milestone gold that rode on them (repair-di27.js:132-146); the
  reports rebuild subtracted only the priced phantom pay
  (repair-reports.js:84, :207-211), so the saved figure keeps the genuine
  96 and 28 gold whose ledger entries no longer exist. The audit record
  confirms it: the phantom entries of 19-25 Oct carried 3,216 gold, the
  rebuild took 3,120. Saved reports are never refreshed (invariant 101), so
  this stays as designed; a re-derivation would under-count.
- **Every saved report opens** at #/reports/<period>/<start> (mac): a
  non-empty h1, no NaN/undefined, no exception (only Chrome's benign
  ResizeObserver notices); #/reports lists them.
- **Story and share card on real data:** every report gives 4-9 story
  slides and a 1080×1350 card. The Share dialog opens with Collection titles
  and Showcase badges unticked; with titles off, the text, CSV and card
  paths carry 0 of the reports' Collection titles (2-72 per report), with
  them on, all of them — the default is private.
- **Home:** the hero matches the Governor (Level 77, 1,409 XP to 78, HP 0
  'Critical' — the copy has been idle since 26 Nov — and the gold chip);
  Reminders '3 of 53 · 2 overdue' = 53 open of 60, 2 overdue; Routines
  shows the 3 habits the user made, each scheduled every day; Due today
  'Review 51' = 36 + 5 + 10 (see Content).
- **Hide amounts** (`state.ui.moneyHidden` on, then restored): the October
  month and the week of 26 Oct each draw 3 money figures, all masked
  (`data-state=hidden`, 0 unmasked); Home has no money figure on this
  account; story slides and Text/CSV exports carry no amount either way.

### Existing findings, measured on the copy

- **HR-41** (week report's top-topic names squeezed on iPad): it bites.
  Week of 16 Nov: the six top-topic name cells measure 0, 0, 18, 18, 18,
  18 px at ipadl and 9, 16, 43, 43, 43, 43 px at ipad — the user's top
  two topics show no name at all on the iPad landscape.
- **HR-37** (Week's plan 'N more this week' counts carried rows): it
  bites. Home reads '58 behind · 0 of 11 · w/c 30 Nov' and '64 more this
  week' — 58 of the 64 are rows carried from earlier weeks.
- **HR-35** ('on 7 of 7 days' still in the story): every one of the 12
  saved weeks' stories carries the sentence (8 of them '7 of 7' or '6 of
  7'; the empty first week reads 'on 0 of 7 days').
- **HR-39** (month 'new' chip names the previous month): both month
  reports with a reminders section say 'new this Oct' (November) and 'new
  this Sep' (October).
- **HR-40** (habit rows out of 7 whatever the schedule): no impact here —
  the user's 3 habits are all every-day.
- **HR-32** (folded Daily goal wider than the hero on iPad portrait): not
  visible on the copy today — the account is in Critical mode, so the hero
  holds the Recovery list (116-776 px inside the 804 px hero). It returns
  with the Daily goal once HP recovers.
- **HR-36** (peak-hour sentence): no saved report on the copy prints 'Most
  Focus came around' — not measurable here.
- **CARBON-3-pre-4** (Hide amounts on Home's goal rows): no money goal on
  this account, so nothing to mask.

## Shell on the real account

New: **SH-90** (P3: in Critical mode a habit/routine tick toasts '+2 HP'
while 1 is restored; '1 gold' without its +).

- **Cold boot** (Page.reload at #/home, page in front, twice each): mac
  kos-boot 159 / 165 ms, interactive 207-210 ms, DOMContentLoaded 220 ms,
  first paint 52-64 ms; iphone 155-168 / 190-210 / 222-241 / 48-68 ms. The
  lazy content is all in at `kos-ready` 5.5 s on both. The real data does
  not slow the boot (same as Batch 1's 135-362 ms).
- **First route, cold deep link** (reload straight into the route, mac and
  iphone): a topic page (CS and Maths), Review, the November report and
  Exams are fully drawn at the harness's first look (~1.3 s after the
  reload, its own overhead). Eight real-id hashes reloaded cold (a goal,
  a reminder, an assessment, a saved week, a topic, a Code task, a Pacing
  week, a Badge set) each stay on their own address and draw an h1 — no
  bounce to Home.
- **Search over real data** (15 queries): the first answer in 2-44 ms, the
  whole answer (Collection and the lazy domains) in 17-64 ms. Every domain
  that has records on the account returns: pages, spec, Code/Japanese/Mind/
  Creatives lessons, Code tasks, reminders, assignments, files, reports,
  achievements, Collection, Wishlist, goals, exams, calendar. Notes,
  personal cards, Creatives portfolio and Writing Desk drafts return
  nothing because the copy holds none (0 topic notes, 0 custom cards, 0
  pieces). Nothing private is searched: search.js/searchmore.js read no
  Journal, Money, ledger, Assistant history or credential (search.js:17-18).
- **Every route the real records produce:** 361 search results opened
  through their own `open()`: 224 distinct addresses, each entered again
  directly from Home lands on the same hash with an h1, 0 exceptions.
  Assignments (12), files (15), Collection titles (33), calendar events
  (20) and badges (55) open as dialogs over the page (no address of their
  own), by design.
- **Toasts and Undo on real actions:** ticking the first reminder on Home
  pays +5 XP, +1 gold, +1 HP (toast '… · done · +5 XP · +1 gold', Undo);
  Undo restores XP, gold, HP and the reminder exactly through one
  correction entry. Ticking a habit pays and Undo restores the same way
  (routine log back to its byte length) — but the toast over-states the HP
  in Critical mode: SH-90. The copy keeps the extra ledger entries (4 ticks
  and 4 corrections, net zero).

## Archive and the Assistant on the real account

New: **AA-90** (P3: 'Last backup' is one export behind after a restore —
the file carries the previous export's stamp; the copy says 'Last backup
39 days ago · downloaded from this device' under 'a backup from 26 Nov').

- **Storage per database** (`KOS.stores`, count / measured size): media
  1,960 titles / 4.1 MB, ink 140 pages / 30.8 MB, reports 16 / 326 KB,
  money 395 / 138 KB, reviews 481 / 96 KB, files 23 (+ profile picture and
  banner) / 9 KB measured, mind 4 / 2 KB, filetext 106 KB, statemirror
  761 KB; creatives, ledger archive, mined lines, attempts and the Paper
  library 0. State document 662 KB in localStorage (13% of ~5 MB). The
  origin uses 153.2 MB (IndexedDB 89.8, caches 63.4); storage is not
  persisted (`navigator.storage.persisted()` false).
- **The full backup** built in memory (`KOS.backupFile.write`, not saved):
  56.7 MB, 25 files, 326-379 ms, `missing` [] and `unreadable` []. Its head
  carries state, mediaEntries, mediaKV, creatives, mind, money, reports,
  reviews, ink and the files; `ledger`, `jaMined` and `attempts` are left
  out because each is empty (store.js:1471, :1479, :1495) — see AA-30.
  No store with data is missing from the file. The coverage card's counts
  ('What a backup covers') match the stores exactly; its '293 scheduled
  cards' counts every schedule key, including the 57 orphaned card
  schedules and the 25 question schedules (see Content).
- **Checkpoints:** one, 'repair:money-mg90-double-import' of 2 Dec 16:17
  (56.7 MB, verifies in 462 ms) — taken on the copy by the lead's MG-90
  measurement, after which the copy was restored from the backup again
  (Last restore 2 Dec 16:27; Money still holds 395 transactions). The
  user's own checkpoints are not in a backup (by design), so their count
  on the real device cannot be read here. I did not run any repair.
- **Notifications:** 200 items (the cap), oldest 7 Nov, newest 3 Dec, 22
  unread (178 in the synced read map). By kind: review 62, airing 36,
  calendar 25, routine 27, focus 17, achievement 12, goal 8, reports 5,
  pacing 4, exam 3, assignment 1. 18 arrived on the copy since the
  backup.
- **Assistant:** chat history is kept in the cloud only (signed out it is
  in memory), so the copy holds none; 0 scheduled messages
  (`state.assistant.schedules` absent); 0 queued audit rows
  (`assistant.auditQueue`); the tally holds 2 keys (counts only).

### Existing findings, measured on the copy

- **AA-30** (a restore keeps this device's older sessions, mined lines,
  Reports and attempts when the file has none): the user's own backup is
  exactly such a file — it carries no `ledger`, `jaMined` or `attempts`
  key (0 rows each). Restoring it today on a device holding any of them
  would keep them; the copy holds none, so no impact yet.
- **AA-31** (attempts merge instead of replace): 0 attempts on the copy —
  no impact yet.
- **AA-33** ('Stored on this device' is the whole origin): it reads
  153.3 MB on the copy, of which 57.9 MB is the one checkpoint and 63.4 MB
  the service worker's caches; the account's own databases and state come
  to about 37 MB.
- **AA-34** (notification words frozen at firing): 67 of the 200 items
  fired before today still say 'today', 'tomorrow' or 'N days away'
  (review 34, calendar 25, goal 5, exam 3); 1 of them is in the bell's
  five.
- **AA-38** (Storage drops stored binaries): it bites. Storage's 'By kind
  of data' reads Files 9 KB while the 25 stored files hold 18.4 MB (the
  biggest 3.6 MB, listed on the same page); Checkpoints 57.9 MB and ink
  30.8 MB lead the list.
- **AA-32, AA-35, AA-36, AA-37, AA-39:** wording and layout, not data
  dependent; the copy (mine namespace, signed out) shows the sign-in form,
  not AA-32's set-up text.
