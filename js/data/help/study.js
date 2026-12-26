/* Kurenai OS — js/data/help/study.js · the guide's words, 2 of 5: Study &
   review, and the study spaces. The rules are in start.js. */
(function () {
  "use strict";
  var H = window.KOS_HELP;

  H.add({ id: "study-review", title: "Study & review", mark: "習", entries: [
    { title: "A subject's desk", was: ["resources"], views: ["subject"],
      lead: "Each subject opens on its desk: how much is secure, what is weakest, what is due and every unit.",
      points: [
        "Press a unit to see its topics, or “Start focus” to begin a session on the subject.",
        "The weakest topics come first, from your ratings and the app's own reading.",
        "IT also keeps its units, grades and the marks you still need.",
        "The links table holds your own reference sheets and sites."
      ],
      open: ["Open Computer Science", "subject", "compsci"],
      pic: { id: "subject", view: "subject", arg: "compsci", alt: "The Computer Science desk: the mastery ring and papers, analytics, the weakest topics, deadlines and course units.",
        marks: [["[data-ui~='study.subject-hero']", "How much is secure."], ["[data-ui~='study.analytics']", "Your figures for this subject."], ["[data-ui~='study.units']", "Every unit, down to its topics."]] } },
    { title: "Review", was: ["due-today"], views: ["review", "due"],
      lead: "Every card and question whose day has come, from all your subjects, oldest first. Clearing this each day is the most useful habit in the app.",
      points: [
        "“Start review” runs everything. You can also take one topic, one kind, or the overdue ones first.",
        "Answer in your head, by typing or by writing, then rate it with 1 to 4.",
        "Before a real exam, cards you would forget by the day are brought forward and spread out.",
        "A card you miss eight times is set aside for “Rework”, with a link to its notes.",
        "More than 30 cards waiting costs a little HP each day.",
        "“Too many for one day?” appears with a long queue and spreads it over several days, nearest exam first. The backlog takes no HP while you keep reviewing."
      ],
      open: ["Open Review", "review"],
      pic: { id: "review", view: "review", alt: "The Review page: the number of cards due, the start button, the next seven days and the queue by topic.",
        marks: [["[data-ui~='review.due-count']", "What is ready now."], ["[data-ui~='review.start']", "Start here."], ["[data-ui~='review.week']", "What the next days bring."], ["[data-ui~='review.topics']", "The queue, topic by topic."]] } },
    { title: "Card Stats", views: ["cardstats"],
      lead: "How your memory is doing: reviews per day, how often you recalled, how hard your cards are and what is coming.",
      points: ["Your target recall is set here. Higher means more reviews.", "Charts wait until there is enough to say something true."],
      open: ["Open Card Stats", "cardstats"],
      pic: { id: "cardstats", view: "cardstats", alt: "Card Stats: headline figures, reviews per day, the rating mix, recall by topic and the target recall setting.",
        marks: [["[data-ui~='review.stats-strip']", "The headline figures."], ["[data-ui~='review.rating-mix']", "How you have been rating."], ["[data-ui~='review.recall']", "What you recalled."]] } },
    { title: "Personal deck", views: ["personaldeck"],
      lead: "Cards that belong to no subject, such as a line you kept from a visual novel or a book.",
      points: ["They join the same review schedule as everything else."],
      open: ["Open the Personal deck", "personaldeck"] },
    { title: "Exams & Papers", was: ["assessments"], views: ["exams", "tracker"],
      lead: "One record for each exam, mock, test and deadline, with everything about it in one place.",
      points: [
        "“New assessment” adds one. Say which topics it covers, and the app can follow how ready you are.",
        "Open an exam for today's session, its plan, topics, questions, papers and what to do on the day.",
        "“Log a result” keeps your marks, question by question if you like. Lost marks become things to practise.",
        "“Question types”, on an exam with a Companion, shows which kinds of question cost you the most marks and makes a mixed set of them.",
        "The plan writes nothing until you press send, and then only to Pacing.",
        "Practice papers written by the app always say so. They are not board papers."
      ],
      open: ["Open Exams & Papers", "exams"],
      pic: { id: "exams", view: "exams", alt: "Exams & Papers: the next exam with today's session, then every exam as a row with its state.",
        marks: [["[data-ui~='exams.tabs']", "Exams, timetable, results, library and load."], ["[data-ui~='exams.log']", "Log a result."], ["[data-ui~='exams.add']", "Add an exam or test."], ["[data-ui~='exams.all']", "The next one, then the rest in date order."]] } },
    { title: "Sitting and marking a paper", was: ["feedback"],
      lead: "Add your own past papers to the library, then sit one on the screen with a clock and your pen.",
      points: [
        "Your writing is a layer on top, one for each attempt. The paper itself never changes.",
        "The app records your timings on this device: minutes a mark, gaps and what you left out.",
        "For feedback, export a pack to Claude or Gemini on the web and paste the reply back. No model in the app marks your papers.",
        "Papers stay on the device you added them on, unless you choose “Keep in my cloud”."
      ],
      open: ["Open the library", "exams", { tab: "practice", sub: "library" }] },
    { title: "Error Log", views: ["errorlog"],
      lead: "A place for mistakes worth learning from. Each one keeps what went wrong and the rule for next time.",
      points: ["“Log” adds one from here; quizzes and questions offer it as you go.", "Quiz misses can log themselves.", "The drill asks you to recall the rule before showing your note.", "Any mistake can become a flashcard."],
      open: ["Open the Error Log", "errorlog"],
      pic: { id: "errorlog", view: "errorlog", alt: "The Error Log: what keeps going wrong at the top, then each mistake with its subject, kind and rule.",
        marks: [["[data-ui~='errorlog.auto-quiz']", "Log quiz misses without asking."], ["[data-ui~='errorlog.card']", "One mistake, with its rule."]] } },
    { title: "Assignments", was: ["assignment-tracker", "assignments-elsewhere"], views: ["assignments"],
      lead: "One record for each piece of work: when it is due, how far along it is, its steps, files and topics.",
      points: [
        "It shows by itself on the Calendar, on Home and in Reminders. There is nothing to copy.",
        "Coursework, high priority and near deadlines count down. Pin or hide one to change that.",
        "Link a Focus session and its minutes are added to the work when you finish."
      ],
      open: ["Open Assignments", "assignments"],
      pic: { id: "assignments", view: "assignments", alt: "Assignments: the list by due date with one assignment open beside it.",
        marks: [["[data-ui~='asg.list']", "What is due, soonest first."], ["[data-ui~='asg.status']", "How far along it is."], ["[data-ui~='asg.detail']", "The one you picked."]] } },
    { title: "Pacing", was: ["ticking-off-the-plan", "linked-spec-points", "editing-the-plan"], views: ["pacing"],
      lead: "The school's scheme of work and your own plan on one timeline, week by week.",
      points: [
        "Tick a row when it is done. A tick is only the plan's; the topic page still says how well you know it.",
        "A row of yours left unticked carries into the next week, until you tick it or move it.",
        "“Add row” and “Edit week” change the plan. Link a row to its topics so it can open them.",
        "“Shift plan” moves everything when the class falls behind or races ahead.",
        "“Ask Claude or Gemini” copies your week for a model you choose; the changes in its reply are added only when you tick them."
      ],
      open: ["Open Pacing", "pacing"],
      pic: { id: "pacing", view: "pacing", arg: { wb: "2026-12-07" }, alt: "Pacing's week page: the ribbon of weeks, this week's banner and three subject columns with class and personal rows.",
        marks: [["[data-ui~='pace.ribbon-wrap']", "Every week of the year."], ["[data-ui~='pace.week-actions']", "Add to or change the week."], ["[data-ui~='pace.reg-class']", "What class covers."], ["[data-ui~='pace.reg-mine']", "Your own plan."]] } },
    { title: "The braid", was: ["who-got-there-first"],
      lead: "Pacing's second tab draws the year for one subject: did you reach each topic before class, in the same week, or after?",
      points: ["Teal is before class, green the same week.", "Press a week to open it. Every meeting is also listed in words underneath."],
      open: ["Open the braid", "pacing", { tab: "braid" }],
      fig: "braid" },
    { title: "Labs", was: ["worked-examples-simulations"], views: ["trace", "oop", "sims", "worked"],
      lead: "Things to try rather than read.",
      points: [
        "Trace Lab steps through code and fills in the trace table a line at a time.",
        "The OOP Sandbox builds classes and shows the C# they make.",
        "Simulations are small models you can change and run. Some are unlocked with gold.",
        "Worked examples lay out a full answer with numbers you choose."
      ],
      open: ["Open Trace Lab", "trace"],
      pic: { id: "trace", view: "trace", press: ["[data-ui~='lab.controls'] .k-lab-pill", "[data-ui~='lab.step']", "[data-ui~='lab.step']", "[data-ui~='lab.step']"], alt: "Trace Lab: the code, a drawing of the data and the trace table, with the step controls above.",
        marks: [["[data-ui~='lab.step']", "One line at a time."], ["[data-ui~='lab.code']", "The code, with the current line lit."], ["[data-ui~='lab.trace-table']", "The table fills as you step."]] } }
  ] });

  H.add({ id: "study-spaces", title: "Study spaces", mark: "道", entries: [
    { title: "How the spaces work",
      lead: "Code, Japanese, Mind and Creatives are courses beside your A-levels. Each has a desk, a path of lessons and a daily set.",
      points: [
        "Lessons are ticked by what you do, not by a button: pages read, tasks passed, cards remembered.",
        "Work pays once. Doing it again is practice.",
        "They share one review schedule and one streak with everything else."
      ] },
    { title: "Code", was: ["rider-projects-and-github"], views: ["code"],
      lead: "C# from the first program up, then tracks that go further. You write and run real code in the page.",
      points: [
        "Your code runs on this device, cut off from the internet and from your data.",
        "Retrieval asks you to write something from memory. Katas are short tasks to repeat.",
        "A lesson is done when you have read it, run its examples, passed a task and proved it from memory.",
        "Bigger projects are built in Rider. Each comes with a checker, and you import its report.",
        "You can connect a GitHub repository of your own to save work to it."
      ],
      open: ["Open Code", "code"],
      pic: { id: "code", view: "subject", arg: "code", alt: "The Code desk: the path of units, where to start, analytics and every unit below.",
        marks: [["[data-ui~='code.stage-path']", "The path, unit by unit."], ["[data-ui~='code.start-unit1']", "Where to begin."], ["[data-ui~='code.units']", "Every unit and its lessons."]] } },
    { title: "Japanese", views: ["japanese"],
      lead: "Reading, listening, writing and speaking, from the kana on. Each word is tracked separately for each skill.",
      points: [
        "“Reviews” is the daily set. Answers are checked for you, and you see why one was wrong.",
        "“Kana” teaches the strokes and marks your writing.",
        "“Path” shows the road ahead as a range of dates, once there are two weeks to go on.",
        "Lines you save from your own reading stay on this device."
      ],
      open: ["Open Japanese", "subject", "ja"],
      pic: { id: "japanese", view: "subject", arg: "ja", alt: "The Japanese desk: the path and its checkpoints, the four skills, today's work and the units.",
        marks: [["[data-ui~='ja.stage-path']", "The path and its checkpoints."], ["[data-ui~='ja.skill-bars']", "Your four skills."], ["[data-ui~='ja.start']", "Today's work."]] } },
    { title: "Mind", views: ["mind"],
      lead: "Philosophy and psychology in short lessons, each built round ideas you learn to recall, explain and use.",
      points: [
        "A lesson's “Concepts” tab shows each idea's next rung: explain it, use it, judge it.",
        "Findings say how well they have held up: robust, debated or failed to replicate.",
        "“Positions” keeps what you think and why. A change of mind adds to it and never replaces it.",
        "The “Journal” is private. Reports and Kurenai never quote it."
      ],
      open: ["Open Mind", "subject", "mind"],
      pic: { id: "mind", view: "subject", arg: "mind", alt: "The Mind desk: the ladder of understanding, where to begin, the journal card and the units.",
        marks: [["[data-ui~='mind.rung-bars']", "From recalling to using an idea."], ["[data-ui~='mind.begin']", "Where to begin."], ["[data-ui~='mind.journal-card']", "Your private journal."]] } },
    { title: "Creatives", views: ["creatives"],
      lead: "Three spaces: Art, Graphic design and Writing. Each has its own desk, path and pages. You learn by making small pieces and checking each one yourself.",
      points: [
        "Switch between them at the top of the page. “A-levels” and “Study spaces” take you back.",
        "Art has a “Sketchbook” to draw in and “References” to draw from. Graphic design has “Drills” and a “Toolkit” for colour, type and grids. Writing has a “Writing Desk” and “Prompts”.",
        "The gear sets each space's own days and minutes.",
        "The “Practice Log” is private. Only what you promote goes in the “Portfolio”.",
        "Kurenai can say what worked and one thing to try, when you ask. Kurenai never makes the work for you."
      ],
      open: ["Open Creatives", "subject", "creatives"],
      pic: { id: "creatives", view: "creatives", arg: { space: "art" }, alt: "Art's desk: the switch between the three spaces, the path, where to begin and a reference to draw.",
        marks: [["[data-ui~='cr.stage-bars']", "The path, stage by stage."], ["[data-ui~='cr.begin']", "Where to begin."], ["[data-ui~='cr.draw-today']", "Something to draw today."]] } }
  ] });
})();
