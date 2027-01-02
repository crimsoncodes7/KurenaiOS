# The redesign (Claude Design handoff, 1 January 2027)

The plan and decisions for the new look: a top bar in place of the rail, the
Governor's glass, seven text sizes, the painted card, one finished dialog, then
Home, Review, the subject desks, the topic page, note blocks and simulations.
The handoff itself (README, five page documents, 373 frames) is the user's
download `kurenaios-design-handoff.zip`; it is a guide, never 1:1. Exams &
Papers and Assignments are designed later and only get the bar until then.

## Step 1, Foundations (branch `feat/foundations`)

Decided by the user, 1 January 2027:

- The rail becomes the top bar above 700px. The iPhone keeps its bottom tabs
  and its full More menu (they ARE `#rail`, so the one nav stays).
- An account button at the far right, the avatar in its HP ring: level, HP,
  XP, gold, Settings, sync and the date, with a dot when sync needs attention.
- The bar is 60px at all times and plain until a page is redrawn with its
  painting. iPad portrait names only the current section.
- Glass on the bar only, with Dawn's own values and a solid ground for reduced
  transparency. Each page takes the glass when it is redrawn.
- Text: nothing below 12px, and steps of 1px at most. The larger moves come
  with each page. Timers, kana, code, figures, ink and printed papers are
  exempt.
- The painted card and the finished dialog are shared parts, first used where a
  Review card session ends.
- RELEASE GUARDRAIL: not live until every page is checked and the user has
  tried scrolling and moving about on the real iPad. Not ready by Monday
  11 January: it waits until after F201 (Friday 15 January).

## Step 2, Home: must-fixes first

1. **A pick can be lost in a sync (a fault today).** `dayReview.days.*.morning.three`
   merges by `id` alone (`cloudmerge.js` `mergeRecords`, `{id: "id"}`), so
   assignment 3 added on one device and reminder 3 on the other become one.
   Key it by kind and id, and keep the later edit's order.
2. **An exam keeps its 7 days on Home.** The daily goal shows an exam from 5
   days out (`todo.js` `autoItems`), Up next from 7 (53a). Removing Up next must
   not take F201 off Home on 8 and 9 January.
3. A goal that can never be done (topic, exam, event, routine) must not hold
   Start: every kind needs a "done for today" read.
4. Homework overdue or due within two days shows whatever the user's goals are.
5. Goals of any number: the stored field keeps the name `three`.

Then Desk, and Screens after the exam.

## Later steps

Review, the desks, the topic page, then the editor and blocks, in the
handoff's order. An exam question is answered in its own table or diagram
(`docs/ROADMAP.md`).

## Seen while checking Step 1 (2 January 2027)

600 screens (74 pages and states, both themes, Mac, both iPad ways up, phone).
The quick faults were fixed on the branch. These were there before it and wait
for the step that owns them:

- **Step 2, Home:** words on the painting too faint (streak, date, quote, "+2 more").
- **Step 5, desks:** the path strip over a hero ends in a black block on an iPad
  (`.k-scroller` fades to solid `--bg`) and its later stages are faint; "completed ·
  6 / started" wraps, so unit bars sit at two heights.
- **Calendar week:** a review mark prints over an event at the same time
  (`calpage.js`, `.k-cw-mark` has no lane).
- **Exams & Papers (the user's design to come):** attempt rows cut their titles on an
  upright iPad; New assessment has no close button and its foot is cut there;
  three header buttons wrap on a phone; "Practice" hides under the arrow.
- **Governor and the Wall, light:** headings on the six area cards and the tier
  dots are too dark on their paintings.
- **Anywhere:** native drop-down arrows touch the field's edge; the menu caret is
  a speck on a phone; Kurenai's light emblem is pale in the bar; the season
  banner shows a broken picture offline; Pacing's week card has an empty band on
  an upright iPad; the guide's article stops at 620px there; small touch targets
  (the IDE's tab close, the simulation slider, paper chips).
