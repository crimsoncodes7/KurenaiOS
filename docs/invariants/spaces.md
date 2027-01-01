# The study spaces: Code, Japanese, Creatives and Mind

Release contracts, moved out of `CLAUDE.md` on 17 November 2026 (W8)
word for word; `CLAUDE.md` keeps a one-line index. The historical
numbering is kept: tests, source comments and audit notes cite it.
Read this file before editing or testing anything in its domain.
### Code (103–110)

103. The subject list is `KOS.subjects` (`js/core/subjects.js`): four
    subjects, and only CS, Maths and IT are exam subjects
    (`ids("exam")` — papers, Pacing, Exams & Papers, Reports' subject
    split). A reader that needs every subject asks `ids()`; none writes the
    list out. Code's hue is `--code` (Sky; the deep variant in Dawn, a
    clear hue in each shop theme) and pass/fail never use it. A bare ref
    with no subject never resolves to Code (its lesson refs would make CS
    units ambiguous).
104. Code's content is authored, released ONE UNIT AT A TIME and whole
    (smoke75 A); a lesson added to a released unit later (5.9) ships whole
    in one release too. Every lesson meets the notes contract (`docs/code-plan.md`
    §4.3: the required pages in order, Quick reference last, ≥ 6 runnable
    `{run}` listings, a compile-error pitfall, flashcards, quiz, practice);
    a concept, task or card id is registered ONCE across every file (CO-17: `KOS_CODE.DUPES`,
    smoke75 A0 — unit 3's "validation" had been replaced by Bridge B's; B.8's is now
    "validation-reports" and T2.17's "form-validation", proofs moved on read by `splitValidation`);
    lessons are authored as layers and registered through `KOS_CODE.lesson`,
    whose `compose` gives text-only layers of a few lines no page of their own
    (the closing three share one; others join the page before) — layers
    with code always keep their page;
    a lesson done in Rider (Bridge B) holds the Rider form instead — the
    same pages, at least three command, file or listing blocks, a Pitfalls
    page of at least two cases, flashcards, a quiz, and a project
    milestone as its task — and its retrieval cards are COMMAND cards (the
    typed command against anchored patterns, a label that never gives the
    answer away);
    every listing, practice item, task answer and retrieval variation runs
    under the interpreter (or, for units 7+, the full runtime) AND agrees
    with .NET byte for byte
    (`node tools/cs_diff.mjs`, run before every content release). A task's
    answer passes its own cases and rules; its starter does not. A capstone
    (frame 26l, smoke76) ships whole too: a five-question quiz linked to
    written lessons, the brief, a starter that passes no acceptance case,
    milestones of acceptance cases, a rubric with ONE automatic row, and a
    reference answer that passes every case under its runner (both
    runners where they agree; a stage 3 capstone, where "sandbox", on the
    full runtime with no compiler warnings) using only its stage's
    language (stage 1: no arrays, lists or classes; stage 2: no classes
    or LINQ; stage 3 shows its design: an interface, classes, an event
    and LINQ). A stage 4 capstone is built in RIDER (`project`): its
    build is its Rider project's validator milestones, passed only by an
    accepted report (`KOS.code.buildView` reads `projectView`), the
    project carries no reward of its own, and its scaffold is validated
    fresh and solved by `tools/validator_check.mjs`; the review sends a
    file the learner pastes. A TRACK's capstone (Track T1's `CT1` and
    Track T2's `CT2`: `track`, no `stage`) is a Rider capstone the same
    way — its build is the track's last part's project (T1F's, T2E's), its
    page and the hub name it "Track T1 capstone" (or T2), and the track page links
    to it from that part (smoke76 F–G). A program may read and write FILES: a listing,
    task, card or capstone carries `fs` (`{name: text}`), the in-memory
    disk the runner starts from (`req.fs`, returned as the final `fs`),
    and `tools/cs_diff.mjs` runs that program in a fresh folder holding
    the same files, so both runners read exactly the same text.
    A TRACK joins the spine part by part (docs/code-plan.md §3.3): each
    part is a section marked `track` (T1A …, refs `T1.<n>`), released
    whole like a unit, and the core surfaces — the desk's units, the stage
    path, the lesson counts — read the core only (`KOS.code.coreUnits`,
    `coreLessons`). An SQL part (`where: "sql"`, T1A) holds the same
    contract: its listings, practice, tasks and cards are SQL run on the
    part's dataset (`db`, `KOS_CODE.DATASETS`), its error pitfall is an
    SQLite error, a task is checked by its result tables on the café AND
    its twin (`cafe2`, so a typed-in answer fails), a predicted answer may
    give just the values, a card's expected tables come from its own
    answer on the same data, and every program agrees with native SQLite
    (`node tools/sql_diff.mjs`) as C# agrees with .NET.
    A PYTHON part (`where: "python"`: tracks PY, PA and PB,
    docs/python-plan.md) holds the same contract in `main.py`: its error
    pitfalls name a real Python exception, a program that raises one appears
    only under Pitfalls, and every program agrees with ordinary `python3`
    (`node tools/py_diff.mjs`). What the app's Python cannot run (pytest,
    mypy, scikit-learn, PyTorch, matplotlib, Streamlit, a model's API) is a
    `{code}` block whose output was captured from a real run, never made up.
    A Python track's capstone (CPY, `track` with `milestones`) is built in
    the app and opens from the track's last part (smoke76, smoke256).
    A deepening module's parts (D1A…) sit on the spine as a track's do, their
    module in `track`; `KOS.code.branch(ref)` finds either, and
    `branchName` says "Track T1" or "Module D1".
105. THE SANDBOX. Learner code runs only on the device, in one of two
    runners — four with SQL and Python. Units 1–6: `js/labs/cs-interp.js`, in a Worker with
    fetch, XMLHttpRequest, importScripts and WebSocket removed, no DOM and
    no app data; the page's watchdog terminates it after 4 s; only file://
    and the test harness run it in the page. The sandbox units (7–9, 11, 12,
    `KOS.code.runnerFor`): the FULL RUNTIME, Roslyn and .NET in WebAssembly,
    in a module worker (`cs-wasm-worker.js`) that removes fetch,
    XMLHttpRequest, WebSocket, EventSource, IndexedDB, Cache Storage and
    BroadcastChannel after its warm-up and before any learner program; the
    program stops itself past its step budget or 3 s (each statement is
    marked), and a 9 s watchdog is the backstop. That runtime is an
    optional download, offered (26g) and never fetched until the device
    asks (`state.ui.code.runtime`); the service worker keeps it cache-first
    in `kos-csharp-<id>`, which a deploy's clean-up leaves alone. SQL
    (T1A, `KOS.code.runnerFor` = "sql"): SQLite in WebAssembly (sql.js,
    vendored in `assets/code/sqlite/`) in its own worker
    (`js/labs/sql-worker.js`) that removes the network after SQLite loads
    and before any learner statement; made on the first SQL run, a fresh
    in-memory database each run, the same 4 s watchdog; SQLite is cached
    cache-first in `kos-sqlite-<version>`, kept across deploys. PYTHON
    (`KOS.code.runnerFor` = "py", `KOS.codePy`): CPython in WebAssembly
    (Pyodide, every file's SHA-256 pinned in `tools/pyodide.lock.json`) in a
    module worker (`js/labs/py-worker.js`) that removes the network and the
    app's storage, and Python's own road to JavaScript (`js`, `pyodide`),
    before the first learner program; a program stops itself past 2,000,000
    lines or 3 s, with the same 9 s watchdog; each run starts in a fresh
    folder with the modules of the last one gone. It is an optional download
    like the full runtime (`state.ui.code.python`, `kos-python-<id>`); pandas
    is fetched only when a program first imports it, by a new worker that
    has it and is sealed the same way (smoke256). A runner
    still LOADING when a run's boot watchdog fires is never killed: the run
    answers "still loading" and the next finds it further on; only a worker
    that answered failed, or a run that hangs once ready, is replaced
    (CO-39). Nullable
    reference types are off in units 1–6 and on from unit 7. The editor's
    live help (UR-23: errors as you type, suggestions at the caret) asks
    `Runner.Assist` in the same worker through `KOS.codeRun.assist`: it
    compiles and never runs or emits, only once the runtime is on the
    device — every file its manifest lists in its cache, never the wish
    alone (`KOS.codeRun.runtimeHere`, CO-40; typing never starts a download), and a slow answer is dropped
    without stopping the runtime; the bug hunt and retrieval switch it off,
    and without the runtime completion offers only keywords and the file's
    own words — the status bar then SAYS so ("Live help off",
    `code.editor-live-off`, 12 December 2026, smoke228) and its button
    opens the runtime dialog; the download starts only from there. A
    capstone's Kurenai review sends only what is ticked in its "What is
    sent" dialog (Cancel first), once per press, and is skippable.
106. PAY ONCE. `KOS.code.award()` is the one definition the Governor pays
    by (type `code`): a task's first proven pass pays its tier (warm-up
    12/1, core 18/2, stretch 26/3) and +3 HP; a phone task (units 1–3 only)
    pays half the XP and gold and +1 HP, and a later computer pass pays
    exactly the rest. A re-run, a pass after "See the answer" (which also
    proves nothing), lesson practice and a failed card pay nothing. SUCH A
    PASS STILL FINISHES THE TASK (1 January 2027, smoke222–223): it is kept
    as `seenPass` (a time; `practisedAt` alone in an older record, read the
    same), logged once as `{seen: true}`, and `taskState().doneAt` counts it,
    so the Daily 20 and the kata hold "✓ Done today · answer opened" and the
    plan never gives that task again; a kata's row shows ◐. The answer
    opened AFTER a pass is recorded nowhere, costs nothing and is not warned
    about. What a card says was paid is read from the ledger entry's own
    `award`, never worked out again. A
    retrieval proven pays +4 XP, at most 10 a day, counted from today's
    ledger; past the cap the card still moves. Every no-reward case shows
    "No reward · why". HP gates nothing (invariant 2). A capstone pays its
    `reward` (stage 1: 150 XP, 40 gold, +10 HP; stage 2: 200 XP, 50 gold,
    +10 HP; stage 3: 250 XP, 60 gold, +10 HP; stage 4: 300 XP, 75 gold,
    +10 HP; Tracks T1's, T2's, T3's, PA's and PB's: 250 XP, 60 gold, +10 HP each; the Python
    gradebook's, a port of stage 2's: 200 XP, 50 gold, +10 HP) once ever — a track project made of clue tasks (T1A's Missing
    Mug: five stretch tasks) pays as its tasks do — and a Rider project pays its own (Bridge B: 120 XP,
    30 gold, +8 HP; unit 10: 150 XP, 40 gold, +8 HP; a track part's — T2A's taster, Your first window: 100 XP, 25 gold,
    +6 HP; T2B's The Reading List: 120 XP, 30 gold, +8 HP; T2C's Markdown
    notes, T2D's Focus timer, T3B's Semantic search and T3C's Tool-calling
    assistant: 140 XP, 35 gold, +8 HP each; T1C's The Lending Library on EF Core: 150 XP,
    40 gold, +8 HP; T1D's Weather client: 140 XP, 35 gold, +8 HP; T1E's
    Loopback chat: 120 XP, 30 gold, +8 HP; T1B's
    Contacts on SQLite: 120 XP, 30 gold, +8 HP; a capstone's project
    nothing: its capstone pays) once, when every milestone has passed at any evidence
    level (invariant 109) —, on the first
    submission that holds: every milestone passing, the self-marked rubric
    rows marked (correctness is derived from the acceptance runs, never
    set by hand) and a write-up of at least `writeupMin` words. The quiz and
    the review never gate it; a capstone is never locked.
    THE PRACTICE BANKS (11 December 2026, smoke221–224): a Daily 20 bank
    task (`bank: "daily"`) pays like a lesson task, once, by its tier; a
    kata (`bank: "kata"`) and a weekend project's step (`bank: "weekend"`)
    pay nothing — a first pass without the answer opened proves their
    skills and logs one session (`metrics.kind` "kata" / "weekend") — and a
    weekend project pays its `reward` once, when its last step passes
    (`award` kind "weekend", `first: true`). Bank tasks are not a lesson's
    tasks: `tasksOf`/`allTasks` and the four checks never count them.
    WEEKEND PROJECTS ARE SKILL-GATED (12 December 2026, smoke224–225):
    three a unit for units 1–6 and Bridge B — two mid-unit
    (code-weekend-a.js, code-weekend-b.js) and the unit's end
    (code-weekend.js, its seven ids unchanged) — each opening once its own
    `lesson` and the lesson of every skill its steps use or require are
    covered (`weekendView().open`, `opensAfter` the furthest lesson still to
    cover). The weekend's pick (`weekendNext`) is computed, never stored:
    one under way first, then the ready one using the newest skills.
    A weekend step passed AFTER ITS ANSWER WAS OPENED still counts as passed
    (`passAt`, `seenPass`) so its project can finish and pay once, but
    proves none of its skills (12 December 2026, smoke228); before, its
    pass recorded nothing and the project could never finish.
    A FINISHED weekend project opens on its completion (`KOS.codeDone`,
    `js/modules/codedone.js`, page-code bundle, 13 December 2026,
    smoke229): a congratulation, four figures read from the steps' own
    records (first time, checks run, hints, answers opened), the areas to
    improve read from that evidence, the learner's code to download, and
    feedback by hand like an exam attempt (130a): the app asks no model —
    Copy is one XML-tagged text (the brief, each step's task, rules,
    examples, the learner's figures and code; never a hidden case; the
    private reflection only when ticked) and a pasted reply is validated
    against the project (another project's or an unknown step is refused
    and nothing stored) before it lands in `state.code.weekend[id].feedback`.
    Drawing writes nothing; the feedback pays, proves and rates nothing.
    THE DAY KEEPS WHAT WAS FINISHED (1 January 2027, smoke222–224, 228): a
    Daily 20, a kata, a retrieval session or a project finished today stays
    on the desk as done for the rest of that day, with what it paid or
    proved and a quiet way to another; all of it is read from the records
    and the ledger, never stored. The reflection saves as it is typed and on
    leaving (no button). A finished Rider project opens the same way: the
    result, what it proved, what next, feedback by copy, and its milestones
    and brief folded (smoke78). One page, Projects (`#/code/weekend`), lists
    the weekend projects, the Rider projects and the capstones.
107. STATUS FROM EVIDENCE. A Code lesson's four checks (notes read, listings
    run, a task passed, a retrieval passed) are derived from evidence in
    `state.code` and written to the shared progress record only by
    `KOS.code.syncChecks`; the inspector shows them read-only. The status
    beside the confidence (Not started · Started · Paused · Completed) follows
    them by itself — its first earned check (or a task tried) makes it
    Started, four checks Completed
    (`store.setCheck`) — and may still be set by hand, as in a subject. Reading alone
    never completes a lesson. A tick means complete: EVERY page of the
    shipped lesson read (a filed "Your notes" page never counts), every
    listing run. A page counts as read after a 2.5 s dwell, or on moving on
    with Next after 1.5 s (in Reference, once it has filled half the screen
    for the dwell) — never by a render. The inspector also lists every
    material (pages, listings, practice, flashcards, quiz, tasks). Retrieval grades
    are derived from tries, hints and time — never self-reported — and each
    review asks the next seeded variation. The fourth check reads
    `proven[c].ret`, the first proof IN RETRIEVAL, which a later proof by a
    task, kata or practice never clears (12 December 2026, smoke225: it
    did, and a finished lesson went back to Started);
    `KOS.code.restoreRetrieval` gives `ret` back, idempotently, from a card
    whose last answer passed or a ledger retrieval entry. A card's first
    review is the next day in stage 1 (two days on elsewhere) — a card added
    after its skill was proven is scheduled the same way from that proof, at
    boot (`KOS.code.scheduleMissed`, 18 December 2026, smoke245) — and stage 1's
    and 2's intervals are capped by passes in a row (2, 4, 7, 14, 21 days;
    3, 6, 12, 21, 30) — the cap only ever shortens FSRS's interval, as the
    exam cap does (invariant 111a). A capstone's diamond lights ("next")
    only once every lesson of its stage is read, run and has a task passed;
    it is still never locked. PREREQUISITE LOCKS (invariant 2, 12 December
    2026, smoke226): the core path opens unit by unit (U1 … U6, Bridge B,
    U7 … U12), each once every lesson of the unit before it is FINISHED —
    the first three checks; the retrieval never holds a unit back — and a
    track or deepening module once every unit in its `needs` is finished.
    A unit or track already begun, and every core unit before the furthest
    one begun, stays open. `KOS.code.lock(ref)` (a unit, track, module or
    lesson) is the one pure read; the desk's units, the stage path, the
    curriculum map, the track cards, the shared lesson page and a lesson
    task's page draw it through `KOS.studyLock`. Bank tasks never lock:
    they are drawn only from covered lessons.
108. THE COMPUTED PLAN. A lesson is COVERED (`KOS.code.studied`) once its
    first two checks are earned — every page read, every listing run — or
    its work has passed; a page glanced at is not study. Only covered
    lessons feed the Daily 20, the frontier and the skill map's "not
    proven" (everything else reads Later); with nothing covered the Daily
    20 names the lesson to finish instead of a task. The Daily 20 draws
    from its own bank first (`KOS.code.bankTasks("daily")`, units 1–6 and
    Bridge B): a bank task whose every skill and every `requires` comes
    from covered lessons, new skills and those unproven for 14 days first;
    once the bank's are passed it falls back to the lesson tasks. Every
    proven skill has at least one retrieval card (smoke221). The skill map is one
    stack of unit cards that fold open (per device, `state.ui.code.skillOpen`;
    a unit with anything covered opens by default), every status pill one
    size. The Daily 20 (`KOS.code.planDay`) is computed from
    the date and the evidence, never stored: the pick holds all day and
    reads Done once passed, with the answer opened or not (the first bank
    task finished that day). THE CURRENT LESSON IS ONE READ,
    `stats().current`: the desk's Continue, the unit card, the path and the
    Daily 20's lesson to finish all name it (1 January 2027, smoke222);
    `unitState().learned` counts lessons with the first three checks,
    `done` waits for the retrieval too, and a surface names both. Once it
    is, "Do another Daily 20" asks `planDay(day, {another: true})` for the
    next best task with every passed one out — computed the same way,
    never stored, paying as any bank task does. `state.code` is keyed maps throughout (the
    cloud merge folds two devices per key); drafts, the task panel's
    collapse, the reading mode and phone choices are per device in
    `state.ui.code`. Code pages write nothing when drawn (smoke74 E).

109. RIDER EVIDENCE. Work done in Rider comes back only as a validator
    report (`assets/code/validator/validate.cs`: real build, SARIF, TRX,
    scripted runs, a Git check; since 1.1.0 also the learner's own tests
    by name prefix, source patterns a file must or must not hold, a
    warnings ceiling, and PLANTED BUGS — each mutant applied alone in a
    throw-away copy, the learner's tests run against it, an unchanged run
    passing first; a step that did not run is a failure; protected files
    hashed; since 1.1.1 a diagnostic the compiler marks suppressed in
    source — a `#pragma` in generated code, such as CommunityToolkit.Mvvm's
    — is not counted as a warning). A report from an earlier validator is still accepted while its
    version meets the project's `minValidator`: its own validate.cs hash
    (`EARLIER` in `codeproj.js`) stands in for this app's. `KOS.codeProject.check(text)` is pure and runs
    docs/code-plan.md §9.4 in order — 256 KB, JSON and a strict shape
    (unknown fields dropped), one of these projects, a known scaffold, a
    validator new enough, a sane date, then the file's SHA-256 (the same
    report twice changes nothing) — and compares the protected hashes with
    the app's OWN, not the report's or the project file's. CI-VERIFIED
    (docs/github-app-plan.md §7): "Add the workflow" commits
    `.github/workflows/kurenai-validate.yml` (an allowed path; it needs
    Workflows: write) to the linked repository, which runs the same
    validator in GitHub Actions for every folder holding
    `kurenai.project.json` and posts the report as a check run "Kurenai ·
    <project>"; `KOS.codeGit.ciReport` reads the latest one on the branch
    (Checks: read; the `github-token` function asks for both and falls back
    to Contents only) and the report goes through the SAME `check` before
    the preview's Import records it `level: "ci"` (◆ CI-verified). A
    check's conclusion is never trusted on its own, and a milestone shows
    the strongest evidence that passed it. Nothing changes
    until the preview's Import; `KOS.code.recordReport` is the one gate
    (`normaliseEvidence`): a practice-only report marks nothing, a passed
    milestone stays passed and proves its lessons' concepts (their
    retrieval starts), and a lesson's task check reads its project
    milestones. The export is a zip made on the device; the app never
    creates a repository. A project's scaffold is real files
    (`tools/code-projects/`), validated end to end by
    `tools/validator_check.mjs` before a release.

110. CODE → GITHUB. Your work goes only to a repository YOU created and
    connected with a fine-grained token you typed (`KOS.codeGit.connect`
    checks it exists and that the token can write; the app never creates
    or deletes a repository). The token, the queue (outbox) and the last
    status are per device in the media kv (`github.token`,
    `code.github.outbox`, `code.github.status`) — never in the state
    document, a backup (`TOKEN_KV_KEYS`) or a log; the link and the mode
    (`state.code.github = {repo, branch, mode, via}`) sync. v2
    (`via: "app"`): you install the KurenaiOS GitHub App on ONE repository
    ("Connect with GitHub"; a one-time `state` in sessionStorage must come
    back with the Setup URL's `installation_id` and `code`). The
    `github-token` function proves the installation is in your own
    `/user/installations` before it stores `{installation_id, repo}` in
    `kos_github` (RLS on, no policy), and mints a one-hour token for that
    one repository with Contents write on each `token` call; the device
    keeps it in memory only (`tokenFor`, refreshed five minutes before it
    expires), never in the kv, the state or a backup, and needs cloud
    sign-in. Disconnect unlinks it; uninstalling stays on GitHub. Off queues nothing;
    a task's FIRST pass, a submitted capstone and an accepted Rider report
    are queued; Checkpoints push on Push, Automatic about 30 s later. A
    push is ONE commit (Git Data API: a tree on the head, a commit, a
    fast-forward, never force; a moved head is rebuilt on, an empty
    repository gets a first commit) of app-owned paths only (an
    allowlist; an answer is `KOS.code.fileFor`'s name: `Program.cs`,
    `main.py` or `query.sql`), within 1 MB a file and 5 MB a push, and a secret scan
    blocks it with the reason. Local first: a failed push never blocks
    progress, and GitHub moves no XP, gold or HP. `codegit.js` rides
    `page-code`; boot (`main.js`) loads it only for a GitHub sign-in
    coming back, or in Automatic with pushes waiting (smoke79 E). Katas
    (`KOS.code.kataDraw`, `#/code/kata`) draw five practice questions from
    covered lessons, are recorded in `state.code.katas` and pay nothing.
    In Reports, `f.code` (`programming()` in `report.js`) counts what the
    LEDGER says was proven in the period — first passes (never a seen
    answer), skills proven, retrievals and grades, katas, practice,
    capstones, Rider projects — zero facts absent; the words' payload gets
    those totals only. The Assistant reads Code through `code_overview`,
    `code_lesson` and `code_skills` and has no Code write tool: evidence is
    earned in the app, never set by a tool.

### Japanese (112–118)

112. The subject is `ja` in `KOS.subjects` (not an exam subject, hue `--ja`, 朱); it is live only
    once `KOS_DATA.ja` loads, so a backend release shows nothing.
113. A FACET is one item × one skill (`state.japanese.facets["<item>|<skill>"]`), scheduled through
    `KOS.fsrs` with `KOS.srs.weights()` and the target retention (invariant 111). Its grade is
    DERIVED from the validator's verdict, hints and time (`KOS.jaSrs.gradeOf`), never chosen; a
    self-marked result moves nothing. Facets unlock in order: words and grammar start with R and
    L, W (and S for a word) only once R holds a week — two or more reviews, the last at least
    seven days after the first, its memory still a week (`KOS.jaSrs.holds`, JM-12) — and S only
    for a lesson's production set. A brand-new facet's first answer grades at most Good, and
    Easy is a FIRST try inside the target (a retry after a near is Good at best; JM-12, JM-17);
    a stroke check's "accepted" stays accepted. "Type instead" on a Writing review is
    self-marked practice and moves nothing (JM-30).
    Two facets of one item never share a day unless both are over two days overdue; 8 lapses set
    a facet aside. Among facets of equal standing Reading comes first (R, L, W, S), and a facet
    whose sibling was reviewed TODAY waits for another day unless it is over two days overdue
    (JM-10, JM-11). A kana's Writing shows its model only on the first meeting; after that the
    prompt is the reading and "Show the model" (or the stroke animation) counts as a hint, and a
    checkpoint's Writing shows none; a checkpoint draws its questions per attempt (JM-16, JM-20).
    A facet merges WHOLE in the cloud merge: changed on both devices, the one
    reviewed later wins every field. Every rating writes one review-log row (`src: "ja"`).
    ONE answer per exercise: `KOS.jaRun.mount` locks an exercise once it is graded (all but
    a near still to retry), so a second press never repaints the verdict or reports again,
    and a checkpoint scores, and the kana page records, each question's first answer only
    (JM-40, JM-41, JM-51).
114. Validators (`KOS.jaValid`) are pure and return one of four verdicts — correct, accepted,
    near, wrong — with a diagnosis; nothing is AI-graded. A new exercise ships only when its
    expected answers pass `tools/ja_valid_check.mjs`. A grammar item that teaches a form lists it
    (`conj`, `KOS_JA.author.form`): Reading asks it as a form to pick and Writing as one to type,
    both judged by `KOS.jaConj`, whose known slips (`mistakes`) are the wrong options and their
    reasons, then the forms already taught (smoke270). A pattern's sentence is judged the SAME
    way typed, in tiles and with a gap: `KOS.jaRun.sayCheck` takes what the other two take, with
    their note, and `KOS_JA.SAME` holds the everyday twins of a word (お店 for 店). A word's note
    is plain text and is shown under "Say it in Japanese" with the word blanked out.
115. Personal media never leaves the device (saved lines in IndexedDB only; never synced or in a
    backup as binaries). Mined lines live in `kurenai-os-ja-mined` (`KOS.jaMined`; in the full
    backup); the state holds only each line's facet, added once the line is stored. A device
    still on an older version keeps them in `state.japanese.mined` and pushes them: a pull
    takes those lines into this device's store and every push hands that map back UNCHANGED,
    so the older device never sees its lines deleted (smoke135 N). A line already stored is
    never overwritten.
116. PAY ONCE (`KOS.ja.award`, type `ja`): a review session is ONE ledger entry paying +1 XP a
    facet answered correct or accepted (a hint still counts; a near or a wrong pays nothing),
    at most 30 a day, kept up to date answer by answer and paid by difference however the session
    ends or is left (invariant 167); a lesson's first PASS 15 XP, 2
    gold, +3 HP — a pass is every facet the lesson asked answered correct or accepted at
    least once (`KOS.ja.lessonPass`), and none of its misses from an earlier sitting left
    (`lessons[id].miss`, keyed, cleared by a right answer, asked again as practice);
    otherwise "Not passed yet", nothing paid, dated or ticked; a checkpoint
    (80% in every skill it tests) 60/15/+5; a stage gate 150/40/+10. Self-marked work, input
    tallies and mining pay nothing; immersion pays only through Focus. Reads (`due`, `planDay`,
    `skills`, `timeline`, `peek`) write nothing.
    PREREQUISITE LOCKS (invariant 2, 12 December 2026, smoke227): the path
    is one line (H, K, F1, F2 …) and a unit opens once every lesson of the
    unit before it is FINISHED — notes read, every example heard, the
    practice passed (the first three checks; "Held in reviews" never gates)
    — and that unit's checkpoint is passed; a checkpoint opens once its
    unit's lessons are finished, or once tried. A unit BEGUN (a check
    earned, the practice tried, a status set or its checkpoint tried —
    never a page glanced at), and every unit before the furthest one
    begun, stays open. `KOS.ja.lock(unit | checkpoint)` is the one pure
    read; the desk's units, the stage path, the skill map, Checkpoints,
    the shared lesson page, a learn or practice session and a checkpoint's
    run draw it through `KOS.studyLock`. `nextLesson` (Today's New, the
    Assistant) never serves a lesson in a locked unit.
117. The timeline is a derived projection: "calibrating" under two weeks of history — or
    with fewer than 20 words met, or words met in fewer than two of the weeks sampled (JM-19)
    — then a RANGE (rate ± one standard deviation, at least ±15%), never one date, never
    stored; an end more than ten years out is said as such (`beyond`), never dated.
118. Generated data carries its attribution: `js/data/ja-strokes.js` from KanjiVG (CC BY-SA 3.0),
    regenerated by `tools/gen_ja_strokes.mjs`, never hand-edited.

### Creatives (154–156a; docs/creatives-plan.md revision 2, design turn 31)

154. CREATIVE EVIDENCE IS MADE, NOT CLAIMED. `state.creatives` (synced,
    keyed maps, `KOS.creatives.normalise`) holds evidence and records
    only: pages read, WORKS (a small record each — lesson, study, kind,
    title, words, the self-marked check, `portfolio`), projects by
    milestone, `paid` keys and Firsts. A lesson's four checks — every
    notes page read, every micro-study saved, every study's check passed,
    one theory card held — are derived (`evidence`) and written to the
    shared progress record only by `KOS.creatives.syncChecks`; reading
    alone never completes a lesson. The check is self-marked against the
    unit's "Good for this unit" (one or two rows, the unit's ONE skill,
    the later skills struck through): every row "Yes, mostly" passes,
    "Not yet" is a normal answer that ticks and pays nothing. PAY ONCE
    (`KOS.creatives.award`, type `creatives`): a study's first pass 8 XP
    and 1 gold (`study:<lesson>.<s>`), a drill batch 6 XP once a day per
    type (`drill:<type>:<day>`) — only a batch where a round's controls moved
    (CR-32; Check and Next alone are not work, and such a batch logs nothing), a unit's project 150 XP, 40 gold, +10 HP
    when every milestone is reached AND has a saved work attached (`project:<unit>`; a hand
    "Mark done" is progress only; a piece attaches only when it is on no milestone, of the
    project's track, and named in no other project's receipt `projects[<unit>].paidWith`;
    once paid the page says "Paid on <date> · no further reward"). Volume (words,
    reps, strokes), re-saving, redoing, promoting and critiques pay
    nothing; Creatives Focus time pays by the Focus rules (it is study,
    never leisure); theory cards are ordinary flashcards keyed
    `creatives:<lesson>:<i>` (invariant 111). There is no Creatives
    streak. Inside an open unit a project is OFFERED after its studies,
    with "Try it anyway". The Daily Creative (`planDay`) is
    computed from the date and the evidence, never stored: one study (or
    a project milestone) and the due cards, only on the chosen days
    (each space's own, 156a; per device, `state.ui.creatives.settings`), paused in Exam Season
    (on by default). Pages write nothing when drawn (smoke108 C).
    PREREQUISITE LOCKS (invariant 2, 12 December 2026, smoke227): the four
    tracks are independent and each one's first unit is open; inside a
    track a unit opens once the unit before it is FINISHED — every
    lesson's notes read, every micro-study saved and its check passed (the
    first three checks; "one theory card held" never gates) — and that
    unit's project MADE (every milestone reached with a saved work
    attached, `ready`; a hand tick is not enough). A unit BEGUN (a check
    earned, a work saved, a status set or its project begun — never a page
    glanced at), and every unit before the furthest one begun in its
    track, stays open. `KOS.creatives.lock(unit)` is the one pure read;
    the desk's units and hero path, a space's Path, the shared lesson
    page and a deep link to a study's sketchbook, drill or Add, or to a
    project, draw it through `KOS.studyLock`; `nextStudy` (the Daily
    Creative) never serves a study in a locked unit.
155. KURENAI CRITIQUES, NEVER CREATES. No tool generates, rewrites or
    finishes a piece. A critique (31r, `KOS.crCritique`) sends only what
    its "What is sent" dialog shows (`KOS.creatives.critiqueRequest`,
    pure: the picture, or the text's first 600 words — never its title —
    the brief, the unit and its ONE skill, "Good for this unit" and the
    instruction), once per press, Cancel first; a model that reads
    pictures (`KOS.ai.pictureRoute`) for a picture, the tutor route for text. The reply is two parts, what worked and ONE
    thing to try; one that names a later skill of the lesson's "ignore"
    list or compares with professionals is refused (`stray`). "Keep with
    this rep" keeps it on the work (`critique`); "Try it on the next rep"
    pins the tip to the study per device (`ui.creatives.tips`). It pays,
    rates and ticks nothing. The Assistant gets read tools and no write
    tool for evidence.
156. PRACTICE IS PRIVATE, THE PORTFOLIO IS CHOSEN. The Practice Log
    (`#/creatives/<space>/log`) is drawn only when opened: never on a desk
    (its card, the Sketchbook's and the Writing Desk's hold counts and dates,
    never a title, a text or a picture), Home, Reports, a share or Kurenai's context. Only a
    deliberate "Promote" puts work in the Portfolio, and it pays nothing.
    A PORTFOLIO PIECE MAY BE SHARED, ONE AT A TIME, BY A DELIBERATE PRESS
    (26 December 2026, smoke277): a piece opens at full size (`KOS.crView`,
    from the Portfolio page and the desk's side card), "Share or save" says in
    one line what goes, and only the press after it hands THAT piece to the
    device's share sheet or saves it: a picture's own bytes or a text (.txt,
    .md) under its title, or a link's address. A PHOTO GOES WITHOUT WHERE
    AND WHEN IT WAS TAKEN: a JPEG, PNG or WebP loses its Exif, XMP, IPTC,
    comments and any second picture behind it, never a byte of the picture,
    its colour profile or which way up it is, and the line says so; a kind
    that cannot be read (HEIC) says it may carry them. `KOS.crView.share` gives nothing
    for a work that is not in the Portfolio, and it is asked again at the press,
    so a Practice Log piece can never be shared; no other piece's title goes,
    nothing is uploaded by the app, and nothing is stored, logged or paid.
    A work's text or picture and every Writing Desk draft (`doc:<id>`,
    with its versions) live in their own IndexedDB, `kurenai-os-creatives`
    (`KOS.creatives.files`), never in the state document; they ride the
    full backup and stay on the device (upload on request comes later).
    References are generated or the user's own; nothing is bundled or
    hot-linked. A month's, term's or year's report keeps the ids of the
    pieces promoted in it (`promotedIds`, never in the words' payload);
    its "Made this month" strip shows them only when "Portfolio in month
    reports" is on (per device, off by default), reading each live, so a
    piece taken out of the Portfolio leaves it. The phone desk (31s)
    reviews and reads: no path strip, Continue card, unit path or Practice
    Log card, and a study made elsewhere puts the cards first. THE
    PICTURES come from `art-source/creatives/manifest.json` (Art units
    1–5's step pictures and beginner pages, the empty-state spots), drawn
    by `KOS.crArt` only once imported into `assets/creatives/img/` and
    listed in `KOS_CR.ART` (smoke108 M); a step list draws its pictures
    all four or none, and each caption is its manifest caption word for
    word (smoke108 N); until all four are in, each step and the beginner
    page keep their picture's place (`KOS.crArtWait`, "Picture to come",
    named by the step), and the sketchbook gives the steps in words. Writing's and Design's examples are words and type
    and stay live. THE SKETCHBOOK draws an Art study on the ink engine
    (its ink in `kurenai-os-ink` under `sketch:`); Save keeps the page as
    a picture in `kurenai-os-creatives`. A shading study (`light`) is dark ink on
    light paper in every theme, as its saved picture is: on dark paper a
    mark would lighten. MOMENTUM, offered by a study's
    `momentum`, is per device (`ui.creatives.momentum`) and chosen before
    the first stroke: the desk's undo does nothing (`desk({noUndo})`), the
    bar has no undo, redo or eraser, and the work is marked `momentum`. THE JOINS read, never write: Goals' Creatives domain
    (`cr-studies`, `cr-drill-days`, `cr-words`; Creatives hours are
    Study hours with the subject) reads the ledger and the works;
    Reports' `f.creatives` (`creativeFacts`) holds totals only — studies
    passed, drill batches and days, pieces, words, promoted, projects —
    from the works' dates, track, words and promotion (gather never reads
    a title or a text), and the words' payload gets four of them.
156a. CREATIVES IS THREE SPACES BEHIND ONE SWITCH (25 December 2026,
    smoke271). Art, Graphic design and Writing (`KOS.crSpaces`, read at boot)
    are still ONE subject, `creatives`: one record, one review schedule, one
    ledger type, one pay. A space is a VIEW over a track and nothing about it
    is stored but the one you were last in and its settings, both per device
    (`state.ui.creatives.track`, `.settings.by[<space>]`: days and minutes are
    each space's own, over the shared ones they start from; the Exam Season
    pause and the report strip are shared). EDITING HAS NO CONTENT, SO IT HAS
    NO SURFACE: `KOS.creatives.spaces()` lists a space only once it has a
    lesson, and a work whose track has no space, or time with no lesson, shows
    in every space rather than in none (`inSpace`, `weekMinutes`). The one
    exception is the Badge Wall, which lists every planned path's badges.
    The day's one row is a space you have BEGUN: the one you are in, else the
    next with something for today; a desk only looked at takes nothing.
    THE SWITCH: inside Creatives the section strip holds the three spaces and
    the way back (A-levels, Study spaces), then the pages of the space you are
    in; on one of its pages the space's pill stays marked (`within`). Creatives
    is a group of its own in `KOS.subjects.group`, reached from both others.
    THE ADDRESS is `#/creatives/<art|design|writing>[/<page>[/<id>]]`, resolved
    only by `KOS.creatives.place` (pure): a page or a piece goes to the space
    that owns it, an address from before the spaces still lands, and an unknown
    page is the Path. A new page is added to `OWNER` or `SHARED` there and to
    its space's `pages`.
    EACH DESK IS ITS OWN SPACE'S ALONE (`KOS.crDesk(main, space)`): `stats`,
    `planDay`, `cardsDue`, `portfolio`, the Practice Log, the Path and the
    theory-card run (`creatives:@<track>`) all take the space. Art adds the
    Sketchbook (free drawing on the ink engine, `sketch:<id>:free`; an empty
    page writes nothing, and only Save puts it in the Practice Log, once; from
    its first stroke the page has its own address, so a redraw, Back or a reload
    carries it on; what a sketch is for is read from its key and what became of
    it from the doc's `meta` {logged, work, ref}, the parts ink sync carries,
    never from `item`) and References; Graphic design adds Drills and the Toolkit (palette with its
    WCAG contrast, type scale, column grid: `ui.creatives.kit`, per device);
    Writing adds the Writing Desk and Prompts (`KOS.crPrompts`: the day's from
    the date, authored lists, never generated by a model). None of the three
    new pages pays, logs or ticks anything.
    THE COLOUR: `--cr-art`, `--cr-design` and `--cr-write` are tokens in every
    theme, and `data-cr-space` on the body (set only by the shell's
    `enterSpace`, gone outside Creatives) turns `--cr` and `--cr-ink` into the
    space's for the page, its spine and its dialogs.

### Mind (137–141; docs/mind-plan.md revision 2, design turn 32)

137. A CONCEPT IS THE UNIT OF RETENTION. Concepts (`KOS_MIND.CONCEPTS`,
    authored in `js/data/content/mind-<unit>.js`) have stable ids; cards
    (`state.mind.cards["<concept>:<i>"]`, on `KOS.fsrs` like every card,
    invariant 111, review-log `src: "mind"`, merged WHOLE like a Japanese
    facet), checks and Journal links point at the id. A concept's ladder —
    Recall (every card rated Hard or better), Explain (an explain-back of
    at least 12 words ticking 60% of its key points, or a checkpoint rubric
    row ticked beside a synthesis of at least 20 words), Apply (a scenario answered right at the first try, or on a later
    day than a miss — never straight after the answer was shown; MI-06),
    Evaluate (a position with an objection answered in ANY of its versions,
    so a revision never takes it away — MI-04 — or a rubric row, or the
    concept's own judged case in at least 20 words with ALL THREE rubric
    rows ticked: a reason, the other side, a limit; a rewrite never takes
    it away) — is DERIVED from evidence by `KOS.mind`
    and never stored or ticked. A concept's REACHABLE rungs (`KOS.mind.reach`,
    MI-03) are read from the same authored sources; a rung no exercise leads to is drawn "not in
    this unit yet" and the desk's bars and "furthest" count only concepts that can reach it.
    EVERY CONCEPT OF A RELEASED UNIT REACHES ALL FOUR (22 December 2026,
    smoke258): what the lessons and the checkpoint do not give it is
    authored ON THE CONCEPT as `routes` (`explain` {q}, marked against its
    key points; `apply` [scenarios], new situations no lesson asks about;
    `evaluate` {case, q, rubric of reason/other/limit}, never one right
    opinion), and `tools/mind_tree_check.mjs` fails the unit otherwise. A
    bar is never lowered to make a rung reachable. The answers live in the
    stores that exist: an own explain-back in `explains[<concept>]`, the
    scenarios and the judgement in `state.mind.climb[<concept>]` (`apply`,
    `judge`), a keyed map the cloud merge folds — but ONE piece of writing
    and its ticks (an explain-back, a judged case) merges WHOLE, the later
    one, with `heldAt` kept from either side, and an answer that counts for
    Apply is never lost to a miss on another device: a merge makes no rung
    neither device earned (smoke258 D). The NEXT RUNG
    (`KOS.mind.nextRung`, a pure read over the same list of ways as `reach`)
    is offered on the concept's card in a lesson's Concepts tab once that
    lesson is begun, and as the Daily 15's one question on Tuesday and
    Thursday (and the weekend with no open Big Question) only when every
    rung below it holds; a scenario missed today (again, too) waits for
    tomorrow, and a lesson's prompt is asked there only once that lesson is
    finished (on the card, an unread lesson says to read it first).
    A lesson asks ONE written prompt by its
    `kind` (an explain-back, or a position for a contested lesson);
    "Later" parks it and never blocks the other checks. A lesson's checks
    (pages read with the 2.5 s dwell, the check passed, the prompt, a
    first retrieval) reach the shared progress record only through
    `KOS.mind.syncChecks`; the desk's ring is mastery like every subject's
    (the mean of the released lessons' checks). Mind is a study space, not
    an exam subject (`KOS.subjects`, hue `--mind`, Fuji), and has NO
    streak of its own: it feeds the study streak only. PAY ONCE
    (`KOS.mind.award`, type `mind`): a review block is ONE entry paying +1
    XP a passed card, at most 15 a day, each card once a sitting (MI-21) —
    a card run outside the Daily 15 (`#/mind/cards`, and a FINISHED lesson's
    Cards tab; an unfinished one only shows its deck, MI-24) from its first
    rating, kept up to date and paid by difference (`KOS.mind.syncReviews`,
    invariant 167; MI-22), and each
    "One more card set" its own entry (MI-20); a lesson's first finish 12 XP, 2
    gold, +2 HP; a unit checkpoint 50/12/+4 on its FIRST PASS only (at least two thirds of
    the scenarios right, half the rubric and a synthesis of at least 20 words of the learner's
    own (`JUDGE_WORDS`, a judged case's bar) in one attempt, `KOS.mind.cpRule`, stated on the
    page; the record keeps the best of every attempt, so a retake never lowers a rung).
    A CHECKPOINT KEEPS THE LADDER'S BARS (22 December 2026, smoke258 G): a shorter synthesis
    cannot be finished on the page, and in the model its ticks are never kept, pay nothing and
    give no rung. A scenario is marked when it is ANSWERED (`answerScenario`,
    `checkpoints[<unit>].answers`, by the one rule a lesson's check uses), so a miss is
    remembered even when that try is never finished: right again the same day counts for the
    pass, and for Apply only on a later day. `answers` merges whole like any answer. A word counts towards the
    twenty three times at most and a stray letter not at all (`synthWords`), so one letter typed
    twenty times is not an answer. In a merge the longer synthesis stays with every tick earned,
    and of two answers that do not count the later time stays. Evidence
    saved before this (no `answers`, a one-word synthesis) keeps its pass, its pay and its rungs; a path 120/30/+8. Writing —
    explain-backs, positions, the Journal, dialogues, Ask Kurenai — pays
    nothing. The Daily 15 is computed from the date and the evidence
    (`planDay`: reviews · one sitting · one question; 5 minutes of reviews
    in Exam Season), run as a Focus stopwatch and paid by the Focus rule.
    Reads write nothing (smoke109 A, smoke110 D).
    PREREQUISITE LOCKS (invariant 2, 12 December 2026, smoke227): a unit is
    FINISHED when every planned lesson is released and finished (every
    page read and the check passed; the checkpoint lesson on a PASS) — the
    written prompt ("Later" never blocks) and the first retrieval (cards
    come the next day) never gate. Inside a path the units open in order;
    a Psychology or Philosophy path's first unit opens once the Foundation
    path is finished; a Crossing once a unit on each of its Mind sides is
    (a side outside Mind, such as CS, never gates); P3.U2 after Y3.U3
    (plan §2.1). A unit BEGUN (a check earned or answered, a prompt written
    or parked, a status set or its checkpoint tried — never a page glanced
    at), and every unit before the furthest one begun in its path, stays
    open. `KOS.mind.lock(unit)` is the one pure read; the core path's
    cards, the path page's rows and Crossings and the shared lesson page
    draw it through `KOS.studyLock`; `nextLesson` (the Daily 15's sitting)
    never serves a lesson in a locked unit.
138. POSITIONS ARE VERSIONED, NEVER OVERWRITTEN. A revision appends a
    dated version under its own random key (`positions[lesson].versions`,
    so two devices' revisions both survive the merge) with its reason and,
    on a revise, "what changed my mind". Revisits come at about 14, 60 and
    180 days (Keep · Revise · Retire; retired is kept, struck). Tensions
    are authored (`KOS_MIND.TENSIONS`), never inferred.
139. THE JOURNAL IS PRIVATE AND LOCAL FIRST. Insights, quotes, questions
    and reflections live in IndexedDB `kurenai-os-mind` (`entries`, `del`
    tombstones; `KOS.mindJournal`), ride the full backup and replicate to
    the owner-only `kos_mind` (migration `20261029000001`, applied 29
    October 2026) on Money's pattern. Reports count entries and never
    quote them; the Assistant's `mind_overview`/`mind_concept` read counts
    and ladders, never an entry or a position's reasons.
140. KURENAI DISCUSSES, NEVER GRADES. The Socratic dialogues are AUTHORED
    trees (`KOS.mindTree`, pure: 2–4 choices and a way out at every
    question, every path 3–5 turns, voiced by Kurenai or Ren, held by
    `tools/mind_tree_check.mjs` and smoke111) and work offline. Ask
    Kurenai (four modes, on request) sends only what "What is sent" shows,
    once per press, and never sets mastery, a position or a checkpoint. A
    Mind lesson's inspector carries it in place of the generic exam strip
    (`cx.assistStrip = false`).
141. CLAIMS CARRY THEIR EVIDENCE. Every psychology finding is marked
    Robust, Debated or Failed to replicate (`KOS.mindUI.finding`) and names
    its study on the lesson's Sources tab. Primary sources come from
    public-domain translations only. Numbers (Bayes, payoffs, odds) are
    checked by program before they are written: F2's and Y1's are worked out again
    from their inputs, or held to the study they come from, by `tools/mind_numbers_check.mjs`, which fails on a
    number nobody worked out. The Bayes box (`KOS.mindLab`, `#/mind/bayes`,
    and in place in F2.3 and F2.4) takes all its arithmetic from the pure
    `KOS.bayes`: its counts are whole people that always add up, and a
    chance is never rounded to 0% or 100%. It is never locked, works
    offline, and keeps, pays and rates nothing. So are Y1's three memory labs
    (`KOS.mindSelf` over the pure `KOS.memory`, `#/mind/memory[/<lab>]` and in place in
    Y1.4, Y1.5 and Y1.6; smoke262): word recall, a scene with slipped-in details and the
    learner's own review log. Each lets you try before it tells the finding, calls one try
    a small sample, shows no invented figure and, with too few reviews, says so. The art is original and
    AI-assisted (Gemini; one philosopher card in ChatGPT), credited on the
    Path page.
