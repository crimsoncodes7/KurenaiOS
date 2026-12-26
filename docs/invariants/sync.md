# Cloud sync and the state document

Release contracts, moved out of `CLAUDE.md` on 17 November 2026 (W8)
word for word; `CLAUDE.md` keeps a one-line index. The historical
numbering is kept: tests, source comments and audit notes cite it.
Read this file before editing or testing anything in its domain.
### Cloud sync (31–36)

31. Cloud is replication outside the Governor and media push systems. Local save
    succeeds independently; signed-out/offline use remains complete.
32. `syncId` and `fileId` are the cross-device identities. Every local deletion
    records a tombstone; applying a remote deletion never requeues it.
    A synced record that follows a vault title (a title goal, a Wishlist
    item) names it by `linkedSyncId`, resolved through `KOS.mediaLink`
    (GO-29, CL-90); `linkedEntryId` is only the id it was made with on its
    own device, never trusted elsewhere, and a fold of duplicate rows (the
    dedupe, the cloud pull's identity match) re-points the links to the row
    kept. A write through such a link (the purchase handoff) takes only a
    row the syncId or the title vouches for.
33. Remote timestamps are server-generated and no client ever compares wall
    clocks. Sync is push-then-pull. The state document is reconciled by a
    THREE-WAY MERGE (`js/core/cloudmerge.js`) against the last document this
    device and the cloud agreed on (`cloudsync.base.<uid>` kv): records merge
    by id (additions from both sides survive, a deletion on either side wins,
    a record edited on both keeps the later `updatedAt` field by field), gold,
    XP and HP merge piece by piece (33e), owned cosmetics union, keyed maps
    merge per key (Mind's writing and its answers whole, invariant 137; a
    picture pick, `visuals`, whole by its later `updatedAt`, a tie the same on
    every device, invariant 30a).
    Same-leaf edit wars go to the local side. The push is a
    compare-and-set on `__seq`; a lost race fetches the cloud copy, merges and
    retries. The engine never asks the user which copy to keep.
33a. Assignments, reminders, reminder lists, their steps and calendar events
    take a RANDOM STRING id (`KOS.store.newId`, "a-…", "r-…", "l-…", "s-…",
    "e-…"; bk:data-integrity#2), as Money's, Routines' and Exams' records do,
    so two devices never mint the same one; records made before keep their
    numbers, and every form, route and Assistant tool reads an id back
    through `KOS.store.idOf` (digits are an old number; tools take the
    `recordId` type). Other records' ids are per-device counters, so two
    devices can mint the same id for two
    records. The merge detects that (same id, absent from base, different
    origin), re-keys the LOCAL record past every id in play and rewrites every
    reference it knows (`RECORDS[].refs`). Adding a record array or a new
    cross-reference to the state means adding it there. EVERY place an id is
    stored is listed (DI-07, smoke143 D): an assignment's id in a study
    block, a goal, an exam's coursework link, a session and its stretches,
    the Focus session running on this device and the Daily Review's picks,
    first tasks and triage keys; an event's in a goal and the review; a
    reminder's and a plan row's in the review. A reference left behind
    followed the OTHER device's record that kept the id. Topic links (`refs`,
    invariant 26e) are spec keys, not record ids, so they are not listed
    there; a record field named in `SET_FIELDS` (`refs`) merges as a set
    against the base instead of as one leaf. An ORDERED list under an
    `ATOMIC_PREFIX` path (the Shrine's tie orders, the Wall's showcase) merges whole — a conflict
    is one leaf — because an element-wise merge of an ordering can double
    one item and drop another.
33b. `focus.active` is per-device like `state.ui`: a running timer is a live
    process, not data, and must never land on another device by itself: no
    push carries it, and a document that lands puts it back INTO the object
    the Focus module holds, so what it banks next is saved. Between the
    TABS of one device it is shared (one localStorage) and OWNED BY ONE
    TAB: the tab that holds the session holds the Web Lock `kos-focus`
    (a heartbeat where there are no Web Locks) and stamps the session with
    its `tab`; another tab never restores or starts over it ("A Focus
    session is running in another tab or window"), and picks it up only
    when its owner is gone. `finish()` logs once per session
    (`metrics.fid` = id@startedAt): a second finish pays nothing.
    MOVED BY HAND (UR-6, 26 December 2026; `js/modules/focushand.js`,
    `KOS.focusHand`, smoke274). "Move to another device" (the stage, the
    Focus page's live card; signed in only, never a reading session, whose
    snapshot names its book by this device's own row id) stops the clock and
    puts the session down in ONE store transaction: out of `focus.active`,
    into the synced `focus.handoff` {id, fid, snap, from, at}, then a sync at
    once. It is no entry, pay, pause or distraction. Every device then shows
    one row on the Focus page and in Home's Up next card, however long it
    waits: "Continue here", and in its menu "End and log it", which pays what
    ending it on that device would, dated then (an unbanked Pomodoro asks
    first, as End early does). Continuing removes the handoff and sets
    `focus.active` with the tab's stamp and lock in one transaction and comes
    back PAUSED, the fid unchanged: the gap is never work, a pause or a
    distraction and is never offered to be counted.
    A record the ledger already holds (`fid`) or that was the last one picked
    up (`focus.taken`) is not waiting, so a backup restored later never offers
    the session again.
    TAKEN ONCE. Picking it up (or logging it) runs a whole sync cycle first,
    so one already taken is not started again. Without the cloud it is
    REFUSED in a sentence, on the device that put it down too once the cloud
    may hold it; that device takes it back offline only when the last agreed
    document never held it (or it has since signed out). Two devices in the
    same second: each writes `focus.taken` {id, by}, the merge keeps the
    cloud's, and the other gives the untouched session up. Should two still
    end the same session, THE MERGE PAYS IT ONCE (`foldSameDeed`): of two
    entries with one fid, neither in the base, the longer stays, and the
    other goes with its `award` from its own side's gold, XP and HP before
    they are summed. A second hand-over while one waits, and picking one up
    while a session runs on the device, are refused in a sentence.
    THE HANDOFF MERGES AS ONE VALUE: taken on either side beats unchanged, a
    new one beats a taken one, and two put down apart are both kept, the
    older first with the newer behind it (`next`).
33c. ONE STATE DOCUMENT, MANY TABS (`js/core/store.js`, RC5; smoke133).
    Each tab keeps a BASE, the last document it read from or wrote to
    localStorage. A save runs under the Web Lock `kos-state-write`: read
    what is stored; if another tab wrote, three-way merge (base, memory,
    stored) with the cloud merge's own rules; write the rev
    (`kurenai-os-v1.rev`) first, then the document. A change EVERY open tab
    would make by itself (the day's HP drain, a cloud document applied, the
    recovery from the mirror) goes through `KOS.store.transact(fn)` — under
    the lock, on top of what the other tabs wrote, written at once — so it
    happens once. Gold, XP and HP follow 33e between
    tabs as between devices: the same document applied twice is one change. A merge or adopt changes the
    state IN PLACE (object identity kept), so a module's reference stays
    live. An unreadable stored document is copied aside first (one slot in
    localStorage, the rest in the mirror; Storage lists each with Download
    and Delete) and nothing is written over it until that is done. With
    localStorage full the mirror is the primary: each write is read, merged
    and put in one IndexedDB transaction and the stored rev is marked
    (`<rev>m`) so the other tabs take it in; `flush()` returns a promise
    and the update reload waits for it. A pagehide in that mode cannot wait
    for IndexedDB: the known limit.
33d. A CLOUD DOCUMENT LANDS IN ONE STEP (`cloudsync.js` `land`; smoke135).
    One tab runs a cycle at a time (Web Lock `kos-cloudsync`). Whatever
    brings a document in — a pull, a push that lost its compare-and-set,
    the first link — an older device's mined lines go to this device's
    store, the local document is kept first (`cloudsync.prereplace.<uid>`,
    and PINNED as `cloudsync.prelink.<uid>` the first time a device is
    linked: never overwritten, offered in Storage), and then the dirty
    check, the merge and the replace run in ONE `KOS.store.transact`. The
    replace is IN PLACE (`KOS.store.replaceState` → `applyDoc`, 1A, 19 Nov
    2026): every object and every row with an id keeps its identity, so a
    page or module holding part of the state still writes into the live
    state after it (smoke196 G). A row's identity is its id (and its
    `kind` where rows of several kinds share an array), and each live
    object is taken by one incoming row at most, so rows that share an id
    never fold into one; a record the merge RE-KEYED (33a) moves its live
    object to the new id first (`cloudmerge.merge` returns `renames`,
    `replaceState(doc, renames)`), so an editor holding it saves its own
    record, never the other device's that took the old id (December audit
    SY-38, DI-33; smoke196 G2). Another TAB's write brings no renames, only
    a document: two rows under one id whose creation stamps (`ts`,
    `created`, `createdAt`, `addedAt`, `added`) differ are two records, so
    the live object follows the row with its own stamp, and a merge whose
    remote moved this side's record to a new id moves this side's copy and
    the base's there first, so an unsaved change lands on its own record
    (smoke196 G3). An
    edit made while that copy was being written is merged and pushed, never
    overwritten. A data URL new in the cloud copy's avatar or banner (an
    upload on an older-version device) takes the slot over a local move.
    `KOS.cloudsync.settled()` says this page load holds the account's copy
    or has none to wait for.
33e. GOLD, XP AND HP ARE MERGED PIECE BY PIECE (`cloudmerge.js` `settlePay`,
    26 December 2026; smoke281). A total cannot say whether two sides made
    the same change or one each, so against the base the merge reads WHAT
    moved it: each ledger entry's `award` by the entry's id, and each HP loss
    by its name in `governor.hpLost` ("<day>:day", "<day>:backlog",
    "<day>:focus:<session>"; what was really lost, 120 days kept). A piece
    both sides hold counts once, the larger when one saw more of it; a piece
    one side holds is its own. So equal pay on two devices is two amounts,
    and a missed day costs its HP once however unequal the rest of the day
    was. EVERY HP loss goes through the Governor's `lose(amount, name)`.
    What no piece explains is a purchase (one thing bought on both is paid
    for once, by `governor.owned` and its price) or a copy of the app from
    before this rule: the same on both sides is one change, different ones
    add up, and a loss such a copy's own marker (`lastTick`,
    `lastBacklogDrain`) says it ticked is not taken a second time.
    ONE DEED, PAID ONCE (`foldSameDeed`): what pays once and was done on both
    before either heard of it (a Focus session, an Undo, a repair; on the same
    day an assignment, a reminder, a routine's day, a Code task, a first
    lesson or checkpoint, one provider pull) keeps one entry, and the other
    goes with its pay. Each entry answers for one other, so two pulls here and
    one there are two. A routine's day is one deed however it was paid (at its
    minimum, topped up, in full), by its own day even past midnight: the
    fuller side stays, whole; minimum folds with minimum and top-up with
    top-up. A streak milestone's bonus (`award.ms`) is paid once a day
    (`oneMilestone`), moves to the entry that is kept, and is never lost with
    one that goes. A new thing that pays once is named in `deed`.
    A DAY TICKED STAYS TICKED: `lastTick` and `lastBacklogDrain` take the later
    marker, or a device left open overnight would take a day's HP again, and
    a day already named in `hpLost` is not taken again. An
    entry is known by its number AND its `ts`, in the merge and in every Undo
    token: a fold frees a number and a sync can change one.
    Without a base the larger total stands.
    KNOWN LIMIT: HP stops at 0 and 100, so near either end, after an answer
    from the cloud was lost, a merge can end a point or two off (about 1 in
    100 random histories started at 98 HP; none away from the ends).
34. Empty remote state cannot overwrite meaningful local state. First link is
    automatic in every case (adopt an empty device, upload to an empty account,
    merge two histories with no base); a restore/rebaseline is the only
    unconditional overwrite and it preserves tombstones. A RESTORE DELETES
    FROM THE ACCOUNT ONLY WHAT IT REPLACED WHOLE (`restoreReconcile`,
    kos-qol-21, smoke253 J): `importFull` tells `noteRestore` which parts it
    left — not in the backup, unreadable when it was made, or not written
    whole here — and the next cycle tombstones no Collection row and no file
    of such a part. A Collection it left keeps its watermarks, so it is not
    pushed over newer cloud rows; a file that did not restore comes back from
    the cloud. A read that fails there (the vault, the file store, either
    cloud list) ends the cycle with the note still set, and a note from an
    older version, which cannot say what it left, deletes nothing; nor does the cycle that
    links the device again (a whole restore clears the sync's own notes), where
    a row missing here is one that would not save. WHAT COUNTS AS THE
    USER'S DATA is one definition, `KOS.cloudsync.userData`: every record
    array and evidence map, a setting moved from its shipped value, a Daily
    Review ACTED in — never what a fresh boot plants (the SAMPLE events and
    their assessments, the plan seed, default categories) or a review only
    looked at. A device that holds data is combined with the account only
    after a VERIFIED checkpoint; one that will not verify backs off
    (5 minutes doubling to 6 hours for automatic cycles; Sync now always
    tries) and after three failures the user may link without it. The
    no-base merge leaves out this device's untouched seeds and takes the
    account's value wherever this device still has the shipped one, and its
    result is pushed as a compare-and-set, never an unconditional
    overwrite. THE FIRST OPEN (design turn 41, decision B8, `js/modules/welcome.js`):
    a new device plants NO SAMPLE events (the test harness keeps them as a
    fixture, `window.KOS_SAMPLE_EVENTS`); a pristine device (this
    definition, leaving out badges the device earned by itself and the
    theme picked on the welcome) that is signed out with cloud sync set up
    opens on ONE screen — "Sign in to bring your data" (the existing
    sign-in, in place; then "Bringing your data" until `settled`, then
    Home) or "Start fresh" (Home's three first steps while still
    pristine) — answered per device (`state.ui.welcomed`); the plan's
    carry-over notice waits for the answer. Signed out and never synced
    (`state.ui.everSynced`), the header chip reads "Not synced · Sign in"
    and opens the same sign-in, until "Use this device only"
    (`state.ui.localOnly`, Account & Cloud Sync). A successful push
    broadcasts a data-free "changed" note on a Realtime channel so other open
    devices pull within seconds; the timers remain the safety net.
    WHAT A RESTORE OR FIRST LINK CHANGED IS SAID, counted (1A,
    data-integrity#3/#4/#6, assistant-archive#1, bk:collection#2): both
    count the state's domains before and after (`KOS.store.tally`, counts
    only), a first link counts the Collection's rows by where they came
    from, and a restore names the backup's date and the parts the file did
    not carry (this device's own are kept). One toast says the first few,
    with Details; the whole report is kept per device
    (`state.ui.lastReport`) and shown on Backup & Restore. While a link
    waits on a backup that will not verify, the notice offers to download
    a copy of this device first. Sync & Import keeps what each provider
    pull changed (`sync.result.<source>.<module>` in the media kv) and says
    it later.
35. The publishable key is public; RLS is the boundary. Never commit/log a token or
    service-role key. Cloud sessions, sync metadata and the Assistant's own model keys (171) stay
    out of backups, and the keys never sync.
36. Attachment metadata syncs automatically, and so do binaries now (files
    plan §7, decision D): after a good cycle a few files under 25 MB go to
    the private bucket (`autoUpload`, per device `state.ui.filesAutoUpload`,
    on by default); "Sync files now" sends the rest; a file kept on this
    device only (`local`) never leaves. Only an explicit Delete removes the
    remote object; freeing space removes the local binary only.
36a. A no-op merge never restamps `updatedAt`. No provider offers a since-cursor,
    so autosync re-reads whole lists and every row re-enters `bulkUpsert`; `merge()`
    compares material fields and keeps the stored timestamp when nothing moved.
    Without it the entire vault reads as dirty, re-uploads and echoes back. A real
    change must still restamp.
36b. An idle cycle never downloads the state document. `fetchStateHead` reads `__seq`
    and `updated_at` through a json-path select and fetches the document only when
    those scalars justify it. It fails soft in both directions and latches the
    fallback, so a backend without the probe wastes one request per session.
36c. Background cycles are safety nets, not the sync path: cloudsync 15 min, autosync
    30 min. A real local change schedules a cycle through `noteChange` and focus
    triggers one; do not shorten the timers to make sync feel faster.
36d. THE STORES BESIDE THE DOCUMENT SAY WHAT HAPPENED (`js/core/sidesync.js`,
    smoke141). Money's transactions, the review log, Mind's Journal, saved
    Reports and handwriting each run their own push-and-pull, and each is
    wrapped by `KOS.sideSync.wrap({id, label, key}, syncCloud)`: every run
    that happened records its outcome per store and per device (media kv
    `sidesync.status`, kept for one account: the last success, the last
    error and its words) and Account & Cloud Sync lists them, a failure in
    red; "Sync now" runs them too. A run that did not happen (signed out,
    busy, a review namespace) is not an outcome. A PULL OVERLAPS: it asks
    for rows from two minutes before its cursor (`KOS.sideSync.since`),
    because the server stamps a row when its transaction commits, so a row
    committed late sat behind a cursor that had passed it and was skipped
    for ever; every replicator ignores a row it already holds and counts
    as pulled only what was new. The main engine's media and file pulls
    and the server runs (`KOS.push.pull`) ask with the same overlap, each
    skipping a row it holds at that stamp. A pull that brought something (or deleted
    something) names its store's key to the change bus (invariant 164,
    `db:money`, `db:reviews`, `db:mind`, `db:reports`, `db:ink`, `db:attempts`) as another
    device's change; a push, an echo or a failure says nothing. A new side
    store is wrapped the same way and listed in the store registry
    (invariant 7).
