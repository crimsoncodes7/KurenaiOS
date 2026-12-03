# Batch 3, the copy-account pass

The user's full backup of 26 Nov restored into harness slot 7 (offline,
signed out, default namespace, 527 sessions), now served `kos-qol-6`
(main `ca3f878c`, the worker active, cache `kos-static-kos-qol-6`) over data
last saved under `kos-qol-4`. Measured 2-3 Dec 2026. Shapes only: no titles,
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
  forked M7.3) open in 8-54 ms each with no exception, no `.katex-error`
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
