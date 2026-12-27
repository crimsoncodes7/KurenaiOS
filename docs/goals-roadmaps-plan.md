# Goals 2.0: Roadmaps and Capabilities (plan, revision 1)

Asked for on 27 December 2026. Roadmap 5.24. **A planning document only: no
code, no tests, no migration.** It grows Productivity → **Goals** so that a
goal can also be a plan that runs for years.

**Parked.** Nothing here is built until both of these are live:

1. Phase 6 of the quality programme (`kos-qol-22`, branch `feat/phase-6`);
2. the state document's move from `localStorage` to IndexedDB
   (`bk:data-integrity#1`).

`feat/phase-6` changes several files this plan names (`goals.js`,
`routines.js`, `sessions.js`, `cloudmerge.js`). The line references below are
to `main` at `9ac8008b`; read them again before building.

**How to read it.** §0 is the whole plan on a page. §2 is where the plan
pushes back on the brief. §19 is what needs your answer. Everything marked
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
19. [Open questions](#19-open-questions)

---

## 0. Summary

- **Two tiers, one engine.** A simple goal stays exactly as it is
  (`state.goals`, not touched). A **Roadmap** is a new record beside it. What
  they share is the measuring: a Capability's evidence is read by the goal
  types that already exist (`KOS.goals.register`).
- **A Capability is kept once and used by many roadmaps.** Its progress is
  read from the app's own records and never stored as a second figure. The
  first time it is reached leaves a receipt, so fading recall never re-locks
  work you have finished.
- **The live plan is a rule, not a flag.** A pivot adds one row. Which branch
  is live is read from the latest row, so two devices can never leave a
  roadmap with two live plans, and pivoting back is one more row.
- **Loops are prevented twice:** the editor refuses one, and every reader
  survives one, because two devices can each add a legal link and make a loop
  between them.
- **The plan is small and in the state document; the history is large and in
  its own store.** The first gets the three-way merge we already trust. The
  second is only ever added to.
- **Nothing here pays** XP, gold or HP, and nothing here can lock study
  material.
- **At most 8 KB of JavaScript at boot.** Everything else loads on first use.
- **Four things have to be fixed first** ("Slice 0", §17), and one of them is
  worth doing before the parking ends: long totals are already being lost
  (§1.3).

---

## 1. What exists today, and what it forces

Read from the code on 27 December 2026. The merge claims marked **✓ run** were
run against the real `js/core/cloudmerge.js`.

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
| A deletion beats an edit made elsewhere ✓ run | Nothing is hard-deleted at once. `gone: <time>` keeps the other device's edit ✓ run and is purged after 90 days |
| Two legal links can merge into a **loop**, with no conflict reported ✓ run | §5.3 |
| An older app keeps and pushes back a top-level key it does not know | A new key, `state.roadmaps`, is safe on day one |
| A default value in a new key counts as this device's own edit | `state.roadmaps` has **no entry in `DEFAULTS`**. It is made on first use |
| `userData()` decides whether a device "has data" from `RECORDS` and a hand-kept list | Register the arrays, or a device holding only roadmaps counts as empty at first link (invariant 34) |

### 1.3 Evidence: three gaps in the brief

1. **There are no Focus tags.** A session links to a subject, topics, an
   assignment or an event; its objective is free text. A Capability such as
   "Interview practice" has nothing to attach to. §6.3 adds one link, *For*.
2. **Long totals are lost.** Goals read `state.sessions`, which keeps the
   newest **2,000** entries. Older ones go to an archive that stays on one
   device, does not sync, and is read by nothing. "300 hours of Python" would
   start **falling** once you passed 2,000 entries. The Badge Wall solved this
   for its own counts with a monthly rollup, but that one is not split by
   subject. §6.4 adds a split one. It can only be filled from what a device
   still holds, which is why it is worth doing early.
3. **Evidence falls.** Topic colours, recall, Mind's Recall rung and stable
   Japanese words all decay. Without a receipt, a finished prerequisite would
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
  background change redraws it. A tree under your finger must not. Roadmaps
  gets **its own view** and its own list of keys (invariant 164).
- `#/goals/<word>` treats any non-number as a tab and falls back to *All*
  without a word. Another reason for a view of its own.
- No layered graph layout exists. The nearest pieces are `circuitLayout`
  (`figdiagram.js`), the braid's lane packing (`pacing.js`), the OOP sandbox's
  zoom arithmetic and the Portfolio viewer's pinch.

---

## 2. Pushback

The locked decisions stand. These are the places where building them literally
would cost more than it gives. Each has a recommendation; §19 asks about the
ones that change something you decided.

| # | In the brief | The problem | Recommended |
|---|---|---|---|
| P1 | Roadmap Architect in Slice 3 | **Typing the plan in is the biggest barrier.** Without a draft, Slice 1 ships an empty form with forty fields | Bring the *hand-off* half into Slice 1: copy a prompt, paste back a whole roadmap, look it over, apply. The in-app half stays in Slice 3 |
| P2 | Maintain Mode in Slice 2 | The Lifestyle template ships in Slice 1 and is driven by consistency. Without Maintain Mode its first exam week is a wall of misses | Move a simple Maintain Mode into Slice 1 |
| P3 | Five statuses everywhere | "At Risk" means nothing without a hard date, and a lifestyle is never "Ahead" | One engine, but each template shows only the words that can be true for it (§7.3) |
| P4 | Active Load guardrail | A score out of 100 for "load" is an invention | Hours: what the active roadmaps ask for a week against what you have really averaged. It advises and never blocks |
| P5 | Monthly and quarterly check-ins | There are already Morning, Afternoon and Evening Reviews, and weekly, monthly, termly and yearly Reports. One more ritual gets skipped | The check-in is a **card in the month's Report**, two minutes, most of it filled in. A quarter is the same card with one extra question |
| P6 | A percentage for progress | Averaging "3 of 10 topics" with "sat the interview" is a number with no meaning | Counts and phases ("Phase 2 of 4 · 7 of 19 steps"). A percentage appears only on one measured bar |
| P7 | Pan and zoom | A free canvas traps the finger on an iPad and loses its place on a redraw | Pan is ordinary **scrolling**, zoom is three levels of detail. It feels the same and needs no gesture code for panning |
| P8 | Four views | The tree is the most work and the least often opened | Kept, in Slice 2, but its exit check is honest: if the outline from Slice 1 already answers the question on the Mac, the tree stays small |
| P9 | Plan B and C branches | A fully planned Plan B is planning you will probably throw away | A dormant branch is a **sketch**: a trigger, and at most 8 steps with lengths but no dates. It gets dates when it goes live |
| P10 | "One-click pivot" | One click is right for the act and wrong for the decision | One button, then one preview of exactly what changes, then Pivot. It can be undone, and turned back at any time later |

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

### 3.2 A Roadmap is not a container for goals

A goal can be **promoted**: the new-roadmap form opens with its title, words
and date filled in, and the roadmap keeps `goalId`. The goal itself does not
change; its page gains one line, "Part of *<roadmap>*", found by looking the
other way. Deleting the roadmap leaves the goal. Deleting the goal leaves the
roadmap, which then says its goal was removed. There is no "demote", because
nothing was converted.

A Capability's bar is not a goal either. It has the same shape as a goal's
source (`type`, `links`, `params`, `target`), so it is read by the same code,
but it has no deadline, never fails and never appears in the Goals list.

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
| **Reached** | every bar met, and the proof given if it asks for one. Leaves a receipt with the date and the figures |
| Reached, needs a refresh | has its receipt, but a bar has since fallen below 80% of its target |
| Holding / Slipping | a *hold* Capability at or under its target over the last 28 days |

**A receipt is not taken back by decay.** Steps that needed it stay open to
you, and a step you finished stays finished. "Needs a refresh" is an offer (a
review session, a short project), not a lock.

**Taking it back by hand is allowed**, and says what it does first: "3 steps in
2 roadmaps are waiting on this. Two are done and stay done. One goes back to
Waiting." It starts a new *round*; the old receipt stays in the history.

**A prerequisite advises. It never locks** (invariant 2). A step whose needs
are not met shows as *Waiting on Python Core* and is left out of Now. "Start
anyway" is always there.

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
| Roadmaps, steps, Capabilities, turns, receipts | the state document, `state.roadmaps` | Small, edited on several devices, and needs the field-by-field three-way merge with a base. A side store replicates **whole rows, last push wins**, which is exactly how edits get lost |
| The Log, snapshots, counts you keep by hand | a new database, `kurenai-os-roadmaps` | Grows for years and is only added to, so whole rows are safe |
| Zoom, folded phases, the last view, the brief for Home | `state.ui.roadmaps` | Per device, never synced |
| Progress | nowhere | Read each time from its owner (invariants 5b, 26d) |

**Rejected: everything in its own database.** It looks tidier, but it means
writing a second three-way merge (bases, field rules, tab locking) to equal
what the state document already has. Ink did that because strokes needed it.
Here it would be the most likely source of the next sync bug.

**Size** (an estimate, to be measured in Slice 1): a step is about 350 bytes,
so eight roadmaps of forty steps and sixty Capabilities come to about 150 KB.
That is one more reason to wait for the move off `localStorage`.

### 4.2 The state part

```
state.roadmaps = {
  v: 1,                          read as "v < N", unknown fields KEPT
  maps:  [Roadmap],              registered in RECORDS
  steps: [Step],                 registered
  caps:  [Capability],           registered
  turns: [Turn],                 registered; only ever added to
  receipts: { "<cap>|<round>": {at, how, figures} }     merged: the earliest wins
}
```

All ids are `KOS.store.newId(prefix)`: random strings, never re-keyed.

```
Roadmap     id "m-…", title, why, template: career | skill | lifestyle,
            state: draft | active | parked | arrived | closed, closedWhy,
            goalId (or null), hours (a week, what it asks for),
            phases:   { "f-…": {name, rank, from, to, note} },
            branches: { "b-…": {name, rank, leaves: <phase>, back: <phase>|null,
                        when, by: <date>, test: <bar>|null} },
            dates: hard | soft, checkEvery: month | term | off,
            private, pinned, rank, gone, createdAt, updatedAt

Step        id "n-…", map, phase, branch (null = the main line),
            kind: do | cap | gate, title, note, cap (when kind is cap),
            needs: { "<step or cap>": {at} },
            weeks (how long it takes; may be a part of one),
            from, to, dateKind: hard | soft | expected, checkedAt, url,
            link: {kind, id, label} | null,
            doneAt, doneHow, waitingOn, skipped, rank,
            gone, createdAt, updatedAt

Capability  id "c-…", title, why, kind: reach | hold,
            bars:   { "r-…": {type, links, params, target, countFrom, label, rank} },
            proof:  {asked: bool, what},
            proofs: { "p-…": {kind, ref, label, at} },
            needs:  { "<cap>": {at} },
            round, mergedInto, archived, private, gone, createdAt, updatedAt

Turn        id "t-…", map, at, kind: pivot | replan | pause,
            from, to, start, until, why
```

Notes on the choices:

- **Everything plural inside a record is a keyed map with a `rank`**, never a
  list. The merge cannot order a list two devices changed, and a map merges
  entry by entry on every version of the app. Order is `rank`, then id.
- **A bar carries its own `label`** and a proof carries its own words, so a
  source that disappears can still be named.
- **Raw topic links are kept as picked.** `KOS.spec.normaliseRefs` drops a ref
  it does not know without a word; a roadmap has to say "this lesson is no
  longer in the app" instead.
- **The gate carries unknown fields through**, unlike `goals.normalise`, so
  Slice 2's fields survive a device still on Slice 1.
- **A gate that is an exam holds no date.** It has `link: {kind: "exam"}` and
  reads it live, as exam goals do (invariant 128).

### 4.3 The new database

```
kurenai-os-roadmaps<suffix>, version 1
  log     keyPath "id"   indexes: map, at     one line of history
  snaps   keyPath "id"   indexes: map, at     a roadmap as it was
  counts  keyPath "id"   indexes: cap, at     {id, cap, at, n, note}
  del     keyPath "id"                        tombstones
```

- **`log`**: `{id, map, cap, at, kind, words, facts}`. Kinds: made, edited (one
  line for an editing session, not one for each keystroke), step done, reached,
  gate moved, pivot, re-planned, paused, check-in, note. `facts` holds ids and
  figures; your own words are only in `words`.
- **`snaps`**: a whole roadmap and its steps, taken at every pivot, re-plan,
  applied draft and check-in. About 10–20 KB each and a handful a year.
- **`counts`**: one row each time you add to a count you keep by hand ("+5
  problems"). A total is a **sum of rows**, so two devices adding 5 each make
  10. This is the lesson of invariant 33e: a stored total cannot tell two equal
  additions from one.
- Replicated to `kos_roadmaps`, the same table shape and owner-only rules as
  `kos_mind`, with a `part` field in `data_json` (`log`, `snap`, `count`).
- A row in `KOS.stores` puts it in the full backup, restore, checkpoints and
  *Reset everything* (invariant 7).

**Both start in Slice 1**, even though the Log page is small then. History that
was not recorded cannot be filled in later **(new)**.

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
| Ids made by a counter on each device met | Random string ids for everything |
| A list merged by position lost or doubled an item | No lists inside a record. Keyed maps and ranks |
| A no-op merge restamped a record and sent it round again | Reading, measuring and drawing never touch `updatedAt`. A receipt is not an edit |
| One deed was paid twice | Nothing is paid |
| An Undo took back newer work | An Undo checks that what it made is unchanged, or says why it will not (171a) |
| A deleted row came back | `gone` is a field that merges. The side store clears its own tombstone when a live row arrives |

### 5.2 Two devices, case by case

| The Mac does | The iPad does | Result |
|---|---|---|
| adds a prerequisite | adds another to the same step | both |
| renames a step | ticks it | both |
| renames it "A" | renames it "B" | the later edit |
| removes a step | edits it | removed, and the edit is kept with it. *Removed* offers it back for 90 days |
| pivots to B | ticks steps of A | B is live. A's ticks stay and still count |
| pivots to B | pivots to C | the later turn is live; the Log has both; the page says "You pivoted twice" with a way back |
| archives a Capability | adds it to a roadmap | it is used, shown as archived, with **Bring back** |
| makes "Python basics" | makes "Python basics" | two Capabilities. **Merge these** (§5.4) |
| reaches a Capability | reaches it too | one receipt, the earlier |
| +5 problems | +5 problems | 10 |
| links A → B | links B → A | a loop: §5.3 |

`turns` is ordered by `at`, then id. That compares two devices' clocks, as
`updatedAt` already does. The worst case of a wrong clock is the wrong one of
two pivots made at about the same time, shown on the page and one press away
from being right.

### 5.3 Loops

**In the editor.** Adding "X needs Y" walks from Y along `needs`. If it arrives
at X, the link is refused with the path in words: "Data structures already
needs Python Core, through Algorithms." The picker leaves out choices that
would make a loop.

**After a merge.** Two good edits can make a loop and no check at the time
could have known. So the reader, not the merge, deals with it:

1. Find the groups of records that loop (strongly connected components).
2. In each, set aside the link with the **latest `at`** (a tie by the two ids).
   Repeat until there is no loop.
3. Lay out and judge the roadmap without the set-aside link.
4. Show it: "These two need each other. Which one comes first?" with the two
   answers as buttons. Your answer removes one link.

The choice depends only on the data, so both devices show the same thing. It is
**never repaired by itself**: two devices repairing it differently would undo
each other.

A link to a record that is missing is skipped in the same way and listed under
*Needs a look*.

### 5.4 Merging two Capabilities **(new)**

Duplicates will happen: two devices, two drafts, two names for one thing. *Merge
into…* moves the bars and proofs you pick onto the one you keep and sets
`mergedInto` on the other. Links are **not** rewritten; every reader follows
`mergedInto` (with a guard for a chain that loops). So a link added on another
device to the old one still arrives at the right place, and the merge can be
undone.

### 5.5 The side store's replicator

There are six hand-written replicators, and the reading for this plan found
that Mind's has a fault: a live row that arrives does not clear this device's
own tombstone, so a deleted-then-edited entry goes back and forth for ever.
Money's does clear it. Recording attempts has the best order: pull first, and
hold a pull off a row whose deletion is still waiting to be sent.

**Do not write a seventh.** Slice 0 makes one small `KOS.sideStore(def)` from
the attempts rules, moves Mind's Journal onto it (which fixes the fault and
gives back boot bytes), and Roadmaps is its second user.

### 5.6 Backup, restore and older copies

- `state.roadmaps` rides the state in the full backup without a change. The new
  database needs its one row in `KOS.stores`.
- Checkpoints and *What a restore will change* count them (`TALLY`).
- A restore is a forced push. Rows made in the side store since the backup must
  be tombstoned or they come back at the next pull. That is a known gap for
  Money and Mind too; `KOS.sideStore` should close it once for all of them.
- An older copy restoring a newer backup keeps the state part and leaves out
  the Log without saying so. Accepted, and written in Help.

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
your active roadmaps. It is stored as `metrics.cap` and on each stretch
(`metrics.segments[].cap`), so a session switched half-way splits its time.
Starting Focus from a step fills it in.

- One Capability for each stretch, so an hour is never counted twice.
- Set only on the Focus page (invariant 4e).
- If the subject already says enough (a Maths session, a Maths bar), nothing is
  asked.
- A session logged without it can be given one afterwards, in the ended
  session's review.

A general tag system was considered and left out: tags need naming, spelling
and tidying, and this needs one tap.

### 6.4 Totals that last for years

`state.studyMonths["2027-03"] = {"focus|code": 43200, "cap|c-…": 5400,
"cards|maths": 210, …}`: seconds and counts for each month, by subject and by
Capability.

- A month is folded in **only when its entries are about to leave the ledger**.
  Until then the ledger is read. So a session you corrected is still correct.
- A total is the sum over months of the larger of the stored and the live
  figure, the Badge Wall's rule (invariants 161 and 162).
- Merged field by field, the larger wins, so two devices folding the same month
  agree.
- Filled in once from each device's own archive (`KOS.ledgerArchive`).
- About 1 KB a month.

*What counted* lists the entries it still has, then a line for each older
month: "March 2027 · 12 h". It says that older sessions are kept as monthly
totals.

This helps an ordinary goal of "300 hours by the summer" as well, and it is
**independent of everything else in this plan**.

### 6.5 When it is worked out

- On opening a roadmap or a Capability, and once a day in an idle moment if you
  have an active roadmap.
- Leaving a receipt goes through `KOS.store.transact` and only if there is
  none, so two tabs make one.
- A figure that cannot be read (Money hidden, a bundle not in, IndexedDB
  refused) is **unknown**, never zero, and never makes a Capability slip.

---

## 7. What is next, and status

### 7.1 Ready

A step is **ready** when it is on the live line, not done, not skipped, not
*waiting on* someone, and everything it needs is done or reached. (A *hold*
Capability satisfies a need while it is holding, or once it has a receipt.)

Now shows ready steps in this order:

1. a hard date with the least room (§7.2);
2. your own order of roadmaps;
3. the phase you are in;
4. **what opens the most** **(new)**: a Capability that three steps in two
   roadmaps wait on comes before one that nothing waits on, and says so:
   "Moves 2 roadmaps";
5. rank, then id.

Three to five for a roadmap. Across all roadmaps: the first of each, then the
next, **five in all**. Never a scrolling list: more than five is a plan, not a
next step.

Each has one button that does it: Start Focus, Open the lesson, Review, Put in
this week. A step that has none is ticked.

### 7.2 Room

`weeks` on a step is a rough length: one, two, four, eight, more. For each hard
gate, walk back from its date along what it needs, taking off each step's
weeks. That gives the **latest start**, and the room is latest start minus
today. It is the "Start by" sum from Assignments and Exams, along a chain.

No lengths, no claim: "Add rough lengths to see if this fits".

### 7.3 Status

Worked out in this order; the first that holds is shown.

| Status | Rule | Career | Skill | Lifestyle |
|---|---|---|---|---|
| **Blocked** | nothing is ready, and what is left waits on something outside | yes | yes | – |
| **At risk** | a step before a hard gate has less than no room | yes | only with a hard gate | – |
| **Drifting** | no evidence for 21 days, or more than half the room used with less than half done | yes | yes ("Quiet") | – |
| **Slipping** | under target over 28 days | – | – | yes |
| **Ahead** | at least 10% more room than the plan began with | yes | – | – |
| **On track / Building / Holding** | otherwise | On track | Building | Holding |
| *Too early to say* | the first 14 days, or too little to judge by | yes | yes | yes |

- A paused stretch (§9.1) is taken out of every sum, so an exam month is not
  drift.
- The status always comes with its reason, in one line, and the one thing that
  changes it: "At risk: applications open on 1 September and Interview practice
  needs 8 weeks. Start by 7 July."
- Overdue uses `--alarm`. *Quiet* and *Slipping* do not: they are amber, never
  red. Nothing says "failed".
- Skill roadmaps compare the last 28 days with the hours **you** said a week,
  never with a date.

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
No step is changed: a step belongs to its branch, and which branch is live is
read. So nothing can be left half-pivoted.

**Undo** removes the row if nothing has happened since. **Pivoting back**, a
day or a year later, is another turn. Plan A wakes with every tick it had, and
its soft dates are offered moved on by the time it slept.

### 8.3 Re-planning is a deed, not a leak **(new)**

Dates slide quietly in every planner until the plan means nothing. Here a soft
date can be moved freely, and the first plan's dates stay in the snapshot. When
the end has moved by more than a month, the page says "Finishing in March, 10
weeks later than first planned". **Re-plan** accepts that as the new plan with
one line of why. The Log then answers the question you will have in three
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
end, six weeks at most; then it asks.

- **Career and Skill:** the clock stops. Now shows only hard dates and one
  small step.
- **Lifestyle:** each habit is judged by its **minimum**. Routines already have
  minimum steps and a rest day a week (invariants 142 and 143). Maintain Mode
  uses those and does not make a second set.
- It **offers** itself when Exam Season starts (`KOS.exams.season`) or when the
  Daily Review's easy week is on. It is never turned on for you.
- It changes nothing in the Governor. HP, streaks and pay follow their own
  rules, and the card says so, because "Maintain Mode" sounds as if it might.

There are already four quiet states: Exam Season, easy week, catch-up and
holidays. This reads the first two and must not become a fifth switch for the
same thing.

### 9.2 Load

"Your roadmaps ask for about 14 hours a week. Over the last six weeks you have
averaged 9."

- *Asked* is the sum of `hours` on active roadmaps. *Averaged* is the middle
  value of the last six whole weeks of Focus.
- Shown when you activate a roadmap and in the check-in; otherwise only when it
  is over by a third.
- **Three active roadmaps** is the point where the app asks: "This would be your
  fourth. Park one?" It lets you go on. *Parked* is a normal state with no
  shame in the words.
- Exam plans have hours of their own (`KOS.exams`): in Exam Season they are
  taken off what you have first.

### 9.3 The check-in

A card in the month's Report, on its first morning. Two minutes.

1. **What moved** (written for you): steps done, Capabilities reached, hours
   and kept days against what you said.
2. **Is this still right?** Keep · Change something · Maintain · Pivot · Park.
3. **Dates to check**, if any are old.
4. **One line** for the Log, if you want.

Once a term it adds **"Is it still worth it?"** and shows the *why* you wrote
at the start. That one question is the reason to have the check-in at all.

Missed ones do not pile up: the next covers the time since the last. No streak,
no notice after the first.

---

## 10. The three templates

One record, one set of pages. A template sets the starting phases, which view
opens first, which status words are used and what the form asks. It can be
changed later without losing anything.

| | Career / Outcome | Skill Mastery | Lifestyle / System |
|---|---|---|---|
| Opens on | Timeline | Now | Now, by pillar |
| Second | Tree | Tree | Log |
| Phases are | stretches of time | stages of ability | pillars, side by side |
| The form asks | the date that matters, what must be true by then, Plan B | hours a week, what proves it | the habits, the target share, the minimum |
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
#/roadmaps/<id>                    opens on the template's first view
#/roadmaps/<id>/now | timeline | tree | log
#/roadmaps/capabilities            the shared list
#/roadmaps/capability/<id>         one, with What counted
```

**Now.** The heading is the roadmap, its phase and its status with the reason.
Beneath: the ready steps, each with its button. Beside them (never empty): the
next hard date, what is waited on, and what was done last. Lifestyle groups by
pillar, each with its 28-day bar.

**Timeline.** Phases as rows, steps as bars, gates as diamonds, a Today line.
Three scales: a term, a year, all. A soft bar has faded ends; a hard date has a
solid edge; an expected one an open outline. A branch asleep is one dashed row
from its decision date. Steps with no dates sit in a tray under their phase and
are not given invented ones. Under 700px it is a list by month.

**Tree.** §12.

**Log.** The history, newest first, with your check-ins and pivots standing out
from small edits. *As it was* opens a snapshot, read only.

**Capabilities.** Grouped by state, with the roadmaps each one feeds, how it is
known (§3.5), and *Needs a refresh* first. This page answers "what can I
actually do?", and it may turn out to be the one that lasts longest.

**Making one** is short: template, title, why, and then either **Draft it with
Claude or Gemini** (§13) or a first phase and three steps. A new roadmap is a
*draft* until you activate it. Everything else is added when it is needed.

Before building, this needs a design round (Claude Design), as a guide and not
to the letter. The rules that bite: cards in a row end together (50d), no dead
space, no "stat boxes" for three small figures (50c), 44px targets on the iPad
(69), and every surface added to `tools/lib/view-surfaces.js`, or the sweeps
pass without ever looking at it.

---

## 12. The tree's layout

Pure: `KOS.roadmapLayout.lay(graph, opts) → {nodes, edges, w, h}`. No DOM, no
clock, no random numbers, whole pixels. The same roadmap gives the same picture
on every device, whatever order its records arrived in. Nothing can be dragged,
and there is no X or Y in any record.

1. **Fold.** Finished phases become one block ("Phase 1 · 8 done"). Then
   branches asleep, then phases two or more ahead, until at most **40** blocks
   are left. The phase you are in is never folded.
2. **Set loops aside** (§5.3).
3. **Columns**, left to right, by the longest path of needs, with each phase
   starting after the one before. Left to right matches the timeline, so your
   sense of direction carries over.
4. **Lanes.** The live line is on top; each branch asleep has its own band
   beneath. A pivot swaps bands and does not shuffle everything.
5. **Order within a column.** Start by rank and id, then four passes of moving
   each block towards the middle of its neighbours, kept **only if it removes
   crossings**. This is what stops one new step from rearranging the page.
6. **Heights** on an 8px grid; long links pass through empty slots.
7. **Links** as rounded elbows, as the braid draws them.

**Visual grammar.** Never by colour alone.

| Meaning | Mark |
|---|---|
| The live line | solid link |
| A branch asleep | dashed link, quieter block |
| A shared Capability | double border, and "2 roadmaps" |
| Done · Active · Waiting · Needs you | a tint, an icon **and** a word |
| A gate | a cut corner and its date |
| A link set aside | a broken link with *Which first?* |

**Moving around.** Panning is scrolling, with its momentum, in the app's own
scroller. Zoom is three levels, by buttons, by ⌘ and the wheel, or by pinch:
*Overview* (marks and phase names), *Titles*, *Detail* (dates, how it is known,
the button). Text is never scaled below 12px; a level shows less instead. *Fit*
and *Where I am* are always on screen. The level and place are kept on the
device, so a redraw does not move anything.

**Forty blocks on an iPad.** Blocks are ordinary buttons over one SVG of links:
about 40 elements and 60 paths, which is light. Only the scroller moves.
Targets: a layout of 150 steps under 16 ms on the Mac, and no dropped frames
scrolling on the iPad Air. Past 150 steps in one roadmap, adding another says
to split it.

**The outline is the real document.** Every tree has one: phases, then steps,
with what each needs in words. It is what an iPhone shows (under 700px, and so
iPad Slide Over), what a screen reader reads, and what the keyboard walks
(invariant 85). It is built in **Slice 1**, so the tree is a picture of
something that already works.

---

## 13. Kurenai as Roadmap Architect

Two routes, because they are good at different things.

### 13.1 Draft it with Claude or Gemini (Slice 1)

The hand-off that exists (invariant 170), with a reply of its own shape, through
`KOS.outUI.hand`. The app sends nothing.

- **Out:** your title, why, dates, hours a week, the Capabilities you have with
  their states, the exams ahead, and the evidence types that can be used. Every
  part can be switched off. Money, the Journal and anything marked private never
  go.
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
  Apply. It lands as a draft, with one Undo.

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
| `roadmaps_propose` | makes a proposal; saves nothing |

- Every rule of 171a holds: one or many, the record back as saved, an exact
  Undo, a field that cannot apply is an error.
- **A rebalance is a proposal, not an approval card.** The two-minute card is
  cancelled when you change page, and you have to change page to look at the
  tree. So a proposal waits on the roadmap (as proposed flashcards already do),
  showing what is added, moved and removed, until you Apply or Discard it.
- **The Assistant cannot pivot.** It can say that Plan B's test has come true.
- Six tools, their blurbs, and a route on words such as *roadmap*, *capability*
  and *plan B*. The two tools it keeps routed are the reads.
- Private roadmaps are left out of its tools, and it says "one private roadmap
  isn't shown".

---

## 14. The rest of the app

| Where | What |
|---|---|
| **Home** | No new card. The Goals side of *Upcoming · Goals* gains one line for each pinned roadmap: its next step and button. Roadmaps share the **three pins** goals have |
| **Morning Review and Today** | `KOS.today.build` gains at most one roadmap step, as a read. It can be picked as one of the three |
| **Pacing** | *Put in this week* makes one personal row tagged `roadmap:<step>`, on your press only (the way of 126). Pacing takes only the exam subjects, so others go to Reminders |
| **Calendar** | Hard and expected gates show as derived chips, never as events (44, 82b), with a toggle. They ride the one-way KurenaiOS Google calendar if you use it; private ones do not |
| **Notifications** | One kind, `roadmap`: a gate opens or closes soon, time to decide, a Capability reached. Exam Season's quiet holds back all but hard dates. Closed-app alerts use the outlook, as others do |
| **Reports** | `f.roadmaps`: counts and Capabilities reached. The words' payload gets counts only |
| **Search** | Titles of roadmaps, steps and Capabilities, never the Log's words. In the lazy half (`searchmore.js`) |
| **Exams** | An exam can be a gate and its result a bar. Deleting it unlinks (128) |
| **Files** | A file can be a proof; a new link kind, `cap` |
| **Collection** | Only through `syncId` (`KOS.mediaLink`), and only as a bar's title. Not in Slice 1 |
| **Badge Wall** | Reads if you want it (161). Nothing by default |
| **Governor** | Nothing. No pay, no session, no HP (invariant 5b) |

**An evidence list (new, Slice 3).** *Copy what I can show*: the Capabilities a
roadmap reached, with dates, how each is known and links to the proofs, as plain
Markdown. For a CV, a personal statement or an interview. It costs almost
nothing, because the model already holds it, and it turns three years of data
into something with a use outside the app.

**Privacy.** A roadmap can be **private**: kept out of the Assistant, hand-offs,
the Google calendar and the words on a lock-screen notice ("A roadmap date is
near"). It still syncs, to your own account. On by default for Lifestyle.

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
| Rows in `cloudmerge`, `stores`, `redraw`, `lazy`, `router`, `notify` | 1.5 KB |
| *For* in Focus, and the monthly fold | 2 KB |

| On first use | What | Budget |
|---|---|---|
| `roadmaps` | the engine: gate, graph, status, drafts | 60 KB |
| `page-roadmaps` | the pages, the outline, the timeline | 110 KB |
| `page-roadtree` | the layout and the tree | 40 KB |
| in `ai`, `outside`, `search-more` | the tools, the hand-off, search | small |

These are targets. Measure at each slice, and let the suites hold what is
measured.

**The brief.** Home, Today and the bell may not load the engine (invariant 168:
no misses at boot). The engine leaves a small summary when it settles:

```
state.ui.roadmaps.brief = { at, stamp,
  maps: [{ id, title, phase, status, why, next: [{ id, title, go }], gate }] }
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
| A linked **lesson or topic is renamed or folded** | `renamedRef` follows it |
| … or **no longer exists** | The bar says "No longer in the app" with its old name, and is **left out of the sum, not failed**. A receipt stands. *Pick another* |
| A **unit gains lessons** | The bar shows 8 of 10. A receipt stands, and says "2 new lessons since" |
| A linked **habit is renamed** | Nothing: linked by id |
| … **archived** | "Not running." The bar holds its last value and is not judged |
| … **deleted** | History can still be read (its log is kept), so what was kept counts. *Pick another* |
| An **assignment, goal or Creatives work** is deleted | These tell nobody. The reader finds it missing, uses the label it kept, and lists it in *Needs a look* |
| An **exam** is deleted | Unlinked, the gate keeps its last date marked *expected* |
| You **take back** a shared Capability | §3.4: shows what it touches, first. Finished steps stay finished |
| **Evidence is undone** (a Focus session, a task) | The figure falls. A receipt made only by it says "The evidence has since been undone". Take it back or keep it |
| You **delete** a Capability in use | Not while a roadmap uses it. *Archive*, or *take it out of 2 roadmaps* first |
| You **pivot back** | One more turn. Every tick is where it was (§8.2) |
| Pivot, then **delete the old branch** | It goes to *Removed* for 90 days. The snapshot keeps it for good |
| **Both devices** pivot | §5.2 |
| A **loop** arrives | §5.3 |
| **40 or more** blocks | Folding (§12), on every device |
| **150** steps | "This is two roadmaps" |
| An offer comes and **the plan is finished early** | *Arrived*, with the open steps closed together, not ticked one by one |
| **A year away** | One card: "It has been 11 months." Pick it up from here (dates moved on), Park it, or Close it. No list of what was missed |
| The **clock or time zone** changes | Dates are days, not moments. A gate closes at the end of its day here; if a deadline is elsewhere, the note says so |
| **localStorage is full** (if the move slips) | Another reason for the parking gate |
| **IndexedDB is refused** (private window) | The plan works. The Log and counts say they cannot be kept |
| **Two tabs** | Writes go through the store's lock. An open editor holds a background change behind the Refresh chip (165) |
| An **older copy** of the app | Keeps the data, shows nothing, breaks nothing. It drops a Focus session's *For* only if it edits that session |
| A **pasted draft is wrong or hostile** | Checked against the shape, plain text only, links `https` only, nothing saved until Apply |
| The same draft is **applied twice** | The pack's id is already used: "You added this on 3 March" |

### 16.1 The traps for a person

1. **Planning instead of doing.** No dragging, no colours, no icons, ten fields
   at most on a step and seven of them folded away. Now is the first thing you
   see and planning is one level down. If a roadmap has been edited in three
   weeks running with nothing done, the check-in says that, once, as a fact.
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
   already owns the work (a lesson, an assignment, a plan row, a reminder). It
   is done when that is done.

---

## 17. Slices, exit checks and tests

Each slice is its own branch and release, tried in the browser at Mac and iPad
sizes, with your go-ahead before a deploy. Suites are numbered from the next
free one (283 today). The suites named here are plans, not files.

### Slice 0: the ground (small)

1. **Monthly totals** by subject (§6.4). *Could be done now, by itself.*
2. **`KOS.sideStore`** from the attempts rules, with Mind's Journal moved onto
   it, which fixes its tombstone fault (§5.5).
3. **Goals take random string ids** (invariant 33a's rule): `get`, the route
   and the Assistant's five tools read an id through `KOS.store.idOf`;
   `state.goals.v` stays 3.
4. **`KOS.goals.read` and `readList`** (§6.1).

*Done when:* a goal of 300 hours reads the same after 2,000 more sessions; an
entry deleted on one device and edited on another settles in one cycle.

### Slice 1: a roadmap you can live with

The records and stores; Capabilities with bars, proof and receipts; the new goal
types; *For* in Focus; three templates; the outline; Now; Timeline; the Log
recording; a simple Maintain Mode (P2); **Draft it with Claude or Gemini** (P1);
Home's line, search, notices, Calendar chips, Help, backup.

*Done when:* one real roadmap, drafted and trimmed, takes under fifteen minutes
to set up; a Capability used by two roadmaps moves both; everything works on two
devices with one offline; boot has grown by 8 KB at most. **Then use it for a
month before Slice 2.**

### Slice 2: the shape of it

The tree and its layout; branches, *Switch if*, the pivot and the way back;
re-planning; Maintain Mode's full rules; snapshots shown.

*Done when:* the layout is the same from shuffled records; adding one step moves
no block in another phase; pivot, and pivot back, give the same roadmap; a
60-step roadmap is comfortable on the iPad Air in both orientations.

### Slice 3: it notices

Room and the full statuses; load; the check-in in the month's Report; the
Assistant's tools and proposals; merging Capabilities; the evidence list;
Reports facts.

*Done when:* every status shown can explain itself in one line; a month's
check-in takes two minutes; a proposal survives leaving the page.

### What the tests must hold

| Area | The hard cases |
|---|---|
| Merge | every row of §5.2, both ways round, with and without a base, and against a copy without the new registrations |
| Graph | 1,000 random graphs with loops: always ends, same answer from any order |
| Layout | the same picture from shuffled records; no overlaps; no crossing added by a pass |
| Evidence | what counted adds up to the figure; unknown is never zero; a receipt outlives decay |
| No writes | drawing every view changes no state and no `updatedAt`, and logs no session |
| Lazy | no misses at boot or on Home, with and without a roadmap |
| Backup | there and back whole; into an older copy; into an empty account |
| Draft | every malformed reply refused, with its reason |
| Touch | no target under 44px; the baseline (9 keys, 64 controls) does not grow |

---

## 18. Invariants this would add, and risks

Numbers from the next free one (172 today); wording settled when built.

- **172. A Capability is read, not kept.** Its figures come from their owners
  through a goal type. What is stored is the first time it was reached. A
  receipt is taken back only by hand.
- **173. The live line is the latest turn.** A pivot adds one row and changes no
  step.
- **174. A loop is survived.** The editor refuses one; a reader sets aside the
  latest link by the data alone and asks; nothing repairs it by itself.
- **175. A roadmap advises.** It locks nothing, pays nothing, fails nothing and
  switches nothing by itself.
- **176. The picture has no say.** Layout is pure and no position is ever
  stored; the outline is the document.
- **177. Totals outlive the ledger** (`state.studyMonths`): folded late, the
  larger wins.

It would also change 5b (`KOS.goals.read`), 7 (the new store), 4e (*For*), 33a
(the arrays, goal ids), 36d (`KOS.sideStore`), 170 (the `roadmap/1` reply) and
126 (the new Pacing tag).

| Risk | Answer |
|---|---|
| The IndexedDB move takes a shape this does not fit | §4.4 is read when it is designed; everything goes through `KOS.roadmaps` |
| It is built and not used | A month of real use between Slices 1 and 2, and P8 |
| It is too big for Slice 1 | The order to cut: Timeline's three scales, Calendar chips, then the Lifestyle template |
| The state document grows | Measured in Slice 1; `gone` rows are purged; the history is elsewhere |
| Boot creeps | The 8 KB is held by a suite from the first commit |
| A wrong date is trusted | Expected and confirmed, checked on (§8.4), and models' dates never confirmed |
| Goals code changes under it in Phase 6 | §1 is read again on the day |

---

## 19. Open questions

The recommended answer is first.

1. **Is the hand-off draft in Slice 1?** *Yes* (P1), or keep all of the
   Architect in Slice 3 as you wrote it.
2. **Is a simple Maintain Mode in Slice 1?** *Yes* (P2), or Slice 2.
3. **When recall fades on a Capability you reached:** *it stays reached and
   offers a refresh*, or it goes back to Building and its steps wait again.
4. **Is "your word" enough to reach a Capability?** *Yes, and it says so*, or
   does it have to be measured or proven?
5. **Do the monthly totals now, before Phase 6?** *Yes, as a small job on its
   own*: each device can only fill in what it still holds. Or leave it with the
   rest.
6. **The check-in:** *a card in the month's Report* (P5), or a page of its own?
7. **How many roadmaps can be active before it asks?** *Three.*
8. **Where does it live?** *Under Goals, by a switch in the header*, or its own
   place on the Productivity strip, which already has six?
