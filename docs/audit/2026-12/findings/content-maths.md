# content-maths — December 2026 audit, Batch 3 (CM-29…CM-34)

Code: `audit/2026-12` at `9fa733c6` (main `ca3f878c`, sw `kos-qol-6`, checked
in slot 2 after reset). Harness slot 2, accounts dense (mine), sample, empty.
Evidence: `/Users/fj/Developer/KurenaiOS-519/audit-evidence/2026-12/shots/content-maths/`
(screenshots, `sweep-mine.json`, `dump/`, `moved-list.txt`, `quiz-pure.txt`,
scripts in `scripts/`).

## Findings

| Id | Sev | Title |
|---|---|---|
| CM-31 | P1 | On a lazy (real) boot no worked past-paper card becomes an Exam question: 593 Maths questions missing (533 of 1,126 shown); the Maths half of CC-29, with a key-migration warning for the fix |
| CM-29 | P2 | Five Statistics exam stems print a pipe table / list as raw Markdown (ctx through inline()) |
| CM-32 | P2 | S5.2 B(200, 0.015) test answered wrongly twice (P(X ≥ 7) taken as 1 − P(X ≤ 7); the scheme rejects H₀ when it should not) |
| CM-33 | P2 | About 20 moved cards are flashcard prompts or lack their data; 4.2's question is impossible as asked |
| CM-34 | P2 | Three Pure quiz keys wrong (4.2: 102 for 103; 4.5: 35 for 34; 9.2: 3.61 for 3.62) |
| CM-30 | P3 | The sub-part line break fires inside sentences that mention a part (~23 times, 13 leaves) |

## What was covered

- **Every Maths leaf, scripted** (89): each notes page, worked example,
  flashcard, quiz item and exam item rendered through the app's own
  renderers and KaTeX, then scanned: 0 `.katex-error`, 0 raw `$`, 0 raw
  `\macro`, 0 code fences, 0 control characters; 4 raw pipe tables and 1 raw
  list (CM-29); 1,673 sub-part breaks, ~23 misplaced (CM-30).
- **Mathematics checked by hand or script**: the seven Phase 1 deep leaves
  (8.4, 8.1, 6.1, 6.2, 4.3, 7.2, 8.6) in full: no error; all 250 moved cards
  (answers recomputed, Stats/Mechanics numerically); ~300 numeric Pure quiz
  keys (3 wrong); 67 binomial probabilities beside a B(n, p) (exact sums; one
  wrong test); Normal-distribution and hypothesis-test values in S4.2/S5.3.
- **Mark schemes**: all 887 exam parts (bank + moved) have point weights
  equal to their marks; reveal, needs-M toast, award, Log and FSRS schedule
  exercised on a moved question (8.4 Q3).
- **Worked totals** (content-maths#2): 612 Total rows, 0 disagree with the
  source's marks on 599 (CARBON-3-pre-3 does not reproduce for Maths).
- **Layout**: 8.6 notes worked example and the Flashcards, Quiz and Exam
  tabs at all six sizes (no page overflow, step label above the working at
  iPhone/Split/Slide); deep-leaf line overflow at iPhone and iPad (one 15px
  line in 7.2, CM-19 not worse).
- **Accounts**: dense throughout; sample and empty on 7.2 (mac, iPhone).
- **Cold route**: reload straight onto `#/ref/maths/8.4` and `S2.1`, every
  tab: 0 errors, 0 lazy misses.
- **Tools**: fill_check OK, card_lint 0 flagged, gen_moved_cards --check
  current, smoke50/155/202 pass.

## Carbon pre-hunt

- CARBON-3-pre-1: fixed for Maths (no raw fences, tables or lists in worked
  stems or steps).
- CARBON-3-pre-2: fixed (raw-source scan of every Maths file: 0
  single-backslash escapes; rendered: 0 control characters or bare macros).
- CARBON-3-pre-3: does not reproduce for Maths (0 of 599).

## November re-check

CM-01, CM-02, CM-05, CM-06, CM-07, CM-08, CM-13, CM-15, CM-21, CM-27, CM-28
fixed; CM-14 not reproducible (its items are absent: CM-31); CM-03 and CM-19
still open (Phase 3), not worse.

## Not covered

Save-Data (the headless override did not take); the copy account (the
lead's pass); Mechanics and Statistics notes read by sample only; the Maths
labs and generators; practice papers built from Maths items (EX's area).
