# The Exams & Deadlines hub

Release contracts, moved out of `CLAUDE.md` on 17 November 2026 (W8)
word for word; `CLAUDE.md` keeps a one-line index. The historical
numbering is kept: tests, source comments and audit notes cite it.
Read this file before editing or testing anything in its domain.
### The Exams & Deadlines hub (120–130)

120. ONE ASSESSMENT RECORD. `state.exams.assessments` (synced, keyed by a
    random string id; `KOS.exams.normalise` is the gate) is canonical for
    every exam, mock, topic test, retrieval test and deadline. One-off
    calendar exams and IT units still to sit with a date moved into it once
    at boot (`KOS.exams.migrate`); a moved event is kept, hidden
    (`migratedTo`), so a rollback finds it; a recurring exam stays an
    event. The calendar draws assessments as DERIVED events
    (`KOS.exams.eventViews`, id `x:<id>`, `assessmentId`) through its own
    reads (`eventsOn`, `deadlines`, alerts), never stores one, and opens
    the hub on a click; a new one-off exam made in the Calendar is an
    assessment. An IT unit's sitting date and its assessment's follow each
    other (`KOS.itUnits.setUnit` ↔ `KOS.exams.syncItUnit`), and unit marks
    stay `KOS.itUnits`' (invariant 26f). The tier (`real_exam`, `mock`,
    `topic_test`, `retrieval_test`, `deadline`) decides capability; a tier
    change recomputes on read.
121. A SCOPE IS STORED AS PICKED and resolved on read:
    `KOS.exams.leaves(a)` = resolve(include) ∪ covered-in-Pacing −
    resolve(exclude); exclusions always win. "Covered in Pacing so far" is
    a rule while the assessment is ahead and FREEZES into a leaf list
    (`pacing.frozen`) once its date passes or its result is logged
    (`freezePass` at boot, `recordResult`), so a past scope never moves.
    Every reader (the cap, the pages, readiness, goals) uses `leaves`.
    `include`/`exclude` merge as sets (`SET_FIELDS`).
122. THE FSRS CAP IS BY SCOPE: only a real exam, or a mock with `cap` on
    (decision L), whose resolved scope holds the card's leaf can hold a
    card (111a); subject-wide matching is gone for assessments.
123. READINESS IS FOUR SIGNALS, never blended (phase 3; `KOS.exams.readiness`
    over the pure `KOS.examStats`): coverage (RAG, silent under 3 rated
    leaves), recall (silent under 20 rated cards), practice (a trend from
    1 timed paper, a range from 3) and calibration (5 predictions). The
    band is Thin when two or more are silent; At risk when a signal falls
    below the straight line from start-by to the window's start, naming
    that signal; Ready when every target is met (coverage ≥ 95%, no red
    leaves, recall ≥ the exam-day target, the last timed paper ≥ the
    target grade's cut or 70%); On track otherwise. Not started while
    nothing in the scope has been practised: a straight line met by nobody's
    work proves nothing, so On track or Ready needs a rated card, a tried
    question or a logged attempt there (a colour chip is a rating, not
    practice). A predicted grade is a
    range from the boundaries, saying which series it used, and the
    prediction at the exam (`predictedAtExam`) is kept once at boot.
    Exam Season is on while a real exam is within 28 days, through the
    series (gaps ≤ 28 days); an override is keyed to the series' last date
    and lapses with it, and "quiet the rest" holds the airing, wishlist,
    money, goal, reports and assistant kinds from the feed, bell and
    device alerts while the ledger keeps them.
124. ATTEMPTS ARE THE TRACKER RECORD (decision B), widened with optional
    fields: `uid` (a random string every attempt carries), `assessmentId`,
    `role` (`practice` | `result`), `source`, `timed`, `mins`,
    `conditions`, `predicted`, `questions` [{q, max, got, refs, tags,
    redo, note}]. A quick log is as quick as before; typed question marks
    fill a blank total and never override a typed one; tags are a fixed
    vocabulary of ten and never have to explain every lost mark. A
    `result` attempt fills its assessment's `result` (a link: the attempt's
    uid and its marks) and an IT unit's raw mark through
    `KOS.itUnits.setUnit`; deleting it clears the link. A question marked
    `redo` is an FSRS review item `x:<uid>:<q>` (decision G): due the day
    after, on its question's leaf, self-marked, weighing its marks in topic
    memory (`KOS.srs.weightOf`); unmarked or deleted, its schedule goes.
    It is DONE from its own step (`KOS.examRedo.open`, tracker.js): the
    question (rebuilt from a paper the app wrote, or your clipping), the
    paper and its scheme one press away, and the marks this time, which set
    its return through `KOS.questions.gradeOf`; the attempt it came from
    never changes and redo pays nothing.
    PART-MARKED IS NO RESULT: while any question has no mark
    (`KOS.tracker.partial`), the attempt has no percentage and no grade and
    counts in no average; every page prints `KOS.tracker.scoreText` ("5/13
    so far"), and the note it was logged with goes when the last is marked.
    A form opened from an exam that has been SAT (`KOS.exams.isSat`: its day
    has passed, or its time has run out today) is that exam's result: its
    date, its marks out of, its name. An exam sat and unmarked is
    `KOS.exams.awaiting()`; marks already logged for it as practice
    (`loggedFor`) are offered as the result before a blank form. An imported timetable matches a stored REAL
    exam only; a school mock of the same paper keeps its own date.
125. EVIDENCE DATA IS GENERATED from the user's own index
    (`tools/gen_exam_index.py` + the hand-checked `tools/exam-index/map.csv`
    → `js/data/exam-index.js`, committed) and the boundaries table
    (`confirmed` per row). No past-paper text or images are bundled or
    deployed (the deploy is a public URL): references and numbers only,
    file paths relative to the user's folder. A paper stays on the device
    that added it unless you press "Keep in my cloud" for that file, which
    copies it to your PRIVATE bucket through the file store (invariant
    150); never the deploy. Examiner's reports are saved
    to the user's folder (`tools/fetch_reports.py`) and paraphrased into
    notes citing their series; nothing invents an examiner's comment.
    smoke90 holds the mapping, the reconciliation and the no-text rule.
    The notes reach the app as `js/data/exam-reports.js`, generated from
    them (smoke93 holds it current); the archetype catalogue tags every
    indexed question or names it unique by its own tag text.
126. THE PLANNER WRITES ONLY ON CONFIRM (phase 3), and only personal Pacing
    rows tagged `exam:<assessment>` (`KOS.examPlan.send`); never the
    Calendar. The week's plan is computed, never stored; a send replaces
    that week's unticked tagged rows, found by tag (never by id, which the
    merge may re-key), keeps ticked ones, and is undoable. One exam's plan
    (`KOS.examSession.sendSchedule`, 130b) writes the same rows with the
    `day` each falls on, never a session already ticked on that day, and
    notes what it was sent for (`state.exams.planSent[<id>]`: date, hours,
    a signature of the scope). A tick goes both ways: a row ticked in Pacing
    is done on the exam's Today and Plan, and a session finished on the
    exam's pages ticks its row after the click that finished it, once a row
    (`tickRows`), never from a render.
127. A PAPER IS DERIVED AND LABELLED (phase 5, `KOS.examPaper`): never
    stored, rebuilt from its assessment and seed (the same seed, the same
    paper), to the board paper's blueprint from the index (marks, short to
    long, at most two items a leaf, weighted to the paper's high-yield
    leaves). It is laid out on fixed A4 sheets, THE SAME ON SCREEN AND IN
    PRINT (the audit of 18 November 2026): the cover its own sheet, the
    parts flowing on and an answer's lines carrying over, the mark scheme's
    rows flowing with its head repeated; Print prints the paper, the paper
    and its scheme, or the scheme, as sheets and nothing of the app. Every
    page says "written by KurenaiOS, not a board paper";
    until each paper's original predicted questions arrive (phase 6) a
    practice paper is drawn from the topic banks and names the past paper
    each item is modelled on. The tally ticks mark points (a dM or an A
    needs its M) and logs ONE attempt with marks by question, its source
    `custom-mock` and `<assessment>:<seed>`. Where a paper has its full
    Companion (phase 6, invariant 130) the paper is PREDICTED: its
    original practice questions only, weighted to the high-yield leaves
    and the shapes due by pattern, one extended answer last. A paper whose essentials
    state its shape (`KOS_EXAMS.essentials[<paper>].paper`, read by `blueprint` as
    `shape`) follows that instead: OCR's F201 sets exactly one 6-mark and one 9-mark
    extended answer, last, turned with the seed so the next paper sets different
    ones, and at least one question of 1 to 4 marks from every topic area in the
    scope (smoke261). An extended answer whose scheme gives level descriptors carries
    them and is marked mark by mark, as an authored paper's is. Every OCR paper, pack
    and set prints `[n]` with no total line and keeps a question's context on the sheet
    of its first part; `pack-<ref>`
    and `set-<ref>` are a leaf's subtopic pack and practice set. A paper is the board paper's
    marks EXACTLY: topped up with the largest item that fits the gap, then one or two of its
    items are swapped for others of the same areas until it adds up (smoke183). A paper an older
    draw built is found again by its marks, so an old attempt still shows its own questions. A
    paper takes the board paper's own time (EX-25). The tally prints each scheme line beside
    its chips, so marking needs no trip to the scheme (EX-33). A sitting is per device and
    there is ONE A PAPER (`state.ui.examSits`, keyed `<exam>|<seed>`; the single
    slot `examPaperSess` it replaced is still read, and moved by the next write).
    It starts only on Start; starting a paper while another is being sat asks
    first (continue it, finish and mark it, or discard it), so a sitting is
    never overwritten. Discard, once confirmed, takes that sitting whole: its
    place, its recording and the handwriting tied to it. One waiting to be
    marked stays until it is logged. Time
    that runs out while the app is closed ends at the paper's own time.
    `KOS.examPaperView.sittings(aid)` is the read other pages use. A draw writes
    nothing (smoke183). Extra time is
    the assessment's own, else `prefs.extraTime`. The Companion is
    ASSEMBLED on read (`KOS.examCompanion`) from the scope's notes, their
    callouts (formula, memorise, mnemonic, miscon, warn), items, cards,
    labs, the playbook and the report notes — nothing stored, nothing new;
    the rapid drill is self-marked and rates nothing.
    AUTHORED PAPERS (the Exams & Papers rework §7.1, smoke181): a paper
    written whole for a preset (`KOS_EXAMS.papers[preset]`,
    `js/data/exams/papers/<preset>-<n>.js`, loaded with the `exams-deep`
    bundle, original and labelled "written
    by KurenaiOS") is paper n while one exists (`KOS.examPaper.authored`),
    kind `authored`; it keeps the board's own time and marks (F201: the
    SAM's 1 h 30 and 60), its FORMAT (`ocr-case`: ONE organisation's
    context for every question, lettered and (i)/(ii) parts, `[n]` marks,
    no Edexcel total line), data tables and tables to complete, and a
    levels-of-response part is marked by mark with its level descriptors
    and indicative content in the scheme. Each paper meets the contract in
    smoke181 (marks add up, a real leaf and a scheme for every part, levels
    for 6+ marks, (ii) after its (i)).
    THE SHAPE OF A PREDICTED PAPER is the board's, stated in
    `KOS_EXAMS.essentials[<paper>].paper`: `extended` (F201: one 6 and one
    9) and `sections` (Edexcel Maths Paper 3: Statistics 50 marks, then
    Mechanics 50, each picked to its own marks and running short to long,
    its first question carrying `section`, printed as a heading; smoke265).
    NOTHING RUNS OFF A SHEET: a scheme's row is never split, so a long
    part's scheme is laid in several rows (`msChunks`), and a one-line stem
    is one paragraph on every exam surface (`KOS.content.block`; bare text
    in a `.k-prose` puts each formula on a row of its own).
128. EXAM GOALS READ THEIR SOURCES (phase 4, `js/core/goals-exams.js`):
    five Study types — grade or score (the result once logged, judged
    then and not on the date, or the best timed paper; a % or a grade's
    cut from the boundaries), projected recall (held ON the date; its line
    starts at the figure at creation), topics Green or covered, papers
    done, and the checklist (no pace). Each is linked by `links.examId`
    (kept by `cleanLinks`), takes the exam's subject, and its deadline is
    READ from the exam (an earlier `params.by` wins), so moving the exam
    moves it. Deleting an exam unlinks its goals and never deletes one
    (`KOS.goals.unlinkExam`): kept as it was with `params.examGone`,
    measured as nothing, no pace and no notices, archived at its next
    judgement (the first tick on a later day); `linkExam` picks it up
    again. Templates are offered when an assessment is made (29c) and
    only ticked rows are added; the pre-exam checklist brings its
    standard items once. App-checked checklist items carry a `rule`
    (`all-green`, `mocks:N`, `recall:x`), tick themselves and refuse a
    hand.
129. ZERO GOVERNOR TRAFFIC from assessments, scopes, start-by, planning and
    analytics. An attempt logs its `tracker` session exactly as before; a
    redo item pays nothing (a review batch of only redo items logs no
    session; a mixed batch counts only its flashcards). Pages only read
    (smoke89 I).
130. THE FULL COMPANION IS AUTHORED, ORIGINAL AND MEASURED (phase 6, one
    board paper per release; CS Paper 2 first, smoke94; OCR IT F201 second,
    smoke261: points-marked questions of 1 to 4 marks, the 6 and the 9 marked by
    level; with no indexed sitting and no examiner's report its shapes show no
    frequency and its traps cite no series; CS Paper 1 whole, smoke264;
    Edexcel Maths, smoke265: Papers 1 and 2 share one Pure Companion, Paper 3
    is Statistics and Mechanics, marks are Edexcel's M, A, B, dM, ft and *,
    traps cite no report because we hold none, and every formula must set in
    KaTeX). Every question and worked
    answer in `js/data/exams/` is written by KurenaiOS and says so on
    every page; real questions appear only as references (series and
    number, "Log this question"), and every trap that cites a series is a
    paraphrase of our own report notes. The content contract holds per
    leaf of the paper (smoke94): at least one shape; three or more worked
    variations each, whose steps' mark points add up to its marks;
    six or more practice questions at all three difficulties whose
    schemes add up (so the tally can mark them); every indexed question
    of the paper linked from a shape (the catalogue's tag, or the shape's
    own pattern) or a one-off; a shape the reports speak about carries a
    trap citing one of those notes. Numbers, programs and SQL are checked
    by program before they are written. The Companion is READ
    (`KOS.examDeep`); "worked" is per device (`state.ui.examWorked`), as
    is the open variation (`state.ui.examDeepVar`).
    A SCHOOL'S MOCK (an assessment with no board paper of its own, e.g. the
    CS pre-public exam's topic list; the rework §9.2, smoke183–184) reads
    EVERY paper with a full Companion whose leaves its scope reaches
    (`KOS.examDeep.papersFor(a)`, most first; `paperOf(a)` is the first):
    its guide, index and recognition drill merge them, a shape opens from
    the paper that holds it (`paperOfShape`), and a leaf's pack or set from
    the paper that holds the leaf. A PARTIAL Companion (`partial: true`,
    written for some leaves; none is today, and smoke184 marks one partial
    to keep the rule tested) meets the same contract
    leaf by leaf (smoke184) but never makes a predicted paper: the paper
    engine uses only an assessment's own, complete Companion
    (`paperOf(a, true)`), so an assessment keeps practice papers until its
    paper is written whole.
130a. AN ATTEMPT IS RECORDED, MEASURED ON THE DEVICE AND REVIEWED OUTSIDE
    THE APP (the Exams & Papers rework, `docs/exams-rework-plan.md` §8,
    decisions D1, D2, D6; smoke180). While a paper, a set or a timed
    question runs, `KOS.attempts` (`js/core/attempts.js`, IndexedDB
    `kurenai-os-attempts`, in the store registry and the full backup)
    records EVENTS per part — opened, each stroke's start and length
    (`t0` on the ink item, the `kos-ink-act` window event from the ink
    UI, read only for a doc bound with `bindDoc`), erasures, undos,
    keystrokes, flags, pauses, the end — never the ink or any text. It is
    saved as it goes and picked up after a reload (`resume`). `figures()`
    is pure and the same every time: time per part (pauses left out), time
    to the first mark, writing time, idle gaps over 20 s, returns, minutes
    a mark against the paper's budget, skipped and flagged parts, the
    pacing line, and with marks what was lost by part, topic and command
    word. NO MODEL IN THE APP judges an attempt (the user's decision, 17
    November 2026): `KOS.reviewPack.build` makes ONE text for the
    clipboard in strict XML-tagged sections — every field a model must
    echo (the attempt's uid, a part's id) an attribute — and the written
    pages are merged into whole A4 pages, each headed with the parts it
    holds (`plan`, `pagesPDF`: one PDF, never a crop a part). Nothing is
    sent by the app. A reply comes back through `KOS.reviewPack.parse`: it
    reads one fenced JSON block (or the object carrying "kos"), forgives
    prose around it, smart quotes, trailing commas and comments, maps loose
    part ids ("Q3 (b)" → "3(b)"), and REFUSES another version, another
    attempt, an unknown part or a re-mark out of range — on an error
    nothing is stored. Accepted feedback is kept on the attempt
    (`addFeedback`). It REPLICATES to the owner-only `kos_attempts` (D1,
    migration `20261118000001`, `KOS.attempts.syncCloud`, wrapped by
    `KOS.sideSync` as "Recorded attempts", key `db:attempts`): local first,
    a newer `updatedAt` wins (every local change stamps a later time), an
    attempt still being recorded on this page is never replaced, and a
    deletion travels as a tombstone and is never sent back.
130b. ONE EXAM'S PAGES READ; TODAY IS COMPUTED; THE PLAN AND THE TARGETS
    WRITE ONLY FROM A CLICK (the Exams & Papers rework, design 45–47;
    smoke185). `#/exams` is All exams: the next exam with today's session,
    every exam as a row with ONE state word (On track · Behind · Started ·
    Not started · Needs a scope; once sat, Waiting for a result · Result
    in), above them the exams waiting for a result, below them Past and
    Archived, folded; one tab row (Exams · Timetable · Results
    · Library · Load). RESULTS is every result by subject, newest first
    (mocks, tests, exams, graded IT units, and those still waiting); a sat
    series adds its grades above. An exam is its header above eight sections
    (Today, Plan, Topics, Revise, Questions, Papers, Review, On the day). It
    opens on Today; on On the day from 17:00 the evening before; and once
    sat on HOW IT WENT, which takes the place of Today, Plan and On the day
    (an old address to one of them opens it). The phone lists How it went,
    Today, Plan, Topics, Revise, Cards, Review and On the day, that one first
    in the last two days. The sections are drawn by
    `KOS.examShell` from `KOS.examSession` (`js/core/examsession.js`, in
    the lazy `exams-pages` bundle with the pages, invariant 168). Old
    addresses redirect: readiness → Today, guide → Revise (D3), practice
    → Review; the full Companion's index (`#/exams/<id>/deep`) keeps its
    address. TODAY IS NEVER STORED: due cards, redo items, the topics the
    sent plan puts on today (else the weakest topic's next step), a paper
    when the plan has one today, at most two open targets — up to five
    steps. A topic's step is its chapter read AND five different questions
    tried today (all of them, when it has fewer); once the chapter is read
    it leads to the questions, and the running step's bar stands above
    Topics, Revise and Questions. A topic's best and last count the
    questions of marked papers tagged to it, said to be from paper. Only the running step
    (`state.ui.examRun`) and a skipped day (`state.ui.examSkip`) are kept,
    per device, from a click. The strip's empty cells name the action that
    fills them, never "Not enough evidence"; there is no readiness band.
    Topics' confidence is `KOS.rag`'s (a tap cycles Red · Amber · Green).
    Revise's reading progress is per device (`state.ui.examRead`), set by
    Mark as read or a chapter's foot on screen for three seconds, never by
    a render. The PLAN places sessions day by day: papers first, one a week
    or every second week as the hours allow, and it says so when a week has
    no room for one; then the last week's redo, cheat sheet and night
    before; then the weakest topics, longer and more a day as the hours
    grow, never past the week's hours. Sent, it shows the rows as sent with
    their ticks until the exam's date, hours or scope changes; then it says
    what changed and offers Update. It writes NOTHING until
    Send, which writes this exam's personal Pacing rows tagged
    `exam:<id>` and replaces only its own unticked ones (invariant 126).
    A topic is placed once a day at most; on a day the sent plan keeps for
    a paper, the cheat sheet or the night before, Today adds no topic of its
    own, and sessions missed this week are counted on Plan.
    THE SCOPE is ticked on its tree (`exams.scope-units`): a unit, a section
    or one topic, in, part or out; `include` and `exclude` are stored as
    before (invariant 121). Scope from a list (`matchList`) matches each pasted line by its words;
    two candidates wait for a choice and a line with none is kept as a note
    — nothing is dropped silently. TARGETS (`state.exams.targets`, synced)
    are made only from imported feedback (an action or a finding) or a "Where
    you lose marks" row, keep the topic they are about in `refs`, and link to
    questions on it;
    one whose rule is minutes a mark closes itself when TWO recorded
    attempts meet it (`noteEvidence`), any other by hand. The estimated
    grade of an IT unit is `KOS.hub.it`'s from `js/data/it-grades.js`
    (invariant 26f); a CS or Maths paper's is read from
    `KOS.exams.typicalBounds` — the board's last three series in
    `js/data/boundaries.js` (AQA's notional per-paper boundaries, averaged
    over both papers for a school's mock across them; Pearson's subject
    boundaries as a percentage, since it prints none per paper), scaled to
    the paper — and every estimate says so and names its series. A paper
    is sat FULL SCREEN (a fixed stage, as the Exam Room is) and marked
    beside the answer, one part at a time; a levels-of-response part is
    marked by level, then a mark inside it; Finish logs ONE attempt
    (invariant 124). Marking shows the question whole (context, table, figure,
    code) above the answer. While parts are unmarked the main button keeps the
    marks for later; logging it part-marked asks first. The navigator says
    answered, opened but blank, and flagged, and Finish lists what is left.
    MARKS LOST ARE ONE SUM (`KOS.examReview.losses`, read by Review, "Where
    you lose marks" and Questions; smoke185). A part is matched by its question
    AND its label (`KOS.examPaper.partName`: AQA's "01.1" as it stands; rows
    logged as "101.1" are still found); every column and the table add up to the marks lost, with a
    row for what no question explains; a part-marked attempt is scored out of
    the marks marked and shows no grade. What feedback found is listed apart
    and never added in. IMPORTED FEEDBACK IS A PAGE TO READ (Review, sub
    `f:<id>`): the verdict, then each question with your answer, the finding
    and its evidence, and the suggested mark, the question drawn whole with its
    tables, listings and figures (`KOS.examPaperView.questionEls`). Accept alone changes a mark: the
    attempt's own update, which pays nothing. THE CHEAT SHEET covers every
    topic, or names the one with nothing yet; a line is whole sentences, list
    items or formulas, never cut inside one, and numbered steps stand together.
    A chapter prints black on white in every theme, without its buttons.
    Zero Governor traffic (invariant 129).

130c. QUESTION-TYPE MASTERY IS READ FROM LOGGED MARKS, NEVER STORED
    (`KOS.examTypes`, `js/core/examtypes.js`; the page `#/exams/<id>/types`,
    `js/modules/examtypesview.js`; smoke267). A question type is a shape of
    the full Companion (130). Its evidence is every marked question of the
    subject, whichever exam it was logged to: an attempt's rows (124) and
    the tries of a topic's own exam questions (111c). A row carries its type
    as the optional `shape` (a shape's id, passed by the tracker's one
    normaliser, dropped when it is not id-shaped); a paper sat in the app
    writes it, so it merges, syncs, backs up and is deleted WITH the
    attempt: there is no mastery record to fall out of step. What carries
    none is PLACED only on proof — a past paper's question by the index's
    tag; an older app paper rebuilt from its seed when every row's label,
    marks and topic still agree (a row's topic is its own PART's, and an
    older row carrying its question's first part's is placed by the paper's);
    an own exam question by the hand-checked `KOS_EXAMS.typeOf`, keyed
    `<ref>#<question id>` and asked by a practice paper too, else the real question it is modelled on when that
    type is of the same topic; a topic with exactly one shape (never for a part of an authored paper,
    typed by hand: one left without a type stays without) — and a row
    nothing places is COUNTED on the page and never guessed. A type's
    figure is its last five tries, marks got over marks there were (the
    parts of one question that ask the same type are ONE try): Weak
    under half, Secure at 80% over at least two tries, else Building; over
    60 days since the last is stale. "Costing you the most" is ordered by
    cost alone, whatever the state: what is lost, weighed by what the type
    is worth in an average sitting (papers over one set of topics, Edexcel's
    1 and 2, read together where the exam's own never asked it), which is
    next to nothing for one never asked by papers the index holds whole. The long-answer type is listed
    and asked only on topics in the exam's scope. A MIXED SET
    (`mix-<n>-<codes>`, `KOS.examPaper.build`) asks one question of each of
    up to eight types: the weakest, one gone stale, and at least two not
    met yet; at most two types a topic and one long answer; shuffled. Its
    seed alone rebuilds it on any device (four characters a shape, unique in
    a subject, 40 in all because an attempt keeps no more), and set n + 1
    asks other questions of the same types, every one before any comes back
    and never one twice running. A question added to a type seldom changes an
    early set (`draw`); a type taken out leaves the others' numbers, so a
    set's numbers may have a gap and no reader takes a number for a place. A
    row also keeps which question it was (`item`, a short mark of
    the words asked, since an id can be a place in a list),
    and Review and the feedback pack show a rebuilt question only when every
    part's marks agree and it is that question. Reading writes nothing; zero
    Governor traffic (129).
