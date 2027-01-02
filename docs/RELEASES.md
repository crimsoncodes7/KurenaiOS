# Release history

Moved out of `CLAUDE.md` on 17 November 2026 (W8, AP-20): that file is
loaded into every session, and this diary was most of its baseline. Newest
first. A new release adds its entry at the top of "Latest release" here and
changes only the two lines in `CLAUDE.md`'s Current baseline (the release and
the service-worker version). Git holds the rest.

- Category 7 A–G, the Graphite UI rebuild (review A and B), Reports and
  Code (platform, the whole core path — stages 1–4, Bridge B and four capstones; the whole of Tracks T1 and T2 with their capstones; units 7–9, 11 and 12 on the full runtime, unit 10 and capstone 4 in Rider) are integrated and deployed. What is still to do is kept in one place:
  [`docs/ROADMAP.md`](docs/ROADMAP.md).
- Production: https://kurenai-os.pages.dev
- Release source checkpoint: `f83148c` (Code, the fourth study space: the
  platform from design turn 26 and unit 1; on top of the Reports rebuild
  `5bece3e`). `ai-chat` is deployed as version 6 (images for Gemini, 26 October 2026); the
  `kos_reports` migration `20261012000001` is applied; so is `kos_money`
  (`20261019000001`, 19 October 2026), live since the Money and Goals release.
- Latest release: sw `kos-foundations-1` (2 January 2027; main a49117e4, immutable https://7cf17482.kurenai-os.pages.dev). Branch
  `feat/foundations`; new suites 283 to 285, gate 265.
  **Step 1 of the redesign, Foundations** (`docs/redesign-plan.md`): the top bar in place of the rail
  above 700px, the page's tabs and the section menu in the bar once scrolled, the account panel, the
  bar's glass, nothing under 12px, the painted card and the finished dialog where a card session ends.
  Tried by the user on their iPad from a preview link first. The review accounts' button left the
  header; Governor's test menu is the way back. No server function or migration changed.
  KNOWN LIMITS: the older faults listed in `docs/redesign-plan.md` wait for their steps.
- Previous release: sw `kos-qol-22` (1 January 2027; main 7586778f, immutable https://ceaa6e8c.kurenai-os.pages.dev). Branch
  `feat/trust-fixes` on top of the eight Neon batches (main 84dd6d51); no new suite, gate 262.
  **Phase 1 of the page audit: trust fixes**, everything that lost work, showed a wrong
  result or left no way on in Study and Productivity, in six packages (Exams papers,
  Exams plan, Study, Tasks and Home, Time, Code), each built and then reviewed by a
  second agent. **The Life and Settings tabs.** A paper being sat is never
  replaced; part-marked papers are not graded; a card's rating can be undone; a Focus
  session on paper is held and asks; exam sessions reach Home, the Calendar and the reviews.
  **A data repair runs by itself** (`quiz-attempts-from-exam-questions`, #149): quiz
  attempts that were really logged exam questions are taken out, only where the ledger
  explains every attempt. The Review queue loads on first use (`page-due`). No server function or migration changed.
  KNOWN LIMITS: no photo on a logged mistake (#269); the layout work is Phase 2.
- Previous release: sw `kos-assistant-2` (27 December 2026, main 321b1a16; immutable
  https://17b139ee.kurenai-os.pages.dev). Branch `feat/sync-and-tools`; smoke281 and smoke282 are new, gate 262:
  **Equal pay on two devices** (invariant 33e): gold, XP and HP merge piece by piece, each
  ledger entry's pay and each named HP loss once, so the same amount earned on two devices
  is two amounts, a missed day costs its HP once and one deed done on both is paid once.
  **The Assistant in every area** (171a): read, add, change and delete, up to 100 records in
  a call with one Undo; the whole plan goes in one call behind one card naming it; a write
  returns every field it saved; an Undo is exact and never takes newer work. Three CS quiz
  questions reworded to stand alone. Two review rounds before release, every finding fixed
  and tested; the merge also ran against random histories of two and three devices. No
  server function or migration changed. Boot JS 5,308,449 B.
  KNOWN LIMITS: within a point or two of 0 or 100 HP, after a lost answer, a merge can end
  that far off; a device that has not heard you studied elsewhere still takes that day's HP.
- Previous release: sw `kos-assistant-1` (26 December 2026, main e98fc0d3; immutable
  https://51f00517.kurenai-os.pages.dev). Branch `feat/assistant-overhaul`; smoke279 and smoke280 are new, gate 260:
  **The Assistant's overhaul** (invariant 171). One chain of models: Claude Haiku 5.5, then
  `gemini-helium`, then `gemini-3.5-flash-lite`, the next asked only when one is busy, over
  its limit or has no key; the model is named under each reply. The user's own Anthropic
  and Gemini keys, kept on the device and out of every backup, sync and log. A routed 11 to
  14 tools a request in place of 128, with a way to the rest; the unchanging part cached.
  Replies stream. Quick thinking for app commands, more for study questions. `ai-chat`
  takes a thinking level (deployed first, v14). One reviewer read the branch: no way for a
  key to leak, and twelve other findings, all fixed and tested. Boot JS 5,296,822 B.
  KNOWN LIMITS: tested on fakes only, never yet with a real key; the token and cost figures
  are estimates; Gemini's daily limit may be taken to end an hour out on a day the clocks change.
- Previous release: sw `kos-ask-1` (26 December 2026, main 1a940883; immutable
  https://7c484c94.kurenai-os.pages.dev). Branch `feat/small-improvements`; smoke272 to smoke278 are new, gate 258:
  **Ask Claude or Gemini** (invariant 170): goals, exams, the week, assignments, topics and
  reports each make one copy for a model the user chooses; its JSON reply comes back as
  changes to tick, made through each record's owner, with Undo for a week. A Creatives
  critique goes out the same way. The app sends nothing. **Six smaller improvements**: What
  counted on a goal; picture picks that follow the account (30a); a Focus session moved to
  another device (33b); Scan pages finding the corners (153); Needs a look in Connections
  (160); the Portfolio at full size, sharing one piece without the photo's place and time
  (156). The Assistant's tools are split by area. Four reviews before release; what they
  found is fixed and tested. KNOWN LIMITS: two devices that each earn exactly the same XP or
  gold between two syncs can lose one of the two (older than this release); a page with a
  dark band to its edges is found without the band; a few photos give no corners; not
  tried against real Google or Todoist, nor the share sheet on a real iPhone or iPad.
- Previous release: sw `kos-spaces-1` (26 December 2026, main 2be20471; immutable
  https://2688489a.kurenai-os.pages.dev). Branches `feat/ja-f3-f6`, `feat/art-a4-a5` and `feat/creative-spaces`, each on
  the last; smoke270 and smoke271 are new, gate 251:
  **Creatives as three spaces** (invariant 156a): Art, Graphic design and Writing behind one
  switch, each with its own desk, colour, days, Path, Practice Log and Portfolio, and the
  new Sketchbook, Toolkit and Prompts; every old address still lands, and Editing has no
  page until it has lessons. **Japanese Stage 1 complete**: F3–F6, 24 lessons (388 words,
  128 kanji, 115 grammar points in the stage), voiced and illustrated. **Art's
  Construction stage complete**: units 4 (Value) and 5 (Colour basics) with their 30
  pictures. Three reviewers read the spaces before release; what they found is fixed and
  tested. KNOWN LIMITS: the three desks share one picture until their own are made; nobody
  has listened to every new voice line; not tried on a real iPad.
- Previous release: sw `kos-bank-1` (24 December 2026, main 5677909a; immutable
  https://046f5b14.kurenai-os.pages.dev). Branch `feat/code-bank-and-ja-f3`; no new suite, gate 249:
  **Code's core bank at its targets** (code-plan §6): 21 katas and nine weekend
  projects for units 7–9, 11 and 12 (100 and 30 in all) and 20 error-decoder
  entries (158). Every answer agrees with .NET; every kata and project step was
  solved from its statement alone by an agent that did not write it, and each
  finding was reproduced before it was fixed. `tools/cs_errors_check.mjs` holds the
  decoder to .NET; `cs_diff` now reads every `code-*.js`. KNOWN LIMITS: the
  units 1–6 interpreter runs three mistakes .NET refuses (CS0127, CS0177, CS0236);
  not tried on a real iPad.
- Previous release: sw `kos-headroom-1` (24 December 2026, main 1028cbff; immutable
  https://12f04dc3.kurenai-os.pages.dev). Branch `feat/boot-headroom`; smoke269 is new, gate 249:
  **179 KB off startup** (5,312,736 to 5,133,497 B, 213 KB under the cap):
  Creatives' pages, the Daily Review sheet (its chip and auto-open stay at
  boot, `reviewchip.js`), the examiner's reports and Mind's drawing kit load on
  first use. KNOWN LIMIT: not tried on a real iPad.
- Previous release: sw `kos-happiness-1` (24 December 2026, main 68dc1093; immutable
  https://10b3da5c.kurenai-os.pages.dev). Branch `feat/mind-x3`; no new suite, gate 248:
  **Mind X3, Happiness**, the first crossing, written by one agent and checked by
  another: six lessons, nine concepts and a checkpoint on what happiness is, how
  it is measured, getting used to things, the experience machine, money, and what
  helps, with Aristotle beside the psychology. The agreed first paths (F, Y1,
  P1, X3) are complete. KNOWN LIMIT: not tried on a real iPad.
- Previous release: sw `kos-ethics-1` (24 December 2026, main 2dee73e0; immutable
  https://187d4f1a.kurenai-os.pages.dev). Branch `feat/code-d4-d6-and-mind`; no new suite, gate 248:
  **Code's deepening modules complete, and Mind's Ethics.** Every part was
  written by one agent and checked by another. Code D4, Software design and
  architecture (12 lessons), D5, Testing in depth (10), and D6, Tooling, Git and
  collaboration (10), with three Rider projects: The Revision Planner,
  re-architected; Test the Lending Library's API (18 planted bugs, a Stryker.NET
  score, a benchmark); Publish a NuGet package. 2,197 of 2,197 programs agree
  with .NET, and `validator_check` passes for every project. Mind P1: 24
  lessons, 36 concepts, 21 dialogues and three checkpoints. Mended on the way:
  the EF Core and web-testing `dotnet add package` commands in T1C and T1F name
  a .NET 10 version (the newest, 11, stops with NU1202); a module in two parts
  fills its row; on Mind's Path the "Opens after" note no longer prints over a
  unit's name.
  KNOWN LIMITS: (1) Not tried on a real iPad. (2) The Testcontainers listing
  was compiled, never run (no Docker here), and its page says so. (3) The GitHub
  Actions workflows, a push to nuget.org and Rider's menu names were checked
  against documentation, not tried; the projects ran on macOS only. (4) Mind X3,
  Happiness, is written on `feat/mind-x3` but not checked, so it is not in.
- Previous release: sw `kos-practice-1` (24 December 2026, main 3f1a19a7; immutable
  https://be2b71c8.kurenai-os.pages.dev). Branch `feat/exam-features-and-creatives`;
  smoke267–268, gate 248, invariants 37, 111d and 130c:
  **question-type mastery, a catch-up plan, updates that download only what
  changed, and Creatives' Writing and Graphic design complete.** Question types
  are read from logged marks and never stored (`KOS.examTypes`,
  `#/exams/<id>/types`): the costliest types, and mixed sets built from them;
  1,824 of 1,977 topic questions are matched to a type by hand or by the
  question they are modelled on, the rest are counted as unplaced. The catch-up
  plan (`KOS.catchup`) spreads a big queue over days, the nearest exam first,
  moves no card's schedule, and pauses the backlog's HP only while reviews are
  done. The service worker copies unchanged files from the last version by
  fingerprint: from `kos-companions-1` to this one, 2.6 MB instead of 41 MB,
  measured in Chrome. Writing 9 and Design 5–8: 15 lessons and five projects.
  Three rounds of independent review; every unit checked by another agent.
  KNOWN LIMITS: (1) Not tried on a real iPad. (2) The design exercises were
  drawn in a browser, not in Figma or Canva; their times are estimates. (3) A
  card deleted on the day it was cleared still counts in that day's catch-up
  share, and the share rises after missed days.
- Previous release: sw `kos-companions-1` (23 December 2026, main 174095b1; immutable
  https://51fa5047.kurenai-os.pages.dev). Branch `feat/overnight-queue-dec23`;
  smoke261–266, gate 246, invariants 127, 130, 141 and 168:
  **every exam's Companion, Mind Y1, and Code's D2 and D3.** Each section was
  written by one agent and checked by another. The Exams Companions are full for
  every paper sat: OCR F201 (15 leaves, 85 question shapes, 397 worked
  variations, 179 practice questions), CS Paper 1 (57, 139, 563, 464), Maths
  Pure for Papers 1 and 2 (62, 160, 603, 477) and Maths Paper 3 (27, 65, 242,
  208); the Companion index gives each unit a full-width card. Mind Y1,
  Learning and memory: 16 lessons and three memory labs. Code D2, Concurrency
  and parallelism: 10 lessons and the Rider project A parallel file indexer;
  D3, Algorithms and problem solving: 16 lessons, a timetable solver and the
  interview ladder, thirty katas. Every C# program was run against .NET.
  Japanese's lessons load on first use (`content-ja`); the Study bar fits an
  upright iPad.
  KNOWN LIMITS: (1) Not tried on a real iPad. (2) D3's large hidden cases were
  timed on a Mac only. (3) The file indexer was built and tested on macOS only.
- Previous release: sw `kos-inksync-1` (22 December 2026, main c699ed93; immutable
  https://c06a26f3.kurenai-os.pages.dev). Branch `fix/ink-sync-loop`; smoke260, gate 240,
  invariant 136: **handwriting sync settles.** The cloud showed 125,000
  uploads to `kos_ink` in six days: Postgres jsonb returns keys in another
  order and records were compared as text, so a notebook's row always looked
  changed, and a sync's own writes asked for the next sync 20 seconds later.
  Records are compared by what they hold, a doc merges field by field (a
  reorder, title or paper reaches the other device), and a sync never starts
  itself again. Tried in Chrome with real timers over a jsonb-ordered fake
  cloud.
  KNOWN LIMITS: (1) Not tried on a real iPad. (2) A doc's own fields beside
  title, paper and meta (`logged`, `item`, `marks`) still do not sync: they are
  written on the doc and `docRow` does not send them.
- Previous release: sw `kos-mind-2` (22 December 2026, main 193ed111; immutable
  https://38090139.kurenai-os.pages.dev). Branch `feat/spaces-mind-creatives`;
  smoke257–259, gate 239, invariants 33, 137, 141 and 168:
  **Mind F2, Writing 4–8 and Design 3–4.** 28 lessons, each unit checked by an
  agent that did not write it (123 faults fixed). Mind: every F1 concept
  reaches all four rungs (`routes` on the concept, the next rung on its card
  and in the Daily 15), and unit F2, Evidence and belief: seven lessons,
  seventeen concepts, six dialogues, its checkpoint and the Bayes box
  (`#/mind/bayes`), every number worked out again by
  `tools/mind_numbers_check.mjs`. Creatives: Writing 4–8 and Design 3–4, 21
  lessons and seven projects, each unit registering from its own file; the
  notes show every colour they name. A Mind checkpoint keeps the ladder's
  bars: a synthesis of at least 20 words before its ticks count, and no Apply
  from a scenario retaken the day it was missed (saved progress stands). Mind's
  explain-backs, judged cases and answers merge whole. Mind's and Creatives'
  lessons load on first use: boot JS 5,248,320 B, from 5,333,961.
  KNOWN LIMITS: (1) Not tried on a real iPad. (2) A few of F2's study details
  were confirmed only from secondary sources (Matthews 2000, Fischhoff 1977,
  Shoda 1990) or not looked up (Klayman and Ha 1987; Gigerenzer, Hoffrage and
  Kleinbölting 1991; Wegener's dates). (3) The Writing Desk's counter includes
  a study's setup text until it is deleted; W5.3b says so. (4) The new units
  have no pictures or badges of their own.
- Previous release: sw `kos-code-25` (22 December 2026, main 7d3a5a7f; immutable
  https://d3919d54.kurenai-os.pages.dev). Branch `feat/code-python`;
  smoke255 and 256, gate 236, invariants 37, 104–106, 110, 89b and 168:
  **Python, AI in .NET and advanced C#.** 105 lessons, each checked by an agent
  that did not write it. The Python path (docs/python-plan.md): PY 29, PA 22
  and PB 28 with capstones CPY, CPA and CPB, in the app on Pyodide
  `py-314.0.8`, an optional download with pandas fetched on first use. T3, AI
  in .NET apps: 12 lessons on a small stand-in library, Semantic search over
  your notes, A tool-calling assistant, and CT3, A RAG study helper. D1,
  Advanced C# and the runtime: 14 lessons with MiniLinq. An in-app capstone's
  brief is readable where the workspace stacks (it was 24px tall at 820px);
  11.8's counter no longer races; 32 more compiler errors in plain words;
  Python and SQL answers push to GitHub; `codegit.js`, `codeproj.js` and
  `fillins.js` left boot. An update installs only its own release's files
  (`ce1917bf`, taken from `feat/phase-6` on its own; the deploy stamps a
  fingerprint of each file into `sw.js`). Boot JS 5,333,961 B. `cs_diff` 12,492 programs,
  `sql_diff` 484, `validator_check` on every project.
  KNOWN LIMITS: (1) CS4007, a span kept across an `await` or `yield` (D1.9),
  shows in the app as an internal runner error, not a compile error; the
  lesson gives the message a real build prints. (2) No live AI service was
  called: the provider calls in PB3.6, PB3.7, PB3.9 and T3 were compared with
  the official documentation, or compiled and run on scripted models. (3) The
  Rider projects were validated on macOS only. (4) The new tracks have no
  badges yet. (5) The Python download was not tried on a real iPad.
- Previous release: sw `kos-qol-21` (22 December 2026, on main; immutable
  https://5eb9e9bd.kurenai-os.pages.dev). Branch `feat/phase-5` (smoke248–254, gate
  234, invariants 34 and 50d): **Phase 5, rules and infrastructure.** A
  backup that could not read the Collection or the files, or was cut short,
  no longer empties them on restore, and the sync after a restore deletes
  from the account only what the restore replaced whole (the read-only
  audit's blocker, and the same when the device links again); the store
  registry drives the backup, its restore and the checkpoints; one
  `kos-state-replaced` event in place of hand-kept refresh lists; one
  `KOS.ui.plural`; a closed dialog gives focus back, in Safari too; cards
  side by side fill their row again; the Reminders badge counts each overdue
  reminder once. New gates: one Chrome launcher that leaves no profile
  behind, z-index, script colours and 16px fields, four content checks, every
  shop item on its surface, every part of the backup there and back. Seven
  working rules in CLAUDE.md and AGENTS.md, and `docs/REVIEW.md`. Boot JS
  5,346,475 B.
- Previous release: sw `kos-qol-20` (21 December 2026; immutable
  https://a57ac8fb.kurenai-os.pages.dev). Branch `feat/help-guide` (smoke247,
  gate 227, invariant 169, Carbon APPROVE): **Phase 4, Help & Guide.** The
  guide is rewritten as ten sections with an entry for every page (62 entries),
  old links kept; 36 marked pictures made by `tools/gen_help_shots.mjs`
  (1.43 MB, loaded as they are read, never in the precache); the Changelog,
  every release in plain words back to October (`js/data/changelog.js`); the
  What's New note, once a version on each device and only on a calm Home; a
  picker for a section's entries on iPad and iPhone; Code's Start here card
  spans its row. README, AGENTS, PROGRESS, ROADMAP, HANDOFF and GUIDE brought
  up to date. Boot JS 5,353,382 B, no growth.
- Previous release: sw `kos-qol-19` (21 December 2026; immutable
  https://4f537911.kurenai-os.pages.dev). Branch `release/qol-19` (smoke233–238,
  240–242, 245 and 246, gate 226): **Phase 3 complete.** Neon's W3/W9 Waves
  3–12 with 13 absorbed (`neon/w3w9-12`, `115cf14c`, Carbon APPROVE): the
  layout, touch, contrast and wording findings on Exams, ink and Files (3),
  Home and Reports (4), Code (5), Japanese and Mind (6), Creatives, Money
  and Goals (7, 9), Productivity (8), the Collection (10), the Governor,
  Achievements, Shop and Assistant (11) and the shared CSS (12); smoke119 at
  0 collisions, smoke230 at 9 keys / 64 controls. From Claude: the held list
  (Sign in from the Assistant's own pages, signed-out Activity shows each
  outcome, Find new says when AniList is not connected, Manage lists leaves
  AniList's lists alone, the section strip scrolls with arrows at any
  width); Home's tab title; Code retrieval cards added after their skill was
  proven are scheduled, so 1.1, 1.8 and 2.1 can earn their fourth check; the
  strip's arrows honour reduced motion; one gold glyph (◆) everywhere; the
  picture drawer's Rotate pictures are no longer buttons.
- Previous release: sw `kos-qol-18` (17 December 2026; immutable
  https://44300099.kurenai-os.pages.dev). Branch `release/qol-18` (smoke244,
  gate 215): Neon's W3/W9 Waves 1–2 (`neon/w3w9-2`, Carbon APPROVE) plus
  the items held for Claude — the phone ▾ sheet offers a page's own tabs
  (Money's six views, Goals' tabs) and the title names the tab; the
  sheets close past 700px and keep group captions; a header menu survives
  a redraw and an open page menu holds a background one; the iPad overlay
  rail closes on Escape or a tap; a Back button in the installed app; the
  bell's Mark all comes last with Undo; the review chip names the review
  and its Skip can be undone; the tab title names the page; the sync dot
  shows signed out and offline; arrow keys on tab strips; Seasonal,
  Mangaka and Katas light their own rail item; Code and Creatives
  sub-pages keep their titles on iPhone; an event may end after midnight;
  a writing sprint counts its own words; Ask first pauses any Assistant
  tool.
- Before that: sw `kos-qol-17` (13 December 2026; immutable
  https://f2a44870.kurenai-os.pages.dev). Branch `release/qol-17` (smoke212 and 229, gate 211):
  N4b (`neon/phase3-wave4-n4b`, `473d14c8`) merged with Carbon's fixes —
  its 25 P3s and MG-47, closing `audit/2026-12` at 246 / 246; SY-32's
  Shift plan lets go of its `KOS.changes` listener on close
  (`KOS.changes.on` returns an unsubscriber); AA-37 every Assistant tool
  has its own blurb; a Reports tile's chip keeps wrapping inside it;
  Global Search no longer lists Katas, Daily 20 or Weekend steps; the
  Projects page shows the next four to open when none is ready; and a
  FINISHED weekend project opens on its completion (a congratulation, four
  figures, areas to improve, the code to download, feedback by copy and
  paste with Claude or Gemini), its page's two columns lining up.
- Before that: sw `kos-qol-16` (12 December 2026; immutable
  https://19b475ac.kurenai-os.pages.dev). Branch `fix/code-step-help` (smoke228, gate 209): a
  weekend step passed after its answer was opened now counts (before, its
  pass recorded nothing and the project could never finish — the café
  till's step 3), proving none of its skills; the café till's step 3 rule
  takes any constant; and the editor's status bar says "Live help off"
  when the full runtime is not on the device, its button opening the
  runtime dialog in live help's own words (nothing downloads unasked).
- Before that: sw `kos-qol-15` (12 December 2026; immutable
  https://0e18e4b1.kurenai-os.pages.dev). Branch `fix/code-desk-12`: the Code desk fixes (a
  finished lesson keeps its retrieval tick and a lost one is restored,
  early units' retrieval comes back sooner, Do another Daily 20, a
  capstone lights only once its stage is finished, the Projects card in
  row two with a weekend state and the Retrieval due card showing the
  next two; smoke225); PREREQUISITE LOCKS across Code, Japanese, Mind and
  Creatives (invariant 2 rewritten: the A-levels never lock; a unit opens
  once the one before is finished — lessons and work, never a review —
  and anything begun stays open; `KOS.studyLock`, smoke226–227); and
  SKILL-GATED weekend projects: 14 new mid-unit projects (three a unit
  for units 1–6 and Bridge B, the seven end-of-unit ids unchanged), each
  opening when its skills are covered, and the Projects page's Ready now
  row (smoke224). 8,200 programs agree with .NET; gate 208.
- Before that: sw `kos-qol-14` (11 December 2026; immutable
  https://81cf3c11.kurenai-os.pages.dev). The December audit's final batch and Code's practice
  banks together (branch `fix/2026-12-final`). The final batch
  (smoke216–219): final/a's study fixes (ST-45, 46, 48, 53, 54, 55, HR-35;
  ST-49 and CM-30 verified), final/b's Money, Japanese, Mind and Code fixes
  (MG-45, 59, 66, JM-48, MI-23, MI-90, CO-41, 42, 47), final/c's integrity,
  storage and Collection fixes (DI-31, 32, AP-24, AA-32, 33, 34, 39, 90,
  CL-50), focus kept on in-place redraws (AX-48; AG-34 and CR-41 with it),
  the July themes' refund as a consent repair (SC-90), the phone title bar
  on Reports (SH-47), and the fixes asked for on 11 December (the Code
  desk's unit bar and Daily 20 button, Quiz best as a percent, Prove it
  now, Focus's idle review, Reports' chips). Code (smoke221–224): every one
  of the 259 skills is provable (eight new practice items) and has a
  retrieval card (76 new, `code-cards.js`); Code retrieval due shows in
  `#/review`'s by-kind strip and in Today and the morning Daily Review;
  the Daily 20 draws first from its own bank (101 tasks, units 1–6 and
  Bridge B), the Katas page from a katas bank (49), and Weekend projects
  (seven, one a unit, four steps each, paid once when the last step passes)
  get their own pages; Rider projects and capstones far ahead of the
  current unit fold behind "Show N later projects". cs_diff now runs every
  predict card. Boot JS 5,368,880 → 5,342,357 B: Code's boot index rows are
  compact value rows and every bank loads with `content-code`. N4b
  (`neon/phase3-wave4-n4b`) is not in it and keeps smoke212.
- Previous release: sw `kos-qol-13` (10 December 2026, on main; immutable
  https://2f33791a.kurenai-os.pages.dev). A hotfix for the handwriting page on an iPad, asked for
  the same evening (branch `fix/ink-toolbar`, smoke220): the ink toolbar is
  one row again (N2 had let it wrap to two), its ink and paper pickers
  showing their swatch and ▾ only at an iPad's page column; the gap above
  the toolbar matches the rows above it (an empty pager row and the sticky
  padding had doubled it); a selection's chips, the Text tool's box and its
  format bar are kept inside the page at its foot and right edge; a pasted
  picture and a new table land on the page on screen, at the top of what
  shows of it, never under the last ink at a page's foot; and the held
  "updates · Refresh" chip rides the app header on a topic page instead of
  floating over the tab row (SY-29's placement, smoke213 J). The final
  batch planned as qol-13 ships as `kos-qol-14`.
- Previous release: sw `kos-qol-12` (10 December 2026, on main; immutable
  https://93a71021.kurenai-os.pages.dev). The December audit's Phase 3 Wave 2 (C2) and
  Neon's Wave 2 (N2), Wave 3a (N3a) and Wave 4a (N4a) together. C2 (smoke213–215):
  sync and study (the `#/tasks` route, the views' declared reads, the review
  log's card count, hidden Pacing rows left out of every reader, the exam
  plan inside its hours, the cloud merge's re-key taking every reference
  with it, provider pulls reaching open pages, the service worker's
  navigation and checkpoints stored in chunks), Money and Goals (pots and
  their goals, Confirm all, rule categories, the Imports page, bulk
  Set category, statement signs, paydays, budget goals, a month without
  entries; a finished Daily 15 is now a synced day for its goal), and
  Japanese, Mind, Code and the backup (checkpoint exits, the review queue,
  card runs, the runtime's slow boot, empty side stores in the backup,
  the Error Log everywhere, and every listener, timer and wake lock a page
  starts ending with it). Two VN fixes: Route master and the route counts
  read a legacy `{name, done: true}` route as cleared. Files' Share of a
  written-on file asks for the share sheet. Boot JS 5,368,484 B.
- Previous release: sw `kos-qol-11` (9 December 2026, on main; immutable
  https://15f74b35.kurenai-os.pages.dev). The topic page's folded Inspector, stacked under the page below
  1080px (iPad portrait), is a horizontal row again instead of the side
  spine set on its end; its arrows point down and up there.
- Before it: sw `kos-qol-10` (9 December 2026, `feat/figures-everywhere`;
  immutable https://c71b8629.kurenai-os.pages.dev). Figures everywhere (invariant 89c): every worked
  example, exam question, quiz item, Companion variation and practice-paper
  question that points at a graph, table, diagram or code now carries it,
  and every question that asks for a sketch or drawing shows what a
  full-marks drawing looks like after Reveal (`msFig`, a worked step's
  `fig`, a Companion step's 4th element). The figure engine gained the
  diagram kinds (circuits with routed wires and junction dots, trees,
  node/edge graphs, FSMs, class and E-R diagrams, bars, box plots) in
  `js/core/figdiagram.js`, loaded with ink-ui; "Draw on the figure" puts a
  figure under the pen. About 1,600 figures across Maths, CS and IT,
  including 46 added for questions whose type normally has one (pulleys,
  slopes, rods, sectors, circles, scatter graphs, histograms, Venn and tree
  diagrams, BSTs, class diagrams). Question figures never print the answer
  (M7.2's gradients, MapReduce, map/filter/fold, the opcode split and RLE
  runs moved to the scheme). Printed papers draw figures in paper ink and
  give the scheme's drawing a full-width row; the AQA scheme's Q column no
  longer doubles the number ("808.1"). Uncaptioned figures are named by
  their labels for screen readers. `tools/fig_lint.mjs` (10,245 questions,
  0 problems; a picture noun needs a picture, not a table) and
  `tools/fig_shot.mjs`; smoke208. Keys, marks and step counts unchanged
  (structural signature identical).
- Before it: sw `kos-qol-9` (5 December 2026, `feat/vn-routes-chapters`
  on top of Phase 3 Wave 1 merged into main; immutable
  https://babb1d82.kurenai-os.pages.dev), the
  last before development pauses until Thursday. Wave 1 of the December
  audit's Phase 3, both branches approved by Carbon with no blockers: C1
  (`fix/2026-12-wave1-c1`, smoke205) fixes 21 findings — badges skip Undone
  entries (AG-32); Route master counts routes only, with the consent repair
  `route-master-units` (AG-36); goals and Wishlist links follow a title's
  `syncId` (GO-29, CL-90, GO-38); a first link keeps this device's Pacing
  and Daily Review times (DI-29); orphan question schedules are neither
  counted nor capped (DI-30); cold lab routes and the boot bell
  (CARBON-SWEEP2-1, -4); Money import and edit fixes (MG-51, MG-57, MG-60,
  CARBON-2-1); exam-goal restart, Restart keeping recorded weeks, an owned
  item's gold goal (GO-30, GO-31, CARBON-4-pre-7); one answer per Japanese
  exercise (JM-40, JM-41, JM-51); a Mind card run paid as one resumable
  entry (MI-20, MI-22). N1 (`neon/phase3-wave1-n1`, smoke206) fixes 9 —
  EX-54, EX-59, EX-63, ST-44, MI-27, CO-43, EX-52, CARBON-4-pre-1, AG-39 (192
  px badge copies). Then the VN Routes & Chapters overhaul (Neon's design,
  smoke207): Episodic / In-game chapter styles, chapter badges and counting
  on from the last numbered chapter, routes as records (status, ending,
  hours, score, dates, art, notes) with their own tab and reorder, and the
  路 Routes map (a branching chart, a metro line at 860px and below).
  Invariant 10 gains the route and chapter contract. Boot JS 5,367,368 B
  (21.9 KB under kos-qol-8). Gate 189. No server change.
- Before it: sw `kos-qol-8` (5 December 2026, Neon's
  `neon/moved-cards-cleanup-1` merged into main; immutable https://c348bd41.kurenai-os.pages.dev),
  the last before the repo freezes for the December mocks. CM-33 (Neon,
  user-authorised, Carbon APPROVE `bf2c8c61`): the 250 Maths flashcards
  that moved to exam questions are pruned from the decks with their
  schedule keys pinned, 222 generic exam stand-ins removed and 28 authored
  Edexcel questions with full mark schemes kept (lazy
  `js/data/content/maths-moved-exam.js`), 0 key shifts across all 89 Maths
  leaves; boot 1.9 KB smaller (smoke204 A–F). CARBON-4-1: logging a
  self-mark on a Topic's Exam questions tab no longer redraws the page (it
  closed the mark scheme, lost Shuffle and left Log self-mark live for a
  second, paid log); the inspector's two counts move in place, the exam
  engine keeps the log before telling the page and keeps a shuffled order,
  and a redraw never hands focus to a hidden or disabled control
  (smoke204 G). Gate 186. No server change.
- Before it: sw `kos-qol-7` (4 December 2026, four branches merged
  into main; immutable https://9b79591a.kurenai-os.pages.dev): the December audit's Batch 3 fixes,
  each signed off by Gemini 4 Carbon. CC-29 / CM-31 (P0): since
  `kos-integrity-12` a real (lazy) boot never derived the worked cards'
  exam items (1,286 of 2,301 missing, every F201 leaf among them); the
  content files skip lazy-index's stand-ins again, and the automatic repair
  `exam-keys-full-layout` (`js/core/repair-examkeys.js`, invariant 111c)
  moves answers given in the window to their question from the layout
  `KOS.content.extend` records, two-phase, settling, and never fetching
  under Save-Data (smoke142 M, smoke202 I–J). MG-61 (P0): Replace only for
  a covering statement; the preview reads it against what stays and the
  same bank entries take over their old ones in place with their category,
  note, tags and recurring link; Undo restores them (smoke149 M, smoke161
  E). MG-90: the consent repair for the statement imported twice, its card
  on Money's Overview and Transactions too (smoke149 N). Neon's
  `neon/mock-content-fixes-1` (user-authorised): CM-32, CM-34, CC-35, CC-30
  (F201's 17 six- and nine-mark answers marked by level, the Notes without
  point chips), CM-29, CARBON-3-1 and the CM-33 moved-card clean-up, with
  0 key shifts (smoke203). Gate 185. No server change.
- Before it: sw `kos-qol-6` (29 November 2026, `release/kos-qol-6`
  into main `548c81d7`; immutable https://de7f005c.kurenai-os.pages.dev): mock-revision polish and the
  Carbon-verified fixes. Neon's `neon/mock-study-polish-1` (user-authorised,
  T1–T9b): the exam-question engine and the quiz's score screen moved to the
  lazy `quiz-extra` bundle (boot 5.12 MB, invariant 168); "See your score →"
  opens a full summary (score, best, every miss with its explanation, Log
  mistake, Retry / Retry missed / Shuffle / Review); flashcard spacing and a
  "New only (N)" filter; sub-part line breaks and rich worked examples; 172
  several-step Maths cards moved to their topic's exam questions with their
  schedules, 12 CS/Maths cards removed and 19 Code error-code cards replaced
  in place, every other schedule key unchanged (checked against `0c93408a`:
  no shift, no duplicate); keyboard Next in Due's questions, Notes paging
  with [ and ], Exams › Questions logging in place. With them
  `fix/2026-12-small` (GO-28, ST-47/EX-57/AP-22, CARBON-1-1, MI-91) and two
  Carbon P1s: CARBON-1-3, a card's schedule (`srs`, Code's cards) merges
  whole by the later review; CARBON-SWEEP2-5, the personal deck loads the
  answer pad and Write falls back to Think without it. Gate 184 (smoke202
  H). No server change.
- Before it: sw `kos-qol-5` (27 November 2026, `release/kos-qol-5`
  into main `b115a85a`; immutable https://7a10f634.kurenai-os.pages.dev):
  the December audit's Batch 1 hotfixes, verified by Gemini 4 Carbon.
  SY-38 (P0) and DI-33: a pull or another tab that re-keys a record an
  editor holds no longer makes Save overwrite the other device's record
  (renames carried from the merge, rows followed by their creation stamps,
  each live object taken once; invariant 33d; smoke196 G2, G3). SY-33: Mind
  card reviews no longer throw on a card reviewed before (smoke201 E).
  AP-21 (with ST-52, ST-51): `lazy-index.js` runs below the content
  templates, so the curriculum's stand-ins exist from the first moment and
  due counts are right at boot, under Save-Data too (invariant 168;
  smoke142 A). Gate 183. No server change.
- Before it: sw `kos-qol-4` (26 November 2026, `integrate/qol-6`
  into main `51befd87`; immutable https://6e0fa0f7.kurenai-os.pages.dev):
  Neon's four branches, user-authorised, merged and reviewed together.
  The Study clean-up (`KOS.content.rich` for cards, quizzes and mark
  schemes; wide trace tables; 504 duplicate cards, quiz and exam items
  removed with every remaining schedule key kept). Your customisations
  (Home's hero, four habits and three reminders; Pacing rows hidden, moved,
  reordered and given a weekday, the two-step Shift with its preview;
  Routines' and the Daily Review's times per weekday; the Universal Error
  Log, `#/errorlog`, with capture from quizzes, exam questions, papers,
  Ink, Code and Japanese). UX polish (the hero's By condition rows, the
  iPad scroll jolt, Mind's cards on `KOS.flashcards.session`). 1E (Neon's
  batch 6, 16 tickets, `#/mind/cards` among them). Boot 5,389,075 bytes
  (Pacing's shift and row edits and the Error Log hub's methods load with
  their pages). Gate 183. No server change.
- Before it: sw `kos-qol-3` (21 November 2026, `feat/qol-1a` into
  main `0a2d6982`; immutable https://ccdf9562.kurenai-os.pages.dev): the QoL
  review's 1F (speed) and 1D (Neon's batch 5). 1F: boot 7.76 → 5.11 MB — the
  labs, examiner's notes, the Assistant's tools and page, the topic page,
  Reports, the exams pages, the vaults and Wishlist planner, the ink layer
  (`ink-ui`), Pacing, Goals, Routines, the Calendar, Reminders, the Badge
  Wall and Japanese's writing square load on first use, each leaving a boot
  part (invariant 168); 192 px badge art; boot timings in Settings ›
  Storage; Home lit on Reports, the picked tab revealed, unknown event
  types repaired. 1D: Neon's 39 tickets in five rounds (REPORT-5, no note).
  No server change.
- Before it: sw `kos-qol-2` (20 November 2026, `feat/qol-1a` into
  main; immutable https://b9bd31c8.kurenai-os.pages.dev): the QoL review's 1C (the
  user's own requests) and Neon's batches 3 and 4. 1C: routines inside
  routines; Shift the plan by N weeks, the plan inside a lesson's calendar
  block, the Class days fix; folders for loose notes on Files; ink — Paste,
  the lasso across pages (and "Copy this part of the picture"), rich text
  and ruled tables, Copy as TeX checked by KaTeX, the colour menu ticking
  its pick; Code's live errors and suggestions as you type, from Roslyn in
  the full runtime (`csw-1.2`, `Runner.Assist`); the Collection's watch
  link and the title's own pages, shown as the service's icon (CC0 Simple
  Icons, a monogram, or your own picture). The Steam link's sign-in tab now
  comes back into the app (`steam-auth` answers with a 303 to
  `/?steam=<code>`; redeployed after the app as version 9). Neon's batches: a
  missed goal's Restart and Archive, the Money Year view's in and out,
  Creatives' thumbnails and loose ends, Practise again on a passed lesson,
  Tomorrow on an overdue reminder, the showcase put in order by dragging,
  a lesson's session back to its lesson and a checkpoint that asks before
  it is left, Undo on a deleted subtask. Boot: Settings' Storage and
  Connections, the Matrix, the notification feed and the IT desk load on
  first use (budget 7.77 MB). Gate 179.
- Before it: sw `kos-qol-1` (20 November 2026, `feat/qol-1a` into
  main; immutable https://1a3b6623.kurenai-os.pages.dev): the QoL review's batches 1A and 1B,
  with Neon's batches 1 and 2. 1A: Due today measured per subject and by
  time on a plan row; review counts from the review log; the Writing Desk
  draft kept on close; the toast queue with stacked Undo and ⌘Z; a cloud
  pull taken in place (no stale copies); random ids for assignments,
  reminders, lists, steps and events, the Assistant's tools taking either;
  one "what changed" report after a restore or a first link, with
  "Download a copy of this device first"; Money's typed entry matched to
  its statement row, and the Bookkeeper counting distinct entries. 1B: F201
  practice papers 2 and 3; Maths' seven thin Pure leaves deepened; CS's
  thin leaves and quiz top-ups; the flashcard pass with its checker
  (`tools/card_lint.mjs`); one shape for exam source labels; worked totals,
  tariff counts and "Q5 of 17". Boot: the sample account, Creatives' pages
  and Data load on first use (budget 7.78 MB). The server-function
  clean-ups (EF-01 to EF-08) were deployed the same day: `ai-chat` v13,
  `runner` v11, `github-token` v7, `ext-token` v3, `vndb-ulist` v6,
  `steam-auth` v8, `steam-owned-games` v7, `igdb-search` v7. Gate 179
  (180–197).
- Before it: sw `kos-integrity-23` (19 November 2026,
  `feat/w1w7-rest` into main; immutable https://62721e6a.kurenai-os.pages.dev;
  the `runner` Edge Function deployed as version 10 the same day): the rest
  of the quality audit's W1 (a restore replaces handwriting and files, one
  file size, Storage measures every database) and every W7 finding with no
  design — Goals judge only what happened while they existed; search finds
  pages, Code, Creatives and the Wall and ranks titles first; Home, Reports
  and the Wall (heat grid hours, one time classifier, no empty reports,
  sessions' own awards, earned/complete badges); the study spaces' fixes
  (Code, Creatives, Japanese, Mind, the study pages); Collection, Money and
  Productivity (the Books rail by lens, Hide amounts everywhere, an
  unchanged re-import, Money's In and This view, Today holds overdue
  reminders, kept-late routines, a notice opens its record); then the
  spaces join the OS — Japanese and Mind in Reports and Goals, a
  Creatives-project goal, each space's day and Money's next bill in the day
  model and on Home, the Assistant's Japanese tools — and Study hours counts
  study only. Boot went down: the routine player, the report share card and
  Card stats load on first use (budget 7.89 MB). Gate 177 (180–195).
- Before it: sw `kos-exams-4` (18 November 2026, `feat/exams-audit`
  into main): the Exams & Papers audit (docs/exams-audit-2026-11-18.md) —
  papers on A4 sheets the same on screen and in print (questions flowing,
  answer lines carried over, a footer on every page, white paper), Print
  as the paper, the paper and its scheme, or the scheme, never the app;
  OCR's F201 SAM in the past-paper index, OCR file names matched (the
  annotated SAM as its scheme); past papers in each exam's Papers section
  with Sit, Print, Scheme and Log marks, and a PDF attached to an exam
  usable as a past paper; one paper count; Log a result's grade as the
  subject's scale, a plain prediction line, and results for topic and
  retrieval tests; attempts edited and deleted (with Undo) from Review;
  Edit, Archive and Delete on every exam and an Archived list; the viewer
  finding OCR's questions and asking "Which page is…?" for any it cannot,
  remembered per paper; Exams settings, Results, Load and Today tidied;
  the hub's Library tab named Practice. With W8: readiness, the boot's
  exam pass and badge measuring computed once per change (smoke186),
  hub.js split by surface (AP-09), and nine page bundles on first use
  (boot 8.78 → 7.87 MB). Gate 169.
  Before it sw `kos-exams-3` (18 November 2026, main): Maths' mark
  codes (CM-15: DM1, dA1, dB1, M1d, M1dd and A1ft read by the tally, the
  Companion and exam questions; a worked answer's Answer line no longer
  read as marks); every assessment tier right on the new exam pages (a
  retrieval quiz's five sections and quiz card, a topic test without
  timed-practice cells, the assessment's Files, Notes and preparation
  checklist back); the old Readiness, Season and Companion guide pages
  removed; the assessment editor's required fields marked, each paper
  named once, IT graded Distinction, Merit or Pass; W8's SH-31, SH-42,
  EX-16 (Files' Show more) and AP-11's Habits CSS.
  Before it sw `kos-exams-2` (18 November 2026, `feat/exams-rework`
  fast-forwarded into main): Exams & Papers reworked around one exam, from
  design turns 45–47 — All exams; an exam's eight sections (Today, Plan,
  Topics, Revise, Questions, Papers, Review, On the day) with an iPad strip
  and sheet and a phone list; scope from a pasted list; Revise's paged
  chapters and the timed card drill; Questions one at a time through the
  study engine; papers sat full screen with a pad under every part and
  marked beside the answer (levels by level); Review with the estimated
  grade, marks lost by topic, command word and objective, minutes per mark
  and pacing; Get and Add feedback (nothing sent, a reply validated before
  storing) and targets. Typical grade boundaries for AQA 7517 (AQA's June
  2025 and 2026 tables) and Edexcel 9MA0 (Pearson's June 2026 document),
  AO1–AO3 for both in Exam essentials. The engine and pages load on first
  use (`exams-pages`); smoke185, invariant 130b.
  Before it sw `kos-integrity-22` (18 November 2026,
  `release/integrity-22`: `feat/exams-fixes`, `feat/exams-p1-guide` and
  `feat/exams-sync` merged into main): the exam fixes with no design
  (CC-25 one point a mark, dM/ddM read everywhere, CM-21, EX-29, EX-40
  start-by in days with "Start now", EX-47 "needs:", EX-42 the reload
  notice), Exam essentials for each December mock first in the guide
  (`js/data/exam-essentials.js`), CS Paper 1's partial full Companion for
  the PPE's seven topics with guides that read several papers
  (`KOS.examDeep.papersFor`), and recorded attempts replicating to
  `kos_attempts` (migration `20261118000001`, applied); smoke183, 184.
  Before it sw `kos-integrity-21` (18 November 2026,
  `release/integrity-21`: `feat/exams-engine` and `feat/exam-cap-ink`
  merged into main): the headless half of the Exams & Papers rework
  (`docs/exams-rework-plan.md`) — recorded attempts (`KOS.attempts`,
  IndexedDB `kurenai-os-attempts`, invariant 130a: events per part, timing
  figures on the device), the review pack for Claude or Gemini and its
  tolerant JSON reader (`KOS.reviewPack`), the timed paper recording with
  EX-32 fixed; authored, board-faithful papers (invariant 127): OCR F201
  practice paper 1 on the SAM's blueprint (1 h 30, 60 marks; the F201
  preset is now 90 minutes), the CS pre-public exam paper 1 (2 h 30, 100
  marks) and the Maths Pure mock paper 1 (2 h, 100 marks), with their own
  presets; the run-up — no interval over a third of the days to a near
  exam (invariant 111a); ink travels with every downloaded or shared file
  (invariant 151); CLAUDE.md 46 KB with the invariants in
  `docs/invariants/`; the gate's tail batch; smoke180–182.
  Before it sw `kos-integrity-20` (17 November 2026): the welcome
  looks after DOMContentLoaded, once `js/env.local.js` and the sync library
  (both `defer`) are in — on production its first look, made before them,
  read cloud sync as not configured and gave up, so it was never seen — and
  opens `persist`, so a page change never closes it; smoke164 H. Sw `kos-integrity-18` and `-19` the same day were the first
  two halves of that fix.
  Before it sw `kos-integrity-17` (17 November 2026,
  `release/integrity-17`: `fix/it-notes-flat`, `feat/w4-pages`,
  `feat/w2-held` and `feat/w7-first-open` (with `feat/w7-home`) merged into
  main): IT notes with no block inside a callout (a callout holds text,
  its table or list beside it, as in CS; the validator refuses the shape),
  W4's Money pages from design turn 39 (smoke161), held updates from turn
  36 (smoke162), Home reading every study space with the Wardrobe, Edit
  your seat at 1:1 and Focus minimised from turn 40 (smoke163), and the
  first open from turn 41 (smoke164); the boot budget 8.85 MB.
  Before it sw `kos-integrity-16` (17 November 2026, `fix/it-lazy-pages`,
  `feat/w1-di09` and `feat/w4-import` merged into main): the F201 notes
  draw on every page again (29 callouts had one block as their body, so 15
  pages threw and "Next page" stopped; the renderer now takes one block as
  that block and the validator refuses the shape; smoke160), a lesson no
  longer waits for another subject's download (lazy bundles run in their own
  order, preloaded together, and the warm-up steps aside while a page
  waits); the backup file written and read in pieces (DI-09, smoke150); and
  W4's import engine (MG-02…MG-08, MG-24; smoke149): Santander's exports
  read, merchants and learned payee rules, a statement's row as the
  recurring payment it pays, imports on record with Undo and Replace in the
  engine, the app's own export read back without loss — the Money pages
  from design turn 39 are still to come.
  Before it sw `kos-integrity-15` (16 November 2026): an exam
  question written in OCR's style says "OCR-style", never "modelled on" a
  paper that does not exist. Before it sw `kos-integrity-14` (16 November 2026,
  `feat/519-it-notes`, main fast-forwarded to it): roadmap 5.19 item 1 for
  F201 — all fifteen leaves of IT's Big data and machine learning rewritten
  from the OCR specification and its SAM (`it-f201a/b/c.js`, smoke156): paged
  notes, 34 figures, 92 OCR-style worked answers with a levels-of-response
  one per leaf, fill-in tables, quick-recall flashcards and quizzes with no
  length tell. F206 waits until January 2027.
  Before it sw `kos-integrity-13` (16 November 2026,
  `feat/519-review`, main fast-forwarded to it): roadmap 5.19 item 4 —
  quiz and exam questions on the review schedule, graded from their marks
  and capped per subject a day, beside cards and redo items on Due today;
  a quiz's history weakest first and an exam question's marks over time;
  an unmarked iPad attempt carried on; the subject desk's review strip;
  78 several-step Maths cards moved to exam questions with their schedules
  (invariants 111c and 132, smoke155) — and the IT desk in the shared
  order with its current unit beside the course units and no Resources
  card (26f). Roadmap 5.21, a flashcard quality pass, is on the backlog.
  Before it sw `kos-integrity-12` (16 November 2026, `feat/w2-lazy`
  and `feat/w1-rc6` merged into main): loading on first use (W2 AP-01
  stage 1, invariant 168, smoke142 — the notes, banks, past-paper index,
  Companions and Code's lessons load when a page first needs them: 8.4 MB
  of 17.0 MB at boot; splitting the page modules, stage 2, is left for
  later) and W1's RC6, Todoist and Google bookkeeping (invariants 33a,
  157, 158, 160; smoke143): the account's document taken in before a
  provider is read and sent before the lease is given up, a twin linked
  one to one and never imported, two reminders on one task folded after a
  verified checkpoint with every field kept, a full read that only adds,
  a repeat Todoist owns closed there with its date read back, every
  stored id re-keyed, "not found" unlinking, a different account clearing
  links, the list as a three-way field, a move out of a linked list only
  unlinking (the task is left in Todoist and never imported as a second
  reminder), refused commands named, a queued deletion skipped on import.
  Not yet tried against a live Todoist or Google account.
  Before it sw `kos-integrity-11` (16 November 2026,
  `feat/519-figures`, main fast-forwarded to it): roadmap 5.19 items 2–3
  and the rest of W5. Figures on the notes' worked examples and variations
  across Maths, CS and the CS Paper 2 Companion, and parts to fill in that
  the app marks — trace tables, tables to complete, SQL run on each
  question's own database, circuits, predict-then-Run C#, labs in the notes
  (invariant 89b, smoke153, `tools/fill_check.mjs`); IT units done at
  school archived and F201 the current unit (26f, smoke154); W5's Try on for
  every kind with the Stage as the fitting room, owned sheets, the
  Wardrobe's pictures, the repainted first sixteen cosmetics, a locked lab
  sold where it is, the Shrine card's finish, frame bleed kept clear, no
  seal in the header and the Assistant's dark emblem (smoke151 K–Q, 152).
  Before it sw `kos-integrity-10` (16 November 2026,
  `feat/w5-shop`, main fast-forwarded to it): W5's shop and cosmetics —
  every recolour theme retired and refunded once (`theme-refund`), Buy
  behind a confirm, the worn seal beside the brand mark and on the share
  card, the share card's Washi, Foil and Film finishes with a Finish row,
  pen sets that colour only the strokes written with them (a stroke's
  `ps`), painted frames sized by their measured openings with previews
  that never inherit the worn frame, the CSS frames retired, absolute
  shelf-skin URLs and the twelve avatars as discs (smoke151).
  Before it sw `kos-integrity-9` (16 November 2026,
  `feat/w6-content`, main fast-forwarded to it): W6's second batch —
  the Maths spec typeset from the Edexcel PDF (`tools/maths_spec.py`),
  quiz options with no length tell (`tools/quiz_bias.mjs`, smoke138 H),
  CS and Maths duplicates and misfiled items removed with every schedule
  key kept, explanations written out, honest generators, the tally with
  its scheme lines, exact predicted papers, stale forks named (CM-04),
  Japanese, Mind and Code fixes, and Seasonal's "N behind" (smoke148).
  Before it sw `kos-integrity-8` (16 November 2026,
  `feat/w2-opus`, main fast-forwarded to it): the Focus page owning a
  session's set-up (invariant 4e, smoke144: About to Study with no timer of
  its own); the Assistant's Undo on its action cards and a thread that opens
  at the newest message (smoke145); W2's smaller items with the iPhone's
  screen going off (smoke146); W1's remaining P2/P3s, Reports and pot
  pictures in the backup (smoke147).
  Before it sw `kos-integrity-7` (14 November 2026,
  `feat/w1-integrity`, main fast-forwarded to it): the quality programme's
  batch after RC5 — W2's redraw policy, change bus and view lifecycle
  (invariants 164–166, smoke139) and sessions in progress (167, smoke140);
  the side stores' sync status and pull overlap (36d, smoke141); RC4's store
  registry, Reset everything and checkpoints with Restore (smoke134); W7's
  honest numbers with GO-02 (Collection goals by their own period; the
  `goal-getter-whole-vault` repair takes back Goal getter tiers the old rule
  paid) and GO-23 (topic colours from evidence; smoke136); W3's floors
  (smoke137); W6's quiz shuffle and self-marking by mark codes (smoke138);
  Edit seat keeping other devices' choices and the afternoon review's flood.
  Before it sw `kos-integrity-6` (13 November 2026,
  `feat/w1-integrity`, main fast-forwarded to it): the quality programme's
  RC5 — two tabs and the state document's storage (invariant 33c), a cloud
  document landing in one step (33d), the profile pictures and mined
  Japanese lines out of the synced document (invariants 7, 115, 150; the
  picture move is an automatic repair after the first good sync), first
  sign-in keeping the device's data (34), the Todoist/Google lease and
  bookkeeping (157, 160), with the 26 findings of its review fixed
  (smoke133–135); record in [`docs/HANDOFF-W1-RC5.md`](docs/HANDOFF-W1-RC5.md).
  Before it sw `kos-integrity-5` (9 November 2026): rewards with
  receipts (RC21; smoke130–132) — the Daily goal sealed by evidence, Undo
  on ticks, routine top-ups, Mind checkpoints and Japanese lessons paying
  only on a pass, Creatives projects only with work attached. Before it sw
  `kos-integrity-4` (9 November 2026): the one-off
  saved-reports rebuild after DI-27 (a consent repair, not yet run), report
  and snapshot revisions that win the merge, and pinned repair checkpoints
  (smoke129). Before it sw `kos-integrity-3` (9 November 2026): three W1 fixes —
  streak-milestone gold pays once per run (HR-16, smoke128), an invalid IT
  mark writes nothing and clearing one asks first (ST-26, smoke58), and
  Focus's "General study — no link" stays unlinked through About to Study,
  whose "Just start" starts exactly the Focus page's choice (PR-03,
  smoke104). Before it sw `kos-integrity-2` (9 November 2026): the DI-27
  journal scrub also removes the flips that lasted days (any status or
  progress step to or from the anime's value, only among events before the
  fix), approved by the user after the live run. Before it sw
  `kos-integrity-1` (9 November 2026,
  `feat/w1-integrity`, on `feat/w0-safety-net`): the quality programme's
  W0 safety net and the first W1 pass — verified backups and safe repairs
  (`KOS.backup`, `KOS.repairs`), Import backup asking first, the P0s
  (JM-06, ST-25, MG-01/MG-23, SY-18), activity not any event (HR-31,
  CL-45), and the DI-27 clean-up as a consent repair, run once after the
  deploy on the reconciliation the user approved; smoke115–127. Before it
  sw `kos-malfix-1` (8 November 2026,
  `fix/mal-cross-module`): a HOTFIX from the quality audit (DI-27, UR-21) —
  `bulkUpsert` matches a provider id only within the row's own module
  (`sameModule` in js/core/mediadb.js; MAL numbers anime and manga
  separately, so MAL 21 is One Piece and the Death Note manga), and no merge
  across modules pays a reward; smoke114. It stops a manga row being flipped
  to an anime and back on every autosync, which paid a sync reward each
  cycle. Cleaning up the past entries is a separate decision. Before it sw `kos-redraw-1` (3 November 2026,
  `fix/background-redraw-stopgap`): a STOPGAP from the quality audit —
  background redraws (cloud pull, habit auto-tick, picture loads, the Daily
  Review closing) are held back on study/work pages until you navigate, and
  elsewhere while typing, a dialog is open or within 45 s of a touch; every
  redraw keeps the real scroller's position (`KOS.rerender({background})`
  in js/core/ui.js; findings SY-01…SY-08). To be replaced by the proper
  redraw policy. Before it sw `kos-artshop-1` (1 November 2026, `feat/art-shop`,
  main fast-forwarded to it) — https://87dad81e.kurenai-os.pages.dev: the
  art and shop audit (roadmap 5.13–5.14, design turn 34, docs/app-art.md):
  `KOS.art` (painted slots, Decorative art, the picture drawer with
  rotation and "Your own picture" unlocks, `js/modules/artslot.js`), Home's
  seasons, desks, Spotlights, the Focus scene, the Exam Room, Shrine halls,
  empty-state spots, page header bands, Exams and story covers; Kurenai's
  redesign on the Assistant (states, outfits, Hide, the phone portrait);
  the Gold Shop on the Stage with 116,700 gold of new items and Try on;
  Avatar & profile on the Stage with a Wardrobe; four themes; share-card
  finishes, notebook papers and pen sets; no migration or Edge Function.
  Before it sw `kos-achievements-2` (31 October 2026) —
  https://75433675.kurenai-os.pages.dev: the Finish a series goal editor's
  second "Title" field is "Linked title" (found by the visual audit, which
  runs clean end to end again). Before it sw `kos-achievements-1` (31 October 2026, `feat/art-review`,
  main fast-forwarded to it) — https://65c61e27.kurenai-os.pages.dev:
  Achievements, the Badge Wall (roadmap 5.16–5.17, design turn 35;
  invariants 161–163, smoke113): the engine and its 254-badge catalogue,
  the Wall (#/achievements) with every badge, panorama and set spot
  imported, the unlock overlay and ping, the Governor's Seat as the Stage
  with the five states and Edit your seat (#/governor/edit), the term/year
  story and the share card's showcase; with it the review of all 322 app
  images and prompt 18's four small passes; no migration or Edge Function.
  Before it sw `kos-creatives-1` (30 October 2026, `feat/creatives`,
  main fast-forwarded to it) — https://1e058d00.kurenai-os.pages.dev:
  Creatives, the sixth study space (roadmap 5.7 item 3, design turn 31;
  invariants 154–156, smoke108): Platform 1 — the desk, the lesson, the
  check, the Practice Log and Portfolio, projects, the Daily Creative, the
  Writing Desk with Writing units 1–3, Graphic design's six drills with
  Design units 1–2, the reference generator, Kurenai's critique on request,
  the Goals and Reports joins, the phone desk — and Art units 1–3 on the
  sketchbook with the user's 48 pictures; no migration or Edge Function.
  Before it sw `kos-connect-2` (30 October 2026, `1398282`) —
  https://dc66d2aa.kurenai-os.pages.dev: Todoist is sent the app's address
  without a trailing slash (its console refuses the bare domain with one).
  Before it sw `kos-connect-1` (30 October 2026, `feat/integrations`
  at `5adc978`, main fast-forwarded to it) — https://d47701df.kurenai-os.pages.dev:
  Google Calendar, Google Tasks and Todoist (roadmap 5.15,
  docs/integrations-plan.md; invariants 157–160, smoke112): the Calendar's
  own events two-way with the primary Google calendar, what it derives one
  way to a "KurenaiOS" calendar, Reminders lists linked to Todoist projects
  or Google Tasks lists, Archive › Connections; the `ext-token` Edge Function
  (version 1, its GOOGLE_* and TODOIST_* secrets set) and migration
  `20261030000001` `kos_ext` applied. Before it sw `kos-mind-1` (29 October 2026, `feat/mind` at
  `cc2bc15`, main fast-forwarded to it) — https://2f7e2aa8.kurenai-os.pages.dev:
  Mind, the fifth study space (roadmap 5.9, design turn 32; invariants
  137–141, smoke109–111; migration `20261029000001` `kos_mind` applied):
  the platform and unit F1, What makes an argument good, with the desks
  and lesson tab row cleaned up across subjects. Before it sw `kos-japanese-5` (27 October 2026, `feat/art-audit`) —
  https://fc302f55.kurenai-os.pages.dev: the Japanese media path's labels
  no longer overlap at phone width (a stone is as wide as its longest word;
  the strip is a declared `KOS.ui.scroller`), on top of kos-pencil-4; with
  it the art and shop audit (roadmap 5.13, proposed). Before it sw `kos-pencil-4` (27 October 2026) —
  https://0f3ac3cd.kurenai-os.pages.dev: Kurenai's marking reasons draw as
  maths (`KOS.inkAI.mathText`), and 274 LaTeX `\\;` restored in the Pure
  notes (smoke107 K lints js/data). Before it sw `kos-pencil-3` (27 October 2026, `feat/pencil-fixes`)
  — https://f054551b.kurenai-os.pages.dev: Mark with Kurenai waits out
  Gemini's "high demand" (three patient retries, 3/8/15 s, shown; `busyRetries`
  on `KOS.ai.chatWith`), and a long Start button ends in … inside its card
  (`.k-fit-btn`). Before it the Pencil follow-up (sw `kos-pencil-2`, 27 October
  2026, `feat/pencil-fixes`) — immutable deployment https://e2203d56.kurenai-os.pages.dev:
  Mark with Kurenai's reply no longer cut off (`ai-chat` gives Gemini's
  thinking its own 8192 tokens on top of the answer's), maths in "What is
  sent", Paper on answer pads (remembered per kind, `state.ui.padPaper`),
  Dock in the palette's ⠿ menu. Before it the Pencil fixes (sw `kos-pencil-1`, 27 October 2026,
  `feat/pencil-fixes`) — immutable deployment https://4e6dd91c.kurenai-os.pages.dev:
  the first day with the Apple Pencil Pro (lasso chips, colours after a
  redraw, the kept tab, options and sizes for every tool, finger scroll,
  stray samples, a faster PDF open), the review's words backing off, a
  finished review kept on the chip, and the Assistant's daily cap at 300
  (`ai-chat` redeployed); smoke107. Before it Files R1–R4, airing on a closed app, CI-verified Rider
  evidence and habits several times a day (sw `kos-files-1`, 26 October
  2026, `feat/files`) — immutable deployment
  https://445e2aae.kurenai-os.pages.dev, with the `runner` Edge Function
  version 7 and `github-token` version 4 (invariants 36, 37, 39, 109, 125,
  131, 142, 150–153; smoke106). Before it the rest of the iPad build and Files R0 (sw `kos-pen-1`,
  26 October 2026, `feat/ipad-files`) — immutable deployment
  https://f73adfd3.kurenai-os.pages.dev: the floating palette and ruler,
  paste and export, ink sync (`kos_ink`), Pen and ink, answer pads,
  Kurenai reading handwriting when asked (off by default), flashcards by
  hand, the drills, working beside any tab, the PDF viewer for papers, and
  Files R0 (invariants 132–136 widened, 150–153). Before it the Routines follow-up (sw `kos-routines-2`, 26 October
  2026, `feat/routines` at the release commit) — immutable deployment
  https://ff0df878.kurenai-os.pages.dev: Daily habits as one fixed routine
  with its own editor (repeats, time, auto-tracking), History two cards a
  line and read-only, switched Focus sessions shown by stretch, the
  Review and Wishlist class collisions fixed, the Calendar's Show menu;
  and the `runner` Edge Function (version 6) writing Kurenai's review
  words ahead (decision D, invariant 146). Planned beside it: Files
  (roadmap 5.11, docs/files-plan.md). Before it Routines and the Daily
  Review (roadmap 5.10, sw
  `kos-routines-1`, 26 October 2026, `feat/routines` at `3c471b2`) —
  immutable deployment https://5598f36e.kurenai-os.pages.dev. Routines
  replace Habits (habits moved in with their days and streaks), the three
  reviews with the header chip, About to Study before Focus, Today's three
  on Home, and the derived surfaces (countdown Pin/Unpin, "From your plan"
  in Reminders, routine chips in the Calendar's week); invariants 142–149,
  smoke101–104.
  Before it polish (sw `kos-polish-3`, 25 October 2026,
  `feat/polish-1025`): strips redrawn by their page keep their scroll
  (`KOS.ui.scroller({keep, reveal})`; the term ribbon, the braid, the
  edge-marked tabs; the ink bar holds its own), Home's Today drops a
  timed event once it is over, Study hours' daily goal follows a
  repeating study-hours goal (`KOS.homeDailyGoalMins`), Productivity
  opens on its last page (`state.ui.lastProd`), and closed-app pushes
  were fixed (invariant 131: presence means in use; Send a test).
  Before it the iPad fixes on every view and the Handwritten tab's
  Side by side with Clip to page (sw `kos-ink-2`, `8a092b7`) — immutable
  deployment https://caffcf65.kurenai-os.pages.dev (25 October 2026;
  `feat/ipad-polish`: design 30e, smoke100 G, smoke43's per-visit drawer).
  Before it the ink engine and a topic's Handwritten tab (sw
  `kos-ink-1`, `052b27c`) — immutable deployment https://f47cbd39.kurenai-os.pages.dev
  (25 October 2026; `feat/ink`: roadmap 6.1–6.2 from design turn 30a–30d,
  invariants 132–136, smoke100). Before it Japanese Stage 1 unit F2, Days and times (sw
  `kos-japanese-4`) — immutable deployment https://e424163d.kurenai-os.pages.dev
  (24 October 2026; `feat/japanese-f2`: lessons 2.1–2.6 — the time, the days
  and でした, から・まで, dates, the next train, phone numbers — with checkpoint
  cp-F2, the clock and phone panels). Before it unit F1, First conversations
  (sw `kos-japanese-3`) — immutable deployment https://40739699.kurenai-os.pages.dev
  (23 October 2026; `feat/japanese-s1`: lessons 1.1–1.6 on the eight-page
  contract, VN scenes and manga panels over the user's art, Makoto joins the
  cast, and the audio pack — the cast on ElevenLabs, the narrator on
  VOICEVOX:No.7, `tools/bake_ja_audio.mjs`). Before it the rest of Code's
  Track T1 (sw `kos-code-24`) —
  immutable deployment https://f6ddf42e.kurenai-os.pages.dev (23 October
  2026; `feat/code-t1-rest`: T1D HTTP and REST in the app with fake
  servers, T1E Networking and T1F Building an API in Rider, the Weather
  client, Loopback chat and the track's capstone CT1, The Planner goes
  online; the full runtime is `csw-1.1`). Before it the Code spine's
  Core/Tracks split (sw `kos-code-23`),
  https://b0ccc028.kurenai-os.pages.dev (23 October 2026; `feat/code-t2`: Core or Tracks, never both; Projects shows two;
  real track states). Before it `8ff3751`,
  https://b7cc2382.kurenai-os.pages.dev (23 October 2026; `feat/code-t2`:
  the whole of Code's Track T2 — 20 Rider lessons in Avalonia, four
  projects tested headless and the first track capstone, The Planner on
  the desktop; validator 1.1.1). Before it `2db0b4f`,
  https://2c5de69f.kurenai-os.pages.dev (23 October 2026; `feat/code-t1b`:
  Code T1B, SQL from C#, and T1C, Entity Framework Core — nine Rider
  lessons, Contacts on SQLite and The Lending Library on EF Core). Before
  it `07b3520`, https://4eef907a.kurenai-os.pages.dev (23 October 2026; `feat/code-t1`:
  Code's SQL sandbox (Spike S) and T1A, Databases — eight SQL lessons and
  The Case of the Missing Mug). Before it `a1bc5c5`,
  https://a53c4f26.kurenai-os.pages.dev (23 October 2026; `feat/code-stage4`:
  Code stage 4 — units 10–12, capstone 4 and validator 1.1.0; the core
  path complete). Before it `ee1a746`,
  https://0714e554.kurenai-os.pages.dev (22 October 2026; `feat/japanese`:
  the Japanese review fixes — one navigation, the path in the desk's hero,
  aligned rows). Before it `d061169`,
  https://6a6bcfa7.kurenai-os.pages.dev (22 October 2026; `feat/japanese`:
  the Japanese platform release, roadmap 5.5 — the backend, the pages from
  design turn 28 and Stage 0's sixteen kana lessons). Before it `87f9437`,
  https://982f307b.kurenai-os.pages.dev (22 October 2026; `feat/ipad`: the
  iPad layout, roadmap 6.0 — the rail opens over the page at 701–1080px,
  topic pages no longer collapse at 1081–1240px). Before it `13cef94`,
  https://3191f2e6.kurenai-os.pages.dev (22 October 2026; `feat/after-fsrs`:
  switching mid-Focus, FSRS phase 3, what reaches a closed app, Code →
  GitHub as a GitHub App). The `runner` and `github-token` Edge Functions
  are deployed with their secrets, the `kos-runner` pg_cron job runs every
  five minutes, and migrations `20261022000001`–`03` are applied. Before
  it `3b39ae1` (21 October 2026; the Exams & Deadlines hub),
  https://e94eede7.kurenai-os.pages.dev.
- Last milestone tag: `milestone/graphite-ui-rebuild`
- Service-worker version: `kos-integrity-20`
- Branches: `main` is the line. On 20 October 2026 it was fast-forwarded to
  `feat/money-goals` (Money and Goals), then to `feat/fsrs` (FSRS), on 21
  October to `feat/exams-hub` (the Exams hub), and on 22 October to
  `feat/after-fsrs`, then to `feat/ipad`, then to `feat/japanese`, and on
  23 October to `feat/code-stage4`, then to `feat/code-t1`, then to `feat/japanese-s1`, then to `feat/japanese-f2`, on 25 October to `feat/ink`, and on 26 October to `feat/routines` (Routines and the Daily Review), so
  `claude/roadmap-code-study-space` (at `771e967`) is behind it with
  nothing of its own. Check `git log` for later drift; branch new work from
  `main`.
- In flight: Japanese (roadmap 5.5, [`docs/japanese-plan.md`](docs/japanese-plan.md)
  revision 3.2), branch `feat/japanese`. The vertical slice in
  `prototypes/japanese-space/` is closed on real data. The platform release
  (plan §17) was RELEASED on 22 October 2026 (`d061169`, sw
  `kos-japanese-1`): the backend (the
  model, the facet scheduler, kana, conjugation, validators, strokes;
  invariants 112–118, smoke81 and smoke83), the pages drawn to design turn
  28 (`js/core/jaui.js`, `js/modules/japanese.js`, `jatopic.js`, `jarun.js`,
  `css/views/japanese.css`; the desk, the lesson, the session, Kana, Skills,
  the path, checkpoints, settings and licences; smoke80) and Stage 0's
  sixteen lessons (`js/data/content/ja-s0.js`, six pages each; smoke82).
  Stage 1 is released one unit at a time: unit F1, First conversations
  (`js/data/ja-s1.js`, `js/data/content/ja-f1.js`, eight pages each, VN scenes
  and manga panels through `KOS.jaUI.scene`/`panel`), RELEASED 23 October 2026
  (sw `kos-japanese-3`), and F2, Days and times (`ja-f2.js`), RELEASED 24 October
  2026 (sw `kos-japanese-4`); F3–F6 are outlined in docs/japanese-plan.md §3.1.
  ElevenLabs' free tier holds three designed voices (Akari, Yōta, Makoto):
  ask the user before a fourth voiced character.
  The reader, media and immersion pages (28h, 28i, 28l) come later.
- Released 20 October 2026: FSRS (roadmap 5.6, [`docs/fsrs-plan.md`](docs/fsrs-plan.md)),
  phases 1–2. It is one FSRS-6 core for flashcards and Code's retrieval
  cards, with the SM-2 switch at boot, the review log, the exam-aware cap
  against an exam-day target, leeches and Rework, topic memory, and Card
  stats' fitted charts. Held by smoke88 and `tools/fsrs_check.mjs`. Phase 3
  (the optimiser, `KOS.fsrsOpt`, and the review log's replication to
  `kos_reviews`, migration `20261022000001`; smoke96) was released on 22
  October 2026; Optimise stays off until 1,000 reviews are logged.
- Released 22 October 2026 (`feat/after-fsrs`): switching a Focus session's
  subject, topic or assignment mid-way (invariant 4a, smoke95); what
  reaches a closed app (roadmap 5.7 item 1, [`docs/server-runner-plan.md`](docs/server-runner-plan.md):
  the outlook, Web Push and the `runner` Edge Function; invariants 98,
  71b, 131; smoke97; migration `20261022000002` applied; `runner` deployed
  22 October 2026 with its VAPID and `CRON_SECRET` secrets; the cron job is
  the SQL in the gitignored `supabase/runner-cron.sql.local`); Code → GitHub as a GitHub
  App (roadmap 5.7 item 2, [`docs/github-app-plan.md`](docs/github-app-plan.md);
  invariant 110; smoke98; migration `20261022000003` applied;
  `github-token` deployed 22 October 2026; the App itself and its
  `GITHUB_*` secrets are not created yet).
- Released 21 October 2026: the Exams & Deadlines hub (roadmap 5.8,
  [`docs/exams-plan.md`](docs/exams-plan.md) revision 2), branch
  `feat/exams-hub`. Phases 1 (the assessment record, migration, Scope
  Builder, the cap by scope, the widened attempt, redo items, start-by;
  smoke89), 2 (the past-paper index, boundaries, the report fetcher;
  smoke90) and 3 (readiness, analytics, the planner and its send, Exam
  Season and the Exam Room, the joins, the post-mortem, the Paper library,
  timetable import, the load view, feedback, what changed, results day;
  smoke91) and 4 (the five exam goal types, linked by `examId`, the 29c
  templates, app-checked checklist rules, the Assistant's hub tools;
  smoke92) and 5 (the archetype catalogue, the assembled Companion, the
  three playbooks, trend and likelihood, the paper engine, the revision
  pack, accessibility; smoke93) and 6 for CS Paper 2 (the exhaustive
  Companion: every shape of 4.5–4.12 with worked variations, report-cited
  traps, practice sets, subtopic packs, predicted papers and the
  recognition drill; smoke94) are released, and the pages
  are drawn to design turn 29 (frames 29a–29ac). Next: the full Companion
  for CS Paper 1, then Maths Papers 1–3 and F201, one paper per release.
- Released 20 October 2026: Money and Goals (roadmap 5.4), built whole
  from design prompt 11 (frames 27a–27s) — the Money core and the Goals
  engine (smoke84–85), the joins (kos_money replication, the Assistant's
  money tools, Reports' facts, goal and money notices; smoke86) and the
  pages (Money's six views, Goals and a goal's page, Home's Goals switch,
  the Wishlist's purchase handoff, Calendar's derived chips, Reports' Money
  and Goals cards; smoke87).
- Planned 22 October 2026 (`feat/ipad`): the iPad and the Pencil (roadmap
  Phase 6, [`docs/ipad-plan.md`](docs/ipad-plan.md); 6.0, the iPad layout,
  is RELEASED as `87f9437`, sw `kos-ipad-1`) and the Creatives study space (roadmap 5.7 item 3,
  [`docs/creatives-plan.md`](docs/creatives-plan.md) revision 2, decisions
  A–H approved; design prompts 14 and 15 are written, frames 30a and 31a
  onwards).
- Released 31 October 2026 (`feat/art-review`, sw `kos-achievements-1`):
  Achievements, the Badge Wall (roadmap 5.16–5.17, [`docs/achievements-plan.md`](docs/achievements-plan.md));
  every achievement image is imported. Prompt 18 is ONE combined prompt
  still to send to Claude Design; not built from design turn 35: dragging
  to reorder the showcase and Edit seat's leave-with-changes prompt.
- Working from another Claude account or machine: [`docs/HANDOFF.md`](docs/HANDOFF.md)
  and the shared project memory in [`docs/memory/`](docs/memory/MEMORY.md).
