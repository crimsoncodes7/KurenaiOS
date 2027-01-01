/* Kurenai OS — js/data/help/start.js · the guide's words, 1 of 5
   (page-help bundle, lazy). THE GUIDE IS DATA: one registry, KOS_HELP,
   that js/modules/help.js draws and tools/gen_help_shots.mjs photographs.

   section  { id, title, mark, was: [older ids], entries }
   entry    { title, was: [older slugs], views: [the views it covers],
              lead: one or two sentences, points: [short bullets],
              open: [label, view, arg], fig: a small drawing (help.js FIG),
              pic: { id, view, arg, press: [selectors to press first], alt,
                     marks: [[selector, note], …] } }

   RULES (smoke247): every registered view has an entry; every link, picture
   and mark resolves; words in “curly quotes” are labels the app really
   shows, so renaming a control means renaming it here. Short lines: a lead
   is under 260 characters and a point under 230. */
(function () {
  "use strict";
  var H = window.KOS_HELP = window.KOS_HELP || { sections: [] };
  H.add = function (section) { H.sections.push(section); };

  H.add({ id: "getting-around", title: "Getting around", mark: "灯", entries: [
    { title: "Home", was: ["overview", "today-s-directives", "recommended-next"], views: ["home"],
      lead: "The page to start from. It answers one question, what to do next, from your own records.",
      points: [
        "The Focus card names the next thing worth doing. It prefers work that is due, then your plan.",
        "Today lists what the day holds: due cards, near deadlines and study blocks. Each one is ticked by doing the work, never by hand.",
        "Routines, Reminders and Upcoming are short views of their own pages. Press one to go there.",
        "Nothing on Home is a copy. Change an item on its own page and Home follows."
      ],
      open: ["Open Home", "home"],
      pic: { id: "home", view: "home", alt: "The Home page of the Sample account: the greeting and daily goal, today's routines and reminders, the Focus card and what is coming up.",
        marks: [["[data-ui~='home.hero']", "Today at a glance, with your daily goal."], ["[data-ui~='home.next']", "The one thing to do next."], ["[data-ui~='home.today']", "What the day holds, read from its own pages."]] } },
    { title: "The top bar", was: ["the-rail-and-the-header", "subjects-rail", "back-forward"],
      lead: "The bar holds every page in sections: Home, Study, Productivity, Life (Money and Goals), Collection, Governor and Archive (what you keep). At its end are search, the bell, Kurenai and your account.",
      points: [
        "Scroll down and the page's own tabs move into the bar. The sections fold into one menu beside them.",
        "Your portrait opens your account: level, HP, gold, sync and Settings. A dot on it means sync needs you.",
        "On a phone the main pages are along the bottom, and the rest are under “More”.",
        "Your browser's back and forward go through the pages you have been to. The installed app has its own ‹ in the header.",
        "Every page has its own address, so you can bookmark one or send it to your other device."
      ],
      keys: [["Alt ← / →", "Back and forward"], ["⌘ [ / ]", "The same on a Mac"], ["Esc", "Close what is open"]],
      fig: "back" },
    { title: "Search", was: ["search-topbar"],
      lead: "One box for everything: topics, flashcards, notes, events, files, titles in your Collection, and every page of the app.",
      points: [
        "Press / anywhere to jump into it. Arrow keys and Enter pick a result.",
        "Type a page's name to go there, or a word such as “money” or “badges”.",
        "Words inside your PDFs are found too, once a file has been read."
      ],
      fig: "search" },
    { title: "Kurenai", was: ["the-assistant"], views: ["assistant"],
      lead: "The assistant. Kurenai can answer questions, read your day and your subjects, and change things for you when you say so.",
      points: [
        "Reading is free. Anything that changes your records in a way that matters shows a card first and waits for your approval.",
        "“Permissions” sets what Kurenai may do in each area. “Activity” lists what was done.",
        "“Memory” holds what you asked Kurenai to remember. You can edit or delete any of it.",
        "“Scheduled” sends a message for you at a set time each day. A scheduled message can only read.",
        "Add your own Claude or Gemini key under “Your model keys” in its settings. It stays on that device, and each reply names the model that wrote it.",
        "Your keys and passwords are never part of what is sent."
      ],
      open: ["Open Kurenai", "assistant"],
      pic: { id: "assistant", view: "assistant", alt: "Kurenai's chat page: the menu of tabs, suggested questions, the message box and Kurenai's portrait.",
        marks: [["[data-ui~='asst.nav']", "Chat, history, settings, memory and permissions."], ["[data-ui~='asst.starter']", "Questions to start with."], ["[data-ui~='asst.composer-box']", "Write here."]] } },
    { title: "Reports", views: ["reports"],
      lead: "Your week, month, term and year in review, saved by themselves on the first morning after each one ends.",
      points: [
        "A report is worked out once and kept, so an old week still reads as it was.",
        "The words come from a template on your device. Pick “Kurenai” to have them written instead; “What is sent” shows the totals that go.",
        "Play it as a story, export it, or make a share card. Collection titles are left off a card unless you add them."
      ],
      open: ["Open Reports", "reports"],
      pic: { id: "reports", view: "reports", alt: "The Reports page: this period's headline and figures, with past reports listed at the side.",
        marks: [["[data-ui~='reports.words']", "The period in words."], ["[data-ui~='reports.tiles']", "Its figures."], ["[data-ui~='reports.list']", "Every saved report."]] } },
    { title: "Notifications", views: ["notifications"],
      lead: "One list of everything the app has told you: events, reminders, deadlines, new episodes, releases, reports and badges.",
      points: [
        "The bell shows the five newest. Reading one on any device reads it on all of them.",
        "“Device alerts” shows them outside the app. It is a choice for each device.",
        "“When the app is closed” sends them even with KurenaiOS shut. It needs cloud sync and an installed app or a supporting browser.",
        "Quiet hours hold alerts back; the list still gets them. Filters hide a kind without deleting it."
      ],
      open: ["Open Notifications", "notifications"],
      pic: { id: "notifications", view: "notifications", alt: "The Notifications page: the list of what happened, with device alerts, quiet hours and filters beside it.",
        marks: [["[data-ui~='notify.list']", "What happened, newest first."], ["[data-ui~='notify.device-toggle']", "Alerts on this device."], ["[data-ui~='notify.quiet-from']", "Quiet hours."], ["[data-ui~='notify.closed']", "Alerts while the app is closed."]] } }
  ] });

  H.add({ id: "the-topic-page", title: "The topic page", mark: "学", entries: [
    { title: "A topic at a glance", was: ["topic-status"], views: ["ref"],
      lead: "Every point of the specification has its own page: the material in the middle, the list of topics on the left and where you stand on the right.",
      points: [
        "Status says how far you are: not started, started, paused or completed.",
        "Mastery is the average of the four progress checks. A topic marked completed reads 100%.",
        "Red, amber and green are your own view of how solid it feels. The app works out its own, and says when the two disagree.",
        "“Quick note” adds a line to the topic without opening the editor."
      ],
      open: ["Open a topic", "subject", "compsci"],
      pic: { id: "topic", view: "ref", arg: { subject: "compsci", ref: "4.1.1.1" }, alt: "A Computer Science topic page: tabs along the top, the notes in the middle and the inspector on the right.",
        marks: [["[data-ui~='topic.tabs']", "The tabs: specification, notes, cards, quiz and questions."], ["[data-ui~='topic.edit']", "Edit this tab."], ["[data-ui~='topic.status']", "Status, checks and mastery."], ["[data-ui~='rag.picker']", "How solid it feels to you."]] } },
    { title: "Specification", lead: "The board's own wording, in two columns: the content, and the guidance that goes with it.",
      points: ["Examiner notes sit under it: definitions to learn, tips and common mistakes.", "Your own note box stays with the topic."] },
    { title: "Notes", lead: "The main thing to study: pages of explanation with worked processes, diagrams, tables and code.",
      points: ["Turn the pages with the arrows, or jump with the page list.", "Some figures have parts to fill in. They are practice: nothing is stored or scored.", "A key fact marked to memorise usually has a flashcard too."] },
    { title: "Flashcards", lead: "The topic's cards. Answer in your head, turn the card, then say how it went. The app works out when to show it again.",
      points: ["Keys 1 to 4 rate a card. You can also type or write the answer first.", "Again brings the card back in the same sitting.", "The deck view lists every card with its history. Rewording a card keeps its schedule."],
      fig: "rate" },
    { title: "Quiz and exam questions", was: ["quiz-exam-questions"], lead: "A quiz marks you at once and says why. An exam question shows its mark scheme as a checklist, and you tick what you earned.",
      points: ["Both come back later as questions to review, sooner if you dropped marks.", "A missed question can go to the Error Log with one press."],
      fig: "quiz" },
    { title: "Editing a topic", lead: "“Edit” on the tab row opens the editor beside the page, which is the live preview. Changes save as you type.",
      points: ["Add, move, copy or remove blocks: text, lists, tables, code, callouts, formulas and pictures.", "Your version covers that topic and tab only. “Reset to curriculum” brings back the original.", "Cards keep their schedule however much you edit or reorder them."] },
    { title: "A topic's files and handwriting", was: ["files"], lead: "Each topic has a Files tab and a Handwritten tab.",
      points: ["Drop, paste, scan or pick a file. One you already have is linked, not stored twice.", "The Handwritten tab is a notebook: the first stroke makes page one.", "Removing a file from a topic does not delete it if something else uses it."] }
  ] });
})();
