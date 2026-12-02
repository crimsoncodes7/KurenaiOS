# content-cs-it — December 2026 audit, Batch 3 (CC)

Build: `audit/2026-12` @ `9fa733c6` (main `ca3f878c`, sw `kos-qol-6`, confirmed
after `reset 1`). Harness slot 1; accounts dense (seeded), Sample, Empty.
Evidence: `/Users/fj/Developer/KurenaiOS-519/audit-evidence/2026-12/shots/content-cs-it/`
(screenshots, and `scripts/` with every measuring script and its output).

## Findings (10: P1 1, P2 3, P3 6)

| Id | Sev | Title |
|---|---|---|
| CC-29 | P1 | 693 CS/IT exam questions never appear on a lazy (real) boot: the `before = Object.keys(C)` guard skips every derived item because the lazy index's stand-ins are already there (CS 601 of 981, all 92 of F201's); F201's level tables render blank; bank `oi` shift |
| CC-30 | P2 | F201's 17 levels-of-response answers are marked a mark per indicative point ('1' chips, 'Total 9 marks', 9/9 for nine ticks), against the notes' own level tables and the authored papers |
| CC-31 | P2 | Phase 1 Batch 6 removed 13 F201 recall flashcards as "duplicates" of single-option MCQs (Data Ethics Framework principles, social developments, max fine, SAR deadline …) |
| CC-35 | P2 | 4.3.6.1 Dijkstra: card + notes summary say it works on unweighted graphs; AQA June 2022 P1 Q04.1 (and the leaf's worked card and quiz) mark that False |
| CC-32 | P3 | 31 CS quiz items never shuffled (over-broad `refersToPositions`), 23 with the answer at A |
| CC-33 | P3 | 33 exam items in the `cs-m-*` merged leaves keep the old source-label shape ('AQA 2019 P1 Q3', 'AS 2023 P2 Q2.2') |
| CC-34 | P3 | F201 notes print literal `**` in five step blocks; the masking example renders '(**  ** 1234)' |
| CC-36 | P3 | Three F201 'Do not accept … [0]' scheme lines are tickable and score |
| CC-37 | P3 | T5 sub-part breaks fire mid-sentence ('AQA's answer to ⏎ (d) is False') and leave orphan '·' in "(a) True · (b) False" lines |
| CC-38 | P3 | A 4.7.3.5 quiz item uses BLE (not AQA assembly); 4.1.1.16 'Fib(5) calls' keyed 9 while the leaf's AQA question's base cases give 15 |

CC-29 also empties Maths' derived exam items (the same guard in the
`maths-*.js` files): for content-maths to measure.

## Carbon pre-hunt items

- **CARBON-3-pre-1** (fixed in kos-qol-6): confirmed — rendering Notes, cards,
  quiz and mark schemes for all 180 CS/IT keys finds 0 raw ``` fences and 0
  pipe-table rows (`scripts/rawcheck.js`).
- **CARBON-3-pre-3** (open): reproduces exactly — 10 CS worked cards whose
  Total row contradicts the `[N marks]` in their source (4.1.1.9 ×2,
  4.1.1.11, 4.1.1.14, 4.1.1.16, 4.1.2.3, 4.6.2.1, 4.7.3.5 ×2, 4.10.5). Not
  re-filed.
- CARBON-SWEEP2-1: outside this area's routes (Notes' diagram buttons open
  `#/sims`); not re-checked.

## Phase 1 / kos-qol-6 changes exercised

- content-cs-it#4 deepened leaves (4.3.4.3, 4.2.7.1, 4.13.1.5, 4.4.4.1,
  4.9.4.3/.6/.9): read cards and quiz keys, all correct; their new worked
  exam items are hidden in the browser by CC-29.
- #5 quiz top-ups (11 items, `qk` 100+): present; no duplicate stems.
- #3 one source-label shape: done in 17 files, missed `cs-m-*` (CC-33).
- #6/#7 tariff chips with counts and "Q1 of 7": shown (mac, iphone, split).
  The toolbar's "Question 1 of 7" repeats the card's "Q1 of 7".
- study-cleanup-1: 504 removals checked key by key against `f479433b` for
  CS/IT: 188 cards removed, no schedule key handed to another card, the 5
  key matches with different words are rewordings. Batch 6's card-vs-quiz
  removals: CC-31.
- T5 sub-part breaks: 330 breaks over 28,500 CS/IT strings, 222 after
  punctuation as designed, 108 after a word — ~97 are space-separated part
  lists (reads well), 11 wrong (CC-37); 0 in quiz options, cards or quiz stems.
- T7 cue rewrites (25 CS / 5 IT): read in the diff; each is correct and
  answerable.
- T2 quiz score screen: run to the end on 4.9.4.3 at mac, iphone, slide
  (score, best, questions to review with the right answer and why).
- Wide trace tables (4.2.1.2) at ipad and split on Sample and Empty: the
  table scrolls inside its frame, no page overflow.
- Cold routes: straight onto `#/ref/compsci/4.5.6.4` (iphone) and
  `#/ref/it/F201.4.1` (ipadl, Sample) — content loads on need; Exam
  questions empty (CC-29). Save-Data has no harness switch; not covered.

## Correctness sample (≈50 leaves)

IT F201 all 15 leaves (cards, quiz, exam schemes), F204.3.3, F206.4.3. CS:
4.1.1.3, 4.1.1.16, 4.1.2.3, 4.2.2.1, 4.2.3.1, 4.2.4.1, 4.2.6.1, 4.2.7.1,
4.3.4.3, 4.3.6.1, 4.4.2.1, 4.4.2.3, 4.4.4.1, 4.4.4.3, 4.4.5.1, 4.5.4.3,
4.5.4.8, 4.5.5.3, 4.6.5.1, 4.7.3.2, 4.7.3.5, 4.9.3.2, 4.9.4.3, 4.9.4.6,
4.9.4.9, 4.10.3, 4.12.1.3, 4.13.1.5, NEA.1, NEA.4, and 14 derived exam items
across Paper 1 and 2. Every two's complement, floating point, parity, regex,
hash, Big-O and IP item checked by hand was right; a scripted pass over
every "a + b = c" and base conversion found no error. The user's own AQA
mark schemes (2022 P1) settled CC-35.

## Tools

`fill_check` OK; `quiz_bias` CS 0 flagged (IT 130 in F204/F206: the known
ratchet); `card_lint` 0; `validate_content` CS 0 errors, IT 47 (F204);
smoke65, 66, 200, 202 pass — all on the eager loader, which is why CC-29
is not caught.

## November re-check

Fixed: CC-01 (F200.2.4 residue), 02, 03 (residual CC-32), 05, 06, 07, 08,
10 (sample), 12, 13, 14, 15, 17 (residual CC-36), 18, 19 (theme removed),
21, 22, 25, 28. Partly: CC-11 (IT 47 errors), CC-23 (48 short CS whys).
Still open: CC-09 (no fix landed; three F204 callouts), and the Phase 3
items CC-04, 16, 20, 24, 26, 27 (not re-filed).

## Not covered

The copy account (slot 7), Save-Data, Maths, the Handwritten tab, the exam
papers engine, a full read of every leaf's notes prose.
