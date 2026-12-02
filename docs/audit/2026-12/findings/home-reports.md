# home-reports — December 2026 audit, Batch 3 (HR)

App: audit/2026-12 at 9fa733c6 (main ca3f878c, sw kos-qol-6). Harness slot 3; accounts dense, sample, empty. Evidence: /Users/fj/Developer/KurenaiOS-519/audit-evidence/2026-12/shots/home-reports/ (scripts in its scripts/, including cold.mjs for cold routes with Save-Data).

## Summary

Home and Reports on kos-qol-6: no P0, no P1. Every figure checked against its source agreed (Home Study hours = Reports' Focus minutes per day and per week; 16 saved weeks/months rebuilt from the ledger match their saved facts; month day charts, subject balance, Oct comparisons, story quiz answers). Found: the iPad-portrait hero overflow (HR-32), a routine-tick toast understating a milestone pay (HR-33), phone title-bar empty h1 on report pages (HR-34), HR-26's mixed day/Focus sentence surviving in the story, month words and persona (HR-35), copy and count slips (HR-36, HR-37, HR-39), Sample account's 100% recall (HR-38), habit week counts out of 7 regardless of schedule (HR-40), the week Study card hiding topic names on iPad (HR-41) and a tile chip overflow (HR-42). CARBON-3-pre-4 reproduces on kos-qol-6; CARBON-SWEEP2-4 (no bell under Save-Data) reproduces on Home. Cold loads and Save-Data: Home draws complete at boot (report card, plan card, goals, routines, numbers identical); every Reports route opens cold under Save-Data.

**Counts:** no P0, no P1, 4 P2, 7 P3.

## Findings

| id | sev | title |
|---|---|---|
| HR-32 | P2 | iPad portrait (701–1080 px): the hero's folded Daily goal list is wider than the hero — its count is clipped to '0 /' and a long directive runs off the card instead of ending in … |
| HR-33 | P2 | A habit or routine ticked on Home that also pays a streak milestone toasts '+1 gold' while 31 were paid: the routine toast overwrites the Governor's '+31 gold · 30-day streak' |
| HR-34 | P3 | Phone (≤700 px): every saved report and Full overview page opens with an EMPTY h1 in the shell's title bar, and #/reports shows the 'HOME' kicker twice |
| HR-35 | P3 | The 'on 7 of 7 days' sentence HR-26 removed from the week's words is still in the story, the month narrative and the Steady Climber persona, beside charts with zero-Focus days |
| HR-36 | P3 | Week words say 'Most Focus came around 01:00' when that hour held 24% of the week's Focus (every block in a different hour) |
| HR-37 | P3 | Home's Week's plan says '81 more this week' when 75 of them are rows carried from earlier weeks; its own header reads '0 of 11' |
| HR-38 | P3 | Sample account: every report with 50+ reviews says 'Recall 100%' (and Home's card '100% recall') because the sample's card sessions carry no 'again' count |
| HR-39 | P3 | Month reports name the PREVIOUS month in a 'new' chip: November's 'Reminders done 2 · new this Oct' |
| HR-40 | P2 | Home's habit rows count every habit's week out of 7, whatever its schedule: a Mon/Wed/Fri habit kept today reads '1 of 7 this week' |
| HR-41 | P2 | A week report's Study card hides its top topics' names on the iPad: the title column gets 0 px at 1180 and 16 px at 820 ('4.5.4.1 32m' with no name) |
| HR-42 | P3 | iPad portrait: the Studied tile's comparison chip ('▲ 1h 43m on last wk') runs 20 px out of its tile and is cut at the next tile |

## Coverage

**Routes:** #/home, #/reports, #/reports/week|month|term|year, #/reports/week/<start>, #/reports/week/<start>/study|focus|collection, #/reports/month/<start>

**Sizes and accounts:**
- home dense: mac, ipadl, ipad, iphone, split, slide
- reports dense: mac, ipadl, ipad, iphone, split, slide
- home sample: mac
- reports sample: mac
- home empty: mac, ipad, iphone
- reports empty: mac

**States and surfaces:**
- hero healthy and Critical (Recovery)
- Daily goal
- Up next Focus/Review
- Routines with a due routine + 6 habits (U3, home-reports#1), tick + Undo
- Reminders (3 rows)
- Today
- Upcoming + Money row with Hide amounts
- Goals tab with Hide amounts (CARBON-3-pre-4)
- Study hours with study spaces
- report card New / read / next new
- Week's plan
- Continue desks
- links out (11)
- Reports tiles, Activity, Full overviews, Earlier reports swap (no write)
- story: play, pause, speed (state.ui.reportSpeed), close, quiz slides
- Share/Export dialog (titles off by default)
- What is sent
- term/year empty states
- cold routes + Save-Data (home, 9 reports routes)

**Numbers checked:** Home Study hours per day vs a per-day sum of subject Focus seconds and vs KOS.report.build (week 30 Nov: 17 min both); 6 saved weeks rebuilt from the ledger equal their saved facts (mins, sessions, days, reviews, blocks, streak, plan); November's month dayMins equal its weeks' days; Subject balance shares and the Oct deltas; Oct's 16 min/day line; story quiz answers and reveal; Home's report-card facts; streak sequence across weeks (5→12→19→26→33→34→36); Due counts on hero, rail, Due card and Study hours fact (269 dense, 44 sample).

**Carbon pre-hunt:**
- CARBON-3-pre-4: CONFIRMED on kos-qol-6: ' of  · by 31 Dec' and ring --p 30% with Hide amounts on (goalwords.js:16, home.js:942,950)
- CARBON-SWEEP2-4: reproduces on Home: Save-Data cold #/home has no bell at 10 s; without Save-Data it appears only by 15 s
- CARBON-3-pre-1/-2/-3: content areas (CC/CM), not Home/Reports

**Not covered:**
- the copy account (the lead's pass)
- Kurenai words for a report or the story (model call, forbidden)
- actual PDF/Text/CSV/PNG export files
- term and year reports with data (none saved on any account)
- Today's three from a Morning Review on Home
- Home on the Sample account below mac

## November re-check

| id | verdict | note |
|---|---|---|
| HR-01 | fixed | Continue desks ordered by last study (dense: IT, Maths, CS, Collection); spaces join once started |
| HR-02 | fixed | reportstore.js:328-337 rebuilds a saved empty week once Focus exists; dense rebuild of 6 weeks equals the saved facts |
| HR-04 | fixed | Money speaks in Upcoming (rule 'Phone contract is due on Fri 4 Dec', masked under Hide amounts); spaces via KOS.today.spaces |
| HR-05 | fixed | Home Study hours and Reports agree: week 30 Nov 17 min both; week 23 Nov 157 min = Home's per-day sums |
| HR-16 | fixed | a tick after the 30-day milestone was recorded paid 1 gold (no repeat); see HR-33 for the toast |
| HR-17 | fixed | code 60 + ja 30 min week: 'Code took the largest share, 1h of 1h 47m'; Home legend Code/Japanese with hues |
| HR-18 | fixed | Daily goal directives are links (home.js:627-640), no pay |
| HR-31 | fixed | report.js:473-488 reads KOS.mediadb.activeEvent |
| HR-08 | fixed | heat grid spans 01–23 (week 23 Nov shows 01:22 and 02:27 blocks) |
| HR-09 | fixed | Share dialog closes on Back (0 overlays after history.back) |
| HR-13 | fixed | Focus overview headline 'many of them late at night' beside Night Owl |
| HR-21 | fixed | habit tick Undo writes one correction (−5 XP −1 gold −2 HP) |
| HR-22 | fixed | Empty account: 0 reports saved, 0 report notifications, Reports shows 'first weekly report arrives on Monday' |
| HR-23 | fixed | Home split and Reports keys include study spaces |
| HR-24 | fixed | home.js:191-193 skips an exam already sat (KOS.todo.examSat) — code read |
| HR-26 | still open | the week template is fixed, but the story, month narrative and climber persona keep 'on N of M days' beside Focus time — filed as HR-35 |
| HR-29 | not reproducible | examMins reads KOS.todo.minsFor (one definition); not exercised with a renamed exam |
| HR-30 | fixed | #stage scrollTop 781 kept across a background rerender |
| HR-03 | still open | Phase 3; W7 now folds the day list under the greeting on iPad portrait but it overflows the hero — HR-32 |
| HR-06 | still open | Phase 3: 'Daily goal 0 / 4' shows 3 (Sample) |
| HR-07 | still open | Phase 3: season chip still covers the Daily goal count at ipadl |
| HR-11 | still open | Phase 3: '3 overdue' with 2 shown |
| HR-12 | fixed | goals#4: ring has a visible 'days left' caption and is no longer aria-hidden |
| HR-27 | still open | Phase 3: Upcoming still prints 'compsci' |
| HR-28 | still open | Phase 3, partly improved by U3 (4 habits, open first); still no 'N more' |
