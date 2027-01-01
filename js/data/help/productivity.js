/* Kurenai OS — js/data/help/productivity.js · the guide's words, 3 of 5:
   Productivity and the Governor. The rules are in start.js. */
(function () {
  "use strict";
  var H = window.KOS_HELP;

  H.add({ id: "productivity", title: "Productivity", mark: "整", entries: [
    { title: "Focus", was: ["focus-timer", "about-to-study"], views: ["focus"],
      lead: "A timer for one piece of work. Choose the length, link what you are working on, and start.",
      points: [
        "Pomodoro alternates work and breaks. Custom sets your own length, Stopwatch counts up, and Study until ends at a time you pick.",
        "“The deal” shows what a session pays before you start. Ending a Pomodoro before its first full cycle pays nothing; the others pay for every full 10 minutes.",
        "The first pause is free. Leaving the tab on a computer is noted, and after the first time it costs HP.",
        "Switch to another topic without stopping the clock, and each part is counted where it belongs.",
        "Leave it alone for 30 minutes and it warns you, then ends, counting only the time you were there. Turn on “I'm working on paper” and it asks you instead."
      ],
      open: ["Open Focus", "focus"],
      pic: { id: "focus", view: "focus", alt: "The Focus page: the dial, the four modes, what to link, the start button and what the session pays.",
        marks: [["[data-ui~='focus.dial']", "How long."], ["[data-ui~='focus.mode']", "Four kinds of session."], ["[data-ui~='focus.link-row']", "What you are working on."], ["[data-ui~='focus.start']", "Start."], ["[data-ui~='focus.deal-list']", "What it pays."]] } },
    { title: "Reminders", was: ["reminder-rewards", "reminders-elsewhere"], views: ["reminders"],
      lead: "Tasks with a date, a time, notes, steps, repeats and alerts.",
      points: [
        "Type in “Add a reminder…” and press Enter. Open it to add the rest.",
        "A reminder lives in one list and can carry many tags.",
        "Today, Scheduled, Upcoming, Overdue and Completed fill themselves.",
        "Ticking pays a little, up to eight a day. After that ticks still count, they just do not pay."
      ],
      open: ["Open Reminders", "reminders"],
      pic: { id: "reminders", view: "reminders", alt: "Reminders: the smart lists and your own lists at the side, the quick add box and the tasks.",
        marks: [["[data-ui~='rem.side']", "Lists that fill themselves, then your own."], ["[data-ui~='rem.quick-add']", "Add one quickly."], ["[data-ui~='rem.row']", "Tick it, or press it to edit."]] } },
    { title: "Routines", was: ["rest-days-and-late-ticks", "habits"], views: ["routines", "tasks"],
      lead: "Steps you do on certain days, in order. A habit is a routine with one step.",
      points: [
        "Tick steps here, on Home or in a review, or play them one at a time.",
        "A habit can happen several times a day, each with its own tick and reminder.",
        "A routine pays once a day, when its required steps are done.",
        "Plan a rest day, one in any seven, and the streak waits for you.",
        "The day turns over at 04:00, so a late evening still counts."
      ],
      open: ["Open Routines", "routines"],
      pic: { id: "routines", view: "routines", alt: "Routines' Today tab: the day's routines and habits with their steps, and the state of the daily review.",
        marks: [["[data-ui~='routine.new']", "Make a routine."], ["[data-ui~='routine.due-now']", "What is due now."], ["[data-ui~='review.status-card']", "Today's reviews."]] } },
    { title: "The Daily Review", was: ["kurenai-s-words"],
      lead: "Three short check-ins: what matters this morning, what to do with the afternoon, and how the day went.",
      points: [
        "One waits as a round mark beside the bell. Skipping costs nothing, and they never pile up.",
        "Anything you change in a review is changed on its own page, with an undo.",
        "The words are written on your device first. Kurenai's replace them if you leave that on, from titles, times and counts only."
      ],
      open: ["Open Routines", "routines"] },
    { title: "Calendar", was: ["event-alerts", "the-event-editor", "countdowns", "sample-data"], views: ["calendar"],
      lead: "Exams, lessons, study blocks and your own events, by month or by week.",
      points: [
        "Press an event to read it, then edit or delete it from there.",
        "A repeating event is one record: change it once and every showing changes.",
        "Alerts belong to each event, up to four. A new exam or deadline starts with one three days before.",
        "Deadlines and reminders appear here from their own pages. Exams, deadlines and big assignments also count down."
      ],
      open: ["Open Calendar", "calendar"],
      pic: { id: "calendar", view: "calendar", alt: "The Calendar's month view with events, reminders and assignments, today's list and the countdowns.",
        marks: [["[data-ui~='cal.mode']", "Month or week."], ["[data-ui~='cal.event']", "Press to read it."], ["[data-ui~='cal.today']", "Today."], ["[data-ui~='cal.countdowns']", "What is counting down."]] } },
    { title: "Money", views: ["money"],
      lead: "What comes in, what goes out and what is safe to spend. It is kept apart from the Governor: money never earns or costs XP.",
      points: [
        "Add spending by hand, or import a statement from your bank as a file.",
        "Budgets watch a category. Pots put money aside. Recurring keeps track of subscriptions.",
        "“Hide amounts” covers every figure, for when someone is beside you.",
        "The app never connects to your bank."
      ],
      open: ["Open Money", "money"],
      pic: { id: "money", view: "money", alt: "Money's overview: the month's spending by day, what is safe to spend, categories and what is due next.",
        marks: [["[data-ui~='money.hero']", "This month so far."], ["[data-ui~='money.safe']", "What is safe to spend."], ["[data-ui~='money.categories']", "Where it went."], ["[data-ui~='money.privacy']", "Hide the amounts."]] } },
    { title: "Goals", was: ["planner"], views: ["goals"],
      lead: "What you are aiming for. Most goals measure themselves from what you already record.",
      points: [
        "Choose from study, focus, routines, money, the Collection and more, or keep a goal you move by hand.",
        "A goal can repeat each week or month. Each period is judged once, when it ends.",
        "An exam's goals follow its date if it moves.",
        "“Ask Claude or Gemini” copies the goal with your hours, plan and calendar for a model you choose. Paste its reply back, tick the changes you want, and undo them for a week."
      ],
      open: ["Open Goals", "goals"],
      pic: { id: "goals", view: "goals", alt: "Goals: the one that needs you first, then each goal as a card with its progress, and ideas for new ones.",
        marks: [["[data-ui~='goal.hero']", "The one that needs you."], ["[data-ui~='goal.card']", "Each goal and how far it is."], ["[data-ui~='goal.new-tile']", "Start a new one."]] } }
  ] });

  H.add({ id: "the-governor", title: "The Governor", mark: "守", was: ["the-behavioural-governor"], entries: [
    { title: "Your seat", was: ["status-about", "the-ledger-vs-the-session-log"], views: ["governor"],
      lead: "Your level, streaks, health and gold, and the record of what you have done.",
      points: [
        "“Edit seat” changes your name, status line and picture everywhere at once.",
        "The Session Log lists every entry. Syncs with other services are kept in their own fold.",
        "Mine, Empty and Sample switch to a separate account for looking around. Your own data is not touched."
      ],
      open: ["Open the Governor", "governor", "status"],
      pic: { id: "governor", view: "governor", arg: "status", alt: "The Governor's Status tab: the seat with level and XP, activity over the weeks, the ledger and vital signs.",
        marks: [["[data-ui~='gov.seat']", "You, your level and XP."], ["[data-ui~='gov.b-heat']", "Every day, by how much you did."], ["[data-ui~='gov.b-ledger']", "What each session paid."], ["[data-ui~='gov.b-vitals']", "HP, gold and streaks."]] } },
    { title: "HP", lead: "A signal of how things are going, not a lock. Nothing in the app closes when it is low.",
      points: [
        "A day with nothing done costs 15. More than 30 cards waiting costs 10 a day.",
        "Studying, cards and routines bring it back.",
        "Below 60 you are strained. Below 30 is recovery mode, with a short list to climb out by; HP returns at half speed until then."
      ],
      open: ["Open Status", "governor", "status"], fig: "hp" },
    { title: "XP, gold and streaks", was: ["gold", "xp-level", "streaks"],
      lead: "Everything is earned through what you do. Nothing can be bought with real money.",
      points: [
        "XP raises your level, and some seals unlock with it.",
        "Gold comes from sessions, good quiz scores, clearing your reviews and streaks of 3, 7, 14, 30, 60 and 100 days.",
        "A study streak needs one finished session a day. Your Collection has a streak of its own, for rest."
      ],
      fig: "streak" },
    { title: "The Gold Shop", was: ["shop"],
      lead: "Where gold is spent: outfits for Kurenai, focus scenes, shrine halls, banners, avatars, frames, papers and pens, and a few labs.",
      points: [
        "Study material is never for sale. Notes, cards, quizzes and questions are always open.",
        "“Try on” shows something in place before you buy it.",
        "Uploading a picture of your own is an unlock too."
      ],
      open: ["Open the Gold Shop", "governor", "shop"],
      pic: { id: "shop", view: "governor", arg: "shop", alt: "The Gold Shop: your balance, the departments at the side and the things for sale as cards.",
        marks: [["[data-ui~='shop.balance']", "Your gold."], ["[data-ui~='shop.depts']", "Browse by kind."], ["[data-ui~='shop.card']", "Press a card to see it properly."]] } },
    { title: "Avatar and themes", was: ["avatar"],
      lead: "Choose your seal or picture, its frame, your banner and the look of the whole app.",
      points: ["Graphite is the dark theme and Dawn the light one. The app can follow your device.", "Other looks come from the shop."],
      open: ["Open Avatar", "governor", "avatar"],
      pic: { id: "avatar", view: "governor", arg: "avatar", alt: "The Avatar tab: a live preview of your seat, frames you own and the theme picker.",
        marks: [["[data-ui~='gov.identity-stage']", "How you look now."], ["[data-ui~='gov.wardrobe']", "What you own."], ["[data-ui~='gov.theme-grid']", "The app's theme."]] } },
    { title: "The Wall", was: ["achievements", "badges"], views: ["achievements"],
      lead: "Badges for what you have already done, in sets. They read your records and ask for nothing extra.",
      points: ["Most have several tiers. An earned one is yours for good.", "“Showcase” picks the ones on your seat, and “Titles” the line under your name.", "Some are hidden until you find them."],
      open: ["Open the Wall", "achievements"],
      pic: { id: "wall", view: "achievements", alt: "The Wall: badge sets as panels of medals, with the earned count and a filter above.",
        marks: [["[data-ui~='ach.earned-count']", "How many you have."], ["[data-ui~='ach.filter']", "Show only some."], ["[data-ui~='ach.medal']", "Press a badge to read it."]] } }
  ] });
})();
