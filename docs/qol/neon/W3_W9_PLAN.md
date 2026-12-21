# W3 / W9 for Neon: the wave plan (13 December 2026)

> **COMPLETE (21 December 2026, kos-qol-19).** Waves 1–13 are merged
> (`neon/w3w9-12`, `115cf14c`, Carbon APPROVE; Wave 9 went with 7, and 13 with
> 11, so smoke239 and smoke243 do not exist). Claude closed the last tails in
> smoke246: AX-14 (`mobile-shell.js`), SC-39 (`governor.js`) and AX-41
> (`artslot.js`). AX-09's vibration is deferred to Phase 5 (`docs/qol/PLAN.md`).

Phase 3's remaining work (`docs/qol/PLAN.md`): November's W3 (layout tiers,
touch, layering) and W9 (polish and HCI) findings, plus the three ungrouped
ones, after Carbon's read-only re-check against `kos-qol-17` (`8f0c7b03`).
Carbon found 315 still open of 369, 47 already fixed and 7 obsolete
(EX-05/10/14/15/21/30/31).

**The source of each finding** (title, root cause, evidence, suggested fix):
`docs/audit/2026-12/data/nov/<area>.json` on `audit/2026-12`. The waves below
place every November W3/W9/ungrouped id except the 7 obsolete and the 18 P1s
Carbon found fixed: 343 ids. About 28 of the P2/P3s here are among Carbon's
47 fixed. **Skip any id Carbon's re-check lists as fixed**, and note it in the
wave's report. November's file paths can be stale: W8 moved page modules
into lazy bundles (the IT desk is `js/modules/itdesk.js`, for one), so find
the code first.

## The foundation already on `main` (`068cfac7`)

- `KOS.ui.reducedMotion()`, `KOS.ui.scrollBehavior()` (`"auto"` under
  reduced motion, else `"smooth"`): use it for every `scrollIntoView` and
  `scrollTo`/`scrollBy` with a behaviour (AX-14).
- `KOS.ui.gold(n)`: `"◆ 12,476"`, the one gold glyph (SC-39). Never write
  `◈` or `"◆ " + …` again.
- `KOS.cloudui.openSignIn()`: the one "sign in first" route (AA-05). It is
  `cloudui`, lowercase, the namespace that already existed; there is no
  `KOS.cloudUI`.
- **smoke230**, the touch gate (invariant 69). It covers every surface in
  `tools/lib/view-surfaces.js`, with a coarse pointer, at 820×1180 and
  402×874. It flags a control whose real hit area is under 44×44, and an
  icon-only control that is not square. `tools/baselines/smoke230-touch.json`
  holds today's 1,208 controls under 377 keys. It only goes down:
  - after each wave, run `node tools/smoke230.test.js --lower` and commit
    the smaller file;
  - never hand-add a key;
  - `data-hit="dense"` marks invariant 69's documented 24px exception
    (calendar chips, a chip's ✕) and nothing else.

  A run takes about 50 s and needs Chrome. Debug with
  `KOS230_WHY=1 node tools/smoke230.test.js --views money`.

## Rules for every wave

1. **Branches.** Neon pushes only `neon/*`. Wave 1 is `neon/w3w9-1` from
   `origin/main` at `068cfac7`. Each later wave branches from the previous
   wave's tip (`neon/w3w9-<n>`), so the stack merges in order. A wave that
   touches a file an earlier wave changed builds on that change rather than
   conflicting with it.
2. **One suite per wave, numbered below, smoke231–243.** No other numbers.
   Claude's held work takes 244 onwards.
   - The suite has one step per finding, or per cluster that shares a root
     cause, named by its ids.
   - Each wave adds its `docs/SMOKE.md` entry and moves the gate line in
     `docs/SMOKE.md` and `CLAUDE.md` (212 → 213 … 225) and the
     `{180..2xx}` loop.
3. **Ratchets go down in the same commit.** smoke230 `--lower`. In smoke119
   (`tools/baselines/smoke119-css.json`, 35 collisions), remove the entries
   a rename clears. Never add to either.
4. **Boot JS has 238 B of headroom** (5,369,764 of 5,370,002 B; smoke205 H
   and smoke229 Z hold it). An id marked **·B** below names a file that
   loads at boot. Its change must be byte-neutral in that file: trim a
   comment there, or move code into the lazy page module. Measure with
   smoke205.
5. **Shared CSS belongs to Wave 12.** That is `css/components.css`,
   `css/layout.css`, `css/base.css` and `css/tokens.css`.
   - Waves 2–11 fix inside their own view stylesheet.
   - If a fix truly needs a shared rule, leave it, and list it in the
     report for Wave 12.
   - Wave 1 may change only the three rules named for SH-04 and CL-01/ST-09.
6. **Never edit the held files** (below). If a finding needs one, skip it
   and say so.
7. **The standing rules:**
   - read `docs/invariants/<domain>.md` before a domain, and cite the
     invariant a change touches;
   - the five breakpoints, widest-first;
   - tokens only;
   - logic and tests read `data-ui`, ARIA or `data-state`, never classes;
   - no cards inside cards;
   - stage by name;
   - commit and push after each finding;
   - `SMOKE_JOBS=3 npm test` green before a wave is handed over;
   - check each layout change at 820×1180, 1180×820, 402×874 and 1440;
   - no deploy. Claude merges, checks visually and ships `kos-qol-18`.
8. **Carbon verifies each wave** before the next starts, against the
   finding's own evidence, on the Sample and Empty accounts.

## The waves

### Wave 1 · Every open P1, and the smoke119 burn-down · `smoke231` · `neon/w3w9-1`

15 findings (10 P1, 5 P2). Files: `css/views/study.css`, `css/views/ink.css`, `js/modules/assignments.js`, `js/core/content.js`, `css/components.css`, `css/layout.css`, `js/modules/creatives.js`, `css/tokens.css`, `css/base.css`, `css/views/code.css`, `js/core/codeui.js`, `css/views/creatives.css`, `js/modules/crtopic.js`.

Every open P1 except MG-09/SH-22 (held), plus the two smoke119 collisions
Carbon named:
- **ST-10** renames the subtask row (`.k-asg-subtask`) in `assignments.js`
  and `study.css`.
- **CR-12** renames the check page's container (`.k-cr-checkpage`).

Both drop their `smoke119-css.json` entries.

**CR-02 is fixed in `creatives.js`.** Mark the gear and Start focus
`data-phone-action`, which the phone title bar already carries. It is not
fixed in `mobile-shell.js`, which is held.

CC-04/CM-03's "Write it out" pill sits on a worked example, which no
smoke230 surface opens. So `smoke231` opens a worked example at 402×874
itself and asserts that the pill and the title do not overlap and that
the pill's hit is at least 44 px.

| id | sev | finding |
|---|---|---|
| `CC-04` ·B | P1 | 'Write it out' pill on worked examples overlaps the example's title on iPhone and iPad |
| `CC-20` | P2 | IT desk on iPad portrait: the qualification boundary bar collapses to 48px, its 120/180/24 |
| `CL-01` | P1 | Collection section strip hides the Games vault on iPad portrait (inner pill group scrolls  |
| `CM-03` ·B | P2 | "Write it out" chip overlaps worked-example titles on every device and is only 23px tall |
| `CO-01` ·B | P1 | Stage path on touch devices: unit squares become 28x44 bars and capstone diamonds render a |
| `CR-02` ·B | P1 | On iPhone, Creatives settings (and Start focus) cannot be reached: the gear lives in the p |
| `CR-12` ·B | P2 | Lesson inspector checklist: each label sits half a column away from its checkbox (.k-cr-ch |
| `EX-02` | P1 | Exam Room on iPhone: the 'Before you go in' checklist is drawn on top of the rapid-recall  |
| `EX-03` ·B | P1 | On iPhone the floating ink palette is 500px wide on a 402px screen: Undo and Redo are off- |
| `SH-04` | P1 | iPhone bottom tab bar lost its labels: five bare kanji (灯 学 整 蒐 余) with no Home/Study/Prod |
| `ST-01` | P1 | IT desk on iPad portrait: the qualification-boundary chart is crushed to 52px and its numb |
| `ST-05` ·B | P1 | Assignment detail: 'Focus on this' and the Complete/Submitted/Blocked buttons sit ~1,000px |
| `ST-06` ·B | P1 | On iPad and iPhone, tapping an assignment opens its detail at the bottom of the page, out  |
| `ST-09` | P2 | Subject pills clip 'Study spa…' inside a nested scroller on iPad portrait |
| `ST-10` ·B | P2 | Assignment list rows draw a rule through the middle: .k-asg-sub is two different things |

### Wave 2 · Study and content · `smoke232` · `neon/w3w9-2`

22 findings (11 P2, 11 P3). Files: `css/views/study.css`, `js/core/content.js`, `js/modules/assignments.js`, `js/modules/cardstats.js`, `js/labs/sims.js`, `js/engines/quiz.js`, `js/labs/lab.js`, `css/views/assistant.css`, `js/engines/flashcards.js`, `js/modules/editor.js`, `js/modules/due.js`.

| id | sev | finding |
|---|---|---|
| `CC-16` | P2 | On iPhone a worked example keeps its 84px 'GIVEN / STEP n' label column, squeezing the wor |
| `CC-24` ·B | P3 | Copy on a worked example pastes 'Write it out' as its first line and every formula one sym |
| `CC-26` ·B | P3 | Notes diagram buttons promise 'Open simulation →' but 8 of them open a gold-locked lab wit |
| `CC-27` ·B | P3 | On iPhone the exam card's '0 / 2 marks' total wraps onto two lines beside the two footer b |
| `CM-19` ·B | P2 | Long worked-step lines push the topic page sideways on iPhone: 14 lines in 9 Maths leaves  |
| `CM-20` | P2 | On iPhone the Maths plot labs draw their axis numbers at 5.7px (half the 11px label floor) |
| `ST-07` | P2 | Topic inspector and Assignments controls stay 30-32px tall on iPad touch (below the 44px m |
| `ST-11` | P2 | Weakest/Continue card ellipsises a word mid-title on the phone ('4.5.4.8 Norm… of floating |
| `ST-13` ·B | P2 | Due today's progress meter draws one pip per card: a 308-card queue is a 108px wall of 308 |
| `ST-14` | P2 | Card stats' RAG column is always empty: the dot is a 0x0 inline span |
| `ST-16` | P2 | Card stats' Due forecast draws the coming days' bars in --s3, darker than the card they si |
| `ST-17` | P2 | On iPad portrait the topic inspector is stacked under the whole tab, ~1,700-2,600px down,  |
| `ST-21` | P3 | Quiz "Next question" shows a keyboard Enter hint (↵) on touch devices |
| `ST-22` | P3 | Study editor card headers print raw ISO dates and wrap "Card 1" onto two lines on the phon |
| `ST-23` ·B | P3 | Empty Review, Due today and Assignments are dead ends with zero rows and placeholder panel |
| `ST-24` ·B | P3 | New assignment: a missing title is reported only in a toast; the field is not marked or fo |
| `ST-28` ·B | P2 | Assignment status buttons: a finished assignment shows two "↺ Reopen" buttons that do diff |
| `ST-29` | P2 | Due today's By topic list cuts every topic name to ~18 characters on the phone while its s |
| `ST-32` | P3 | An unknown topic ref shows the subject desk under the bad #/ref URL instead of replacing t |
| `ST-34` ·B | P3 | An assignment due earlier today reads "Overdue · 1 day" |
| `ST-39` | P3 | Card stats with no history: one figure in a full-width card, and the page header changes s |
| `ST-41` | P3 | The spec spine truncates most unit names on the Mac: "Algebra and functi…", "Fundamentals  |

### Wave 3 · Exams, ink and Files · `smoke233` · `neon/w3w9-3`

30 findings (14 P2, 16 P3). Files: `js/core/inkui.js`, `js/modules/examviews.js`, `js/modules/tracker.js`, `css/views/archive.css`, `js/modules/files.js`, `css/views/exams.css`, `js/modules/examprac.js`, `js/modules/exams.js`, `js/modules/examroom.js`, `js/modules/inktab.js`, `js/modules/exampaperview.js`, `js/core/imagecrop.js`, `css/views/ink.css`, `js/modules/inkset.js`.

| id | sev | finding |
|---|---|---|
| `AX-16` | P3 | Inconsistent button wording: two plus glyphs, an empty state naming a button that does not |
| `AX-43` ·B | P3 | Files' empty state fades its live filter bar to 55% (text ~3.6:1) |
| `EX-04` ·B | P2 | A transparent PNG pasted or dropped onto an ink page gets a black background |
| `EX-06` | P2 | Planner rows on iPhone truncate every topic name to a few letters and wrap the group total |
| `EX-07` ·B | P2 | Files list is one big aria-live region: every keystroke in search re-announces up to 300 c |
| `EX-08` | P2 | Marks by question on touch: tag chips are 24px tall and the Got field 28px |
| `EX-09` | P2 | Exam Room text over the classroom painting is low-contrast (blacklist on Mac, plan line on |
| `EX-11` | P2 | Planner's 'Next week' preview is one run-on paragraph of titles and times |
| `EX-12` | P2 | Floating palette's grip (the only way to Text, Image and Paper while floating) is 32x32 |
| `EX-13` ·B | P3 | Pen and ink says a pen without pressure follows 'speed and tilt'; tilt is never read |
| `EX-17` | P3 | Pen and ink page leaves a dead block under 'On this device' on iPad landscape and Mac |
| `EX-18` ·B | P3 | Exam Room's keep-awake is lost after the iPad is switched away and back |
| `EX-19` | P3 | Marks page: 'Use 19 · Keep 40' are unstyled text links that wrap apart, and a 'Keys · no m |
| `EX-20` | P3 | Exam Room's countdown says 'until 09:00' when the exam is weeks away |
| `EX-22` | P3 | Planner allocation legend: a long name wraps under its colour dot, leaving the dot alone o |
| `EX-23` | P3 | Practice attempts: an unlabeled checkbox on every row |
| `EX-26` | P3 | Handwritten tab tells you pages 'stay on this device', but ink syncs to your account when  |
| `EX-29` | P2 | Post-mortem headline reads '40 of null.' (and 'of null' under the big figure) for an attem |
| `EX-32` | P2 | Timed paper with Rest breaks off: Pause hides the clock as 'Paused' while the paper's time |
| `EX-34` | P2 | Results › IT units: the grade word ('Distinction') overflows a 24px column and runs off th |
| `EX-35` ·B | P2 | Files' subject filter chips read inverted: the selected chip is the dark one, the unselect |
| `EX-36` | P2 | Scan pages: the four corner handles are 30px dots on iPad and iPhone, the device the camer |
| `EX-37` ·B | P2 | Answer pad (Write) inherits a tool its bar doesn't offer: pick Ruler on a Handwritten page |
| `EX-38` ·B | P2 | Side by side on iPad landscape: the docked ink bar is 474px wide and scrolls, hiding Undo, |
| `EX-41` | P3 | Post-mortem's empty state stretches 'Marks by question' into a 1166px pill under one short |
| `EX-42` | P3 | Timed paper: a reload does not come back paused, contrary to the module's documented contr |
| `EX-43` | P3 | Paper library says your PDFs 'never sync … and are never uploaded' while offering 'Keep in |
| `EX-44` ·B | P3 | Scan pages dialog: an emoji camera icon, instructions shown before any photo, and a 'Remov |
| `EX-46` | P3 | New assessment dialog: the two-column form leaves holes (Duration, Extra time, Target grad |
| `EX-48` | P3 | Practice's empty state points to a '+ Log entry' button that does not exist (the button is |

### Wave 4 · Home, the hub and Reports · `smoke234` · `neon/w3w9-4`

22 findings (9 P2, 13 P3). Files: `js/modules/hub.js`, `css/views/study.css`, `css/views/home.css`.

| id | sev | finding |
|---|---|---|
| `CR-13` ·B | P2 | iPhone lesson page: the tab strip gets 181 px, so only 'Notes' and half of 'Micro-studies' |
| `CR-22` ·B | P3 | Lesson spine's subject switch clips the active 'Creatives' pill on iPad landscape |
| `GO-20` ·B | P3 | Home's Goals card: an unlabeled number in each ring and doubled units ('5 blocks of 30 blo |
| `GO-21` ·B | P3 | Phone search sheet files Goals under Collection |
| `HR-06` ·B | P2 | Hero 'Daily goal' counts 5 items but shows only 3, with no way to reach the other 2 |
| `HR-07` ·B | P2 | Hero's season chip ('Autumn · by season') covers the Daily goal count |
| `HR-10` | P2 | Home's middle rows leave large empty areas inside equal-height cards (Today, Due today, St |
| `HR-11` ·B | P2 | Upcoming caps at 3 rows: two overdue assignments hide the mock exam 4 days away, with no ' |
| `HR-12` ·B | P3 | Home Goals list: the ring's number (days left) has no unit and is hidden from assistive te |
| `HR-14` | P3 | Story player top controls: speed and close are below the 32px hit size and not the same sh |
| `HR-15` | P3 | Week's plan card header wraps 'Pacing →' onto its own line and truncates every row title |
| `HR-19` ·B | P2 | iPhone hero: the XP line shares a row with the 200px XP bar and has 6px of slack, so it co |
| `HR-20` | P2 | Touch targets under 44px on Home's week plan and across Reports (tick boxes 18x18, '31 mor |
| `HR-25` | P2 | Weekly report page: the Study and 'Governor and Kurenai' cards are stretched to the Focus  |
| `HR-28` ·B | P3 | Routines card hides most habits with no 'N more' (a due routine leaves room for 2; an odd  |
| `SH-39` ·B | P3 | A hidden live region announces a bare number ("545") at boot: #node-count is aria-live but |
| `ST-15` ·B | P2 | The spec spine drawer (iPad portrait, iPhone) opens at the top of the subject, not at the  |
| `ST-18` ·B | P3 | Unit cards print 'completed · 0 started' (a supporting zero, invariant 77) |
| `ST-33` ·B | P3 | Subject analytics tiles stretch to the side column: ~40% of each tile is blank and the exp |
| `ST-38` ·B | P3 | Subject Resources accept a "file path" the link can never open: /Users/…/week1.pdf becomes |
| `ST-42` ·B | P3 | Topic inspector prints a column of dashes on a topic with no activity (8 "—" rows) |
| `ST-43` ·B | P3 | Inspector's "Review queue" prints a raw ISO date ("2026-11-08") |

### Wave 5 · Code · `smoke235` · `neon/w3w9-5`

27 findings (9 P2, 18 P3). Files: `js/modules/code.js`, `css/views/code.css`, `js/core/coderun.js`, `js/core/codeui.js`, `js/core/code.js`, `css/views/study.css`, `js/modules/coderider.js`, `js/labs/sql-worker.js`, `js/data/code.js`, `js/modules/codecap.js`.

| id | sev | finding |
|---|---|---|
| `CO-05` | P2 | Subject analytics card stretches its eight tiles over the Retrieval-due list's height, lea |
| `CO-08` | P2 | Capstone step bar: steps 2-6 are 26x40 targets on iPhone and every step is 40px tall on iP |
| `CO-10` | P2 | Lesson listings' Run / Reset / Copy are 33px tall on iPad and iPhone |
| `CO-11` | P2 | iPad portrait: 'Start focus' wraps to its own 44px row and the subject pills cut 'Creative |
| `CO-12` | P3 | Stage path scroller clips the current unit's square and its focus ring at its left edge |
| `CO-13` | P3 | Phone 'Best on a computer' task shows the example OUTPUT without its input |
| `CO-14` | P3 | Rider project's 'Lessons it proves' is string-sorted: 10.1, 10.10, 10.2, 10.3 … |
| `CO-15` | P3 | After a task passes the page offers no next step and its clock keeps running |
| `CO-16` | P3 | Daily 20 marked Done still says 'you haven't proven Input loops in code yet' |
| `CO-18` | P2 | Code settings: 'Practice focus' slider is permanently disabled, whatever tracks are starte |
| `CO-19` ·B | P2 | SQL tasks: a slow first SQLite load fails a correct answer as an infinite loop, and the ki |
| `CO-20` | P2 | SQL task examples: the expected result table wraps mid-row in a half-width column beside a |
| `CO-21` | P2 | Error and runtime cards: the heading ('✗ Compile error', '◇ The in-app runner can't run th |
| `CO-22` | P2 | iPhone lesson listings: the caption is crushed into a ~110px column beside Run/Reset/Copy  |
| `CO-24` ·B | P3 | Code settings states the in-app runner's time limit as 2 seconds; the runner actually allo |
| `CO-25` ·B | P3 | 'See the answer?' says only today's first pass loses its reward; in fact the task never pa |
| `CO-26` | P3 | Task page: the Problems tab says 0 while it lists the compile error from Run |
| `CO-27` ·B | P3 | Runtime card on a task says 'You can still read the listing and its output below' — there  |
| `CO-28` ·B | P3 | Check on a unit 7+ task without the runtime reports 'Compile error RUNTIME' |
| `CO-29` | P3 | Retrieval due list and skill map truncate the names the learner needs (lesson and card tit |
| `CO-30` | P3 | Skill map rows are 40px tall on touch devices |
| `CO-31` | P3 | Track T2 page: five part cards in a fixed three-column grid leave an empty cell, and the c |
| `CO-33` | P3 | Unknown Code ids leave the bad URL in the address bar while another page is drawn |
| `CO-34` | P3 | 'For the computer' shows only the newest four saved tasks and offers no way to reach the r |
| `CO-35` | P3 | Retrieval 'Due' listbox: arrow keys move a selection screen readers never hear, and the ca |
| `CO-36` ·B | P3 | With 'Phone tasks' switched off, a unit 1–3 task on the phone says 'This one needs a wide  |
| `CO-37` | P3 | Capstone and Rider project briefs stop at 620px inside an 832px card, leaving a 190px empt |

### Wave 6 · Japanese and Mind · `smoke236` · `neon/w3w9-6`

27 findings (12 P2, 15 P3). Files: `js/modules/mindrun.js`, `js/modules/japanese.js`, `js/modules/mind.js`, `css/views/mind.css`, `js/modules/jatopic.js`, `js/modules/jarun.js`, `js/core/jaui.js`, `css/views/japanese.css`, `js/core/jasrs.js`, `js/core/ja.js`, `js/data/ja.js`, `js/data/ja-s1.js`, `js/modules/mindtopic.js`.

| id | sev | finding |
|---|---|---|
| `JM-01` | P2 | Japanese stage path labels truncate ('Intermedi...', 'Upper int...', 'Advanced' on iPad) o |
| `JM-03` | P2 | Touch targets under 44px in Japanese and Mind: stage-path checkpoints 21px wide, Journal k |
| `JM-05` | P3 | Japanese lesson inspector reads '0 of 1 sessions' |
| `JM-14` ·B | P2 | A Japanese leech (8 lapses) leaves the schedule for good: Rework rows are inert text with  |
| `JM-15` ·B | P2 | Three promises the Japanese space cannot keep: 'Input this week' never fills (addInput has |
| `JM-18` | P2 | '▶ Practise again' on a finished lesson opens an empty session ('Nothing due right now') a |
| `JM-23` | P2 | iPhone Kana chart hides the や, ら, わ and ん columns off the left edge with no cue: an undecl |
| `JM-24` | P2 | Study-space heroes are four different heights: the Japanese desk hero is 339 px on the Mac |
| `JM-25` | P2 | Stage-path checkpoint circles render as 21×44 ovals on iPad and iPhone |
| `JM-28` | P3 | Multiple-choice exercises never show which option was right after a wrong pick |
| `JM-29` | P3 | Session runner leaks internal exercise-family codes ('A · read it', 'C · read and understa |
| `JM-31` | P3 | Minimal-pair options render the kana in the UI font at 15px with the beat count glued on ( |
| `JM-33` | P3 | VN scene text box is role=button yet contains the Voice, English and From the start button |
| `JM-34` | P3 | Lesson Practice tab promises 'reading, then writing and listening … read it, write it, hea |
| `JM-35` ·B | P3 | Checkpoints page: cards in a row stretch to the tallest (two of three ~65% empty), each '✗ |
| `JM-37` | P3 | Reference mode replaces the lesson inspector with the notes' 'On this page' list on every  |
| `JM-39` | P3 | Skill map Fluency card sets prose in the monospace figure style ('Drill kana to time it',  |
| `MI-07` | P2 | Exam Season Daily 15 with no cards due still offers '▶ Reviews · 5 min', which ends instan |
| `MI-08` | P2 | Ask Kurenai offline: 'Saved to ask when you're online. You will see "What is sent" again'  |
| `MI-09` | P2 | Journal entries cannot be edited or linked to a concept after capture, though capture says |
| `MI-11` | P2 | iPhone: Ask Kurenai's 'What is sent' sheet is wider than the screen — its text and boxes a |
| `MI-12` | P3 | Inspector 'Ask Kurenai' grid: 'Explain it differently' overflows its button's padding at m |
| `MI-13` | P3 | Dialogue 'Skip to summary' on the first question gives an empty '0 turns' summary, and 'Sa |
| `MI-14` | P3 | Ask Kurenai's 'What is sent' pre-ticks the explain-back under 'Extras · tick to include',  |
| `MI-17` | P3 | Concept neighbours ('the opposite of · Straw man', 'leads to · Steelmanning') are plain ch |
| `MI-18` | P3 | Positions page never says when a position comes back, and Keep/Retire act instantly with n |
| `MI-19` | P3 | Mind polish: Journal card and empty Foundation strip leave large dead areas; selects rende |

### Wave 7 · Creatives · `smoke237` · `neon/w3w9-7`

22 findings (14 P2, 8 P3). Files: `js/modules/creatives.js`, `css/views/creatives.css`, `js/modules/crwrite.js`, `js/core/creatives.js`, `js/modules/crtopic.js`, `js/modules/crdrills.js`, `js/modules/crsketch.js`, `js/data/content/cr-a2.js`.

| id | sev | finding |
|---|---|---|
| `CR-04` | P2 | Creatives desk hero is taller than the other study spaces' heroes (341 vs 292-339 px) and  |
| `CR-05` ·B | P2 | Daily Creative card in Exam Season is a tall empty card with no way to do today's study an |
| `CR-07` | P2 | Settings 'Your days': the S M T W T F S letters sit at the left edge of their circles, and |
| `CR-08` ·B | P2 | A Writing study's '▶ Start' (and a project's 'Write it') makes a NEW draft every time inst |
| `CR-09` ·B | P2 | Writing Desk 'Save to Practice Log' (and Add your work's Save) saves twice on a double tap |
| `CR-11` | P2 | Writing Desk drafts cannot be deleted or tidied: every 'New draft' and every study Start a |
| `CR-14` ·B | P2 | The check page shows an Art study's 'Expected beginner output' as text only: the beginner  |
| `CR-16` | P2 | Hierarchy drill: five identical 'Bold' toggles with no line in their name, 32 px tall on t |
| `CR-18` | P2 | Sketchbook on iPad portrait: the brief, timer, reference and 'Save to Practice Log' are be |
| `CR-19` ·B | P2 | 'Add your work' is a bare 720 px form with a raw browser file button, a 490 px dead column |
| `CR-21` ·B | P3 | Work dialog: the picture sits left with a 252 px empty strip beside it, the note is jammed |
| `CR-24` | P3 | Palette drill: the Hue sliders are plain accent bars with no spectrum and no value, so you |
| `CR-26` ·B | P2 | Creatives settings 'Minutes' (10/20/30 min, 'How long a day's study runs') changes nothing |
| `CR-27` | P2 | The check's 'Yes, mostly' / 'Not yet' buttons are 32 px tall on iPad and iPhone |
| `CR-28` | P2 | Font pairing drill: the face options are 32 px tall on touch |
| `CR-29` ·B | P2 | On iPhone the check page cuts the work's title off at the card edge and puts the check its |
| `CR-30` ·B | P3 | Creatives settings 'Your days': tapping the last remaining day does nothing, with no messa |
| `CR-34` | P3 | Writing sprint: the word target is never measured; it only becomes text in the Focus objec |
| `CR-35` ·B | P3 | On a rest day the Daily Creative card says only 'Next on Monday': no way to do today's stu |
| `CR-36` ·B | P3 | 'Add your work' accepts confusing input: every piece is 'Untitled' and has no track, a lin |
| `CR-38` | P3 | References page: the lab's zoom − + Fit buttons are 24 px on iPad |
| `CR-39` ·B | P3 | A check link to a work that is not on this account ('Nothing to check here') is a dead end |

### Wave 8 · Productivity: Focus, Reminders, Routines, Calendar, Daily Review · `smoke238` · `neon/w3w9-8`

38 findings (12 P2, 26 P3). Files: `js/core/dayreview.js`, `js/modules/calendar.js`, `js/modules/routines.js`, `js/modules/dayreview.js`, `js/modules/focus.js`, `css/views/productivity.css`, `css/views/routines.css`, `js/core/exams.js`, `js/core/notify.js`, `css/views/assistant.css`, `css/views/exams.css`, `js/modules/hub.js`, `js/modules/routineplayer.js`, `js/core/reminders.js`.

| id | sev | finding |
|---|---|---|
| `AA-04` ·B | P2 | Opening a Morning/Evening review notification lands on Routines Today and never opens the  |
| `AA-21` ·B | P3 | Morning Review text has a double full stop and lower-cases the warning's title ('revision  |
| `AX-03` ·B | P2 | Focus chime is silent on iPhone/iPad and has no on/off or volume setting |
| `AX-08` ·B | P2 | The document title never changes: every page is 'Kurenai OS — Study Atelier' |
| `AX-12` | P3 | Some text fields show no usable focus indicator |
| `AX-13` ·B | P3 | Calendar dialogs float their Cancel/Close button in the middle of the footer |
| `AX-18` | P3 | iPad Calendar: every day cell carries an invisible '+' (New event) that a tap can hit |
| `AX-21` | P3 | Calendar's leading/trailing days fade their events to ~2.3-2.9:1 while they stay clickable |
| `HR-27` ·B | P3 | Home's Upcoming shows raw subject ids ('4 days overdue · compsci', 'NEA milestone in class |
| `PR-05` ·B | P2 | Afternoon review time strip: end label '22:00 夜' overprints the last hour tick; 30-minute  |
| `PR-07` | P2 | iPad portrait Calendar: '+ New event' wraps to its own row leaving a full-width empty band |
| `PR-08` | P2 | Routine offer checkboxes render as 22x44 tall pills on touch devices |
| `PR-09` | P2 | Routines 'Start with these?' card leaves ~400px dead on the right on Mac |
| `PR-10` | P2 | Reminders: the right inspector column is a small hint card over a dead column |
| `PR-12` | P2 | Focus page while a session is minimised is one banner over an empty page |
| `PR-13` | P2 | Pacing week: lesson ticks (18x18) and lesson-day selects (62x24) are far below the 44px to |
| `PR-14` ·B | P3 | Daily Review marks sit in the Week view's all-day row and their time is truncated away |
| `PR-15` | P3 | Routines: page-header 'Templates' button duplicates the Templates tab 60px below |
| `PR-16` | P3 | Daily habits card repeats the page sub-line, truncated, and has no add button when empty |
| `PR-18` | P3 | Reminders: complete circles are 32x32 on touch |
| `PR-19` | P3 | Daily Review step tabs: the active tab's focus ring is clipped to two vertical crimson bar |
| `PR-21` | P3 | Running Focus in a break: red 'End early' stays in the header beside 'End session' |
| `PR-22` | P3 | Routines Today: three equal columns stretch the reviews and habits cards to the routine ca |
| `PR-25` | P2 | '+ New routine' with a single step silently becomes a habit and disappears into Daily habi |
| `PR-29` ·B | P3 | Afternoon review 'Tomorrow' on a plan row says 'moved to tomorrow' when nothing moved |
| `PR-30` ·B | P3 | Time-left strip's end label always reads the evening review time even when the strip runs  |
| `PR-31` ·B | P3 | Review times can be set out of order and a later slot then folds a review that has not hap |
| `PR-33` ·B | P3 | Calendar: a repeating event can only be edited or deleted as a whole series; no 'this show |
| `PR-34` | P3 | Routine player's finish screen says '炎 1 days' |
| `PR-36` | P3 | Daily habits editor: Save and Cancel sit inside the 'How habits work' help card, which str |
| `PR-37` | P3 | Touch sizes on Focus setup and Routines settings: selects 39 px tall, time inputs 42 px, s |
| `PR-38` ·B | P3 | Morning review summary prints '11 days away..' and lower-cases the exam's name |
| `PR-39` ·B | P3 | Calendar event modal: Cancel floats in the middle of the footer on a new event |
| `PR-40` | P3 | Routines Today: 'Today's three' rows clip their titles mid-letter with no ellipsis, and th |
| `PR-41` ·B | P3 | Reminder alert notifications read 'Reminder · due 10 minutes to go' / 'due 1 day to go' |
| `PR-42` | P3 | Pacing 'Edit week' dialog on Mac: 'My week' sits alone on its own row under 'Week beginnin |
| `SH-12` ·B | P2 | Review chip menu never names the review on iPhone ('Open · ready' / 'Skip review'), and Sk |
| `SH-15` ·B | P3 | document.title never changes: every page, history entry and app-switcher card reads "Kuren |

### Wave 9 · Money and Goals · `smoke239` · `neon/w3w9-9`

18 findings (11 P2, 7 P3). Files: `js/modules/goals.js`, `css/views/goals.css`, `js/modules/money.js`, `js/core/goals.js`, `css/views/money.css`.

| id | sev | finding |
|---|---|---|
| `AX-19` | P3 | Goals opens on a blank page (no loading state) until the async compute returns |
| `GO-01` | P3 | First-goal template grid leaves an empty sixth column at 1470 (auto-fill) |
| `GO-12` | P2 | iPhone: 'Aim at something new' template rows are 180px tall for one line of text |
| `GO-13` | P2 | iPhone: goal cards hide the deadline, the pace chip and the action button |
| `GO-14` | P3 | iPhone: Domain filter pills overflow the screen edge as an undeclared, scrollbar-less scro |
| `GO-15` ·B | P3 | A custom manual goal is filed under Collection |
| `GO-16` | P2 | iPhone: the goal's pace chart labels shrink to about 6px |
| `GO-17` | P3 | 'Every week so far' history bars overflow and are cut off at the card edge on iPhone |
| `GO-22` | P2 | Goal editor: 'Every month' is cut off in the Repeats control beside a money amount (mac) |
| `MG-12` | P2 | 'Never printed' card shows designer rules to the user |
| `MG-13` | P2 | Money's section tabs jump between pages (Add entry button appears on some pages only) |
| `MG-14` | P2 | Pots: empty right column beside the pot cards, and Move money's tabs/select clipped |
| `MG-15` | P2 | iPhone Recurring: the third occurrence tile is cut off at the card edge |
| `MG-16` | P2 | Goal page: status chip unreadable on the painted band, and a mostly empty page |
| `MG-18` | P2 | CSS class collision: first-run steps and the import stepper share .k-mn-steps/.k-mn-step,  |
| `MG-20` | P2 | iPad: Money header wraps Add entry to its own row and clips Hide amounts; filter selects a |
| `MG-22` | P3 | Goals: zero counts printed and empty-state card leaves a dead half |
| `MG-38` | P3 | Recurring rule rows are role=button cards that contain buttons |

### Wave 10 · Collection · `smoke240` · `neon/w3w9-10`

28 findings (9 P2, 19 P3). Files: `js/modules/medview.js`, `js/modules/wishlist.js`, `css/views/collection.css`, `js/modules/aniprofile.js`, `js/modules/games.js`, `js/core/charts.js`, `js/core/files.js`, `js/modules/files.js`, `js/modules/assignments.js`, `js/games.js/anime.js`, `js/modules/mediasync.js`, `js/modules/anime.js`, `js/modules/books.js`.

| id | sev | finding |
|---|---|---|
| `AX-10` ·B | P3 | Error toasts show raw exception text ('Save failed: <err.message>') |
| `CL-02` | P2 | Collection Overview prints zero-only facts and truncates them on the module cards |
| `CL-03` | P2 | 'Where each medium stands' card renders a legend over an empty body on an empty account |
| `CL-06` | P2 | Small touch targets across Collection controls on iPad/iPhone (sort selects 30px, Mangaka  |
| `CL-07` | P2 | Vault toolbar wraps into three ragged rows on iPad portrait ('Find new' alone on a row, co |
| `CL-12` | P3 | Favourite heart on vault cards is a generic 'Toggle favourite' with no visible label and a |
| `CL-13` | P3 | Spotlight says 'the last one is next' when every route/episode is already done |
| `CL-14` | P3 | Seasonal hero's art credit is unreadable on the painted scenery (Mac/iPad) |
| `CL-15` | P3 | Seasonal controls on iPhone wrap into a ragged block (segmented control alone, right-align |
| `CL-16` | P2 | AniList profile stat bands use a quarter of the card's width (auto-fill leaves empty track |
| `CL-18` ·B | P2 | Wishlist priority can only be set by HTML5 mouse drag: no keyboard path, no grip in Want t |
| `CL-19` ·B | P2 | Mark purchased dialog: the Paid amount field is 57px wide and clips the price ('£ l0.00'); |
| `CL-21` | P3 | AniList profile action row wraps 'Avatar' onto its own line on iPhone |
| `CL-22` ·B | P3 | Want to buy rows label the purchase action 'Purchased' (reads as a status) while the hero  |
| `CL-23` | P2 | A filter that matches nothing offers 'Bulk add' and 'Add one game' but no 'Clear filters' |
| `CL-26` | P2 | iPad landscape (1180): the vault toolbar overflows leftwards over the title count; search  |
| `CL-29` | P3 | Editor header shows the browser's broken-image glyph when a cover URL fails (cards fall ba |
| `CL-31` | P3 | Score lives in a different place in each vault editor: Books puts an unlabelled '– / 10' b |
| `CL-33` | P3 | Autonomous sync card says 'On' and runs cycles with no provider connected, and prints the  |
| `CL-34` | P3 | XML-imported Anime rows can never be deleted without AniList, and a Completed show with no |
| `CL-35` ·B | P3 | Bar charts clip the value label of the tallest bar (Score distribution '168', medium chart |
| `CL-36` ·B | P3 | Wishlist 'Purchased' tab is still laid out as a buy queue: priority ranks #1–#8, 'AVAILABL |
| `CL-39` | P3 | Books 'Owned vs read' bars have no visible track (track colour = box colour) and the two ' |
| `CL-40` | P3 | Vault editor's section tabs overflow on iPhone with no scroller affordance: 'Quote lo…' cu |
| `CL-41` | P3 | Games copy contradicts itself about importing, and the Steam dialog signed out is a dead e |
| `CL-42` | P3 | Dialogs opened from a vault's Actions menu return focus to the top of the page ('Skip to c |
| `CL-43` ·B | P3 | 'Genres' charts list tags truncated to identical labels ('Protagonist with a Tra…' ×7) |
| `CL-44` | P3 | An empty vault still draws the full status rail of zeros and every toolbar control (sort,  |

### Wave 11 · Governor, Achievements, Shop and the Assistant page · `smoke241` · `neon/w3w9-11`

41 findings (15 P2, 26 P3). Files: `js/modules/governor-ui.js`, `js/modules/achievements.js`, `css/views/achievements.css`, `css/views/governor.css`, `js/modules/assistant.js`, `css/views/assistant.css`, `js/core/achcatalogue.js`, `js/modules/storage.js`, `js/core/charts.js`.

| id | sev | finding |
|---|---|---|
| `AA-03` ·B | P2 | Composer hint 'Shift + Enter for a new line' floats mid-height while the send button sits  |
| `AA-08` ·B | P3 | Assistant's side status card prints the full error as an uppercase letter-spaced eyebrow,  |
| `AA-09` | P3 | Verified-action card shows internals: raw tool id, 'done', and 'Target · #1' |
| `AA-10` | P3 | No space between consecutive blocks in an Assistant reply (table runs straight into the co |
| `AA-14` | P2 | Scheduled tab's day buttons are 32x44 ovals on iPad and iPhone |
| `AA-20` ·B | P2 | Assistant chat header's Project picker and Pin are 21px-tall chips on iPad (touch targets  |
| `AA-22` ·B | P3 | Permissions on iPhone: each area's disclosure chevron is pushed off-screen and the filter  |
| `AA-23` | P3 | Storage page leaves dead space: a lone card on the last row and three mostly empty cards s |
| `AA-25` | P3 | A scheduled message cannot be edited, its row repeats the time and uses a bare checkbox in |
| `AA-28` | P3 | Archive pages disagree on their kicker: 'The archive · 通' on Backup, Help and Notification |
| `AG-04` | P2 | Progress ping overflows its card when the badge name is long |
| `AG-05` ·B | P2 | A ping shows on top of the unlock overlay (and above any dialog) when a tier and a ping ar |
| `AG-06` | P2 | The current-badge ring in an opened set's strip is an oval, off-centre on its medal |
| `AG-09` ·B | P2 | Edit seat's showcase picker: 21 badge buttons with no name, visible or accessible |
| `AG-11` ·B | P2 | Study cadence heatmap labels shrink to ~6px on iPhone (10px on the Mac) |
| `AG-12` | P3 | A four-tier badge's tiers wrap 3 + 1 in the set dialog, leaving the fourth alone on a seco |
| `AG-13` | P3 | HP preview's 'Off' button actually previews Critical (0 HP) |
| `AG-15` | P3 | Seat showcase medals: the focus ring is an oval (button 80 x 86.3) |
| `AG-16` | P3 | A partial showcase fills the Seat's arc from the bottom-left, leaving the top and right of |
| `AG-18` | P2 | iPhone: the Gold Shop item sheet stops 32px short of the right edge, leaving a strip of th |
| `AG-21` ·B | P2 | iPhone Titles: tapping a plaque shows nothing — its detail and the Equip button sit ~1,600 |
| `AG-22` | P2 | Edit seat: choosing a title or a seal rebuilds the editor and drops keyboard focus to <bod |
| `AG-23` | P3 | Edit seat preview is aria-hidden but three of its controls stay in the Tab order |
| `AG-24` ·B | P3 | Four titles start with a lowercase "the" ("the Early Riser", "the Unbroken", "the Clear-Ey |
| `AG-26` ·B | P3 | Unlock overlay polish: the unit is said twice ("1,000 hours · hours of games played"), the |
| `AG-27` | P3 | The Seat still speaks of access: "current access state" in the sub-line and "Healthy · all |
| `AG-28` ·B | P3 | Recent lists every tier of a badge as its own row, all dated the first sweep, and on iPhon |
| `AG-29` ·B | P3 | Wall toolbar on touch: the filter select is 30px tall and the List view switch row 20px —  |
| `AG-30` | P3 | Avatar tab: the Wardrobe is a 3x3 grid of near-empty cells and the Theme card holds two sw |
| `AX-26` | P2 | iPhone: the Seat's empty showcase draws six squashed ovals until (or unless) its note arri |
| `AX-28` | P2 | Atelier Dawn: title plaques put gold names on pastel washes (~2.3:1) and grey 11px 'LOCKED |
| `AX-30` | P3 | Shop actions (Try on, Use, Take off, Buy) drop keyboard focus to the page and announce not |
| `AX-31` ·B | P3 | Badge dialog lays a four-tier badge out 3 + 1, leaving the fourth medal alone on a second  |
| `AX-35` ·B | P2 | Edit your seat's showcase picker is 21 unnamed buttons |
| `AX-44` ·B | P3 | Assistant: Hide / Show Kurenai and Voice redraw the whole page and drop focus; the chips a |
| `AX-45` | P3 | iPhone: Edit your seat's preview is the desktop Stage shrunk to 28% (4.5px text) |
| `JM-36` ·B | P3 | Badge unlock overlay reads '1 checkpoints · japanese checkpoints passed' |
| `PR-43` ·B | P3 | Achievement progress pings sit exactly over the section strip (Productivity/Study pills) a |
| `SC-29` | P2 | On iPad portrait (701-1080px) the Assistant shows no Kurenai at all, so a bought outfit (4 |
| `SC-36` | P3 | Edit your seat: the aria-hidden preview still holds three keyboard-focusable buttons (Stud |
| `SC-40` | P3 | Every shop action (Buy, Use, Take off, Try on, Pin) rebuilds the whole shop and drops keyb |

### Wave 12 · Shared CSS and the shell · `smoke242` · `neon/w3w9-12`

19 findings (7 P2, 12 P3). Files: `css/layout.css`, `css/components.css`, `css/base.css`, `css/tokens.css`, `js/modules/artslot.js`, `js/modules/notifications.js`, `js/core/desk.js`, `js/modules/cloudui.js`, `css/views/code.css`, `css/views/japanese.css`, `css/views/mind.css`, `css/views/creatives.css`.

Runs after every view wave, so a shared rule changes once with every page's own fixes already in. Re-run smoke230 and smoke56 on the whole app; a shared change that raises any smoke230 key is wrong.

| id | sev | finding |
|---|---|---|
| `AX-04` | P2 | Status chips fail AA contrast app-wide (3.5–4.3:1 at 11.5px), worst in Atelier Dawn |
| `AX-05` | P2 | Touch-size floor is undone by shared primitives: pill selects 30px, switches 34x20, checkb |
| `AX-06` | P2 | iPad portrait rail is seven bare kanji with no label, tooltip or due count |
| `AX-09` | P3 | No haptic or tactile-equivalent feedback anywhere on iPhone/iPad |
| `AX-11` | P3 | Danger and gold buttons in Atelier Dawn fall to ~3:1 contrast |
| `AX-15` | P3 | iPhone Assignments shows its title twice (phone title bar plus the page's own header) |
| `AX-37` | P2 | Atelier Dawn: Home hero's XP and HP line sits at ~3:1 over the painted art |
| `AX-41` ·B | P3 | The picture drawer's Rotate thumbnails are buttons that do nothing |
| `AX-42` | P3 | iPhone Gold Shop truncates item names that would fit ('The night tr…') |
| `SH-14` | P3 | Help on iPhone: section chips wrap into a ragged left-aligned cloud |
| `SH-16` | P3 | Unknown or stale deep links fall back silently (to Home, or to a list) with no message |
| `SH-17` | P3 | Collapsed rail (Mac, iPad portrait) is kanji-only with no tooltip and drops the due-count  |
| `SH-26` | P2 | Opening the bell puts focus on 'Mark all as read': one Enter/Space after opening clears ev |
| `SH-38` | P3 | iPad touch targets in the shell: the rail toggle is 24x24 and the collapsed rail buttons a |
| `SH-40` ·B | P3 | Hold-⌘ shortcut sheet is a fixed list: it shows Ink/PDF/Flashcard keys on every page and o |
| `SH-44` | P3 | iPhone in landscape gets the iPad shell with nothing for its height or the Dynamic Island: |
| `SH-45` ·B | P3 | Header sync status is an unlabelled 8px grey dot: signed out, offline and idle look identi |
| `ST-08` | P2 | Study-space heroes are seven different heights on one shared component |
| `SY-13` | P2 | Toasts are capped at half the viewport width and, on the iPhone, sit on top of the flashca |

### Wave 13 · The helpers, adopted everywhere · `smoke243` · `neon/w3w9-13`

3 findings (1 P2, 2 P3). Files: `js/modules/assistant.js`, `js/core/ui.js`, `js/modules/hub.js`, `js/modules/codetopic.js`, `js/modules/jatopic.js`, `js/modules/governor-ui.js`, `js/core/governor.js`.

The three helpers, adopted at every call site the finding lists: AX-14's
private `reduced()` copies (`jaui.js`, `mindui.js`, …) and literal
`"smooth"`, SC-39's ◈ and `"◆ " +` strings, and AA-05's "sign in" buttons.
Then grep finds none left.

`ui.js` already uses `scrollBehavior`. `governor.js` and `assistant.js`
are boot files (the byte-neutral rule applies).

| id | sev | finding |
|---|---|---|
| `AA-05` ·B | P2 | History's 'Open Account & Cloud Sync' button opens the Collection's Sync & Import page, wh |
| `AX-14` ·B | P3 | Reduced motion is not honoured by JS smooth scrolling |
| `SC-39` ·B | P3 | Gold is drawn with two different glyphs: ◈ in the Gold Shop, ◆ in the HUD, Seat, labs and  |

## Held for Claude (Thursday, after the usage reset)

> **Cleared (17 December 2026; released in kos-qol-19, smoke245).**
> Every item in this list is fixed or confirmed fixed; nothing is held for
> Wave 3 onwards.

These touch the core: dialogs, menus and the redraw policy, the phone
shell, routing, sync, the Governor, the Assistant's privacy line, and the
media schema. Most are boot JS as well, where the 238 B headroom makes a
change hard without a design decision. Neon does not edit these files. If
a wave's finding turns out to need one, it moves here.

AX-02, SH-28 and SH-36 were closed by 1A's toast queue (19 November), so
they are probably among Carbon's fixed 47. Check that before working on
them.

| id | sev | finding | why held |
|---|---|---|---|
| `AA-06` | P2 | Every 'sign in first' message points to 'Archive → Account & Cloud Sync', a page that does | the Assistant core (invariants 71, 71a) |
| `AA-07` | P2 | Activity (signed out) shows every action as 'Proposed … Started' forever, with no time | the Assistant core (invariants 71, 71a) |
| `AA-18` | P2 | Assistant Settings' 'Simple data requests' route is a dead control: nothing ever asks for  | the Assistant core (invariants 71, 71a) |
| `AA-19` | P2 | Permissions offers 'Ask first' for read-only tools, but a read tool set to Ask first still | the Assistant core (invariants 71, 71a) |
| `AA-24` | P3 | Account & Cloud Sync card still says attachment files upload only with 'Sync files now' | cloudsync.js: sync (invariants 31–36) |
| `AX-02` | P2 | Undo in toasts cannot be reached by keyboard or screen reader | ui.js: the dialog, menu and redraw primitives (invariants 49, 164–166) and boot JS |
| `AX-17` | P3 | Tab strips declare role=tablist/tab but ignore arrow keys and have no tabpanel | ui.js: the dialog, menu and redraw primitives (invariants 49, 164–166) and boot JS |
| `AX-40` | P3 | Showcase and Seat saves are spoken twice (toast plus a second announce) | ui.js: the dialog, menu and redraw primitives (invariants 49, 164–166) and boot JS |
| `CL-04` | P2 | Mangaka is marked as the Anime page (strip lights Anime; phone header reads 'Anime') | ui.js: the dialog, menu and redraw primitives (invariants 49, 164–166) and boot JS |
| `CL-20` | P2 | After Mark purchased, the Money confirmation and its 'View in Transactions' action are ove | ui.js: the dialog, menu and redraw primitives (invariants 49, 164–166) and boot JS |
| `CL-27` | P2 | Find new (Anime/Books) without AniList connected lets you search and pick, then toasts a s | provider writes (invariant 14) |
| `CL-30` | P3 | VN 'What counts as progress' offers no Percentage option, so the % mode the schema and edi | mediadb.js: the media schema gate (invariant 6) |
| `CL-37` | P3 | Renaming or deleting a custom list that came from AniList is undone by the next pull (and  | mediadb.js: the media schema gate (invariant 6) |
| `CO-09` | P2 | On iPhone every Code sub-page loses its own title: a task, a track, the skill map, katas a | mobile-shell.js: the phone shell (invariant 72) and boot JS |
| `CO-23` | P3 | On the Katas page the section strip lights 'Code' instead of 'Katas' | ui.js: the dialog, menu and redraw primitives (invariants 49, 164–166) and boot JS |
| `CR-06` | P2 | Subject pill strip hides the active 'Creatives' pill off the right edge on iPad portrait | ui.js: the dialog, menu and redraw primitives (invariants 49, 164–166) and boot JS |
| `CR-17` | P2 | On iPhone, Creatives sub-pages lose their title: Practice Log, Settings, The check and Pro | mobile-shell.js: the phone shell (invariant 72) and boot JS |
| `MG-09` | P1 | iPhone: Money's Transactions, Month and year, Import/Export CSV and Goals' This week/This  | the phone sheet must offer a page's own tabs: a design decision in mobile-shell.js (boot JS) |
| `PR-17` | P3 | Session review repeats '36-day streak' four times and hides what the bonus gold was for | governor.js: rewards (invariant 1) |
| `SH-08` | P2 | Phone '⋯ tools' and section-switch sheets stay open when the window grows past 700px, show | mobile-shell.js: the phone shell (invariant 72) and boot JS |
| `SH-09` | P2 | Phone ⋯ tools sheet drops the group labels: Governor's sheet shows bare 'Live Full Off' an | mobile-shell.js: the phone shell (invariant 72) and boot JS |
| `SH-22` | P1 | On iPhone, Money's six views and Goals' This week/This month/All/Done tabs are unreachable | the phone sheet must offer a page's own tabs: a design decision in mobile-shell.js (boot JS) |
| `SH-24` | P2 | The installed app has no Back control at all: the header's ‹ › were removed and iOS Home S | main.js: boot |
| `SH-28` | P2 | Toast 'Undo' is unreachable without a pointer: the button is tabindex=-1 inside the aria-h | ui.js: the dialog, menu and redraw primitives (invariants 49, 164–166) and boot JS |
| `SH-33` | P3 | iPad-portrait overlay rail: Escape does not close it, a tap on the page both closes it and | main.js: boot |
| `SH-35` | P2 | No first run: a new device opens straight onto a busy Home that is already "23 behind" wit | main.js: boot |
| `SH-36` | P2 | One toast slot: each new toast replaces the last, so in the Daily Review (or Home's Today  | ui.js: the dialog, menu and redraw primitives (invariants 49, 164–166) and boot JS |
| `SH-43` | P3 | Reports has no rail item marked: on #/reports and every report page no destination is curr | ui.js: the dialog, menu and redraw primitives (invariants 49, 164–166) and boot JS |
| `ST-35` | P3 | Assignments have no URL of their own: #/assignments/<id> is ignored and a reload or Back l | router.js: history (invariants 64–65) |
| `SY-10` | P2 | A background redraw closes any open menu or popover — including the header bell, which is  | ui.js: the dialog, menu and redraw primitives (invariants 49, 164–166) and boot JS |
| `SY-15` | P3 | After a background redraw the open dialog's opener is detached, so closing it drops focus  | cloudsync.js: sync (invariants 31–36) |

### Done in kos-qol-18 (17 December 2026, smoke244)

- Fixed: MG-09 / SH-22 (the phone ▾ sheet offers a page's own tabs under
  a "<page> views" caption, and the title names the tab), SH-08, SH-09,
  SH-12, SH-15 / AX-08, SH-24, SH-26, SH-33, SH-39, SH-45, SY-10 (a header
  menu survives a redraw; an open page menu holds a background one, reason
  `menu`), CL-04, CO-23, CO-09, CR-17, AX-17 (arrow keys, Home and End on
  every tab strip), PR-33 (an event may end after midnight), CR-34, AA-18,
  AA-19 and AA-24.
- Already fixed, checked: PR-17 (smoke130), ST-35, AX-02, SH-05, SH-16,
  SH-28, SH-35, SH-36, SH-40, SH-43, SY-01, SY-07, SY-15, CL-11.
- Then cleared on main for kos-qol-19 (smoke245): AA-06, AA-07, AX-40,
  CL-27, CL-37 and CR-06 (the strip spilled past the stage once
  CL-01 stopped its pill group scrolling: `.k-subnav` is now the scroller,
  with arrows at any width while it overflows); CL-20 was already fixed. CL-30 is by
  design: review B took the percentage out of the VN choice (smoke54
  holds it); its empty note no longer offers one.
  The C# report ("9.50" read as 950) did not reproduce: `decimal.Parse`,
  `double.Parse`, `TryParse` and their culture and `NumberStyles` overloads
  all give 9.50 or 9.5 in the in-app interpreter, as .NET does.

`SY-10` is the clearest case. A background redraw closes an open menu,
including the header bell. The fix belongs in `ui.js`'s
`closeOpenMenu`-before-render and in the redraw policy (invariants
164–165), which every page relies on.

## What done looks like

- Waves 1–13 merged in order.
- smoke230's baseline down to the controls no wave could reach, each one
  named in a report.
- smoke119's baseline without the collisions the renames cleared.
- Gate 225 / 225 (226 with smoke246).
- The held list fixed by Claude, then `kos-qol-18`.
