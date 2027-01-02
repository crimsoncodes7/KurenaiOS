/* Kurenai OS — js/data/changelog.js · every release in plain words
   (page-help bundle, lazy): drawn by the guide's What's new section and by
   the note after an update (js/modules/whatsnew.js).

   One row a release, newest first; small ones made close together share a
   row. { v: [service-worker names, newest first], d: the day (ISO), t: what
   it was about, p: [short points], open: [label, view, arg] }. It goes back
   to the first release in docs/RELEASES.md, which keeps the full record.
   A NEW RELEASE ADDS ITS ROW HERE: smoke247 holds the first row to sw.js's
   VERSION and every name in RELEASES.md to a row. Words are for the person
   using the app: what they can now do, never file names or ticket numbers. */
window.KOS_CHANGELOG = [
  { v: ["kos-foundations-1"], d: "2027-01-02", t: "A new top bar", p: [
    "The menu down the left side is now a bar along the top, so every page is wider. On a phone the tabs stay at the bottom, as before.",
    "Scroll down on an iPad on its side or a Mac and the page's tabs move up into the bar. On an upright iPad the bar names the page you are on; tap the name for the others.",
    "Your picture at the right of the bar opens your level, HP, XP, gold, sync and Settings. A dot on it means sync needs a look.",
    "Small text is larger everywhere: nothing is below 12 px.",
    "Finishing a card session shows one summary of how it went, what you earned and what is still to review.",
    "Long lists of tabs no longer squeeze a subject's name, and the filters in the Session Log no longer overlap on a phone."], open: ["Open Home", "home"] },
  { v: ["kos-qol-22"], d: "2027-01-01", t: "Work is kept, and results can be trusted", p: [
    "Settings is a new tab with Connections, Notifications, Pen and ink, and Help & Guide. Money and Goals moved to a new Life tab. On a phone both are under More.",
    "Exams: starting a second paper no longer loses the one you are sitting, and a part-marked paper is never graded as finished.",
    "Finish warns about blank and flagged questions, and the whole question shows while you mark it.",
    "Exam plans: changing an exam's details keeps its length and marks. The plan includes practice papers, says when it is out of date, and its sessions appear on Home, the Calendar and in the Morning review.",
    "Cards: Undo takes back a rating. A mistake turned into a card joins Review at once, and a redo item shows its question and answer. Maths reads properly in every list.",
    "Logging an exam question used to count as a failed quiz. It no longer does, and the false attempts it left behind are removed when the app opens. Your XP, gold and review dates do not change.",
    "Homework that is due or late always shows on Home. Handing it in says so and offers Undo, and it counts towards badges before it is marked.",
    "Focus: turn on “I'm working on paper” and a quiet half hour asks you instead of ending the session. Focus on this keeps the assignment and its topic.",
    "Code has a Projects tab. What you finish today stays on the desk as done, the result of Check stays in view, and a retrieval you miss shows its answer.",
    "Money, Goals, Reports, Japanese, Mind, Creatives, the Collection and the Labs had about a hundred smaller fixes."], open: ["Open Help & Guide", "help"] },
  { v: ["kos-assistant-2"], d: "2026-12-26", t: "The Assistant can do every area, many things at once", p: [
    "XP and gold are right on every device. Two devices that each earned the same amount used to keep only one of them; now both count, and a missed day still costs its HP once.",
    "The Assistant can read, add, change and delete in every area. It can do many in one go, such as clearing your whole plan or adding ten reminders.",
    "Before a delete, one card names everything that will go. If any of it changes while you decide, the delete is cancelled.",
    "Undo puts things back where they were, and never takes away what you have done since.",
    "When it saves something it reads back what was saved, time and tags included, so it no longer doubts itself.",
    "Three Computer Science quiz questions now make sense on their own."], open: ["Open the Assistant", "assistant"] },
  { v: ["kos-assistant-1"], d: "2026-12-26", t: "A quicker Assistant, on your own keys", p: [
    "The Assistant can use Claude Haiku 5.5. If Claude is busy or has no key, it moves to Gemini by itself, and a line under each reply says which model answered and why.",
    "Replies appear word by word as they are written. Stop ends one at once and keeps what has come so far.",
    "The Assistant's settings take your own Anthropic and Gemini keys, with a button to check each. A key stays on the device you type it on and is never in a backup or your cloud, so add it again on each device.",
    "Each request now carries only the tools it needs, so it is smaller and costs less.",
    "Starting a new chat while a reply is still coming no longer mixes the two."], open: ["Open the Assistant's settings", "assistant", { tab: "settings" }] },
  { v: ["kos-ask-1"], d: "2026-12-26", t: "Ask Claude or Gemini for a plan, and six smaller things", p: [
    "Your goals, exams, week, assignments, topics and reports have an Ask Claude or Gemini button. It copies what matters, such as your hours, plan and marks, for you to paste into a model you choose.",
    "Paste its reply back and it becomes a list of changes. Tick the ones you want; you can undo them for a week.",
    "You see what goes in and can leave any part out. Money and your Journal are never in it, and the app sends nothing itself.",
    "In Creatives, a critique can go to a model you choose as well as to Kurenai.",
    "A goal's page has What counted: every session, card or title behind its figure, for this week or an earlier one.",
    "A Focus session can move to another device and carry on there.",
    "The pictures you pick for the Collection, the seasons and your pages now follow you between devices.",
    "Scan pages finds the corners of the page by itself.",
    "Settings shows any change Google or Todoist refused, with Try again.",
    "A Portfolio piece opens at full size, and you can share one at a time."], open: ["Open Goals", "goals"] },
  { v: ["kos-spaces-1"], d: "2026-12-26", t: "Three creative spaces, and Japanese's first stage complete", p: [
    "Creatives is now three spaces: Art, Graphic design and Writing. Each has its own desk, colour, days, Practice Log and Portfolio, and you switch between them at the top of the page.",
    "Art has a Sketchbook. Draw anything, with or without a reference or a timer, and save it to your Practice Log when you like it.",
    "Graphic design has a Toolkit: a palette with its contrast checked, a type scale and a column grid. Writing has prompts, a new one each day.",
    "Art's first stage is complete with two new units, Value and Colour basics.",
    "Japanese has four new units, so its first stage is complete: things and places, daily life, how things were, and asking for things. Every line is spoken and every scene has its picture."], open: ["Open Art", "creatives", { space: "art" }] },
  { v: ["kos-bank-1"], d: "2026-12-24", t: "Code's practice bank is full", p: [
    "Twenty-one new katas for units 7, 8, 9, 11 and 12, from a village auction to a dentist's diary. The bank now holds a hundred.",
    "Nine new weekend projects for the same units, such as snakes and ladders with house rules, a backup that remembers what changed, and the last safe time to walk back before the tide.",
    "The error decoder explains twenty more mistakes in plain words, such as a missing bracket, a file that is not there, or a method that forgets to give a value back."], open: ["Open Katas", "code", { page: "kata" }] },
  { v: ["kos-headroom-1"], d: "2026-12-24", t: "Less to load at the start", p: [
    "The app reads less when it opens. Creatives, the Daily Review and parts of Mind and Exams now load the first time you open them."] },
  { v: ["kos-happiness-1"], d: "2026-12-24", t: "What happiness is, measured and lived", p: [
    "Mind has its first crossing, Happiness: six lessons that put psychology and Aristotle side by side. What the word means, whether we get used to everything, whether money buys it, and what helps."], open: ["Open Mind", "subject", "mind"] },
  { v: ["kos-ethics-1"], d: "2026-12-24", t: "How to live, and how professionals build software", p: [
    "Mind has a new path, Ethics: 24 lessons on Aristotle, on results and duties, and on real cases such as animals, giving and machines that choose.",
    "Code has Module D4, Software design and architecture: 12 lessons, and your Revision Planner rebuilt in layers in Rider.",
    "Module D5, Testing in depth: 10 lessons, and an API whose planted bugs your tests have to catch.",
    "Module D6, Tooling, Git and collaboration: 10 lessons, and a NuGet package of your own. Publishing it is optional.",
    "The commands that add Entity Framework Core and the web-testing package name a version that works with .NET 10 again.",
    "On Mind's Path, what opens a unit is written under its name and no longer over it."], open: ["Open Mind", "subject", "mind"] },
  { v: ["kos-practice-1"], d: "2026-12-24", t: "Your weakest questions, a way to catch up, and smaller updates", p: [
    "Each exam with a Companion has a Question types page. It reads the marks you have logged, shows which kinds of question cost you the most, and makes a mixed set to practise them.",
    "A long review queue can be spread over several days, with cards for your nearest exam first. While you keep to the plan, the backlog takes no HP.",
    "An update now downloads only what changed, usually a few megabytes and not the whole app.",
    "Creatives' Writing track is complete with its ninth unit, Forms: flash fiction, a scene for a visual novel and a finished short story.",
    "Graphic design is complete too: logos and marks, covers and posters, screens, and export."], open: ["Open Exams", "exams"] },
  { v: ["kos-companions-1"], d: "2026-12-23", t: "Every exam's Companion, memory, and algorithms", p: [
    "Every exam you sit now has a full Companion: Computer Science Papers 1 and 2, Maths Papers 1 to 3 and IT F201. Each kind of question is worked with its marks, then practised.",
    "Predicted papers can now be made for all of them.",
    "Mind has a third unit, Learning and memory: 16 lessons, and three memory labs you try on yourself.",
    "Code has Module D2, Concurrency and parallelism (10 lessons and a file indexer in Rider), and Module D3, Algorithms and problem solving (16 lessons and a timetable solver).",
    "The interview ladder: thirty graded problems on Code's Katas page, from warm-up to stretch.",
    "The Study bar fits an iPad held upright, and the Companion's list of questions fills the page.",
    "The app starts lighter: Japanese lessons load when you open them."], open: ["Open Exams", "exams"] },
  { v: ["kos-inksync-1"], d: "2026-12-22", t: "Quieter handwriting sync", p: [
    "Handwriting syncs once after you write, then stops. It was sending the same pages again and again in the background.",
    "Reorder a notebook's pages, or change its paper, and your other devices follow."] },
  { v: ["kos-mind-2"], d: "2026-12-22", t: "Evidence and belief, scenes and colour", p: [
    "Mind has its second unit, Evidence and belief: seven lessons on how sure to be, what a test result really tells you, and when a link is not a cause.",
    "The Bayes box is Mind's first lab. Move three sliders and watch 1,000 people sort themselves.",
    "Every idea in What makes an argument good can now reach all four steps, from Recall to Evaluate. Its card shows the next one.",
    "Creatives has five more Writing units (description, scenes, character, structure and revision) and two more in Graphic design (grids and colour): 21 lessons and seven projects.",
    "Graphic design's colour notes show each colour beside its code.",
    "A Mind checkpoint now asks for at least 20 words of your own, and a scenario you retake straight after a miss counts for Apply from the next day. What you have already passed stays passed.",
    "The app starts lighter: Mind's and Creatives' lessons load when you open them."], open: ["Open Mind", "subject", "mind"] },
  { v: ["kos-code-25"], d: "2026-12-22", t: "Python, AI in .NET and advanced C#", p: [
    "Code has Python: 29 lessons for someone who knows C#, then two tracks, Data analysis (22) and AI, ML and language models (28), each with a capstone. It opens after unit 6.",
    "Python runs in the app, once you have downloaded it to this device. You need no other program.",
    "Track T3, AI in .NET apps: 12 lessons, two Rider projects and a capstone, a study helper that answers from your notes. It needs no key.",
    "Module D1, Advanced C# and the runtime: 14 lessons on iterators, memory, spans, reflection and more.",
    "A capstone's brief can be read on an iPad held upright. It was a thin strip.",
    "An update waits until every file of the new version has arrived, so a device never keeps a mix of old and new.",
    "32 more compiler errors are explained in plain words, and the Curriculum map lists only what is still to come."], open: ["Open the Curriculum map", "code", { page: "map" }] },
  { v: ["kos-qol-21"], d: "2026-12-22", t: "Safer backups", p: [
    "A backup that missed something, or was cut short, no longer empties that part of the app when you restore it, here or on your other devices.",
    "Cards side by side fill their row again, on Home, Routines, Storage, Reports and the subject desks.",
    "The Reminders badge counts each overdue reminder once.",
    "Close a window and you are back on the button that opened it, in Safari too.",
    "A theme changed on another device or tab shows at once.",
    "A Focus scene picked during a session is there when you go back to the timer."], open: ["Open Data & Backup", "data"] },
  { v: ["kos-qol-20"], d: "2026-12-21", t: "A new guide, and what's new", p: [
    "Help & Guide is rewritten: every page has an entry, in short lines, with pictures that point at what matters.",
    "What's new lists every release in plain words, and a short note like this one follows an update.",
    "On a phone or iPad you can now pick any entry of a section from the top of the page.",
    "Code's Start here card fills its row on a phone."], open: ["Open the guide", "help"] },
  { v: ["kos-qol-19"], d: "2026-12-21", t: "Tidier everywhere", p: [
    "Spacing, touch targets, contrast and wording gone over on every page, on every size of screen.",
    "Code lessons whose recall card was added later can now earn their fourth check.",
    "Kurenai's pages offer to sign you in, and say how each action went.",
    "Section strips scroll with arrows at any width."] },
  { v: ["kos-qol-18"], d: "2026-12-17", t: "Finding your way on a phone and iPad", p: [
    "The title on a phone opens the page's own tabs, such as Money's six views.",
    "The side menu on an iPad closes with Escape or a tap beside it.",
    "Mark all read and skipping a review can both be undone.",
    "An event can end after midnight."] },
  { v: ["kos-qol-17", "kos-qol-16"], d: "2026-12-13", t: "Finishing a weekend project", p: [
    "A finished Code project has its own page: how it went, what to work on and your code to download.",
    "A step you passed after opening its answer now counts towards finishing.",
    "Shift plan, Reports and search had small fixes."], open: ["Open Code", "code"] },
  { v: ["kos-qol-15"], d: "2026-12-12", t: "Units open in order", p: [
    "In Code, Japanese, Mind and Creatives, a unit opens once the one before is finished. Your A-levels never lock.",
    "Fourteen new weekend projects, each opening when you have the skills for it.",
    "Do another Daily 20 when you want more."] },
  { v: ["kos-qol-14"], d: "2026-12-11", t: "Practice for every Code skill", p: [
    "Every one of the 259 skills now has something to practise and a card to remember it by.",
    "The Daily 20, Katas and Weekend projects have their own sets of tasks and their own pages.",
    "Fixes across Money, Japanese, Mind, Focus and Reports."] },
  { v: ["kos-qol-13", "kos-qol-12", "kos-qol-11"], d: "2026-12-10", t: "Handwriting on an iPad, and steadier sync", p: [
    "The pen's toolbar is one row again, and nothing it opens is cut off by the page.",
    "Pasted pictures and new tables land on the part of the page you can see.",
    "Money's pots, rules and paydays, the exam plan and sync between devices all had fixes.",
    "The topic page's side panel sits properly in portrait."] },
  { v: ["kos-qol-10"], d: "2026-12-09", t: "Figures everywhere", p: [
    "About 1,600 graphs, tables, circuits and diagrams, wherever a question points at one.",
    "A question that asks for a drawing shows what full marks looks like.",
    "Draw on a figure with your pen."] },
  { v: ["kos-qol-9"], d: "2026-12-05", t: "Routes and chapters for visual novels", p: [
    "Routes keep their status, ending, hours, score, art and notes.",
    "A map draws how the routes branch.",
    "Fixes to badges, goals, Money imports and Japanese answers."], open: ["Open Visual Novels", "vn"] },
  { v: ["kos-qol-8", "kos-qol-7"], d: "2026-12-05", t: "Ready for the December mocks", p: [
    "Marking an exam question no longer redraws the page under you.",
    "Longer Maths cards became exam questions, and no card lost its schedule.",
    "Money: replacing a statement keeps your categories and notes.",
    "IT's longer answers are marked by level."] },
  { v: ["kos-qol-6", "kos-qol-5"], d: "2026-11-29", t: "Quizzes and safer edits", p: [
    "A quiz ends on a full summary, with every miss explained and a way to retry them.",
    "Flashcards can show only the new ones.",
    "Saving a record while another device changes the list no longer mixes the two up."] },
  { v: ["kos-qol-4"], d: "2026-11-26", t: "Make it yours, and the Error Log", p: [
    "The Error Log collects mistakes from quizzes, papers, Code and Japanese, with the rule for next time.",
    "Hide, move and reorder plan rows, and give them a day.",
    "Routines and reviews can have different times on different days."], open: ["Open the Error Log", "errorlog"] },
  { v: ["kos-qol-3"], d: "2026-11-21", t: "Faster to open", p: [
    "The app starts with a third less to load. Pages fetch their own parts when first opened.",
    "Settings shows how long starting took.",
    "Thirty-nine small improvements."] },
  { v: ["kos-qol-2", "kos-qol-1"], d: "2026-11-20", t: "Things you asked for", p: [
    "Routines inside routines, and folders for loose files.",
    "Code shows errors and suggestions as you type.",
    "Copy handwriting as maths, and move ink between pages.",
    "Two more IT practice papers, and undo in more places."] },
  { v: ["kos-integrity-23"], d: "2026-11-19", t: "The study spaces join the rest", p: [
    "Japanese and Mind count in Reports and Goals, and each space's day shows on Home.",
    "Search finds pages, Code, Creatives and badges.",
    "Goals only count what happened while they existed."] },
  { v: ["kos-exams-4", "kos-exams-3", "kos-exams-2"], d: "2026-11-18", t: "Exams & Papers, rebuilt around each exam", p: [
    "Open an exam for its day, plan, topics, questions, papers and review.",
    "Papers are laid out on A4, the same on screen and in print.",
    "Sit a paper with a space to write under every part, then mark it beside the scheme.",
    "Export a paper for feedback, and bring the reply back."], open: ["Open Exams & Papers", "exams"] },
  { v: ["kos-integrity-22", "kos-integrity-21"], d: "2026-11-18", t: "Practice papers for the mocks", p: [
    "Full practice papers for IT, Computer Science and Maths, in each board's own format.",
    "The app times each part as you write.",
    "Files you download take your writing with them."] },
  { v: ["kos-integrity-20", "kos-integrity-18", "kos-integrity-17"], d: "2026-11-17", t: "A welcome, and a new Money", p: [
    "A first open that offers to bring your data or start fresh.",
    "Money's pages redrawn, with imports you can undo.",
    "A change from another device waits for you to be ready before it appears."] },
  { v: ["kos-integrity-16", "kos-integrity-15", "kos-integrity-14"], d: "2026-11-17", t: "IT notes in depth", p: [
    "All fifteen topics of Big data and machine learning rewritten, with figures and worked answers.",
    "Bank statements can be read in, and shops learn their category.",
    "Large backups no longer run out of memory."] },
  { v: ["kos-integrity-13"], d: "2026-11-16", t: "Questions come back too", p: [
    "Quiz and exam questions join your reviews, sooner if you dropped marks.",
    "The IT desk shows your current unit first."], open: ["Open Review", "review"] },
  { v: ["kos-integrity-12", "kos-integrity-11"], d: "2026-11-16", t: "Parts to fill in", p: [
    "Trace tables, circuits, SQL and code to complete inside the notes, checked as you go.",
    "Try on anything in the shop before buying.",
    "Study material loads when first needed, so the app starts sooner."] },
  { v: ["kos-integrity-10", "kos-integrity-9"], d: "2026-11-16", t: "The shop and the questions, checked over", p: [
    "Old colour themes were retired and their gold given back.",
    "Share-card finishes and pen sets.",
    "Maths' specification typeset properly, and quiz answers no longer give themselves away by length."] },
  { v: ["kos-integrity-8", "kos-integrity-7"], d: "2026-11-16", t: "Pages that hold still", p: [
    "Nothing redraws under you while you read or type.",
    "A session you leave can be picked up where it was, and is never paid twice.",
    "Kurenai's actions can be undone from the chat."] },
  { v: ["kos-integrity-6", "kos-integrity-5", "kos-integrity-4", "kos-integrity-3", "kos-integrity-2", "kos-integrity-1"], d: "2026-11-13", t: "Safer data", p: [
    "Backups are checked when they are made, and a restore keeps a copy of what was there.",
    "Two tabs, or two devices, can no longer overwrite each other.",
    "Rewards are paid once, and an undo takes back exactly what was paid."] },
  { v: ["kos-malfix-1", "kos-redraw-1"], d: "2026-11-08", t: "Two quick fixes", p: [
    "A manga and an anime with the same number are no longer mixed up.",
    "Pages stop jumping when something syncs in the background."] },
  { v: ["kos-artshop-1"], d: "2026-11-01", t: "Art through the app", p: [
    "Painted seasons on Home, desks, focus scenes and shrine halls.",
    "Kurenai's new look, with outfits.",
    "A bigger Gold Shop, and room for your own pictures."], open: ["Open the Gold Shop", "governor", "shop"] },
  { v: ["kos-achievements-2", "kos-achievements-1"], d: "2026-10-31", t: "The Wall", p: [
    "More than 250 badges, earned from what you already do.",
    "Choose a showcase and a title for your seat."], open: ["Open the Wall", "achievements"] },
  { v: ["kos-creatives-1"], d: "2026-10-30", t: "Creatives", p: [
    "A new study space for art, design and writing, with drills, a private practice log and a portfolio."], open: ["Open Creatives", "subject", "creatives"] },
  { v: ["kos-connect-2", "kos-connect-1"], d: "2026-10-30", t: "Google and Todoist", p: [
    "Keep the Calendar in step with Google Calendar.",
    "Link Reminders lists to Todoist or Google Tasks."], open: ["Open Connections", "connections"] },
  { v: ["kos-mind-1"], d: "2026-10-29", t: "Mind", p: [
    "A new study space for philosophy and psychology, starting with what makes an argument good."], open: ["Open Mind", "subject", "mind"] },
  { v: ["kos-japanese-5", "kos-pencil-4", "kos-pencil-3", "kos-pencil-2", "kos-pencil-1"], d: "2026-10-27", t: "The first days with a pencil", p: [
    "Sizes and options for every pen tool, and scrolling with a finger.",
    "Kurenai's marking shows its maths properly and waits when the service is busy.",
    "A finished review can be opened again from the header."] },
  { v: ["kos-files-1", "kos-pen-1"], d: "2026-10-26", t: "Files and ink", p: [
    "Every file in one place, with search inside PDFs.",
    "Write on any file. The original is never changed.",
    "Your handwriting syncs, and Kurenai reads it only if you say so.",
    "A habit can happen several times a day."], open: ["Open Files", "files"] },
  { v: ["kos-routines-2", "kos-routines-1"], d: "2026-10-26", t: "Routines and the Daily Review", p: [
    "Habits became routines: steps in order, on the days you choose.",
    "Three short check-ins a day, which cost nothing to skip."], open: ["Open Routines", "routines"] },
  { v: ["kos-polish-3", "kos-ink-2", "kos-ink-1"], d: "2026-10-25", t: "Write by hand", p: [
    "Each topic has a notebook for your pen, and can sit beside its notes.",
    "Strips keep their place when a page redraws."] },
  { v: ["kos-japanese-4", "kos-japanese-3"], d: "2026-10-24", t: "Japanese: first conversations", p: [
    "Twelve lessons with voices and scenes: greetings, then days, dates and times."], open: ["Open Japanese", "subject", "ja"] },
  { v: ["kos-code-24", "kos-code-23"], d: "2026-10-23", t: "Code goes further", p: [
    "The core path is complete, with four capstones.",
    "Two tracks to follow after it: databases and the web, and desktop apps."] },
  { v: ["kos-japanese-1", "kos-ipad-1"], d: "2026-10-22", t: "Japanese, and a proper iPad layout", p: [
    "A new study space, starting with the kana.",
    "The side menu opens over the page on an iPad.",
    "Switch what you are studying without stopping the timer, and get alerts with the app closed."] },
  { v: ["kos-exams-1"], d: "2026-10-21", t: "One place for exams", p: [
    "Every exam, mock and deadline as one record, with the topics it covers and how ready you are."] },
  { v: ["kos-fsrs-1", "kos-money-1"], d: "2026-10-20", t: "Smarter reviews, Money and Goals", p: [
    "Cards come back when you are about to forget them, and sooner before an exam.",
    "Money tracks what comes in, what goes out and what is safe to spend.",
    "Goals measure themselves from what you record."] },
  { v: ["kos-code-1", "kos-reports-3"], d: "2026-10-15", t: "Code and Reports", p: [
    "Learn C# with code that runs in the page.",
    "Your week, month, term and year in review.",
    "All of it in the new Graphite look."] }
];
