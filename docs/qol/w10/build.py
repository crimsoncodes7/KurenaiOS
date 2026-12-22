#!/usr/bin/env python3
"""docs/qol/w10/build.py: the data behind the W10 review checklist.

Writes w10.json beside this file: every page, what to check on it by hand, and
every finding closed on it. index.html (the published page) reads that file;
the ticks are NOT here, they live in the artifact's own database, under
checks/<check id>. So never rename or reuse a check id: a tick would be lost,
or would land on another check.

The findings come from the audit branch, so it must be fetched:
  git fetch origin audit/2026-12
  python3 docs/qol/w10/build.py
It fails if a finding is on no page, on two pages, or named in no list."""
import json, os, re, subprocess, collections, glob
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../..")
REF = "origin/audit/2026-12:docs/audit/2026-12/"
def git(*a): return subprocess.run(["git", *a], cwd=ROOT, capture_output=True, text=True, check=True).stdout

# (id, name, group, route, areas it owns whole, extra ids, checks)
# a check: (id, devices m/i/p, what to do, what should happen, finding ids)
P = []
def page(id, name, group, route, ids, checks): P.append(dict(id=id, name=name, group=group, route=route, ids=ids.split(), checks=checks))

page("first", "Do these first", "First", "", "", [
 ("first-menu-focus", "ip", "In Safari, open Files, open a file's ⋯ menu, choose Rename, then Cancel. On the iPad, have a keyboard attached. On the iPhone, turn VoiceOver on first.",
  "You are back on the ⋯ button you started from. With a keyboard, pressing Space opens the same menu again. With VoiceOver, it reads that button out, not the top of the page.", "smoke249"),
 ("first-dialog-focus", "mip", "In Safari, open Calendar, press New event, then Cancel.",
  "You are back on New event: pressing Space opens it again, or VoiceOver reads that button out.", "smoke249"),
 ("first-sideways-zoom", "ip", "Turn the device sideways. Tap the search box in the header, then the quick-add field on Reminders, then Kurenai's message box.",
  "The page should not zoom in. On the iPhone it probably will: 158 fields are under 16px at that width. If so, press Problem and note how annoying it is. That decides whether the one-line fix goes into kos-qol-22.", "smoke250"),
])
page("home", "Home", "Everyday", "home",
 "HR-06 HR-07 HR-10 HR-11 HR-12 HR-15 HR-19 HR-20 HR-27 HR-28 HR-32 HR-33 HR-37 HR-40 HR-42 AX-37 GO-20 ST-90 CARBON-3-pre-4", [
 ("home-rows", "mip", "Scroll the whole page.", "Cards side by side end level. None has a large empty area inside it.", "HR-10 HR-15"),
 ("home-goal", "mi", "Look at the Daily goal in the top picture.", "The count and every item can be read. The season chip does not cover it, and nothing is cut off.", "HR-06 HR-07 HR-32"),
 ("home-upcoming", "mip", "Read Upcoming and Goals.", "Overdue work does not hide your next exam. Subjects have proper names, and every number says what it counts.", "HR-11 HR-12 HR-27 GO-20"),
 ("home-tick", "ip", "Tick a habit you have really done.", "One tap is enough. A Monday, Wednesday and Friday habit counts out of 3, not 7.", "HR-20 HR-33 HR-40"),
 ("home-dawn", "mip", "Switch to Atelier Dawn, look at the top picture, then switch back.", "The XP and HP line is easy to read over the art.", "AX-37 HR-19"),
])
page("reports", "Reports", "Everyday", "reports",
 "HR-14 HR-25 HR-34 HR-35 HR-36 HR-38 HR-39 HR-41 SH-47 AP-26", [
 ("reports-week", "mip", "Open your last week report.", "The cards are not stretched and empty. The topic names in Study can be read.", "HR-25 HR-41"),
 ("reports-story", "ip", "Play its story and pause it.", "Pause, speed and close are easy to hit and the same shape.", "HR-14"),
 ("reports-title", "p", "Look at the bar at the top.", "It names the report. It is not blank.", "HR-34 SH-47"),
])
page("shell", "Menus, search and messages", "Everyday", "home",
 "SH-04 SH-08 SH-09 SH-12 SH-15 SH-16 SH-17 SH-24 SH-26 SH-28 SH-33 SH-35 SH-36 SH-38 SH-39 SH-40 SH-43 SH-44 SH-45 SH-46 SH-48 SH-90 GO-21 AX-02 AX-04 AX-05 AX-06 AX-08 AX-10 AX-11 AX-12 AX-14 AX-16 AX-17 AX-41 AX-47 AX-50 SY-10 SY-13 SY-15 SY-37 CARBON-1-1 CARBON-4-pre-8 CARBON-SWEEP2-3", [
 ("shell-tabs", "p", "Look at the bottom bar, then open the section menu at the top of a page.", "All five tabs have their names. The menu names each group.", "SH-04 SH-09"),
 ("shell-rail", "i", "In portrait, open the side rail and close it with a tap on the page.", "The rail has names or tips. The closing tap does not also press what was under it.", "AX-06 SH-17 SH-33 SH-38"),
 ("shell-sideways", "p", "Turn the phone sideways on Home and scroll.", "Nothing sits under the camera cut-out, and nothing is cut off.", "SH-44"),
 ("shell-bell", "mip", "Open the bell. Do not press anything in it.", "Nothing is marked as read just by opening it.", "SH-26 SY-10"),
 ("shell-undo", "mip", "Tick a reminder, then press Undo in the message. On the Mac, try ⌘Z as well.", "It comes back. The message sits clear of the buttons you were using.", "SH-28 SH-36 AX-02 AX-47 SY-13"),
 ("shell-search", "mip", "Search for an exam, a goal and a topic.", "All three are found, each under the right heading.", "CARBON-1-1 GO-21"),
 ("shell-back", "ip", "Open the app from the Home Screen, go three pages deep, then go back.", "There is a Back button, and it takes you back one page at a time.", "SH-24"),
])
page("subject", "Subject pages", "Study", "subject/compsci",
 "ST-01 ST-08 ST-09 ST-11 ST-18 ST-33 ST-38 CC-20", [
 ("subject-heroes", "mi", "Open Computer Science, Maths, IT, Code, Japanese, Mind and Creatives in turn.", "The picture at the top is the same height on all of them, and the cards below it end level.", "ST-08 ST-33"),
 ("subject-it", "mip", "On IT, look at the grade boundary bar and the units table.", "The numbers do not overlap, and the unit names can be read.", "ST-01 CC-20"),
 ("subject-pills", "ip", "Slide along the row of subjects.", "You can reach every one, including Creatives.", "ST-09"),
])
page("topic", "A topic", "Study", "ref/compsci/4.2.3.1",
 "ST-07 ST-15 ST-17 ST-21 ST-22 ST-32 ST-41 ST-42 ST-43 ST-53 ST-54 SY-28 SY-29 CC-04 CC-16 CC-24 CC-27 CC-29 CC-30 CC-31 CC-32 CC-33 CC-34 CC-35 CC-36 CC-37 CC-38 CM-03 CM-19 CM-29 CM-30 CM-31 CM-32 CM-33 CM-34 CARBON-3-1 CARBON-3-pre-1 CARBON-3-pre-2 CARBON-3-pre-3 CARBON-4-1", [
 ("topic-notes", "mip", "Read one CS topic and one Maths topic from top to bottom.", "Formulas and code are drawn properly, with no stray symbols. The page never slides sideways.", "CM-19 CARBON-3-pre-1 CARBON-3-pre-2"),
 ("topic-worked", "ip", "Find a worked example.", "“Write it out” does not cover its title. The working uses the full width on the phone.", "CC-04 CM-03 CC-16"),
 ("topic-exam", "mip", "Open Exam questions, answer one and mark it.", "There are questions to answer. The mark scheme stays open while you mark.", "CC-29 CM-31 CARBON-4-1 CC-27"),
 ("topic-quiz", "mip", "Finish a quiz, including the last question.", "You see whether the last answer was right before the score.", "CARBON-3-1 ST-54"),
 ("topic-spec", "ip", "Open the specification list from the topic.", "It opens at the topic you are on, not at the top.", "ST-15"),
 ("topic-inspector", "i", "In portrait, look for the topic's details.", "You can reach them without a long scroll, and they do not show a column of dashes.", "ST-17 ST-42 ST-53"),
])
page("review", "Review, Due today and Card stats", "Study", "review",
 "ST-13 ST-14 ST-16 ST-23 ST-29 ST-39 ST-50 ST-51 ST-52 ST-56 ST-57 DI-30 CARBON-SWEEP2-5", [
 ("review-cold", "mip", "Close the app fully, open it, and go straight to Due today.", "The number due is right from the start. It does not begin at zero.", "ST-52"),
 ("review-run", "mip", "Review ten cards.", "The progress bar is one line, not a wall of dashes. The rating buttons are never covered.", "ST-13 ST-50"),
 ("review-stats", "mip", "Open Card stats.", "The forecast bars are easy to see, their labels do not overlap, and the RAG column has colours.", "ST-14 ST-16 ST-57"),
 ("review-topics", "p", "Look at By topic in Due today.", "The topic names can be read.", "ST-29"),
])
page("errorlog", "Error Log", "Study", "errorlog",
 "ST-44 ST-45 ST-46 ST-47 ST-48 ST-49 ST-55 SY-31 EX-57 AP-22 CARBON-1-4", [
 ("errorlog-add", "mip", "Get a quiz question wrong, press Log, then Undo.", "The entry goes and stays gone. Your older entries are untouched.", "ST-44 ST-45 ST-47"),
 ("errorlog-read", "mip", "Read the titles in your log.", "They are plain sentences, with no code or formula symbols left in.", "ST-46"),
 ("errorlog-drill", "mip", "Filter the log to one subject, then start Quick Error Drill.", "The drill uses that subject only, and the button's count matches.", "ST-48 SY-31"),
])
page("assignments", "Assignments", "Study", "assignments",
 "ST-05 ST-06 ST-10 ST-24 ST-28 ST-34 ST-35 AX-15", [
 ("assignments-open", "mip", "Open an assignment.", "Its details are in view at once, with Focus on this and Complete in reach.", "ST-05 ST-06"),
 ("assignments-done", "mip", "Look at one finished and one open assignment.", "A finished one has a single Reopen button. One due earlier today does not say “1 day overdue”.", "ST-28 ST-34"),
 ("assignments-title", "p", "Look at the top of the page.", "“Assignments” appears once.", "AX-15"),
])
page("exams", "Exams & Papers", "Study", "exams",
 "EX-06 EX-08 EX-11 EX-19 EX-22 EX-23 EX-29 EX-34 EX-41 EX-43 EX-46 EX-48 EX-50 EX-52 EX-55 EX-62 DI-32", [
 ("exams-open", "ip", "Open an exam. On the iPad, also try it in Split View.", "Its buttons are all there at every width.", "EX-52"),
 ("exams-plan", "mip", "Open its Plan.", "The topic names can be read, and the hours match the hours a week you chose.", "EX-06 EX-11 EX-50"),
 ("exams-topics", "ip", "In Topics, change two confidence chips in a row.", "The list does not move under your finger.", "EX-62"),
 ("exams-results", "mip", "Open a past attempt and its review.", "The score reads properly, never “of null”, and the grade stays inside its card.", "EX-29 EX-34 EX-55"),
])
page("examroom", "Sitting and marking a paper", "Study", "exams/practice",
 "EX-02 EX-09 EX-18 EX-20 EX-32 EX-42 EX-51 EX-53 EX-54 EX-56", [
 ("examroom-ready", "mip", "Open the Exam Room for your next exam.", "The checklist and the recall list do not overlap, and the words are clear over the painting.", "EX-02 EX-09 EX-20"),
 ("examroom-pause", "mip", "Start a timed paper with rest breaks on, pause it, then carry on.", "The clock stops and starts with you.", "EX-32 EX-42"),
 ("examroom-mark", "mip", "Press Finish and log before you have marked anything.", "It warns you that the paper is not marked. It never saves 0 without asking.", "EX-54"),
 ("examroom-ticks", "i", "Mark a question by tapping the scheme.", "Each tick is easy to hit with a finger.", "EX-56"),
])
page("ink", "Handwriting", "Study", "pen",
 "EX-03 EX-04 EX-12 EX-13 EX-17 EX-26 EX-37 EX-38 EX-58 EX-59 EX-60", [
 ("ink-bar", "i", "Open a handwritten page in portrait, landscape and Split View.", "The tools sit on one row. Undo and Redo can always be reached.", "EX-38 EX-58"),
 ("ink-pencil", "i", "Write half a page with the Pencil.", "The line keeps up with the tip. Resting your palm leaves no marks.", ""),
 ("ink-table", "i", "Add a table, type in one cell, then tap the next with the Pencil.", "What you typed is still there.", "EX-59"),
 ("ink-float", "p", "Open a handwritten page and float the tools.", "Every tool, with Undo and Redo, fits on the screen.", "EX-03 EX-12"),
])
page("files", "Files", "Study", "files",
 "EX-07 EX-35 EX-36 EX-44 EX-61 EX-63 EX-64 EX-90 AX-43", [
 ("files-filter", "mip", "Choose a subject at the top.", "It is clear which one is chosen.", "EX-35 AX-43"),
 ("files-written", "mip", "Find a file you have written on.", "It has the ✎ mark, and your writing is there when it opens.", "EX-63"),
 ("files-download", "mip", "Download a file with your writing.", "The Mac saves it. The iPad and iPhone offer to share it. The writing is on the copy.", "EX-61"),
 ("files-scan", "ip", "Scan a page with the camera and drag its corners.", "The corners are easy to grab.", "EX-36 EX-44"),
])
page("pacing", "Pacing", "Study", "pacing",
 "PR-13 PR-42 PR-44 PR-45 PR-46 PR-51 SY-32", [
 ("pacing-move", "mip", "Move a row to next week, then press Undo.", "The message names the right week, and Undo brings the row back.", "PR-44 PR-46"),
 ("pacing-tick", "ip", "Tick a lesson.", "One tap is enough.", "PR-13"),
])
page("code", "Code", "Study spaces", "subject/code",
 "CO-01 CO-05 CO-08 CO-09 CO-10 CO-11 CO-12 CO-13 CO-14 CO-15 CO-16 CO-18 CO-19 CO-20 CO-21 CO-22 CO-23 CO-24 CO-25 CO-26 CO-27 CO-28 CO-29 CO-30 CO-31 CO-33 CO-34 CO-35 CO-36 CO-37 CO-39 CO-40 CO-41 CO-42 CO-43 CO-44 CO-45 CO-46 CO-47 AX-46", [
 ("code-lesson", "p", "Open a lesson and switch between its tabs.", "All six tabs can be reached. The code buttons do not squash the caption.", "CO-43 CO-22 CO-09"),
 ("code-path", "ip", "Look at the row of unit squares on the Code page.", "Squares are square, diamonds are diamonds, and none is cut off.", "CO-01 CO-12"),
 ("code-task", "mi", "Pass a task.", "It offers what to do next, and its clock stops.", "CO-15 CO-26"),
 ("code-sql", "mip", "Run an SQL task as the first thing you do in the app.", "A right answer is not failed for being slow to load.", "CO-19 CO-39 CO-20"),
 ("code-error", "mip", "Run code with a mistake in it.", "The error's heading is easy to read.", "CO-21"),
])
page("japanese", "Japanese", "Study spaces", "subject/ja",
 "JM-01 JM-03 JM-05 JM-14 JM-15 JM-18 JM-23 JM-24 JM-25 JM-28 JM-29 JM-31 JM-33 JM-34 JM-35 JM-37 JM-39 JM-40 JM-41 JM-42 JM-43 JM-44 JM-45 JM-46 JM-47 JM-48 JM-49 JM-50 JM-51 SY-35", [
 ("japanese-session", "mip", "Do a short session and get a choice question wrong.", "It shows which answer was right. Pressing Check again does not count twice.", "JM-28 JM-40 JM-41 JM-51"),
 ("japanese-leave", "mip", "Leave in the middle, then come back.", "It carries on from where you were, with the same numbering.", "JM-42 SY-35"),
 ("japanese-kana", "p", "Open the kana chart.", "You can get to や, ら, わ and ん, and it is clear the chart scrolls.", "JM-23"),
 ("japanese-path", "ip", "Look at the stage path.", "Stage names are whole and the circles are round.", "JM-01 JM-25"),
])
page("mind", "Mind", "Study spaces", "subject/mind",
 "MI-07 MI-08 MI-09 MI-11 MI-12 MI-13 MI-14 MI-17 MI-18 MI-19 MI-20 MI-21 MI-22 MI-23 MI-24 MI-25 MI-26 MI-27 MI-28 MI-90 MI-91 SY-33 SY-34 CARBON-2-3", [
 ("mind-daily", "mip", "Start the Daily 15, close the app part way, and open it again.", "It carries on, and nothing you answered is lost.", "MI-22 MI-23 SY-34"),
 ("mind-lesson", "p", "Open a lesson and switch between its tabs.", "All five tabs can be reached.", "MI-27"),
 ("mind-ask", "p", "Open Ask Kurenai and look at What is sent. You do not have to send it.", "It fits the screen, with nothing cut off on the right.", "MI-11 MI-14"),
 ("mind-journal", "mip", "Open an old Journal entry.", "You can edit it and link it to a concept.", "MI-09 MI-91"),
])
page("creatives", "Creatives", "Study spaces", "subject/creatives",
 "CR-02 CR-04 CR-05 CR-06 CR-07 CR-08 CR-09 CR-11 CR-12 CR-13 CR-14 CR-16 CR-17 CR-18 CR-19 CR-21 CR-22 CR-24 CR-26 CR-27 CR-28 CR-29 CR-30 CR-34 CR-35 CR-36 CR-38 CR-39 CR-40 CR-41 CR-42 CR-43 CR-44 CR-45 CR-46 CR-47 SY-36 CARBON-4-pre-4 CARBON-4-pre-5", [
 ("creatives-write", "mip", "Start a writing study, type a little, leave, and start it again.", "The same draft opens. It does not make a second one.", "CR-08 CR-11 SY-36"),
 ("creatives-sketch", "i", "In portrait, open the Sketchbook, draw, go back, then return.", "The drawing is still there. The brief and the save button are close by.", "CR-18 CR-45"),
 ("creatives-settings", "p", "Open Creatives settings.", "You can get to it, and the days are round.", "CR-02 CR-07 CR-17"),
 ("creatives-log", "p", "Open the Practice Log.", "Each piece shows its title.", "CR-40"),
])
page("labs", "Labs", "Study spaces", "sims",
 "CC-26 CM-20 CARBON-SWEEP2-1", [
 ("labs-plot", "ip", "Open a Maths graph lab.", "The numbers on the axes can be read.", "CM-20"),
 ("labs-link", "mip", "Open a lab, then reload the page.", "The same lab opens. You are not sent to Home.", "CARBON-SWEEP2-1"),
])
page("focus", "Focus", "Productivity", "focus",
 "AX-03 AX-09 PR-12 PR-17 PR-21 PR-37 SY-30", [
 ("focus-chime", "ip", "Turn Sound on, and let a short session finish with the app open.", "You hear the chime. There is an off switch.", "AX-03"),
 ("focus-setup", "mip", "Change the length and subject, wait a minute, then look again.", "Your choices are still there.", "SY-30"),
 ("focus-end", "mip", "End a session during a break.", "There is one End button, and the review says each thing once.", "PR-21 PR-17"),
])
page("reminders", "Reminders", "Productivity", "reminders",
 "PR-10 PR-18 PR-52", [
 ("reminders-open", "mi", "Tap a reminder near the top of a long list.", "Its details open in view, not below the whole list.", "PR-52 PR-10"),
 ("reminders-badge", "mip", "Compare the number on Reminders with your overdue list.", "They match. An overdue reminder counts once.", "smoke251"),
 ("reminders-tick", "ip", "Complete a reminder with your thumb.", "One tap is enough.", "PR-18"),
])
page("routines", "Routines and the Daily Review", "Productivity", "routines",
 "PR-05 PR-08 PR-09 PR-15 PR-16 PR-19 PR-22 PR-25 PR-29 PR-30 PR-31 PR-34 PR-36 PR-38 PR-40 PR-48 PR-49 AA-04 AA-21 CARBON-SWEEP2-2", [
 ("routines-review", "mip", "Do one Daily Review from start to end.", "The time strip can be read, and each triage says truly what it did.", "PR-05 PR-29 PR-38"),
 ("routines-notice", "ip", "Open a review from its notification.", "The review opens, not just the Routines page.", "AA-04"),
 ("routines-play", "mip", "Run a routine to the end.", "It finishes, and “1 day” is not written “1 days”.", "PR-49 PR-34"),
 ("routines-today", "mip", "Look at Routines › Today.", "The columns are level, and long titles end with …", "PR-22 PR-40"),
])
page("calendar", "Calendar", "Productivity", "calendar",
 "AX-13 AX-18 AX-21 AX-48 PR-07 PR-14 PR-33 PR-39 PR-47 PR-50 PR-90 SY-39", [
 ("calendar-tap", "i", "Tap an empty part of a day.", "It never starts a new event by surprise.", "AX-18"),
 ("calendar-new", "mip", "Open New event and look at the bottom of it.", "Cancel sits beside the main button, not floating in the middle.", "AX-13 PR-39"),
 ("calendar-late", "mip", "Make an event from 23:00 to 01:00, then delete it.", "It is allowed, and it shows properly.", "PR-33"),
 ("calendar-phone", "p", "Scroll through a busy day.", "Your timed events come first, then the rest.", "PR-90"),
])
page("money", "Money", "Productivity", "money",
 "MG-09 MG-12 MG-13 MG-14 MG-15 MG-18 MG-20 MG-38 MG-45 MG-46 MG-48 MG-49 MG-50 MG-51 MG-52 MG-53 MG-54 MG-55 MG-56 MG-57 MG-58 MG-59 MG-60 MG-61 MG-62 MG-63 MG-64 MG-65 MG-66 MG-90 MG-91 SH-22 AX-90 CARBON-2-1 CARBON-2-2", [
 ("money-tabs", "p", "Open the menu beside the page's name.", "All six Money pages are there.", "MG-09 SH-22"),
 ("money-hide", "mip", "Turn Hide amounts on and look through Money, Home and Goals. Turn it off again.", "No amount shows anywhere.", "MG-20 MG-91"),
 ("money-select", "ip", "In Transactions, tick two rows, then change the filter.", "The ticks are easy to hit. Rows you can no longer see are not still selected.", "AX-90 CARBON-2-1"),
 ("money-import", "m", "Open Import and choose a statement. Look at the preview, then cancel.", "Rows you already have say so. It never offers to replace a whole import for one shared day.", "MG-61 MG-51 MG-56"),
])
page("goals", "Goals", "Productivity", "goals",
 "AX-19 GO-01 GO-12 GO-13 GO-14 GO-15 GO-16 GO-17 GO-22 GO-28 GO-29 GO-30 GO-31 GO-32 GO-33 GO-34 GO-35 GO-36 GO-37 GO-38 MG-16 MG-22 MG-47 CARBON-4-pre-7", [
 ("goals-cards", "p", "Look at your goals.", "Each shows its deadline, whether you are on track, and its button.", "GO-13"),
 ("goals-page", "mip", "Open one goal.", "Its status and the numbers on its chart can be read. Its history fits the card.", "MG-16 GO-16 GO-17"),
 ("goals-devices", "mip", "Compare one series or title goal on two devices.", "It counts the same title on both.", "GO-28 GO-29"),
])
page("vaults", "Anime, Books, Visual novels and Games", "Collection", "anime",
 "CL-06 CL-07 CL-12 CL-13 CL-23 CL-26 CL-27 CL-29 CL-30 CL-31 CL-34 CL-37 CL-39 CL-40 CL-41 CL-42 CL-44 CL-46 CL-47 CL-48 CL-51 CARBON-4-pre-1", [
 ("vaults-toolbar", "i", "Open each of the four, in portrait and landscape.", "The controls sit in tidy rows and do not cover the title or the count.", "CL-07 CL-26"),
 ("vaults-none", "mip", "Filter until nothing is left.", "It offers Clear filters.", "CL-23"),
 ("vaults-edit", "p", "Open an entry and move through its sections.", "It is clear there are more sections to the side, and the score is in the same place each time.", "CL-40 CL-31"),
 ("vaults-link", "mip", "On a visual novel or a game, look for Where I play it.", "The field is there and keeps your link.", "CARBON-4-pre-1 CL-51"),
])
page("overview", "Collection overview and Shrine", "Collection", "matrix",
 "CL-01 CL-02 CL-03", [
 ("overview-strip", "ip", "Look at the row of Collection pages.", "You can reach Games.", "CL-01"),
 ("overview-cards", "mip", "Read the cards on the overview, then open the Shrine.", "No card is full of zeros or cut-off words. The Shrine keeps your order.", "CL-02 CL-03"),
])
page("seasonal", "Seasonal and Mangaka", "Collection", "seasonal",
 "CL-04 CL-14 CL-15", [
 ("seasonal-controls", "p", "Look at the season's controls.", "They sit in tidy rows.", "CL-15"),
 ("seasonal-name", "mip", "Open Mangaka.", "The page calls itself Mangaka, not Anime. On Seasonal, the artist's name can be read over the picture.", "CL-04 CL-14"),
])
page("wishlist", "Wishlist", "Collection", "wishlist",
 "CL-18 CL-19 CL-20 CL-22 CL-36 CL-49 CL-90 CARBON-4-pre-2", [
 ("wishlist-order", "ip", "Move an item up the list.", "You can do it by touch, and it stays there.", "CL-18"),
 ("wishlist-buy", "mip", "Open Mark purchased on an item, then cancel.", "The price and the date can be read in full.", "CL-19 CL-22"),
 ("wishlist-link", "mip", "On something you have bought, follow its link to the Collection.", "It opens the right title, on every device.", "CL-90"),
])
page("mediasync", "Profiles and Sync & Import", "Collection", "mediasync",
 "CL-16 CL-21 CL-33 CL-35 CL-43 CL-50 CARBON-4-pre-3", [
 ("mediasync-profile", "mip", "Open your AniList profile.", "The figures fill the card, the chart labels are whole, and no two bars have the same name.", "CL-16 CL-35 CL-43"),
 ("mediasync-says", "mip", "Read “What it changed” on Sync & Import. Do not start a sync just for this.", "It describes the last sync, with the anime counts in it.", "CARBON-4-pre-3 CL-50"),
])
page("seat", "Your seat", "The Governor", "governor",
 "AX-26 AX-35 AX-40 AX-45 AG-09 AG-11 AG-13 AG-15 AG-16 AG-22 AG-23 AG-27 AG-30 AG-40 AG-41 SC-36", [
 ("seat-look", "mip", "Look at your seat and its medals.", "Medals are round and spread evenly. The study cadence labels can be read.", "AX-26 AG-11 AG-15 AG-16"),
 ("seat-edit", "mip", "Open Edit your seat and choose another title. Press Discard at the end.", "Each badge has a name. The editor does not jump as you choose.", "AG-09 AG-22 AX-45"),
])
page("shop", "Gold Shop", "The Governor", "governor/shop",
 "AG-18 AX-30 AX-42 SC-39 SC-40 SC-42 SC-43 SC-44 SC-45 SC-46 SC-47 SC-48 SC-49 SC-50 SC-51 SC-90", [
 ("shop-try", "mip", "Try on an outfit you do not own. Do not buy it.", "You see Kurenai wearing it, on every device.", "SC-43 SC-40"),
 ("shop-sheet", "p", "Open any item.", "The sheet reaches both edges, its buttons can be read, and item names are not cut short.", "AG-18 SC-42 AX-42"),
 ("shop-saving", "mip", "Look at something you are saving for.", "The bar fills to match your gold.", "SC-44"),
])
page("achievements", "The Wall", "The Governor", "achievements",
 "AG-04 AG-05 AG-06 AG-12 AG-21 AG-24 AG-26 AG-28 AG-29 AG-32 AG-33 AG-34 AG-35 AG-36 AG-37 AG-38 AG-39 AG-42 AX-28 AX-31 AX-49 JM-36 PR-43 DI-31 CARBON-4-pre-6", [
 ("achievements-art", "mip", "Scroll through the sets.", "Every badge has its picture.", "AG-39"),
 ("achievements-titles", "p", "In Titles, tap one.", "Its details, with Equip, come up at once.", "AG-21"),
 ("achievements-order", "mip", "Drag a badge down in your showcase.", "It lands where you drop it.", "AG-33"),
 ("achievements-dawn", "mip", "Switch to Atelier Dawn, look at Titles, then switch back.", "The gold names and grey lines are easy to read.", "AX-28 AG-42"),
])
page("assistant", "Kurenai", "Kurenai and settings", "assistant",
 "AA-03 AA-05 AA-06 AA-07 AA-08 AA-09 AA-10 AA-14 AA-18 AA-19 AA-20 AA-22 AA-25 AA-36 AA-37 AX-44 SC-29", [
 ("assistant-chat", "mip", "Ask something that gives a table and a list.", "There is space between them, and the send button lines up with the box.", "AA-03 AA-10"),
 ("assistant-seen", "i", "Look at the page in portrait.", "Kurenai is there, in your chosen outfit.", "SC-29"),
 ("assistant-allow", "mip", "Open Permissions.", "Each choice can be read in full, in plain words.", "AA-22 AA-36 AA-37"),
])
page("notifications", "Notifications", "Kurenai and settings", "notifications",
 "PR-41 AA-34 AA-35 CARBON-SWEEP2-4", [
 ("notifications-days", "mip", "Read an older notice.", "It names the day. It does not still say “today”.", "AA-34 PR-41"),
 ("notifications-bell", "mip", "Reload the app on any page.", "The bell is there straight away.", "CARBON-SWEEP2-4"),
])
page("data", "Backup, storage and account", "Kurenai and settings", "data",
 "AA-23 AA-24 AA-28 AA-30 AA-31 AA-32 AA-33 AA-38 AA-39 AA-90 AP-24 AP-90 DI-28 DI-29 DI-33 SY-38 CARBON-1-3", [
 ("data-backup", "mip", "Make a full backup and keep the file somewhere safe. Do not restore it for this check.", "It finishes without the page freezing, and Last backup says today.", "AP-90 AA-90"),
 ("data-storage", "mip", "Open Storage.", "Files shows a believable size, and the cards leave no big gap.", "AA-38 AA-23"),
 ("data-sync", "mip", "Add a reminder on one device, then open another.", "It arrives, and nothing else has changed or gone.", "SY-38 DI-33 CARBON-1-3"),
])
page("help", "Help & Guide", "Kurenai and settings", "help",
 "SH-14 AP-25", [
 ("help-read", "mip", "Open two sections and follow a link to a page.", "The pictures match the app, and the link goes to the right place.", "SH-14 smoke247"),
 ("help-new", "mip", "Open the Changelog.", "The top entry is the version you are on, in words you understand.", "smoke247"),
])
page("updates", "Starting up, offline and updating", "Kurenai and settings", "home",
 "AP-21 AP-23 SY-40 CARBON-1-2 CARBON-SWEEP2-6", [
 ("updates-offline", "mip", "Open the app once, go offline, and open it again.", "It opens, and a topic you have read before can be read.", "smoke18"),
 ("updates-next", "mip", "Only after kos-qol-22 is live: accept the update when it asks.", "It reloads once, only when you say so, and works at once. Your other tabs wait for you.", "AP-23 SY-40 smoke255"),
])

DEV = {"m": "mac", "i": "ipad", "p": "iphone"}
FAMILY = {"AP-25": "smoke247"}
# the five the waves found already fixed: no commit or suite names them
SEEN = {"PR-17": [130], "CO-09": [244], "CR-17": [244]}   # the last two: the phone title bar, kos-qol-18
# not simply "fixed"
NOTE = {"AX-09": "Put off: iPhone and iPad cannot vibrate from a web page",
        "CL-30": "Kept as it is, by your own decision (review B)",
        "SH-35": "Checked on 17 December: already fixed", "SH-43": "Checked on 17 December: already fixed",
        "ST-35": "Checked on 17 December: already fixed", "SY-15": "Checked on 17 December: already fixed",
        "PR-17": "Checked on 17 December: already fixed",
        "MG-90": "Fixed. The repair itself waits for you to press it",
        "SC-90": "Fixed. The refund itself waits for you to press it"}

nov = {}
for f in git("ls-tree", "--name-only", REF.split(":")[0], "docs/audit/2026-12/data/nov/").split():
    d = json.loads(git("show", REF.split(":")[0] + ":" + f))
    for x in (d if isinstance(d, list) else d["findings"]): nov[x["id"]] = x
dec = {x["id"]: x for x in json.loads(git("show", REF + "findings.json"))}
plan = open(ROOT + "/docs/qol/neon/W3_W9_PLAN.md").read()
placed = list(dict.fromkeys(re.findall(r"^\| `([A-Z]{2}-\d+)`", plan, re.M)))
suites = collections.defaultdict(set)
for f in glob.glob(ROOT + "/tools/smoke*.test.js"):
    n = re.search(r"smoke(\d*)\.test", f)[1]; t = open(f).read()
    for a, b in re.findall(r"\b([A-Z]{2})-(\d+(?:/\d+)*)(?!\d)", t):
        for q in b.split("/"): suites[a + "-" + q].add(int(n or 1))
    for a in re.findall(r"\bCARBON-[\w-]*\d\b", t): suites[a].add(int(n or 1))
for k, v in SEEN.items(): suites[k] |= set(v)
RATCHET = {119, 205, 229, 230}   # whole-app gates that name findings only in passing
def rec(i):
    x = dec.get(i) or nov[i]
    s = set(suites[i])
    if i in dec: s |= {int(n) for n in re.findall(r"smoke(\d+)", str(x["fixed"].get("how")))}
    s = sorted(s - RATCHET) or sorted(s)
    r = dict(id=i, sev=x["severity"], title=re.sub(r"\s+", " ", x["title"]).replace("`", ""), when="Dec" if i in dec else "Nov", suites=s[-3:])
    if i in dec: r["rel"] = x["fixed"]["release"]
    if i in dec and (x.get("carbon") or {}).get("verdict") == "REJECTED": r["note"] = "Not counted: a repeat, or did not hold up when checked"
    if i in NOTE: r["note"] = NOTE[i]
    return r

want = set(placed) | set(dec); got = collections.Counter(i for p in P for i in p["ids"])
bad = ["on no page: " + " ".join(sorted(want - set(got))) if want - set(got) else "",
       "on two pages: " + " ".join(i for i in got if got[i] > 1) if any(v > 1 for v in got.values()) else "",
       "unknown: " + " ".join(sorted(set(got) - want)) if set(got) - want else ""]
ids = [c[0] for p in P for c in p["checks"]]
if len(set(ids)) != len(ids): bad.append("a check id is used twice")
for p in P:
    for c in p["checks"]:
        for i in c[4].split():
            if not i.startswith("smoke") and i not in p["ids"]: bad.append(c[0] + " cites " + i + ", which is not on its page")
bad = [b for b in bad if b]
if bad: raise SystemExit("\n".join(bad))

out = dict(findings=dict(nov=len(placed), dec=len(dec)), pages=[])
for p in P:
    fs = {i: rec(i) for i in p["ids"]}
    order = sorted(fs.values(), key=lambda r: (r["sev"], r["id"]))
    cs = []
    for cid, dv, do, see, cite in p["checks"]:
        c = cite.split(); s = set()
        for i in c: s |= {int(i[5:])} if i.startswith("smoke") else set(fs[i]["suites"])
        cs.append(dict(id=cid, dev=[DEV[d] for d in dv], do=do, see=see, ids=[i for i in c if not i.startswith("smoke")], suites=sorted(s)))
    out["pages"].append(dict(id=p["id"], name=p["name"], group=p["group"], route=p["route"], checks=cs, findings=order))
lines = ['{"findings":' + json.dumps(out["findings"]) + ',"pages":[']
lines += [json.dumps(p, ensure_ascii=False, separators=(",", ":")) + ("," if k < len(P) - 1 else "") for k, p in enumerate(out["pages"])]
open(HERE + "/w10.json", "w").write("\n".join(lines) + "\n]}\n")
n = sum(len(p["checks"]) for p in P); t = sum(len(c[1]) for p in P for c in p["checks"])
print(len(P), "pages ·", n, "checks ·", t, "ticks ·", len(got), "findings (", out["findings"], ") · no suite:", " ".join(i for p in out["pages"] for f in p["findings"] if not f["suites"] for i in [f["id"]]))
