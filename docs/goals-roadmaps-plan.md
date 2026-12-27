# Goals 2.0: Roadmaps and Capabilities (plan, revision 3)

Asked for on 27 December 2026. Roadmap 5.24. **A planning document only: no
code, no tests, no migration.** It grows Productivity → **Goals** so that a
goal can also be a plan that runs for years.

**Parked.** Nothing here is built until both of these are live:

1. Phase 6 of the quality programme (`kos-qol-22`, branch `feat/phase-6`);
2. the state document's move from `localStorage` to IndexedDB
   (`bk:data-integrity#1`).

The one exception you may still make is **Slice 0**: whether it runs before or
after those two is not decided (§19). Until you say, it waits as well.

The references to code below are to `main` at `9ac8008b`; read them again before
building.

Revision 2 followed a check of the first draft against the code, with the merge
rules run for real, before and after the changes. It corrected how things are
marked done, how pivots and pauses are kept, purging, long totals and Maintain
Mode. Revision 3 records your decisions (§19).

**How to read it.** §0 is the whole plan on a page. §2 is where the plan
pushes back on the brief. §19 is what you decided. Everything marked
**(new)** was not in the brief.

---

## Contents

0. [Summary](#0-summary)
1. [What exists today, and what it forces](#1-what-exists-today-and-what-it-forces)
2. [Pushback](#2-pushback)
3. [The model](#3-the-model)
4. [Records and stores](#4-records-and-stores)
5. [Sync, merge and conflicts](#5-sync-merge-and-conflicts)
6. [Evidence: how a Capability moves by itself](#6-evidence-how-a-capability-moves-by-itself)
7. [What is next, and status](#7-what-is-next-and-status)
8. [Plan B, pivots and re-planning](#8-plan-b-pivots-and-re-planning)
9. [Maintain Mode, load and check-ins](#9-maintain-mode-load-and-check-ins)
10. [The three templates](#10-the-three-templates)
11. [The views](#11-the-views)
12. [The tree's layout](#12-the-trees-layout)
13. [Kurenai as Roadmap Architect](#13-kurenai-as-roadmap-architect)
14. [The rest of the app](#14-the-rest-of-the-app)
15. [Boot, bundles and speed](#15-boot-bundles-and-speed)
16. [Edge cases and failures](#16-edge-cases-and-failures)
17. [Slices, exit checks and tests](#17-slices-exit-checks-and-tests)
18. [Invariants this would add, and risks](#18-invariants-this-would-add-and-risks)
19. [Decisions](#19-decisions)

---

## 0. Summary

- **Two tiers, one engine.** A simple goal stays exactly as it is
  (`state.goals`, not converted). A **Roadmap** is a new record beside it. What
  they share is the measuring: a Capability's evidence is read by the goal
  types that already exist (`KOS.goals.register`).
- **A Capability is kept once and used by many roadmaps.** Its figures are read
  from the app's own records and never stored a second time. The first time it
  is reached leaves a **mark**, so fading recall never re-locks work you have
  finished.
- **What happened is a row, never a flag.** Reaching, ticking, taking back,
  pivoting and pausing each **add** a row. Which plan is live, and what is done,
  is read from the rows. So two devices can never leave a roadmap with two live
  plans, and pivoting back is one more row.
- **Loops are prevented twice:** the editor refuses one, and every reader
  survives one, because two devices can each add a legal link and make a loop
  between them.
- **The plan is small and in the state document; the history is large and in
  its own store.** The first gets the three-way merge we already trust. The
  second is only ever added to.
- **Nothing here pays** XP, gold or HP, and a roadmap never locks anything.
- **At most 8 KB of JavaScript at boot.** Everything else loads on first use.
- **Some ground has to be laid first** ("Slice 0", §17). The most useful part of
  it, totals that outlive the 2,000-entry ledger, would help today's goals too.

---

## 1. What exists today, and what it forces

Read from the code on 27 December 2026. The merge claims marked **✓ run** were
run against the real `js/core/cloudmerge.js`, here and in the sections after.

### 1.1 Goals

| Fact | Where | What it forces |
|---|---|---|
| A goal type declares one `pick` (records and shares) and `register()` builds both its figure and its *What counted* list | `goals.js` `fromPicks`, invariant 5b | A Capability's evidence uses these types. No second measuring engine |
| `compute()` **writes** (status, baselines, ended periods, receipts) | `goals.js` | A roadmap page may never call it to draw. It needs a read that stores nothing (§6.1) |
| `normalise()` rebuilds a goal from a fixed list of fields | `goals.js` | A new field on a goal is **erased** the first time an older copy of the app edits that goal. The link is kept on the roadmap, never on the goal |
| `data()` tests `v !== 3`, not `v < 3` | `goals.js` | Raising `state.goals.v` would make an older device strip every goal and write v3 back. **Never raise it**; use a new top-level key |
| Goal ids are a per-device counter, and `get()` does `Number(id)` | `goals.js` | A roadmap that stores a goal's id can end up pointing at another device's goal (Slice 0) |
| Deleting a goal tells nobody. Only exams unlink (`unlinkExam`) | `goals.js` | Every reader must cope with a missing source |
| A one-off goal past its deadline becomes *failed* | `derive()` | Right for a month, wrong for three years. A roadmap has no failed state |

### 1.2 The merge

| Fact | What it forces |
|---|---|
| In a **record array**, the later `updatedAt` wins a field both sides changed. In a **keyed map** it is ignored and the merging device wins | Roadmaps, steps and Capabilities are record arrays, registered in `RECORDS` |
| Two devices each adding one entry to a plain list of ids **lose one** ✓ run | Prerequisites are a keyed map inside the record: `needs: {"c-…": {at}}`. Both survive ✓ run, on older copies of the app too |
| A deletion beats an edit made elsewhere ✓ run | Nothing is hard-deleted at once. `gone: <time>` keeps the other device's edit ✓ run (§5.1 says when it is purged) |
| Two legal links can merge into a **loop**, with no conflict reported ✓ run | §5.3 |
| An older app keeps and pushes back a top-level key it does not know | A new key, `state.roadmaps`, is safe on day one |
| A default value in a new key counts as this device's own edit | `state.roadmaps` has **no entry in `DEFAULTS`**. It is made on first use |
| `userData()` decides whether a device "has data" from `RECORDS` and a hand-kept list | Register the arrays, or a device holding only roadmaps counts as empty at first link (invariant 34) |

### 1.3 Evidence: three gaps in the brief

1. **There are no Focus tags.** A session links to a subject, topics, an
   assignment or an event; its objective is free text. A Capability such as
   "Interview practice" has nothing to attach to. §6.3 adds one link, *For*.
2. **Long totals fall.** Goals read `state.sessions`, which keeps the newest
   **2,000** entries. Older ones go to an archive (`KOS.ledgerArchive`) that
   stays on one device, does not sync, and is read by nothing but the backup.
   So "300 hours of Python" starts **going down** once its early sessions pass
   the cap. Nothing is destroyed, but nothing can add it up. §6.4 fixes that for
   goals and Capabilities alike.
3. **Evidence falls.** Topic colours, recall, Mind's Recall rung and stable
   Japanese words all decay. Without a mark, a finished prerequisite would
   quietly reopen (§3.4).

Two smaller ones: no date is stored for when a topic was completed, so "done
in March" is known only from now on; and there is no subject outside the seven
in `KOS.subjects`, so a skill the app does not teach is measured by *For* time,
a count you keep, or proof.

### 1.4 The IndexedDB move is not designed yet

Its written scope is one sentence (`docs/qol/PLAN.md`): per-record writes, and
cross-tab coordination. No object stores, no migration, and no decision on
whether the state is still read at once at boot. So this plan cannot fit "the
planned schema". It says instead **what it needs** from the move (§4.4), and
that list should be read when the move is designed.

### 1.5 The Assistant and the hand-off

- One approval waits at a time, for two minutes, and **moving to another page
  cancels it**. A request has 8 turns and 12 tool calls. That suits "move this
  step to March". It does not suit drafting forty steps you want to look over.
- The hand-off to Claude or Gemini (invariant 170) refuses a date more than
  400 days ahead, takes at most 40 changes, and no change can refer to another
  made in the same reply. A roadmap cannot be written that way today.
  `KOS.outUI.hand(cfg)` does take a reply of another shape (the Creatives
  critique uses it), and that is the way in (§13).

### 1.6 The page

- `KOS.views.goals` declares that it reads everything (`["*"]`), so any
  background change redraws it. A Capability's bars read almost everything too,
  so a view of its own is not enough: `roadmaps` has to be registered as a
  **task page** in `redraw.js` (`TASK`), so changes wait behind the Refresh chip
  and never move the tree under your finger (invariant 165). Its key list
  depends on the route: the list, tree and Log need only the roadmap records.
- `#/goals/<word>` treats any non-number as a tab and falls back to *All*
  without a word. Another reason for a view of its own.
- No layered graph layout exists. The nearest pieces are `circuitLayout`
  (`figdiagram.js`), the braid's lane packing (`pacing.js`), the OOP sandbox's
  zoom arithmetic and the Portfolio viewer's pinch.

---

## 2. Pushback

The locked decisions stand. These are the places where building them literally
would cost more than it gives. Each has a recommendation; every one that changes
something in the brief was put to you and agreed (§19).

| # | In the brief | The problem | Recommended |
|---|---|---|---|
| P1 | Roadmap Architect in Slice 3 | **Typing the plan in is the biggest barrier.** Without a draft, Slice 1 ships an empty form with forty fields | Bring the *hand-off* half into Slice 1: copy a prompt, paste back a whole roadmap, look it over, apply. The in-app half stays in Slice 3 |
| P2 | Maintain Mode in Slice 2 | The Lifestyle template ships in Slice 1 and is driven by consistency. Without Maintain Mode its first exam week is a wall of misses | Move a simple Maintain Mode into Slice 1 |
| P3 | Five statuses everywhere | "At Risk" means nothing without a hard date, and a lifestyle is never "Ahead" | One engine, but each template shows only the words that can be true for it (§7.3) |
| P4 | Active Load guardrail | A score for "load" is an invention | Hours: what the roadmaps ask for a week against what they have really been getting. It advises and never blocks |
| P5 | Monthly and quarterly check-ins | There are already Morning, Afternoon and Evening Reviews, and weekly, monthly, termly and yearly Reports. One more ritual gets skipped | The check-in is a **card beside the month's Report**, two minutes, most of it filled in. A quarter is the same card with one extra question |
| P6 | A percentage for progress | Averaging "3 of 10 topics" with "sat the interview" is a number with no meaning | Counts and phases ("Phase 2 of 4 · 7 of 19 steps"). A percentage appears only on one measured bar |
| P7 | Full pan and zoom | A free canvas traps the finger on an iPad and loses its place on a redraw | Panning is ordinary **scrolling**, zoom is three levels of detail. It feels the same and needs no gesture code for panning |
| P8 | Four views | The tree is the most work and the least often opened | Kept, in Slice 2. If the outline from Slice 1 already answers the question on the Mac, the tree stays small |
| P9 | Plan B and C branches | A fully planned Plan B is planning you will probably throw away | A dormant branch is a **sketch**: a trigger, and at most 8 steps with lengths but no dates. It gets dates when it goes live |
| P10 | "One-click pivot" | One click is right for the act and wrong for the decision | One button, then one preview of exactly what changes, then Pivot. It can be undone, and turned back at any time later |
| P11 | Now is the default view, *and* Career leads with the Timeline | Both cannot open first | **Now always opens first**, and the template decides what sits beside it: Career gets a strip of the next hard dates. After that the app remembers the view you used last |

**What must not creep in:** levels inside a Capability (make two Capabilities
instead), links that need "either of these", roadmaps that contain roadmaps,
per-step colours or icons, per-step comments, and a general tag system.

---

## 3. The model

### 3.1 The words

| Word | What it is |
|---|---|
| **Goal** | What exists today. One figure, one target, perhaps a date. Unchanged |
| **Roadmap** | A destination: a title, a **why**, a template, phases, steps, and perhaps a Plan B |
| **Phase** | A named stretch of a roadmap. Also the *pillar* of a Lifestyle roadmap |
| **Step** | One line of a roadmap. Three kinds: **do** (an action), **capability** (needs a shared one), **gate** (a date someone else sets) |
| **Capability** | Something you can do, or a habit you hold, kept once for the whole app |
| **Bar** | One measured condition on a Capability ("40 graded problems passed") |
| **Proof** | A thing that shows it: a capstone, a portfolio work, a file, a link |
| **Branch** | Another way to the same destination, asleep until you pivot |

### 3.2 A goal can be promoted, and is never converted

*Make it a roadmap* is on a goal's page and on the New goal form. It opens the
new-roadmap form with the goal's title, words and date filled in, **and offers
what the goal measures as the first Capability's first bar**, already ticked: a
bar has the same shape as a goal's source (`type`, `links`, `params`,
`target`). It is a copy. The roadmap keeps `goalId`.

The goal itself does not change; its page gains one line, "Part of
*<roadmap>*", found by looking the other way. Deleting the roadmap leaves the
goal. Deleting the goal leaves the roadmap, which then says its goal was
removed. There is no "demote", because nothing was converted.

A bar is read by the same code as a goal, but it has no deadline, never fails
and never appears in the Goals list.

### 3.3 What may need what

```
Capability  → needs →  Capability          (one graph for the whole app)
Step        → needs →  Step                (in the same roadmap only)
Step        → needs →  Capability
```

A Capability never needs a step, and a step never needs another roadmap's
step. That is the whole trick for keeping loops manageable **(new)**: a loop
can only sit among Capabilities, or inside one roadmap. Two small checks cover
every case, and no roadmap can break another. When one roadmap truly depends on
another, the shared thing is a Capability, which is what Capabilities are for.

### 3.4 Reached, held and slipping

A Capability is one of two kinds:

- **Reach** (Python Core, a driving licence): done once.
- **Hold** (a sleep routine, weekly practice): never "done"; it is holding or
  it is not.

| State | When |
|---|---|
| Not started | no evidence |
| Building | some evidence, bars not all met |
| **Reached** | every bar met, and the proof given if it asks for one. Leaves a mark with the date and the figures |
| Reached, needs a refresh | has its mark, but a bar has since fallen below 80% of its target |
| Holding / Slipping | a *hold* Capability at or under its target over the last 28 days |

**A mark is not taken back by decay.** Steps that needed it stay open to you,
and a step you finished stays finished. "Needs a refresh" is an offer (a review
session, a short project), not a lock. A *hold* Capability leaves its mark the
first time it has held for 28 days; after that slipping is shown but closes
nothing.

**Taking it back by hand is allowed**, and says what it does first: "3 steps in
2 roadmaps are waiting on this. Two are done and stay done. One goes back to
Waiting." It adds a *back* row; nothing is deleted. From then on the app **does
not mark it reached by itself**, because its bars are usually still met and it
would undo you within a day. It says "The figures are met again" and waits for
you to press Reached.

**A roadmap advises. It never locks.** A step whose needs are not met shows as
*Waiting on Python Core* and is left out of Now. "Start anyway" is always
there. The study spaces do have locks of their own (invariant 2: a unit opens
once what it builds on is finished), so a step that points at a locked lesson
reads `KOS.studyLock` and offers the unit that opens it, instead of a button
that lands on a locked page.

### 3.5 How sure the app is **(new)**

Every reached Capability and finished step says how it is known:

- **Measured**: the app's own records;
- **Proven**: a proof is attached;
- **Your word**: you ticked it.

All three count. The label is what makes "auto-driven progress" trustworthy,
and later it is what makes the evidence list worth sending to anyone (§14).

---

## 4. Records and stores

### 4.1 Where each part lives, and why

| Part | Where | Why |
|---|---|---|
| Roadmaps, steps, Capabilities, turns, marks | the state document, `state.roadmaps` | Small, edited on several devices, and needs the field-by-field three-way merge with a base. A side store replicates **whole rows, last push wins**, which is exactly how edits get lost |
| The Log, snapshots, counts you keep by hand | a new database, `kurenai-os-roadmaps` | Grows for years and is only added to, so whole rows are safe |
| Zoom, folded phases, the last view, the brief for Home, a proposal waiting (§13.2) | `state.ui.roadmaps` | Per device, never synced |
| A measured figure | nowhere | Read each time from its owner (invariants 5b, 26d). Only the *moment* something was done is kept, as a mark |

**Rejected: everything in its own database.** It looks tidier, but it means
writing a second three-way merge (bases, field rules, tab locking) to equal
what the state document already has. Ink did that because strokes needed it.
Here it would be the most likely source of the next sync bug.

**Size** (an estimate, to be measured in Slice 1): a step is about 350 bytes and
a mark about 100, so eight roadmaps of forty steps and sixty Capabilities come
to about 200 KB. That is one more reason to wait for the move off
`localStorage`.

### 4.2 The state part

```
state.roadmaps = {
  v: 1,                          read as "v < N", unknown fields KEPT
  maps:  [Roadmap],              registered in RECORDS
  steps: [Step],                 registered
  caps:  [Capability],           registered
  turns: [Turn],                 registered; added to, never removed
  marks: { "k-…": {of, kind: done | back, at, how, figures} }
                                 of = a step or a Capability; only added to
}
```

All ids are `KOS.store.newId(prefix)`: random strings, never re-keyed.

```
Roadmap     id "m-…", title, why, template: career | skill | lifestyle,
            state: draft | active | parked | arrived | closed, closedWhy,
            goalId (or null), hours (a week, what it asks for),
            phases:   { "f-…": {name, rank, from, to, note, gone} },
            branches: { "b-…": {name, rank, leaves: <phase>, back: <phase>|null,
                        when, by: <date>, test: <bar>|null, gone} },
            checkEvery: month | term | off, pack: {id, at} | null,
            private, pinned, rank, gone, createdAt, updatedAt

Step        id "n-…", map, phase, branch (null = the main line),
            kind: do | cap | gate, title, note, cap (when kind is cap),
            needs: { "<step or cap>": {at, off} },
            weeks (how long it takes; may be a part of one),
            from, to, dateKind: hard | soft | expected, checkedAt, url,
            link: {kind, id, label, lastDate} | null,
            waitingOn, skipped, missed, rank,
            gone, createdAt, updatedAt

Capability  id "c-…", title, why, kind: reach | hold,
            bars:   { "r-…": {type, links, params, target, countFrom,
                      label, rank, off, gone} },
            proof:  {asked: bool, what},
            proofs: { "p-…": {kind, ref, label, at, gone} },
            needs:  { "<cap>": {at, off} },
            mergedInto, archived, private, gone, createdAt, updatedAt

Turn        id "t-…", map (or "*" for all of them), at,
            kind: start | pivot | replan | pause | resume,
            to, start, shift, until, why,
            base: {end, room: {"<gate>": days}},
            gone, updatedAt
```

Notes on the choices:

- **Everything plural inside a record is a keyed map with a `rank`**, never a
  list. The merge cannot order a list two devices changed, and a map merges
  entry by entry on every version of the app. Order is `rank`, then id.
- **Every entry in those maps has its own `gone`.** Removing the key outright
  loses it for good when another device has just used it: a pivot to a branch
  that no longer exists leaves no live plan ✓ run. A pivot to a removed branch
  keeps it live and lists it under *Needs a look*; a step in a removed phase
  shows under the phase before.
- **What is done is read from `marks`.** A step or Capability is done if it has
  a *done* mark later than its latest *back* mark; the date shown is the
  earliest of those. Each mark has a random key, so two devices marking the same
  thing simply leave two, on old and new copies of the app alike. (A key like
  `<cap>|1` with "the earliest wins" would be merged field by field by an older
  copy, giving a mark nobody made ✓ run.)
- **A bar, a proof and a link carry their own `label`**, so a source that
  disappears can still be named. A gate that is an exam reads its date live
  (invariant 128) and keeps `lastDate` for the day the exam is gone, refreshed
  without touching `updatedAt`. No hook is needed when an exam is deleted, on
  this device or another.
- **Raw topic links are kept as picked.** `KOS.spec.normaliseRefs` drops a ref
  it does not know without a word; a roadmap has to say "this lesson is no
  longer in the app" instead.
- **The normaliser carries unknown fields through**, unlike `goals.normalise`,
  so Slice 2's fields survive a device still on Slice 1.

### 4.3 The new database

```
kurenai-os-roadmaps<suffix>, version 1
  log     keyPath "id"   indexes: map, at     one line of history
  snaps   keyPath "id"   indexes: map, at     a roadmap as it was
  counts  keyPath "id"   indexes: bar, at     {id, cap, bar, at, n, note}
  del     keyPath "id"                        tombstones
```

- **`log`**: `{id, map, cap, at, kind, words, facts}`. Kinds: made, edited (one
  line for an editing session, not one for each keystroke), step done, reached,
  gate moved or missed, pivot, re-planned, paused, check-in, **retrospective**,
  note. `facts` holds ids and figures; your own words are only in `words`.
- **`snaps`**: a whole roadmap and its steps, taken when it is activated and at
  every pivot, re-plan, applied draft and check-in. About 10–20 KB each and a
  handful a year. They are for looking back only: **nothing on a page is worked
  out from a snapshot**, because this store can arrive late or be refused. The
  first plan's end and room are kept on the turn (`base`).
- **`counts`**: one row each time you add to a count you keep by hand ("+5
  problems"), against one **bar**, so two counts on a Capability stay apart. A
  total is a **sum of rows**, so two devices adding 5 each make 10. This is the
  lesson of invariant 33e: a stored total cannot tell two equal additions from
  one.
- Replicated to `kos_roadmaps`, the same table shape and owner-only rules as
  `kos_mind`, with a `part` field in `data_json` (`log`, `snap`, `count`).
- A row in `KOS.stores` puts it in the full backup, restore, checkpoints and
  *Reset everything* (invariant 7).

**Recording starts in Slice 1**, even though the Log page is small then. History
that was not recorded cannot be filled in later **(new)**.

### 4.4 What this needs from the IndexedDB move

To be read by whoever designs `bk:data-integrity#1`:

1. A record is written on its own, addressed by its **path and id**
   (`roadmaps.steps` + `n-…`), so ticking one step does not rewrite the state.
   Something like `rows` with `keyPath: ["path", "id"]` would do.
2. The same three-way merge with a base, with the same rules for arrays, maps
   and `updatedAt`.
3. `KOS.store.transact` still means *one change, once, whatever tabs are open*.
4. A part can be **read on demand**. `roadmaps.steps` is not wanted at boot;
   `roadmaps.maps` nearly is not either.
5. Unknown parts are carried through, as unknown keys are today.

If the move keeps one document, nothing here changes but the size warning.
Everything goes through `KOS.roadmaps`, so the container can change under it.

---

## 5. Sync, merge and conflicts

### 5.1 The old bugs, and the rule each one gives

| What went wrong before | The rule here |
|---|---|
| Two equal amounts merged into one | No stored totals. Counts are rows and are summed |
| Ids made by a counter on each device met | Random string ids for everything new, and §5.6 for the old ids they point at |
| A list merged by position lost or doubled an item | No lists inside a record. Keyed maps and ranks |
| A no-op merge restamped a record and sent it round again | Reading, measuring and drawing never touch `updatedAt`. A mark is not an edit |
| One deed was paid twice | Nothing is paid |
| An Undo took back newer work | An Undo checks that what it made is unchanged, or says why it will not (171a) |
| A deleted row came back | `gone` is a field that merges. The side store clears its own tombstone when a live row arrives |

**Purging.** *Removed* offers a thing back for 90 days. It is really purged only
after **a year**, and never while a live step, link, turn or `mergedInto` names
it: a purge is a hard delete, and it would beat a device that brought the thing
back while offline ✓ run. A removed Capability something still uses is shown as
"Removed, but in use", with **Bring back**. A roadmap's steps, turns and marks
are purged with it.

### 5.2 Two devices, case by case

| The Mac does | The iPad does | Result |
|---|---|---|
| adds a prerequisite | adds another to the same step | both |
| renames a step | ticks it | both |
| renames it "A" | renames it "B" | the record touched last |
| removes a step | edits it | removed, and the edit is kept with it. *Removed* offers it back |
| removes a phase | adds a step to it | the step shows under the phase before, in *Needs a look* |
| removes Plan B | pivots to Plan B | Plan B is live, and *Needs a look* says it had been removed |
| pivots to B | ticks steps of A | B is live. A's ticks stay and still count |
| pivots to B | pivots to C | the later turn is live; both are in the Log; the page says "You pivoted twice" with a way back |
| pauses until 10 January | pauses until 10 February | paused time is the **union** of the two, never counted twice |
| archives or removes a Capability | adds it to a roadmap | it is used, and says so, with **Bring back** |
| makes "Python basics" | makes "Python basics" | two Capabilities. **Merge these** (§5.4) |
| reaches a Capability | reaches it too | two marks, read as one, the earlier |
| takes one back | the daily settle marks it | reached if the mark is later than the take-back; a device that has seen the take-back will not mark it |
| +5 problems | +5 problems | 10 |
| links A → B | links B → A | a loop: §5.3 |

The live plan is the **latest turn of kind *pivot* that is not undone**, by
`at` and then id. A pause or a re-plan is another kind and never hides a pivot.
No row is removed: Undo sets `gone`, and ending a pause early adds a *resume*.
Comparing `at` compares two devices' clocks, as `updatedAt` already does. The
worst a wrong clock can do is choose the wrong one of two pivots made at about
the same time, shown on the page and one press from being right.

### 5.3 Loops

**In the editor.** Adding "X needs Y" walks from Y along `needs`. If it arrives
at X, the link is refused with the path in words: "Data structures already
needs Python Core, through Algorithms." The picker leaves out choices that
would make a loop.

**After a merge.** Two good edits can make a loop and no check at the time
could have known. So the reader, not the merge, deals with it, always in this
order:

1. Resolve merged Capabilities (§5.4), then drop links from a thing to itself,
   doubles, links that are `off`, and links to something missing (listed under
   *Needs a look*).
2. Find the groups that loop (strongly connected components).
3. In each, set aside the link with the **latest `at`** (none counts as 0; a tie
   by the two ids). Repeat until there is no loop. Each pass removes a link, so
   it always ends.
4. Judge and draw the roadmap without the set-aside link.
5. Show it: "These two need each other. Which one comes first?" Your answer
   turns one link `off`. If two devices answer differently and both end up off,
   the question is asked again rather than losing the order without a word.

The choice depends only on the data, so both devices show the same thing. It is
**never repaired by itself**: two devices repairing it differently would undo
each other.

**Phase order is not a link.** A step in phase 1 can come to need one in phase
2. The need wins for what is ready; the tree draws it as a backwards link and
lists it in *Needs a look*. It is never treated as a loop.

### 5.4 Merging two Capabilities **(new)**

Duplicates will happen: two devices, two drafts, two names for one thing. *Merge
into…* sets `mergedInto` on one and changes nothing else.

- **One id stands for all of them.** Follow `mergedInto` to its end; if two
  devices merged them into each other ✓ run, the smallest id stands.
- **Every reader reads the set**: needs, marks, *For* time, counts. It is
  reached if any of them was, so a merge never re-locks a step.
- **Bars and proofs are not moved.** They are read together, and each can be
  turned `off`.
- So **undoing it is clearing one field**, and a link added on another device to
  the old one still arrives at the right place.

### 5.5 The side store's replicator

There are six hand-written replicators, and the reading for this plan found
that Mind's has a fault: a live row that arrives does not clear this device's
own tombstone, so an entry deleted on one device and edited on another goes back
and forth for ever. Money's does clear it. Recording attempts has the best
order: pull first, and hold a pull off a row whose deletion is still waiting to
be sent.

**Do not write a seventh.** Slice 0 makes one small `KOS.sideStore(def)` from
the attempts rules and moves Mind's Journal onto it, which fixes the fault and
gives back boot bytes. The ledger archive (§6.4) is its second user and Roadmaps
its third.

**The two halves arrive separately.** On a new or restored device the plan lands
before the counts do. So a count is **unknown** until this device's first pull
has finished, and the page never says "the evidence has been undone" about a
figure it does not know.

### 5.6 The old ids a roadmap points at

Goals and Pacing rows are still numbered by a counter on each device (`7`,
`p7`), and old assignments, reminders and events keep their numbers. When two
devices collide, the merge gives one a new number and rewrites only the
references it has been told about (invariant 33a). Two shapes here are beyond
what it can rewrite today: a link inside a keyed map, and a link that names its
own kind, where assignment 5 and reminder 5 must not be confused ✓ run.

1. Slice 0 gives new goals and Pacing rows random string ids.
2. `RECORDS` gains the references `maps.goalId`, `steps.link`, the bars' `links`
   and the proofs' `ref`, and `rewriteRefs` learns those two shapes.
3. As a net: a link whose record no longer matches its stored label is listed in
   *Needs a look* before it is believed.

### 5.7 Backup, restore and older copies

- `state.roadmaps` rides the state in the full backup without a change. The new
  database needs its one row in `KOS.stores`.
- Checkpoints and *What a restore will change* count them (`TALLY`).
- A restore is a forced push. Restoring a backup from before Roadmaps takes them
  away on every device, as it does for anything newer than the backup; the
  restore's own list has to say so. Rows made in the side store since the backup
  must be tombstoned or they come back at the next pull. That is a known gap for
  Money and Mind too; `KOS.sideStore` should close it once for all of them.
- **An older copy is not harmless.** It keeps `state.roadmaps` and pushes it
  back untouched. But it **removes** a notice of a kind it does not know,
  **blanks** a Pacing tag it does not know, **drops** a file link of a new kind,
  and reads a goal of a new type as a count of 0, which can mark it failed ✓
  read in the code. The merge then carries that everywhere. So those gates
  (`notify` KINDS, Pacing's tag pattern, `LINK_KINDS`, the new goal type ids)
  ship in **Slice 0's release**, before anything writes them, and Slice 1 says
  to update every device first.

---

## 6. Evidence: how a Capability moves by itself

### 6.1 One read, no writes

Add one export to the Goals engine:

```
KOS.goals.read(spec, {from, to}, cb)      → {current, target, unit, meta}
KOS.goals.readList(spec, {from, to}, cb)  → the What counted rows
```

`spec` is a bar. It calls the type's own `measure` and `list` and stores
nothing. Auto-tracked habits already borrow the types this way
(`KOS.goals.typeDef` in `routines.js`), so this gives an existing habit a
proper door.

### 6.2 What can drive a bar

| Source | Today | Needed |
|---|---|---|
| Topics Green, a unit finished, cards, recall | `topics-green`, `study-finish-unit`, `cards-reviewed`, `recall-rate` | – |
| Focus time by subject | `focus-hours`, `study-hours` | the long total (§6.4) |
| Focus time **for** this Capability | – | §6.3 |
| Code tasks, proven retrievals, a capstone | `code-tasks`, `code-retrievals`, `code-capstone` | a type for a **Code unit or path** (`KOS.code.unitState`) |
| Mind | – | a **concept's rung** (`KOS.mind.ladder`) |
| Japanese | `ja-facets`, `ja-kana-held`, `ja-words-stable` | a **checkpoint passed** (`KOS.ja.checkpointState`) |
| Creatives | `cr-studies`, `cr-projects`, `cr-words`, `cr-drill-days` | **portfolio pieces** (promoted ones only) |
| A habit or routine | `habit-streak`, `routine-days`, `routine-streak` | **share of days kept** over 28 days (`KOS.routines.summary`) |
| An exam's result | `exam_grade` and the other four | – |
| An assignment handed in | – | a type; the data is there and dated |
| Money in a pot | `money-save` | – (its amount follows Hide amounts and is never sent) |
| A count you keep | `custom-manual`, on a goal | rows in `counts` |

Each new one is an ordinary goal type, so **simple goals get them too**. That
is most of what "one engine" is worth in practice.

**Streaks make bad bars.** One missed day turns 90 into 0. The picker offers
"kept 80% of days" for a Capability and leaves streaks to goals.

### 6.3 Focus: one link, not tags

The Focus set-up gains one optional line, **For**, offering the Capabilities on
your active roadmaps. Starting Focus from a step fills it in.

- It is stored on each stretch (`cap`), so a session switched half-way splits
  its time. That needs `cap` in more places than it looks: `segOf`, `sameSeg`
  and the logged segment in `focus.js` (two stretches that differ only in *For*
  count as one today), `KOS.sessions.parts()`, and the running and handed-off
  session.
- One Capability for each stretch, so an hour is never counted twice.
- Chosen, before or during a session, only on the Focus page (invariant 4e).
- If the subject already says enough (a Maths session, a Maths bar), nothing is
  asked.
- A session logged without it can be given one afterwards, in the ended
  session's review.

A general tag system was considered and left out: tags need naming, spelling
and tidying, and this needs one tap.

### 6.4 Totals that last for years

**Sync the ledger's archive, and let long totals read it.** The archive already
exists: one row for each old session, keyed `<id>|<ts>`, on whichever device
trimmed it. Made the second user of `KOS.sideStore`, two devices' halves become
one full set.

- A goal or bar reads the live ledger **and** the archive from its start date,
  leaving out a session found in both.
- So any range works, including one that starts mid-month; a session that comes
  from an offline device late is still counted; and *What counted* can list
  every session, however old.
- Adding up years of rows each time is slow, so each device keeps a **monthly
  sum it can always rebuild** (by subject and by Capability). It is a cache: not
  synced, not backed up, never the record.
- About 300 bytes a session: roughly 1 MB a year at ten a day, in IndexedDB.

*Considered first and rejected:* a monthly total in the state, the larger figure
winning, as the Badge Wall does. It fails here: two devices that each hold half
of March give the larger half and not the sum, and a goal that starts on 20 March
cannot use a March total at all.

This helps an ordinary goal of "300 hours by the summer" as well, and it is
**independent of everything else in this plan**. It does change what the archive
promises today (its own header, and the persistence notes in `CLAUDE.md`, call it
local and history only); you agreed to that on 27 December 2026 (§19).

### 6.5 When it is worked out

- On opening a roadmap or a Capability, and once a day in an idle moment if you
  have an active roadmap. This is the **settle**.
- A page draws first and writes nothing. The settle then runs beside it and adds
  any new marks through `KOS.store.transact`, only if there is none, so two tabs
  make one.
- A figure that cannot be read (a bundle not in, IndexedDB refused, counts not
  pulled yet) is **unknown**, never zero, and never makes a Capability slip.
- A Money bar's amount is always the masked one when amounts are hidden, and no
  Money figure is kept in a mark or the Log.

### 6.6 What finishes a step

| The step | Is done when | How |
|---|---|---|
| do, no link | you tick it | a mark, "your word" |
| do, linked to a lesson or unit | its own four checks are done | the settle leaves a mark |
| … an assignment | it is submitted or done | the same |
| … a Reminder or a Pacing row | it is ticked | the same |
| … an event | never by itself: a date passing is not a deed | you tick it |
| capability | the Capability is reached, or for a *hold*, first held | read from its mark |
| gate | you say it is done, or its exam has a result | a mark |

Once marked, **nothing that happens to the linked record reopens it**: not
un-ticking, not deleting. You can take it back by hand. If the record is deleted
before any settle saw it done, the step is listed in *Needs a look*.

---

## 7. What is next, and status

### 7.1 Ready

A step is **ready** when it is on the live line, not done, not skipped, not
*waiting on* someone, and everything it needs is done. A step that **is** a
Capability also takes that Capability's own needs.

*The live line* is the main line up to where the live branch leaves it, then the
branch, then the main line again from where the branch comes back.

A needed Capability that has no step of its own in this roadmap still has to be
worked on. It appears in Now, the outline and the tree as a **borrowed row**
("Linear algebra, needed by Machine learning"), with its own button. Now is
never empty while something could be done.

Now shows ready steps in this order:

1. a hard date, the one with the least room first (§7.2);
2. your own order of roadmaps;
3. the phase you are in;
4. **what opens the most** **(new)**: a Capability that three steps in two
   roadmaps wait on comes before one that nothing waits on, and says so:
   "Moves 2 roadmaps";
5. rank, then id.

Three to five for a roadmap. Across all roadmaps: the first of each, then the
next, **five in all**. Never a scrolling list: more than five is a plan, not a
next step.

Each has one button that does it: Start Focus, Open the lesson, Review, +5, Put
in this week. A step that has none is ticked.

### 7.2 Room

`weeks` on a step is a rough length: under one, one, two, four, eight, more. For
each hard gate, walk back from its **closing** day along what it needs, taking
off each step's weeks. That gives the **latest start**, and the room is latest
start minus today. It is the "Start by" sum from Assignments and Exams, along a
chain. A window's opening day only stops the gate being ready early.

No lengths, no claim: "Add rough lengths to see if this fits".

### 7.3 Status

Worked out in this order; the first that holds is shown.

| | Status | Rule | Career | Skill | Lifestyle |
|---|---|---|---|---|---|
| 1 | *Too early to say* | the first 14 days | yes | yes | yes |
| 2 | *Maintaining* | in a pause (§9.1) | yes | yes | yes |
| 3 | **Blocked** | nothing can be worked on: all that is left waits on somebody or on a date | yes | yes | – |
| 4 | **At risk** | the latest start for a hard gate has already passed | yes | with a hard gate | – |
| 5 | **Drifting** | no evidence for 21 days; or, before a hard gate, over half the time gone and under half its steps done | yes | yes, as "Quiet" | – |
| 6 | **Slipping** | under target over 28 days | – | – | yes |
| 7 | **Ahead** | at least 10% more room than the plan began with | yes | – | – |
| 8 | **On track / Building / Holding** | otherwise | On track | Building | Holding |

- *Evidence* is a step finished, Focus time *For* it, a count added, or a rise
  in one of its bars.
- *What the plan began with* is `base` on the *start* turn, or the last re-plan.
- A Career roadmap with **only soft dates** has no room to run out of. It can be
  On track, Drifting or Blocked, never At risk or Ahead.
- A paused stretch is taken out of every sum, so an exam month is not drift.
- The status always comes with its reason in one line, and the one thing that
  changes it: "At risk: applications close on 1 December and Interview practice
  needs 8 weeks. It had to start by 6 October."
- Overdue uses `--alarm`. *Quiet* and *Slipping* do not: they are amber, never
  red. Nothing says "failed".
- Skill roadmaps compare the last 28 days with the hours **you** said a week,
  never with a date.

### 7.4 A hard date that passes **(new)**

The main event in a Career roadmap. After its last day a gate reads "Closed on
1 December" and asks once: **Done · Missed it · The date moved.** Until you
answer, the status is Blocked, not At risk for ever. *Missed it* offers three
ways on: a branch that is asleep, next year's date as *expected*, or closing the
roadmap. Steps that needed the gate wait with it.

---

## 8. Plan B, pivots and re-planning

### 8.1 A branch

It leaves the main line after a phase, may come back at a later one, and has a
**Switch if**: words, a date to decide by, and perhaps a test the app can check
("no offer by 1 December", "Paper 1 under a B"). At most two asleep at a time.

On the day, or when the test comes true, one notice: "Time to decide: *Plan B:
a degree apprenticeship*." **It never switches by itself.** The three answers:
Pivot, Not yet (a new date), Drop this branch.

### 8.2 The pivot

The preview says, before anything is saved:

- what goes to sleep, what wakes, and the dates the sketch gets, counted from
  the start you pick;
- **what still counts** **(new)**: "9 of the 14 things you have done carry
  over", with the Capabilities named. This is the moment shared Capabilities
  pay for themselves, and the moment a person most needs to see it;
- which gates no longer matter and which new ones do.

Pivot then adds **one row** to `turns`, and a snapshot and a line in the Log.
**No step is changed**, dates included. A sketched step's dates are worked out
from the turn's `start` and the `weeks` of the steps before it, until you set
one yourself. So nothing can be left half-pivoted when two devices meet, and
Undo has one row to undo.

**Pivoting back**, a day or a year later, is another turn. Plan A wakes with
every tick it had. Its soft dates move on by the time it slept, held as `shift`
on the turn and added when read; hard dates do not move.

### 8.3 Re-planning is a deed, not a leak **(new)**

Dates slide quietly in every planner until the plan means nothing. Here a soft
date can be moved freely, and the first plan's end stays on the *start* turn.
When the end has moved by more than a month, the page says "Finishing in March,
10 weeks later than first planned". **Re-plan** accepts that as the new plan
with one line of why. The Log then answers the question you will have in three
years: how many times did this move, and what for?

### 8.4 Dates somebody else sets **(new)**

Next year's application dates are not published yet, and last year's are a
guess. A gate's date is **confirmed** or **expected**, with a link and the day
you last checked. Expected dates are drawn with an open outline. An expected
date within 120 days that was last checked over 60 days ago asks to be checked.
**The app never looks it up.** A roadmap that is sure about a wrong deadline is
worse than none.

---

## 9. Maintain Mode, load and check-ins

### 9.1 Maintain Mode

For exam weeks, illness and holidays. One switch, on a roadmap or for all of
them: **from, until, and why** (exams, unwell, away, other). It must have an
end, six weeks at most; then it asks. Ending early is one press.

- **Career and Skill:** the clock stops. Now shows only hard dates and one
  small step.
- **Lifestyle:** the days inside it **can help and cannot hurt**. A day you kept
  counts; a day you did not is left out of the 28-day share, as if it had not
  been scheduled. (A minimum day already counts as kept, always, for a routine
  with minimum steps: invariants 142 and 143. A habit is one step and has no
  smaller version, so "do the minimum" alone would not protect it.)
- It **offers** itself when Exam Season starts (`KOS.exams.season`) or when the
  Daily Review's easy week is on. It is never turned on for you.
- It changes nothing in Routines or the Governor. HP, streaks and pay follow
  their own rules, and the card says so, because "Maintain Mode" sounds as if it
  might.

There are already four quiet states: Exam Season, easy week, catch-up and
holidays. This reads the first two and must not become a fifth switch for the
same thing.

### 9.2 Load

"Your roadmaps ask for about 14 hours a week. In a usual week they get 5. You
also do about 11 hours of other study."

- *Asked* is the sum of `hours` on active Career and Skill roadmaps.
- *Get* is the Focus time that counted **for them** (*For*, or a subject their
  bars use): the middle value of the last six whole weeks. Other Focus is shown
  beside it and not mixed in, or twelve hours of schoolwork would hide a roadmap
  that gets none.
- Lifestyle roadmaps are left out of the hours, since sleep and training are
  never Focus time. They count towards the limit below.
- Shown when you activate a roadmap and in the check-in; otherwise only when it
  is over by a third.
- **Three active roadmaps** is the point where the app asks: "This would be your
  fourth. Park one?" It lets you go on. *Parked* is a normal state with no
  shame in the words.

### 9.3 The check-in

A card beside the month's Report, on its first morning. Two minutes.

1. **What moved** (written for you): steps done, Capabilities reached, hours
   and kept days against what you said.
2. **Is this still right?** Keep · Change something · Maintain · Pivot · Park.
3. **Dates to check**, if any are old.
4. **One line** for the Log, if you want.

Once a term it adds **"Is it still worth it?"** and shows the *why* you wrote
at the start. That one question is the reason to have the check-in at all.

It is **drawn live from the roadmap** and is not part of the saved Report. A
month with nothing in it saves no Report, and that is when a check-in is needed
most, so when there is no Report the same card waits at the top of the Roadmaps
page. Missed ones do not pile up: the next covers the time since the last. No streak, no notice
after the first.

### 9.4 The retrospective

When a phase or a roadmap ends, and after a pivot, the Log offers three short
prompts, all of them optional: *What worked? What would you do differently? What
do you know now?* They are kept in the Log with your check-ins, and *Copy what I
can show* (§14) can quote them if you say so.

---

## 10. The three templates

One record, one set of pages. A template sets the starting phases, what sits
beside Now, which status words are used and what the form asks. It can be
changed later without losing anything.

| | Career / Outcome | Skill Mastery | Lifestyle / System |
|---|---|---|---|
| Beside Now | a strip of the next hard dates | the tree around where you are | the pillars |
| Next views | Timeline, Tree | Tree, Timeline | Log |
| Phases are | stretches of time | stages of ability | pillars, side by side |
| The form asks | the date that matters, what must be true by then, Plan B | hours a week, what proves it | the habits, the share of days to keep |
| Pace | room before hard dates | the last 28 days against your own rate | days kept over 28 |
| Never says | – | late | behind, ahead, overdue |
| Ends | arrived, or closed | every Capability reached | it does not; it is reviewed |

**Seeded examples, one a template**, in the Sample account only, never in
yours: *A year 2 internship*, *Python to applied machine learning*, *Sleep,
food and training*.

**Closing.** *Arrived* or *Closed*, with one line of why. Closing a roadmap you
have outgrown is a good outcome and the words say so. What you reached stays
yours, on the Capabilities page.

---

## 11. The views

A new view, `roadmaps`, under Productivity. **No new item on the rail or the
strip**: it is reached from Goals by a switch in the header, *Goals · Roadmaps ·
Capabilities*. (Goals' own week and month tabs move down beside its domain
filter.)

```
#/roadmaps                         all of them, and Now across them
#/roadmaps/<id>                    Now, or the view you used last
#/roadmaps/<id>/now | timeline | tree | log
#/roadmaps/capabilities            the shared list
#/roadmaps/capability/<id>         one, with What counted
```

**Now.** The heading is the roadmap, its phase and its status with the reason.
Beneath: the ready steps, each with its button. Beside them (never empty): what
the template puts there, what is waited on, and what was done last. Lifestyle
groups by pillar, each with its 28-day bar.

**Timeline.** Phases as rows, steps as bars, gates as diamonds, a Today line.
Three scales: a term, a year, all. A soft bar has faded ends; a hard date has a
solid edge; an expected one an open outline. A branch asleep is one dashed row
from its decision date. Steps with no dates sit in a tray under their phase and
are not given invented ones. Under 700px it is a list by month.

**Tree**, and the **outline** it always comes with. §12.

**Log.** The history, newest first, with your check-ins, retrospectives and
pivots standing out from small edits. *As it was* opens a snapshot, read only.

**Capabilities.** Grouped by state, with the roadmaps each one feeds, how it is
known (§3.5), and *Needs a refresh* first. This page answers "what can I
actually do?", and it may turn out to be the one that lasts longest.

### 11.1 Making and editing

- **Making one** is short: template, title, why, and then either **Draft it with
  Claude or Gemini** (§13) or a first phase and three steps. A new roadmap is a
  *draft* until you activate it. It can also start from a goal (§3.2).
- **All editing is in the outline.** *Add a step* sits at the end of each phase.
  A step opens in one dialog, the app's shared editor: title, phase, length and
  date first; everything else under *More*.
- **Order** uses the app's one way to rank a list (`KOS.ui.reorder`, invariant
  89a), which works by keyboard, and *Move to phase* in the step's menu. That is
  the only order you set by hand; the tree follows it.
- **Links** are added in the step ("Needs…") from a picker of this roadmap's
  steps and your Capabilities, never by drawing a line.
- **A count** has its *+* on the Capability's page and on its row in Now.

Before building, this needs a design round (Claude Design), as a guide and not
to the letter. The rules that bite: cards in a row end together (50d), no dead
space, no metric strip for three small facts (50c), 44px targets on the iPad
(69), and every surface added to `tools/lib/view-surfaces.js`, or the sweeps
pass without ever looking at it.

---

## 12. The tree's layout

Pure: `KOS.roadmapLayout.lay(graph, opts) → {nodes, edges, w, h}`. No DOM, no
clock, no random numbers, whole pixels. The same roadmap gives the same picture
on every device, whatever order its records arrived in. Nothing can be dragged,
and there is no X or Y in any record.

1. **Tidy the links** (§5.3): merged ids, self-links, loops.
2. **Fold.** Finished phases become one block ("Phase 1 · 8 done"). Then
   branches asleep, then phases two or more ahead, until at most **40** blocks
   are left. The phase you are in is never folded. Any block can be opened.
3. **Columns**, left to right, by the longest path of needs, with each phase
   starting after the one before. A need that points backwards (§5.3) is drawn
   but takes no part in this step, so there is always an answer. Left to right
   matches the timeline, so your sense of direction carries over.
4. **Lanes.** The live line is on top; each branch asleep has its own band
   beneath. A pivot swaps bands and does not shuffle everything.
5. **Order within a column.** Start by rank and id, then four passes of moving
   each block towards the middle of its neighbours, kept **only if it removes
   crossings**. This is what stops one new step from rearranging the page.
6. **Heights** on an 8px grid; long links pass through empty slots.
7. **Links** as rounded elbows, as the braid draws them.

**Visual grammar.** Never by colour alone: every tint comes with an icon and a
word.

| Meaning | Mark |
|---|---|
| The live line | solid link |
| A branch asleep | dashed link, quieter block |
| A shared Capability | double border, and "2 roadmaps" |
| **Done** | green tint and a tick |
| **Active** | accent tint: ready, or in progress |
| **Blocked** | in the phase you are in, but waiting on something. Says on what |
| **Drifting** | amber: active, with no evidence for longer than its own length |
| Later | no tint: a phase still to come |
| A gate | a cut corner and its date |
| A link set aside, or backwards | a broken link with *Which first?* |

**Moving around.** Panning is scrolling, with its momentum, in the app's own
scroller. Zoom is three levels, by buttons, by ⌘ and the wheel, or by pinch:
*Overview* (marks and phase names), *Titles*, *Detail* (dates, how it is known,
the button). Text is never scaled below 12px; a level shows less instead. *Fit*
and *Where I am* are always on screen. The level and place are kept on the
device, so a redraw does not move anything.

**Forty blocks on an iPad.** Blocks are ordinary buttons over one SVG of links:
about 40 elements and 60 paths, which is light. Only the scroller moves.
Targets, to be measured: a layout of 150 steps under 16 ms on the Mac, and
smooth scrolling on the iPad Air. Past 150 steps in one roadmap, adding another
says to split it.

**The outline is the real document.** Phases that fold, then steps, with what
each needs in words. `/tree` shows it always under 700px (an iPhone, and iPad
Slide Over), and beside the tree on a wide screen. It is what a screen reader
reads and what the keyboard walks (invariant 85). It is built in **Slice 1**, so
the tree is a picture of something that already works.

---

## 13. Kurenai as Roadmap Architect

Two routes, because they are good at different things.

### 13.1 Draft it with Claude or Gemini (Slice 1)

The hand-off dialog that exists (`KOS.outUI.hand`), with a reply of its own
shape. The app sends nothing; you copy and paste.

- **Out:** your title, why, dates, hours a week, the Capabilities you have with
  their states, the exams ahead, and the evidence types that can be used. Every
  part can be switched off, and *What is sent* shows it all. Invariant 170's
  list of what never goes applies whole (`offLimits` in `outpack.js`), plus
  every private roadmap and Capability **other than the one you are drafting**.
- **Back:** one JSON object, `kos: "roadmap/1"`, in which steps refer to each
  other by short names:

```json
{ "kos": "roadmap/1", "pack": "…", "title": "…", "template": "career",
  "phases": [{ "key": "p1", "name": "…" }],
  "capabilities": [{ "key": "c1", "use": "c-ab12…" },
                   { "key": "c2", "title": "…", "bars": [] }],
  "steps": [{ "key": "s1", "phase": "p1", "title": "…",
              "needs": ["c1"], "weeks": 6 }],
  "branches": [], "doubts": ["…"] }
```

- **Checked as a whole:** every name used exists, no loops, dates within ten
  years, at most 60 steps, bars only of types the app has. One bad line is
  named and left out if nothing needs it; otherwise the draft is refused with
  the reason.
- **It must use what you have.** The prompt lists your Capabilities, and
  `use` points at one. A new one that looks like an old one is shown beside it:
  *Use yours / Keep both*.
- **`doubts` (new):** what the model was unsure of, above all dates. They become
  *expected* dates to check. A model's date is **never** saved as confirmed.
- **Then look it over** as an outline, take out what you do not want, and
  Apply. It lands as a draft. The dialog keeps no record of its own, so the
  roadmap stores `pack: {id, at}`: that is how pasting the same reply twice is
  caught, and *Undo this draft* stays until you activate it.

### 13.2 In the app (Slice 3)

For small things in conversation: "move the portfolio to after the exams",
"what is this waiting on?", "I have been ill, what gives?".

| Tool | Kind |
|---|---|
| `roadmaps_list` (one in full when given its id) | read |
| `roadmaps_change` (a list of adds, edits and links on one roadmap) | asks first |
| `roadmaps_delete` | asks first, `T.remover` |
| `capabilities_list` | read |
| `capabilities_change` | undoable |
| `roadmaps_propose` | makes a proposal; changes no roadmap |

- Every rule of 171a holds: one or many, the record back as saved, an exact
  Undo, a field that cannot apply is an error.
- **A rebalance is a proposal, not an approval card.** The two-minute card is
  cancelled when you change page, and you have to change page to look at the
  tree. So a proposal is kept: one for each roadmap, in `state.ui.roadmaps`
  (this device only), with a stamp of the roadmap it was made from and a week to
  live. The outline shows what it adds, moves and removes until you Apply or
  Discard it. If the roadmap has changed since, it says so and asks for a new
  one. Nothing in the app keeps a proposal like this yet, so it is new work.
- **The Assistant cannot pivot.** It can say that Plan B's test has come true.
- Six tools, their blurbs, and a route on words such as *roadmap*, *capability*
  and *plan B*.
- Private roadmaps and Capabilities are left out of its tools, and it says "one
  private roadmap isn't shown".

---

## 14. The rest of the app

| Where | What |
|---|---|
| **Home** | No new card. The Goals side of *Upcoming · Goals* gains one line for each pinned roadmap: its next step and button. Roadmaps share the **three pins** goals have |
| **Morning Review and Today** | `KOS.today.build` gains at most one roadmap step, as a read. It can be picked as one of the three |
| **Pacing** | *Put in this week* makes one personal row tagged `roadmap:<step>`, on your press only (the way of 126). Pacing's code takes **any** tag to mean the exam planner, in five places (`modules/pacing.js` three times, `aitools-plan.js`, `examprac.js`); each must test for `exam:`. Pacing takes only the exam subjects, so others go to Reminders |
| **Calendar** | Hard and expected gates show as derived chips, never as events (44, 82b), with a toggle. They ride the one-way KurenaiOS Google calendar if you use it; private ones do not |
| **Notifications** | **Two kinds**, because Exam Season holds back a whole kind and not one notice: `gate` (a hard date opens or closes soon, never held) and `roadmap` (time to decide, a Capability reached; held). Closed-app alerts use the outlook, as others do |
| **Reports** | `f.roadmaps`: counts and Capabilities reached. The words' payload gets counts only. A Report is saved once and never worked out again (102), so on the first morning it must wait for the `roadmaps` bundle, and only if you have an active roadmap |
| **Search** | Titles of roadmaps, steps and Capabilities, never the Log's words. In the lazy half (`searchmore.js`) |
| **Exams** | An exam can be a gate and its result a bar |
| **Files** | A file can be a proof; a new link kind, `cap` |
| **Collection** | Only through `syncId` (`KOS.mediaLink`), and only as a bar's title. Not in Slice 1 |
| **Badge Wall** | Reads if you want it (161). Nothing by default |
| **Governor** | Nothing. No pay, no session, no HP (invariant 5b) |

**An evidence list (new, Slice 3).** *Copy what I can show*: the Capabilities a
roadmap reached, with dates, how each is known and links to the proofs, as plain
Markdown. For a CV, a personal statement or an interview. It costs almost
nothing, because the model already holds it, and it turns three years of data
into something with a use outside the app.

**Privacy.** A roadmap can be **private**: kept out of the Assistant, other
roadmaps' hand-offs, the Google calendar and the words on a lock-screen notice
("A roadmap date is near"). It still syncs, to your own account. On by default
for Lifestyle. **A Capability used by a private roadmap is private too** until
you say otherwise, or "Sleep" would leave by the side door. *Draft it* on a
private roadmap sends that roadmap only, after *What is sent*.

---

## 15. Boot, bundles and speed

Measured on `main`: boot JavaScript is **5,308,449 B** and the limit the suites
hold is 5,346,528 B, which leaves about 38 KB for everything the app will ever
add. Budgets only go down.

**At boot: at most 8 KB**, and aim for a net 4 KB once Mind's replicator moves
to the shared one.

| At boot | About |
|---|---|
| `js/core/roadmapbrief.js`: is there an active roadmap; the brief for Home; the idle call | 3 KB |
| The side store's definition (the backup must be able to read it at any time) | 1.5 KB |
| Rows in `cloudmerge`, `stores`, `redraw`, `lazy`, `router`, `notify` | 2 KB |
| *For* in Focus and `sessions.parts` | 1.5 KB |

Slice 0's parts (the shared side store, the archive's sync and its cache) are
counted in Slice 0, against the bytes the old replicator gives back.

| On first use | What | Budget |
|---|---|---|
| `roadmaps` | the engine: gate, graph, status, drafts | 60 KB |
| `page-roadmaps` | the pages, the outline, the timeline | 110 KB |
| `page-roadtree` | the layout and the tree | 40 KB |
| in `ai`, `outside`, `search-more` | the tools, the hand-off, search | small |

These are targets. Measure at each slice, and let the suites hold what is
measured.

**The brief.** Home, Today, the bell and the Assistant's day may not load the
engine (invariant 168: no misses at boot). The engine leaves a small summary
when it settles:

```
state.ui.roadmaps.brief = { at, stamp,
  maps: [{ id, title, phase, status, why, private,
           next: [{ id, title, go }], gate: {title, on} }] }
```

- Per device, never synced: two devices' summaries would only fight.
- `stamp` is made from the records. If a pull has moved them on, Home still
  shows the titles, leaves out the status, and asks for the engine when idle.
- **No active roadmap, no work:** one check of an array and nothing else is
  loaded, ever.
- Rules for page bundles hold: no listeners, tickers or registrations at load.
  The daily settle is called from the boot part, which waits for the bundle.

**CSS.** All of it loads at boot today (26 sheets). `css/views/roadmaps.css`
should be 15 KB at most and take no class name used elsewhere (smoke119).

**Many reads at once.** `KOS.hub.topicStats` scans the ledger, so it is not
called for each block. One pass shares its reads, as `compute()`'s `makeBase`
does, and *Now* settles only the Capabilities it shows.

---

## 16. Edge cases and failures

| What happens | What the app does |
|---|---|
| A linked **lesson or topic is renamed or folded** | The app's own table of renamed refs (`renamedRef`) follows it |
| … or **no longer exists** | The bar says "No longer in the app" with its old name, and is **left out of the sum, not failed**. A mark stands. *Pick another* |
| A **unit gains lessons** | The bar shows 8 of 10. A mark stands, and says "2 new lessons since" |
| A step points at a **locked** lesson | "Opens after U2", with a button to U2 (§3.4) |
| A linked **habit is renamed** | Nothing: linked by id |
| … **archived** | "Not running." The bar holds its last value and is not judged |
| … **deleted** | Its history can still be read (the log is kept), so what was kept counts. *Pick another* |
| An **assignment, reminder, goal or Creatives work** is deleted | These tell nobody. The reader finds it missing, uses the label it kept, and lists it in *Needs a look*. A marked step stays done |
| An **exam** is deleted | The gate falls back to its `lastDate`, shown as *expected*. It works however the deletion arrived |
| A **hard date passes** | §7.4 |
| You **take back** a shared Capability | §3.4: shows what it touches, first. Finished steps stay finished, and it is not marked again behind your back |
| **Evidence is undone** (a Focus session, a task) | The figure falls. If a mark rested on it, and the figure is known, the page says so. Take it back or keep it |
| You **delete** a Capability in use | Not while a roadmap uses it. *Archive*, or *take it out of 2 roadmaps* first |
| You **pivot back** | One more turn. Every tick is where it was (§8.2) |
| Pivot, then **delete the old branch** | It is `gone`, offered back for 90 days. The snapshot keeps it for good |
| **Both devices** pivot, pause, or remove what the other is using | §5.2 |
| A **loop** arrives | §5.3 |
| **40 or more** blocks | Folding (§12), on every device |
| **150** steps | "This is two roadmaps" |
| An offer comes and **the plan is finished early** | *Arrived*, with the open steps closed together, not ticked one by one |
| **A year away** | One card: "It has been 11 months." Pick it up from here (soft dates moved on), Park it, or Close it. No list of what was missed |
| The **clock or time zone** changes | Dates are days, not moments. A gate closes at the end of its day here; if a deadline is elsewhere, the note says so |
| **localStorage is full** (if the move slips) | Another reason for the parking gate |
| **IndexedDB is refused** (private window) | The plan, its dates and its marks all work, since none of them is in the side store. Counts are unknown, and the Log says it cannot be kept |
| **Two tabs** | Writes go through the store's lock. The page holds a background change behind the Refresh chip (165) |
| An **older copy** of the app | §5.7: safe only once every device has Slice 0's release |
| A Focus session is **handed to an older device** | It loses its *For*; the time still counts for its subject |
| A **pasted draft is wrong or hostile** | Checked against the shape, plain text only, links `https` only, nothing saved until Apply |
| The same draft is **applied twice** | "You added this on 3 March", from the roadmap's own `pack` |

### 16.1 The traps for a person

1. **Planning instead of doing.** No dragging, no colours, no icons, four fields
   on a step and the rest folded away. Now is the first thing you see and
   planning is one level down. If a roadmap has been edited in three weeks
   running with nothing done, the check-in says that, once, as a fact.
2. **The empty first week.** A roadmap with nothing ready is a bug in the plan.
   Activating asks for one step that can be done this week.
3. **The wall of three years.** Later phases are folded, and their steps are
   allowed to be vague. Only the phase you are in asks for detail.
4. **Shame after a gap.** No red for soft things, no count of missed days, no
   backlog of check-ins, and *Park* is a normal word.
5. **Automatic progress that feels like nothing.** When a Capability is reached,
   say what it opened: "Python Core reached. It moves 2 roadmaps, and 3 steps
   are ready." That line is the reward. There is no other.
6. **Gaming it.** Nothing pays, so there is nothing to win by lowering a bar.
   Lowering one after the fact is allowed and is written in the Log.
7. **The plan becomes a second to-do list.** A step points at the record that
   already owns the work (a lesson, an assignment, a plan row, a reminder), and
   that record finishes it (§6.6).

---

## 17. Slices, exit checks and tests

Each slice is its own branch and release, tried in the browser at Mac and iPad
sizes, with your go-ahead before a deploy. Suites are numbered from the next
free one (283 today). The suites named here are plans, not files.

### What each slice shows

| | Slice 1 | Slice 2 | Slice 3 |
|---|---|---|---|
| Status | Too early, Maintaining, Blocked; otherwise only "Phase 2 of 4 · 7 of 19 steps" | the same | all of §7.3, with reasons |
| Now's order | the nearest hard date, then §7.1 from 2 | the same | by room |
| Plan B | a written note on the roadmap. A draft's branches are kept, and shown as that note | sketches, *Switch if*, the pivot | the Assistant can say a test has come true |
| Maintain Mode | from, until, why; days that cannot hurt; the clock stopped | offered by Exam Season and easy week | in every status |
| Tree | the outline | the tree | – |

### Slice 0: the ground

1. **`KOS.sideStore`** from the attempts rules, with Mind's Journal moved onto
   it, which fixes its tombstone fault (§5.5).
2. **The ledger's archive synced, and long totals reading it** (§6.4).
3. **Random string ids for new goals and Pacing rows.** In Goals that is `get`,
   `update`, `remove`, the page's own `Number()`, the router's pattern, the
   Assistant's five tools and the Files link (which opens *All* instead of the
   goal today). `state.goals.v` stays 3. A device on an older copy lists such a
   goal but cannot open it.
4. **`KOS.goals.read` and `readList`** (§6.1).
5. **The gates an older copy would strip** (§5.7): notice kinds, Pacing's tag,
   the file link kind, and the new goal types.

*On hold.* Items 1 and 2 touch nothing that Phase 6 touches, so they could run
before it or after. You will decide which (§19); nothing starts until then.

*Done when:* a goal of 300 hours that began mid-month reads the same after 2,000
more sessions, on two devices that each trimmed half; an entry deleted on one
device and edited on another settles in one cycle.

### Slice 1: a roadmap you can live with

The records and stores; Capabilities with bars, proof and marks; *For* in Focus;
promoting a goal, with its bar; three templates; the outline and its editing;
Now; Timeline; the Log recording; a simple Maintain Mode (P2); **Draft it with
Claude or Gemini** (P1); a hard date passing (§7.4); Home's line, search,
notices, Calendar chips, Help, backup.

*Done when:* one real roadmap, drafted and trimmed, takes under fifteen minutes
to set up; a Capability used by two roadmaps moves both; a promoted goal and its
bar show the same figure; everything works on two devices with one offline; boot
has grown by 8 KB at most. **Then use it for a month before Slice 2.**

### Slice 2: the shape of it

The tree and its layout; branches, *Switch if*, the pivot and the way back;
re-planning; Maintain Mode offering itself; retrospectives; snapshots shown.

*Done when:* the layout is the same from shuffled records; adding one step moves
no block in another phase; pivot, and pivot back, give the same roadmap; a
60-step roadmap is comfortable on the iPad Air in both orientations.

### Slice 3: it notices

Room and the full statuses; load; the check-in; the Assistant's tools and
proposals; merging Capabilities; the evidence list; Reports facts.

*Done when:* every status shown can explain itself in one line; a month's
check-in takes two minutes; a proposal survives leaving the page.

### What the tests must hold

| Area | The hard cases |
|---|---|
| Merge | every row of §5.2, both ways round, with and without a base, and against a copy without the new registrations; a re-keyed assignment, reminder, goal and Pacing row, each still pointed at |
| Marks | taken back with the bars still met, then settled on both devices; a linked record deleted before and after the settle |
| Purge | a thing brought back on an offline device the day before it would go |
| Graph | 1,000 random graphs with loops, self-links, merged ids and backwards phases: always ends, same answer from any order |
| Layout | the same picture from shuffled records; no overlaps; no crossing added by a pass |
| Evidence | what counted adds up to the figure; unknown is never zero; a mark outlives decay |
| Status | every row of §7.3 alone, and each pair in the right order; a pause of every kind |
| No writes | drawing every view changes no state and no `updatedAt`, and logs no session |
| Lazy | no misses at boot or on Home, with and without a roadmap; a Report on a first morning |
| Backup | there and back whole; into an older copy; into an empty account; one from before Roadmaps |
| Draft | every malformed reply refused, with its reason; nothing private in a pack |
| Touch | no target under 44px; the baseline (9 keys, 64 controls) does not grow |

---

## 18. Invariants this would add, and risks

Numbers from the next free one (172 today); wording settled when built.

- **172. A Capability is read, not kept.** Its figures come from their owners
  through a goal type. What is stored is when it was reached, as a mark that is
  only ever added. Only a person takes one back.
- **173. The live plan is the latest pivot.** A pivot adds one row and changes
  no step; an undone one is `gone`, never removed.
- **174. A loop is survived.** The editor refuses one; a reader sets aside the
  latest link by the data alone and asks; nothing repairs it by itself.
- **175. A roadmap advises.** It locks nothing, pays nothing, fails nothing and
  switches nothing by itself.
- **176. The picture has no say.** Layout is pure and no position is ever
  stored; the outline is the document.
- **177. A long total reads the whole ledger**, live and archived; a monthly sum
  is a cache a device can rebuild.

It would also change 4e (*For*, on the Focus page), 5b
(`KOS.goals.read`), 7 (the new store), 33a (the arrays, the references, goal and
Pacing ids), 36d (`KOS.sideStore`), 95 (two notice kinds), 126 (the new Pacing
tag) and 170 (the `roadmap/1` reply).

| Risk | Answer |
|---|---|
| The IndexedDB move takes a shape this does not fit | §4.4 is read when it is designed; everything goes through `KOS.roadmaps` |
| It is built and not used | A month of real use between Slices 1 and 2, and P8 |
| Slice 1 is too big | The order to cut: Timeline's three scales, Calendar chips, then the Lifestyle template and Maintain Mode together |
| The state document grows | Measured in Slice 1; the history is elsewhere |
| Boot creeps | The 8 KB is held by a suite from the first commit |
| A wrong date is trusted | Expected and confirmed, checked on (§8.4), and models' dates never confirmed |
| One device is behind on updates | Slice 0's gates first, and a line in Slice 1's release notes |

---

## 19. Decisions

Settled by the user on 27 December 2026.

| # | Question | Decided |
|---|---|---|
| 1 | Drafting with Claude or Gemini | **Slice 1**, by copy and paste (`roadmap/1`). The Assistant's own tools come in Slice 3 (P1, §13) |
| 2 | Maintain Mode | A **simple one in Slice 1** (P2, §9.1) |
| 3 | Three changes to the brief | **All agreed**: scrolling with three zoom levels (P7), status words that fit the template (P3), and Plan B a short sketch until it goes live (P9) |
| 4 | What opens first | **Now, always**, Career included, with its strip of hard dates. After that the last view used is remembered (P11, §11) |
| 5 | Recall fades on a reached Capability | It **stays reached** and offers a refresh (§3.4) |
| 6 | Is "your word" enough? | **Yes**, and it is always labelled *Measured*, *Proven* or *Your word* (§3.5) |
| 7 | The old-session archive | It **syncs to your account**, so long totals are right on every device (§6.4) |
| 8 | The check-in | A **card beside the month's Report**, and at the top of Roadmaps when there is no Report (§9.3) |

**Still to decide:** whether Slice 0 runs before or after Phase 6 and the
IndexedDB move. It is not to be built until you say. Everything else waits for
both.
