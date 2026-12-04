# Creatives — December 2026 audit (Batch 4)

Code: main `98fb4205` (sw `kos-qol-7`), harness slot 2. Accounts: dense (seeded, Creatives data made through `KOS.creatives`' own calls: 134 pieces, 8 drafts, a paid project), Empty; Sample has no Creatives data. Sizes: all six.

## Summary

Creatives on kos-qol-7 (dense account built with 134 pieces, drafts, a paid project; Sample and Empty have no Creatives data, so Empty covers the empty states). Pay holds to invariant 154 to the unit: a study's first pass 8 XP + 1 gold once (double tap, Not yet and re-pass pay nothing), a drill batch 6 XP once a day and only when a control moved (CR-32 fixed), a project 150 XP / 40 gold / +10 HP once with work attached, bare 'Mark done' and undo/redo pay nothing. Critique: 'What is sent' lists piece, brief, unit, bar, instruction and names what is not sent; Cancel is first and focused; never sent. Phase 1: pagehide/leave flush (creatives#6), Practice Log filters + 60-row batches + thumbnails (#1/#2/#8), deep link once (CR-01), empty-state actions (#3), strip and gear highlight (#7), project links (#4), References Previous/seed (#11), Sketchbook brief (#12) and the page-creatives lazy split (cold routes and Save-Data) all work. Carbon leads: CARBON-4-pre-4 confirmed with a correction (no permanent loss in its item 1; P2 suggested); CARBON-4-pre-5 confirmed (its study-less half is latent). New: 0 P0, 0 P1, 4 P2, 4 P3 — a sketch thrown off the page by leaving or a redraw (CR-45), the Portfolio Undo re-promoting today (CR-43), a 'Not yet' still shown as 'check to do' on the Daily Creative and study card (CR-47), the phone Practice Log rows (CR-40), and focus/duplicate-button polish. 14 lessons sampled across Art, Design and Writing: notes, cards, checks and beginner outputs are correct.

## Findings

| id | sev | title | Phase 1 |
|---|---|---|---|
| CR-40 | P2 | Practice Log on iPhone and Slide Over: the new 'Check to do' pill (plus 'In Portfolio') squeezes a row's title to 0-26 px, one word per line | creatives#8 (cd13b992, dc15c552) |
| CR-41 | P3 | Writing Desk 'Keep this version' drops keyboard focus to the page body (same repaint as CARBON-4-pre-4's Restore) | — |
| CR-42 | P3 | Empty Writing Desk shows two identical 'New draft' primary buttons a few pixels apart | creatives#3 (7fdcd926) |
| CR-43 | P2 | Portfolio 'Taken out' Undo re-promotes the piece today: its promotion date, Portfolio order and the report's 'promoted' count change | creatives#9 (75771307) |
| CR-44 | P3 | Project page on iPhone and Slide Over: each milestone's text gets a 68-95 px column beside 'Add your work' and 'Mark done' | — |
| CR-45 | P2 | Sketchbook: leaving a sketch (Back to the lesson, Back) or any redraw throws the drawing off the page; it can no longer be saved to the Practice Log | — |
| CR-46 | P3 | Practice Log 'Show 60 more' removes itself on press and drops focus to the page | creatives#2 (dc15c552) |
| CR-47 | P2 | After a 'Not yet', the Daily Creative and the lesson's study card still say the check is to do, and Start / 'Do the check' reopen that answered check instead of a new rep | — |

## Carbon's leads

- **CARBON-4-pre-4**: CONFIRMED, with a correction. All three reproduced twice in the harness (mac, ipad): (1) after KOS.rerender — and also after leaving and coming back — Undo writes the detached doc to IndexedDB and the screen keeps the restored text; the next keystroke saves over the undo. Undo after leaving WITHOUT coming back works. Correction: nothing is destroyed for good — the pre-restore text is always kept as a version (pushed as v(n) by the restore, or already the last version), so Restore can bring it back. (2) Real loss: text typed after Restore and before Undo (8 s toast) is overwritten with no version kept (reproduced: newTextKept false). (3) Focus drops to BODY. Root cause crwrite.js:203-225 confirmed. Severity: P2 suggested (a broken Undo; loss bounded to seconds of typing inside the toast's 8 s), lead to decide. Built on it: CR-41 (Keep this version drops focus too).
- **CARBON-4-pre-5**: CONFIRMED. A 'Not yet' rep shows 'Check to do' and stays in the filter even after another rep passed the study (reproduced mac twice). The study-less half reproduces only with a record no current flow creates (every addWork caller sets lesson and study together or neither: crwrite.js:166, crsketch.js:69, crdrills.js:95 with ctx validated at :39, creatives.js:780), so it is latent (a study removed from content, an older record). Root cause creatives.js:544,553-554 confirmed. Built on it: CR-47 (Daily Creative and the lesson's study card treat a Not yet as a check still to do), CR-40 (the pill squeezes phone rows).

## Covered

**Routes** (all six sizes on dense; the empty states at all six on Empty):

- #/subject/creatives (desk; phone tier hides log link, Continue, path, units per inv 156)
- #/creatives/tracks
- #/creatives/write
- #/creatives/write/<id>
- #/creatives/log
- #/creatives/log/<id> (deep link, index 100)
- #/creatives/portfolio
- #/creatives/project/A1, A2
- #/creatives/check/<art>, <writing>
- #/creatives/sketch/A1.1.a, A1.1.b, A1.2.b
- #/creatives/drills (+ kerning, grid)
- #/creatives/refs
- #/creatives/add/W1.1.a
- #/creatives/settings
- #/ref/creatives/A1.1, W1.1, A2.1 (Notes, Micro-studies)

**Flows**:

- Writing study end to end: Start -> type -> Save -> check -> pass (+8 XP +1 gold) -> double tap -> Change to Not yet -> re-pass (0)
- CR-10: untouched setup refused
- Restore this version + Undo: in place, after KOS.rerender, after leaving, after leaving and returning, typing between
- Keep this version
- pagehide, leave and rerender flush of text and title
- Practice Log: 60 + Show 60 more, thumbnails, track and check filters, filter over rerender and over navigation, deep link to a piece past the first batch, dialog count over rerender, close drops the id, Escape returns focus, delete confirm focuses Cancel
- Portfolio: promote, take out, Undo (timestamp)
- Project A1: attach three works, pay once, ✓ work saved link, Undo + re-mark, ‹ Art 1 lessons; A2: three bare Mark done
- Drills: untouched batch, worked batch, second worked batch
- Sketchbook: draw (CDP mouse), save -> check with picture; leave and Back; KOS.rerender
- Critique: What is sent dialog opened and cancelled (no Send)
- References: Next, Next, Previous, rerender, seed typed, 0 and 3.7, nav away and back
- Daily Creative: exam pause, rest days off, after a Not yet
- Search: Portfolio piece and draft found (CR-37)
- Theory card rated -> fourth check (CR-25)
- Cold reload onto 9 routes (lazy page-creatives); Save-Data reload (no warm, each route loads on use)

**Content**: 14 lessons read in full (notes, theory cards, check rows, beginner output): A2.1, A2.3, A3.1, A3.2, A3.3, D1.1, D1.3, D2.1, D2.2, D2.3, W1.2, W2.1, W2.3, W3.2; drills' pass rules checked against the notes (palette 4.5:1 / 3:1, measure 45–75 and 1.35–1.7)

**Not covered**:

- Kurenai's critique reply path (never sent, by the rules)
- the copy account (slot 7) — the lead's copy pass
- real iPad Pencil input (strokes simulated with CDP mouse)
- Editing track (no released lessons)
- Add your work with a real file chooser (link path only via code reading; CR-19/CR-36 open in Phase 3)

## November re-check

- CR-01: **fixed** — After an action and KOS.rerender() one dialog stays (count 1); closing replaces #/creatives/log/<id> with #/creatives/log.
- CR-25: **fixed** — KOS.srs.rate('creatives:W1.1:0') -> progress check [false,false,false,true] (srs.js:345-351 hook + boot syncAll).
- CR-03: **fixed** — Work dialog open, history.back() -> 0 dialogs.
- CR-10: **fixed** — Untouched setup saved -> toast, 0 works added.
- CR-15: **fixed** — Reopened check shows 'Checked 4 Dec · passed', answers pre-filled; a pass->Not yet says 'Change to Not yet'.
- CR-20: **fixed** — Three bare Mark done on A2 -> 0 sessions; line asks for work on each milestone.
- CR-23: **fixed** — Tracks head 'n / 9 lessons done · x% of checks'; Editing 'Coming later' with no bar.
- CR-31: **fixed** — Undo and re-mark of a paid milestone: 'Paid on 4 Dec · no further reward', 0 XP.
- CR-32: **fixed** — Untouched kerning batch: 'nothing was changed', 0 sessions; worked batch +6 XP once; later batches 0.
- CR-33: **fixed** — Continue A1.1 'Next: read the notes'; hero and unit cards mark A1.
- CR-37: **fixed** — Search finds a Portfolio piece ('Seed 125') and a draft ('Flush').
- CR-17: **still open** — Phone sub-pages still read 'Creatives' (project, check, settings) — open (Phase 3), not re-filed.
- CR-08: **still open** — Start makes a new draft each time — open (Phase 3), not re-filed.

Evidence: `/Users/fj/Developer/KurenaiOS-519/audit-evidence/2026-12/shots/creatives/` (screens, contact sheets `sheet-*.png`, helper scripts in `tools/`).
