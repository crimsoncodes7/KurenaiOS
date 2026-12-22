# The quality programme: final report

> **DRAFT, 22 December 2026.** Everything here is done and checked except the
> last part: your own check on a real Mac, iPad and iPhone
> ([section 7](#7-your-check-on-real-devices)). `kos-qol-22` is not released.

**In short.** Between 19 November and 22 December 2026 the programme shipped 21
releases, `kos-qol-1` to `kos-qol-21`. Every finding on its lists is closed bar
one, which was put off on purpose. The app now loads about a third less code
when it starts. Along the way we found and fixed several faults that could have
lost data or hidden your exam questions; section 4 lists the eight that mattered
most.

## 1. What was asked, and where it stands

The plan is [`PLAN.md`](PLAN.md). It came from your marks on the review page:
167 to build, 30 for later, 13 no.

| Phase | What it was | Released in |
|---|---|---|
| 1 | Bugs, exam content, your own requests, daily friction and speed | `kos-qol-1` to `kos-qol-4` |
| 2 | A second full audit, 21 areas, six screen sizes, four accounts | findings fixed in `kos-qol-5` to `kos-qol-17` |
| 3 | November's layout, touch and polish findings, in 13 waves | `kos-qol-18`, `kos-qol-19` |
| 4 | Help & Guide, the Changelog and the What's New note | `kos-qol-20` |
| 5 | Rules and tests that stop the same problems coming back | `kos-qol-21` |
| 6 | The checklist, this report and the update fix | on `feat/phase-6`, not released |

`kos-qol-13` to `kos-qol-16` also carried things you asked for on the way: the
one-row ink toolbar, Code's practice banks and weekend projects, and the locks
between units.

## 2. The findings

There were two lists. They share no ids, so the total is 589.

| List | P0 | P1 | P2 | P3 | Total |
|---|---|---|---|---|---|
| November's layout and polish (Phase 3) | 0 | 12 | 147 | 184 | **343** |
| December's audit (Phase 2) | 5 | 37 | 108 | 96 | **246** |

**November's 343.** 341 are fixed, and some of those had already been fixed by
the time their turn came. The other two:

- **AX-09, vibration: put off.** A web page cannot vibrate an iPhone or iPad.
- **CL-30, percentage for visual novels: kept as it is.** You had already
  decided against it.

November's audit marked 25 more layout and polish findings. They are not in the
343 because they were settled before Phase 3 began: 18 P1s already fixed, and 7
made pointless by the Exams rework.

**December's 246.** All closed. 237 were real. The other 9 were repeats, or did
not hold up when checked again. 16 were things November had fixed that had
come back, which is why Phase 5 is about tests.

Every finding, with its page and its test, is in the checklist
([`w10/w10.json`](w10/w10.json)).

## 3. The measures

| Measure | Start | Now |
|---|---|---|
| Tests that must all pass | 177 suites | **235** suites |
| Code loaded at start (JavaScript) | 8,268,374 bytes | **5,346,475** bytes, 35% less |
| Two parts sharing one CSS name (`smoke119`) | 36 | **0** |
| Controls too small or misshapen for touch (`smoke230`) | 1,208 | **64** |

- **The start column** is `kos-integrity-23`, the release before the programme.
  The touch test did not exist then, so its start is 13 December, the day it
  was written.
- **31 and 1,015** are the same two measures part of the way through: the name
  clashes after Wave 1 (Phase 3 began at 35), and the touch count as Wave 3
  began.
- **The biggest drop in code was `kos-qol-3`**, from 8.1 to 5.4 MB, when pages
  began to load on first use.
- **The 64 left.** 62 are big enough to tap but not round or square, and 56 of
  those are the Gold Shop's item cards. Two really are small: the ✕ on a file in
  the OOP lab. That is one button, counted on the iPad and on the iPhone.

## 4. The faults that mattered most

| What could happen | Found by | Fixed in |
|---|---|---|
| Saving an open goal or assignment while another device synced could overwrite that device's record (SY-38), and Delete could hit the wrong goal (GO-28) | December audit | `kos-qol-5`, `kos-qol-6` |
| Importing a statement could offer to replace, and so delete, a whole earlier import (MG-61) | December audit | `kos-qol-7` |
| 1,286 exam questions never appeared in a real browser: 693 for CS and IT, 593 for Maths (CC-29, CM-31) | December audit | `kos-qol-7` |
| A backup that could not read the Collection or the files emptied them when restored | Building Phase 5 | `kos-qol-21` |
| So did a backup file that had been cut short | Building Phase 5 | `kos-qol-21` |
| After such a restore, sync then deleted the same things from your account, also when a device linked again | The read-only review before release | `kos-qol-21` |
| The Reminders badge counted an overdue reminder twice | Building Phase 5 | `kos-qol-21` |
| A device updating in the seconds after a release could keep a mix of old and new files | Checking `kos-qol-21` live | `feat/phase-6`, **not released** |

Tests alone would not have found the last one. It showed up because production
is compared with the build, file by file, after each release.

## 5. The update fix (Phase 6)

**The cause.** For a few seconds after a release, Cloudflare can still send the
last release's files. It also answers a missing file with the home page and a
"found" code. The app saved whatever it was sent.

**The fix.** Each release now lists every file with a fingerprint. A device
checks each file against the list, asks again for any that are wrong, and
switches only when all of them are right. If they never are, the old version
simply carries on.

**The proof.** `smoke255` runs an update against a half-updated server in a real
browser: 6 of 6 pass, and 5 of the 6 fail with `kos-qol-21`'s code. The real app,
all 499 files, updated from `kos-qol-21` over such a server with no wrong files
and then opened offline. Start-up code did not grow.

**One limit.** The update to `kos-qol-22` is fetched by the new code, so it is
protected. Real Cloudflare can only be tested by releasing.

## 6. What is still open

**Waiting for you**

- The checklist (section 7).
- Whether to fix the sideways zoom on the iPhone. iPhone Safari zooms in when
  you tap a field under 16px. The rule that prevents it stops at 700px wide,
  and a sideways iPhone is wider. In the Sample account, 158 fields across the
  82 screens fall under 16px there. Letting the same rule cover short touch
  screens takes that to 0. It is one line in `css/floors.css`, tried but not
  added:

  ```css
  @media (max-width: 700px), (max-height: 500px) and (pointer: coarse) {
  ```

  It does not change the iPad, which has the same 158 fields under 16px. If the
  iPad zooms too, say so on the checklist and the rule can cover it as well.
- Two repairs on your own data, which only you should press: the doubled
  statement in Money (MG-90) and the refund for four old themes (SC-90).

**Known and small**

- Three CS quiz questions only make sense after another question (one in
  4.3.1.1, two in 4.3.2.1).
- A card with one or two items can still have some empty space inside it.
- Signing in to Google and Todoist for real has not been tried. It has only
  been tested with stand-ins.
- An update downloads every file again. Now that files have fingerprints, it
  could skip the ones that have not changed. Not built.

**Later, by your choice.** The 30 items you marked Later, and the 7 moved there
with your approval, are in [`PLAN.md`](PLAN.md).

## 7. Your check on real devices

The list: <https://claude.ai/artifact/62xskZFicPFWT4F21TGkEE> (private to you).
38 pages and 129 checks: 79 on the Mac, 109 on the iPad and 114 on the iPhone.
Start with "Do these first". One check, accepting the next update, has to wait
until `kos-qol-22` is live.

*To be filled in from the list when you have finished.*

| Device | Checks done | Problems | Date |
|---|---|---|---|
| Mac | _ of 79 | | |
| iPad | _ of 109 | | |
| iPhone | _ of 114 | | |

| Question | Your answer |
|---|---|
| Does Safari return you to the menu button on the iPad? | |
| And on the iPhone? | |
| Does a sideways iPhone zoom in on a field? | |
| Fix the sideways zoom in `kos-qol-22`? | |
| Ready to release `kos-qol-22`? | |

**Problems found, and what was done about each**

| Check | Device | What happened | Result |
|---|---|---|---|
| | | | |

## 8. How this was checked

- **Counts of findings** come from the audits' own files on `audit/2026-12` and
  the wave plan ([`neon/W3_W9_PLAN.md`](neon/W3_W9_PLAN.md)), counted by
  `w10/build.py`. It stops if a finding is missing or listed twice.
- **Code sizes** are the scripts loaded at start, measured from Git at each
  release.
- **The two test measures** are read from the history of their baseline files.
- **Not checked:** anything on a real iPad or iPhone. Those checks used Chrome
  at the same screen sizes, and Chrome is not Safari.
