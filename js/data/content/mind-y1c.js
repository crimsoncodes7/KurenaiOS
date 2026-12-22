/* Kurenai OS — data/content/mind-y1c.js
   Mind · Psychology · Y1.U2, Learning on purpose: Y1.10 to Y1.13 (docs/mind-plan.md §2.1). AUTHORED and original.
   Testing, spacing, mixing and judging your own learning, on F2's page contract and blocks
   (js/data/content/mind-f2.js says what each part is). Every finding names its study; the figures are
   the papers' own, and what is worked out from them is a sum the numbers list keeps. */
(function () {
  "use strict";
  var M = window.KOS_MIND;
  if (!M) return;
  var C = M.concept, L = M.lesson;
  function R(id, routes) { M.CONCEPTS[id].routes = routes; }
  function judge(text, ask, reason, other, limit) {
    return { "case": text, q: ask, rubric: [{ k: "reason", t: reason }, { k: "other", t: other }, { k: "limit", t: limit }] };
  }
  function c(t, keys, next, took) { return { t: t, keys: keys, next: next, took: took }; }
  function q(who, face, say, choices, other) { return { who: who, face: face, say: say, choices: choices, other: other }; }
  function end(who, face, say) { return { end: true, who: who, face: face, say: say }; }

  /* ================= Y1.10 Testing yourself is studying ================= */
  C({ id: "testing-effect", name: "The testing effect", lesson: "Y1.10", gist: "Recalling something helps you keep it longer than reading it again does.",
    keyPoints: ["Pulling something out of memory makes it easier to recall later", "Over days and weeks it beats reading the same thing again", "Straight afterwards, reading again can look better", "It works best when you can check the answer", "Any attempt to recall counts: no mark is needed"],
    cards: [["What is the testing effect?", "Recalling something from memory makes it last longer than spending the same time reading it again."],
      ["You read a page twice, or read it once and then recall it. Which wins after five minutes, and which after a week?", "After five minutes, reading twice. After a week, recalling it."],
      ["What turns flashcards from reading into retrieval practice?", "Saying your answer before you turn the card over."]],
    links: [{ to: "feedback", type: "stronger with" }, { to: "spacing-effect", type: "works well with" }, { to: "retrieval-cues", type: "practises using" }] });
  C({ id: "feedback", name: "Feedback", lesson: "Y1.10", gist: "Finding out what the right answer was, so that a mistake can be mended.",
    keyPoints: ["Feedback shows you the right answer after you have tried", "It matters most when your answer was wrong, or only a guess", "Without it, a mistake can stay with you", "Try first, then look: the order matters"],
    cards: [["When you practise from memory, when does feedback help most?", "After a wrong answer or a guess, when it shows you what the right one was."],
      ["Why try to answer before you look?", "The attempt is what strengthens the memory. Looking first turns it back into reading."]],
    links: [{ to: "testing-effect", type: "completes" }, { to: "metacognition", type: "informs" }] });
  R("testing-effect", {
    evaluate: judge("A teacher starts every lesson with ten minutes of questions on last week's work. They never count towards a grade. Half the class likes it. The other half says that those ten minutes should go on something new.",
      "Should she keep doing it?",
      "Takes a side, and says what recalling old work does or doesn't add",
      "Gives the best point for the other half of the class",
      "Names a class, a topic or a time of year where your answer would change") });
  R("feedback", {
    explain: { q: "Explain to a friend why practice questions need an answer sheet, and when to look at it." },
    evaluate: judge("Two tutors mark practice papers. One hands back every right answer at once. The other gives only the score, and asks you to hunt for your own mistakes before she shows you the answers.",
      "Which tutor would you rather have?",
      "Picks one, and says what that kind of feedback does for the learner",
      "Gives the best point for the other tutor",
      "Says for whom, or for what kind of work, your choice would change") });
  L({ id: "Y1.10", n: 1, unit: "Y1.U2", title: "Testing yourself is studying", kind: "explain",
    can: "Turn reading into recalling, and check what you recalled.",
    concepts: ["testing-effect", "feedback"], main: "testing-effect", sittings: [2],
    prompt: { q: "Explain to a friend who rereads their notes why they should shut them instead, and what to do next." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "Ren closes the chapter with a happy sigh. \"Third time through. It's all in there now.\" Kurenai takes the book away and slides him a blank sheet of paper. \"Lovely. Write down what it said.\" Ren looks at the paper for quite a long time." },
        { vote: { q: "Two groups read the same page. One reads it again. The other shuts it and writes down what it can remember. Who knows more a week later?", options: ["The group that read it again", "The group that wrote it down", "There is nothing in it"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "A test isn't a thermometer" },
        { p: "A thermometer tells you how warm the room is. It doesn't warm it. We tend to think of tests in the same way: they measure what you know and leave it as it was. They don't." },
        { list: ["Pull something out of your memory, and it becomes easier to pull out next time.", "So every time you recall something, you are studying it.", "That is the testing effect. Doing it on purpose is called retrieval practice.", "\"Test\" here means any try at recalling. Nobody has to mark it."] },
        { h: "Are you pulling it out, or looking at it?" },
        { table: { head: ["What you do", "Where the answer is", "Turn it into recall"], rows: [["Read your notes again", "In front of you", "Shut them. Write down what you can."], ["Copy out a definition", "In front of you", "Cover it. Say it. Then look."], ["Flip a flashcard at once", "In front of you", "Say your answer, then flip."], ["Watch a worked solution", "In front of you", "Pause it. Do the next line yourself."]] } },
        { callout: { t: "Then open the book", body: "Recalling strengthens what you found. It can't tell you what you got wrong, or what you left out. For that you need feedback: look at the right answer after you have tried." } },
        { concepts: ["testing-effect", "feedback"] }
      ] },
      { t: "The case", blocks: [
        { h: "Read twice, or read and recall" },
        { p: "120 students read short passages about science. They read one passage twice. They read the other once, then wrote down everything they could remember. Nobody told them what they had missed." },
        { table: { head: ["The final test came", "Read it twice", "Read it, then recalled it"], rows: [["5 minutes later", "81%", "75%"], ["2 days later", "54%", "68%"], ["1 week later", "42%", "56%"]] } },
        { list: ["After five minutes, reading twice is ahead. That is why it feels as if it works.", "Two days later it has fallen behind, and it stays behind."] },
        { evidence: { tag: "robust", t: "Recalling beats rereading", body: "That table is from one well-known study. A review of many such experiments found a clear advantage for recalling over studying again. Another review, of more than 48,000 students, found that quizzes help in real classrooms too.", src: "Roediger & Karpicke 2006; reviews, Rowland 2014; Yang and others 2021" } },
        { evidence: { tag: "robust", t: "After a mistake, see the right answer", body: "258 people learned words in a language they didn't know. Seeing the right answer after a mistake made a big difference to what they knew a week later. After a right answer, it added little. A later study found one exception: it also helps when you were right but not sure. Reviews disagree about how much feedback adds overall.", src: "Pashler, Cepeda, Wixted & Rohrer 2005; Butler, Karpicke & Roediger 2008; reviews, Rowland 2014; Adesope and others 2017" } }
      ] },
      { t: "The pushback", blocks: [
        { h: "\"That's only learning by rote\"" },
        { p: "Reciting a list can be rote. But you can recall an argument, a method or a reason just as well." },
        { evidence: { tag: "debated", t: "How far does it reach?", body: "In one study, students who recalled a science text later did better than students who had drawn a map of its ideas with the text open, even on questions that asked them to join ideas up. A review of 122 experiments found that recalling helps with new questions too, on average. But it depends on the kind of question and on how well the practice went, and sometimes there was no gain.", src: "Karpicke & Blunt 2011; review, Pan & Rickard 2018" } },
        { h: "When reading is the better move" },
        { list: ["You don't understand it yet. You can't pull out what never went in.", "You can recall almost nothing and have no way to check. In studies where people recalled half or less and saw no answers, testing gave no advantage (Rowland 2014).", "You need it five minutes from now, and never again."] },
        { p: "So get it in first. Then shut the book." }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "Why does recalling a page help more, in the end, than reading it again?", options: ["Recalling it makes it easier to recall later", "Recalling it takes less effort than reading does", "Reading it again wipes out what you knew"], a: 0,
        why: ["Using the memory strengthens it. Reading leaves most of that work undone.", "It takes more effort. That is one reason people avoid it.", "Rereading does no harm. It just does less than it seems to."] },
      { q: "In the study of 120 students, on which test did reading twice come out ahead?", options: ["On the test a week later", "On the test two days later", "On the test minutes later"], a: 2,
        why: ["By then it was well behind: 42% against 56%.", "It had already lost its lead: 54% against 68%.", "Five minutes later it led, 81% against 75%. The lead was real, and it was gone within two days."] },
      { q: "Apply · Sana has twenty minutes. Her history test is next Friday. Which of these is retrieval practice?", options: ["Writing the notes out again, in two neat colours", "Listing the causes from memory, then checking", "Reading the notes aloud to her brother, twice"], a: 1, apply: true, concept: "testing-effect",
        why: ["The words go from the page to her pen. Her memory isn't asked for anything.", "Listing them from memory makes her find the causes herself. Then she sees what she missed.", "Aloud or not, the answers are in front of her the whole time."] },
      { q: "Apply · Omar answers twenty practice questions from memory. He never looks at the answers. What is he losing?", options: ["The chance to put his mistakes right", "Nothing, since effort is all that counts", "Everything he gained on the right ones"], a: 0, apply: true, concept: "feedback",
        why: ["He may go on believing his wrong answers. Seeing the right ones is what mends them.", "Effort helps with what he got right. It can't tell him what he got wrong.", "Those still gain from being recalled. It is the wrong ones that most need him to look."] },
      { q: "Apply · Bea opens a topic she has never been taught. She shuts the book at once and tries to recall it. Nothing comes. What should she do?", options: ["Keep trying, since effort alone builds it", "Give up on recalling this topic for good", "Read until it makes sense, then recall it"], a: 2, apply: true, concept: "testing-effect",
        why: ["There is nothing stored yet. A guess can help, but only if she then sees the answer.", "Recalling will work here. It is just too early for it.", "First it has to go in. After that, pulling it out is what keeps it there."] }
    ],
    stories: "Two apprentices learn the same map. One has looked at it every night. The other has drawn it from memory and been corrected. Take the map away, and your reader will know who should lead.",
    ref: "The testing effect: recalling something makes it last longer than reading it again. Shut the book, recall, then check. Feedback matters most after a mistake. If you don't understand it yet, read first.",
    dialogue: { id: "Y1.10", title: "The blank sheet of paper", start: "a",
      nodes: {
        a: q("ren", "sceptical", "If I could write it all down, I wouldn't need to study it! Isn't this the wrong way round?", [
          c("Trying to recall it is the studying.", ["trying", "recall", "studying"], "b1", "You told Ren that trying to recall is a way of studying."),
          c("You'd find out what's missing.", ["find", "missing", "gap"], "b2", "You told Ren that the blank page shows him the gaps."),
          c("Maybe. Reading does feel safer.", ["maybe", "safe", "reading"], "b1", "You had some sympathy: reading feels safer.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("kurenai", "curious", "He wrote down four ideas out of ten, and he feels terrible. After his third reading he felt wonderful. Which feeling would you trust?", [
          c("The terrible one. It's a real result.", ["terrible", "real", "result"], "c", "You trusted the result over the feeling."),
          c("The wonderful one. He did read it all.", ["wonderful", "did read", "all"], "c", "You trusted the good feeling, though the page held only four of the ten.")],
          c("", [], "c", "You weighed a good feeling against a bad result.")),
        b2: q("kurenai", "thinking", "Six of the ten ideas are missing. He has five minutes. What should he do with them?", [
          c("Look up those six, then try once more.", ["look", "six", "once more"], "c", "You sent him to the six gaps, and then back to recalling."),
          c("Read the whole chapter again.", ["whole", "chapter", "again"], "c", "You sent him back to the whole chapter, though only six ideas were missing.")],
          c("", [], "c", "You chose what to do about the gaps.")),
        c: q("ren", "thinking", "What if I write down something wrong? Won't I just teach myself the mistake?", [
          c("Not if you check it afterwards.", ["check", "afterwards", "not if"], "e1", "You said that checking takes the danger out of a mistake."),
          c("Yes, so only write what you're sure of.", ["yes", "only", "sure"], "e2", "You told him to write only what he is sure of."),
          c("You might, if nobody corrects you.", ["might", "nobody", "correct"], "e1", "You said that an uncorrected mistake could stay.")],
          c("", [], "e1", "You thought about what a mistake does.")),
        e1: end("kurenai", "pleased", "So: shut the book, say what you can, then open it and mend the gaps. Ren, that paper is still blank."),
        e2: end("kurenai", "thinking", "Then he would never learn which of the things he is sure of are wrong. A mistake you can see is one you can mend.")
      } }
  });

  /* ================= Y1.11 Spread it out ================= */
  C({ id: "spacing-effect", name: "The spacing effect", lesson: "Y1.11", gist: "The same study time lasts longer when it is spread over days.",
    keyPoints: ["Study spread over several days lasts longer than the same time in one block", "It needs more days, not more hours", "Getting something back after you have begun to forget it is part of what helps", "The longer you need to keep it, the longer the best gap", "Cramming can do well on a test very soon, and then it fades"],
    cards: [["What is the spacing effect?", "The same amount of study is remembered for longer when it is spread out over time than when it is done in one block."],
      ["The test moves from next week to next year. What happens to the best gap between study sessions?", "It gets longer: the longer you need to keep something, the longer the best gap."],
      ["When can cramming do as well as spacing, or better?", "When the test is very soon. What was crammed tends to fade quickly after that."]],
    confusables: ["interleaving"], links: [{ to: "forgetting-curve", type: "works against" }, { to: "testing-effect", type: "works well with" }, { to: "desirable-difficulty", type: "is one" }] });
  R("spacing-effect", {
    evaluate: judge("A maths course could teach quadratics in one solid fortnight. Or it could teach them in a week and come back to them three times later in the year. Teachers who tried the second way say that each return starts with groans: \"We've forgotten all of it!\"",
      "Which would you choose?",
      "Picks one, and says what it does for what the class remembers",
      "Gives the best point for the other plan",
      "Names a topic, a class or a deadline that would change your choice") });
  L({ id: "Y1.11", n: 2, unit: "Y1.U2", title: "Spread it out", kind: "explain",
    can: "Plan the same study time so that more of it lasts.",
    concepts: ["spacing-effect"], main: "spacing-effect", sittings: [2],
    prompt: { q: "Explain to a friend who always studies the night before why spreading the same hours out works better, and when it doesn't." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "Friday is the history test, and Ren has three hours to give it. He draws one big block on Thursday evening. \"There. Fresh in my mind.\" Kurenai rubs it out and draws three small ones: Saturday, Tuesday, Thursday. \"Same three hours,\" she says." },
        { vote: { q: "Both plans take three hours. Which leaves Ren knowing more a month after the test?", options: ["Three hours on Thursday", "One hour on each of three days", "It makes no difference: three hours is three hours"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "Same hours, more days" },
        { table: { head: ["", "Saturday", "Tuesday", "Thursday", "In all"], rows: [["Ren's plan", "–", "–", "3 hours", "3 hours"], ["Kurenai's plan", "1 hour", "1 hour", "1 hour", "3 hours"]] } },
        { list: ["Come back to something after a gap, and it lasts longer than if you had gone over it twice in a row.", "That is the spacing effect.", "You don't study for longer. You move the same time to more days."] },
        { h: "How can a gap help? You forget in it" },
        { list: ["Straight after learning, it is all still in your mind. Going over it again is easy, and does little.", "A few days later, some of it has slipped. Now you have to work to get it back.", "That work seems to be part of what makes it last. The full reason is still argued about."] },
        { h: "How long should the gap be?" },
        { list: ["The longer you need to remember it, the longer the gap.", "For a test next week, come back tomorrow.", "For an exam in the summer, come back tomorrow, then next week, then next month."] },
        { callout: { t: "Your flashcards already do this", body: "A card you get right in Review goes away, and the wait usually grows each time you know it. A card you miss comes back sooner. The aim is to show you each card just as it starts to slip." } },
        { concepts: ["spacing-effect"] }
      ] },
      { t: "The case", blocks: [
        { h: "Postmen at the keyboard" },
        { p: "The British Post Office had to teach postmen to type. In one study, 72 of them were put into four groups by chance, and each group had a different timetable. Here are the two extremes." },
        { table: { head: ["Practice each day", "Hours to learn the keyboard", "So the days it took"], rows: [["1 hour", "about 35", "about 35"], ["2 hours, twice", "about 50", "about 12"]] } },
        { list: ["An hour a day saved about 15 hours of practice.", "When they were asked later, the hour-a-day group was the least happy with its timetable. They had watched the others finish weeks sooner."] },
        { evidence: { tag: "robust", t: "Practice goes further when it is spread", body: "That is one study, of one skill. Reviews that cover hundreds of experiments find the same pattern, with words, facts and movements. How much it helps depends on the task.", src: "Baddeley & Longman 1978; reviews, Cepeda and others 2006; Donovan & Radosevich 1999" } },
        { evidence: { tag: "robust", t: "The best gap grows with the wait", body: "More than 1,350 people learned 32 odd facts, went over them again after a gap, and were tested up to a year later. A gap of some days beat no gap. The best one tried was 1 day when the test was a week away, and 3 weeks when it was almost a year away.", src: "Cepeda, Vul, Rohrer, Wixted & Pashler 2008" } }
      ] },
      { t: "The pushback", blocks: [
        { h: "\"Cramming works for me\"" },
        { p: "It may well, tomorrow morning. For a test that is very soon, one long block can do just as well. The trouble comes later, when you need it again and have to learn it again." },
        { evidence: { tag: "robust", t: "It doesn't feel better", body: "People learned hard words from flashcards on a screen. Spreading out each card's repeats worked better for 90% of them. Yet after the first session, 72% thought that taking the repeats close together had worked better.", src: "Kornell 2009" } },
        { h: "What spacing costs" },
        { list: ["Days. The postmen who practised for an hour a day needed about three times as many of them. You can't start on Thursday.", "A plan. Somebody has to remember to come back.", "A gap can be too long. In the study of odd facts, scores slowly fell again once the gap went past the best one."] },
        { p: "And if tonight is all you have, use tonight. Spacing is for the next test." }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "What does the spacing effect say?", options: ["Short sessions are easier to fit into a week", "The same study lasts longer when spread out", "You need more hours if you want it to last"], a: 1,
        why: ["That may be true, but it is about your diary, not your memory.", "Same time, more days, and more is left later.", "The hours can stay the same. It is where you put them that changes."] },
      { q: "You learn one thing for next week and another for next summer. How should the gaps compare?", options: ["Longer for the summer", "Longer for next week", "The same gap for both"], a: 0,
        why: ["The further away the day you need it, the longer the best gap.", "A long gap before a near test leaves no time to come back at all.", "In the study of odd facts, the best gap went from 1 day to 3 weeks as the test moved away."] },
      { q: "Apply · Lina has two hours to give to chemistry. The test is in ten days. Which plan should leave her with the most?", options: ["Two hours tonight, while it is still fresh", "Two hours on the evening before the test", "Half an hour on each of four days"], a: 2, apply: true, concept: "spacing-effect",
        why: ["Going over what is still fresh does little, and then ten days of forgetting follow.", "It may do for the test. Much of it will fade soon after.", "Four half hours is the same two hours, with time in between to begin to forget."] },
      { q: "Apply · Theo goes over twenty new words six times in a row. By the last round he gets them all right, with no effort. What should he conclude?", options: ["They are in his mind for now, and may not last", "They are learned, so he need not see them again", "He should do six more rounds before he stops"], a: 0, apply: true, concept: "spacing-effect",
        why: ["He has only seen them with no gap at all. Tomorrow will tell him more.", "Being easy after five rounds in a row says little about next week.", "With no gap, more rounds add little. The same time tomorrow would do more."] },
      { q: "Apply · The exam is tomorrow at nine. There is one topic Ren has never opened. What is the honest advice?", options: ["Leave it: cramming never does any good at all", "Cram it tonight, but expect it to fade", "Spread it out: start it after the exam"], a: 1, apply: true, concept: "spacing-effect",
        why: ["For a test this close, it can do some good. The cost comes later.", "Crammed tonight, it may still be there at nine. If he needs it in the summer, he will have to come back to it.", "Then he would have nothing tomorrow. Spacing needs days that he doesn't have."] }
    ],
    stories: "A swordmaster gives a pupil ten minutes a day and nothing more. The pupil thinks it is an insult. A year later a rival who trained for one brutal month comes back to fight.",
    ref: "The spacing effect: the same study lasts longer spread over days than in one block. The longer you need it, the longer the gap. Cramming can work for tomorrow, then fades. It costs days, so start early.",
    dialogue: { id: "Y1.11", title: "Three small blocks", start: "a",
      nodes: {
        a: q("ren", "amused", "By Tuesday I'll have forgotten half of Saturday. How is that a better plan?", [
          c("Getting it back is what makes it stick.", ["getting", "stick", "back"], "b1", "You told Ren that getting it back is what makes it stick."),
          c("It isn't. Saturday is wasted.", ["isnt", "wasted", "saturday"], "b2", "You agreed that Saturday would be wasted, though getting it back is what helps it last."),
          c("You'd forget it after Friday as well.", ["forget", "friday", "after"], "b2", "You pointed out that he'll forget it after Friday too.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("kurenai", "curious", "Suppose he opens his notes on Tuesday and nothing has slipped at all. What would you say about the gap?", [
          c("It could have been longer.", ["longer", "could"], "c", "You said that a gap with no forgetting could be longer."),
          c("It was perfect. He lost nothing.", ["perfect", "lost", "nothing"], "c", "You liked a gap in which nothing was lost. It could have been a longer one.")],
          c("", [], "c", "You judged the gap by what had slipped.")),
        b2: q("kurenai", "thinking", "Say he does it all on Thursday, and Friday goes well. When will he need this history again?", [
          c("In the summer exam, months from now.", ["summer", "exam", "months"], "c", "You looked ahead to the summer exam."),
          c("Perhaps never.", ["never", "perhaps"], "c", "You said that he may never need it again.")],
          c("", [], "c", "You asked when he will need it next.")),
        c: q("ren", "thinking", "All right. But there's a vocab test tomorrow, and there is no Saturday before tomorrow.", [
          c("Cram tonight, then come back next week.", ["cram", "tonight", "back"], "e1", "You let him cram, as long as he comes back to it."),
          c("Then skip it. Cramming is useless.", ["skip", "useless"], "e2", "You told him that cramming is useless."),
          c("Do two short goes with a break between.", ["two", "short", "break"], "e1", "You found him a small gap, even tonight.")],
          c("", [], "e1", "You helped him with the test he has tomorrow.")),
        e1: end("kurenai", "pleased", "Tonight gets him through tomorrow. The look next week is the one that keeps it. Ren, put it in the calendar before you shut the book."),
        e2: end("kurenai", "thinking", "Not much use for the summer. For nine o'clock tomorrow it may do quite well. Match the method to the day you need it.")
      } }
  });

  /* ================= Y1.12 Mix it up ================= */
  C({ id: "interleaving", name: "Interleaving", lesson: "Y1.12", gist: "Mixing kinds of question in one session, so that you have to tell them apart.",
    keyPoints: ["Interleaving mixes different kinds of question in one session", "Blocked practice does all of one kind, then all of the next", "Mixed practice makes you choose the method as well as use it", "It helps most with things that are easy to confuse", "It feels worse while you do it"],
    cards: [["What is interleaving?", "Mixing different kinds of question in one session, instead of doing all of one kind before the next."],
      ["What does mixed practice train that blocked practice leaves out?", "Working out which method a question needs, before you use it."],
      ["Spacing and interleaving: what is the difference?", "Spacing is about when you come back to something. Interleaving is about what you put next to it.", "distinction"],
      ["When does interleaving help most?", "When the things you mix are similar and easy to confuse."]],
    confusables: ["spacing-effect"], links: [{ to: "desirable-difficulty", type: "is one" }, { to: "spacing-effect", type: "brings some" }] });
  C({ id: "desirable-difficulty", name: "Desirable difficulty", lesson: "Y1.12", gist: "Something that slows you down now and helps the learning last.",
    keyPoints: ["Some difficulties slow you down today and help you remember later", "Recalling, spacing and mixing are the usual examples", "The effort has to go into the thing you are learning", "You have to be able to manage it, or it is only a difficulty"],
    cards: [["What is a desirable difficulty?", "A difficulty that makes practice harder now, and helps the learning last or carry over to new questions."],
      ["What two things make a difficulty a desirable one?", "The effort goes into the thing you are learning, and you know enough to manage it."],
      ["Name three desirable difficulties.", "Recalling instead of rereading, leaving gaps between sessions, and mixing kinds of question."]],
    links: [{ to: "testing-effect", type: "for example" }, { to: "fluency-illusion", type: "hidden by" }] });
  R("interleaving", {
    evaluate: judge("A guitar pupil has three new chord changes to learn. His teacher wants him to switch between all three from the first day. He would rather play each one until it is smooth before he starts the next.",
      "Whose plan is better for the first week?",
      "Picks one, and says what that order trains",
      "Gives the best point for the other plan",
      "Says when in his learning, or for what kind of skill, your answer would change") });
  R("desirable-difficulty", {
    explain: { q: "Explain to a friend why harder practice can be better practice, and why it isn't always." },
    evaluate: judge("A student's notes are such a mess that she can never find anything in them. \"Good,\" says her friend. \"Having to struggle for it will help you remember.\"",
      "Is the friend right?",
      "Gives a verdict, and says what the effort is going into",
      "Gives the best point for the opposite verdict",
      "Describes a change to the notes, or to how she uses them, that would alter your verdict") });
  L({ id: "Y1.12", n: 3, unit: "Y1.U2", title: "Mix it up", kind: "explain",
    can: "Mix what is easy to confuse, and tell a useful difficulty from a useless one.",
    concepts: ["interleaving", "desirable-difficulty"], main: "interleaving", sittings: [2],
    prompt: { q: "Explain to a friend why shuffled homework can teach more than tidy homework, and when shuffling won't help." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "Ren's homework is four questions on length, then four on gradient, then four on midpoints. He gets all twelve right, whistling. On Friday the test asks its questions in any order it likes. He reads the first one. The whistling stops. \"Which one is this?\"" },
        { vote: { q: "Why is Ren stuck?", options: ["He did too few questions of each kind", "He never had to choose the method", "He is nervous, and that is all"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "Same questions, another order" },
        { table: { head: ["", "The order", "What you practise"], rows: [["Blocked", "A A A · B B B · C C C", "Using a method you've just been shown"], ["Interleaved", "A B C · B C A · C A B", "Seeing which method it is, then using it"]] } },
        { p: "In a block, the heading at the top of the page does the choosing for you. In an exam there is no heading." },
        { h: "They look alike. They work differently" },
        { table: { head: ["The question", "The method", "The answer"], rows: [["Find the length of the line from (2, 1) to (8, 9).", "Pythagoras: √(6² + 8²)", "10"], ["Find the gradient of the line from (2, 1) to (8, 9).", "Rise over run: 8 ÷ 6", "4/3"]] } },
        { p: "Do ten of the first kind in a row, and by the third you have stopped reading the question. Mix the two, and you have to read every one." },
        { h: "Harder now, better later" },
        { list: ["Mixed practice is slower, and you get more wrong while you practise.", "A difficulty that slows you down now and helps the learning last is called a desirable difficulty.", "You have met two already: recalling instead of rereading, and leaving gaps."] },
        { callout: { t: "Two tests for \"desirable\"", body: "Does the effort go into the thing you are learning? And do you know enough to manage it? If either answer is no, it is only a difficulty." } },
        { concepts: ["interleaving", "desirable-difficulty"] }
      ] },
      { t: "The case", blocks: [
        { h: "Four strange solids" },
        { p: "Students learned to find the volume of four solids they had never met. Chance decided who practised them one kind at a time, and who practised them mixed." },
        { table: { head: ["", "One kind at a time", "Mixed"], rows: [["While they practised", "89% right", "60% right"], ["On a test a week later", "20% right", "63% right"]] } },
        { p: "Anyone watching the practice would have picked the wrong group. But that was only 18 students. So the idea was tried in schools." },
        { evidence: { tag: "robust", t: "Mixed maths worksheets", body: "54 classes of 12- and 13-year-olds did mixed or blocked maths worksheets in lessons over four months. Chance decided which. Then everybody did the same mixed review. A month later came a surprise test: 61% for the mixed classes, 38% for the others. Most of their teachers said that the mixed sheets took slightly longer.", src: "The four solids, Rohrer & Taylor 2007; the 54 classes, Rohrer, Dedrick, Hartwig & Cheung 2020" } },
        { evidence: { tag: "robust", t: "It works, and it doesn't feel like it", body: "120 students learned to recognise the styles of 12 painters, some painters mixed together and some one at a time. 78% of the students did better with the mixed ones. And 78% of the students said that one at a time had been just as good, or better.", src: "Kornell & Bjork 2008" } }
      ] },
      { t: "The pushback", blocks: [
        { h: "Where mixing doesn't help" },
        { evidence: { tag: "debated", t: "It depends what you mix", body: "A review of 59 studies found a clear gain for telling similar paintings apart, a smaller one for maths, and none that was certain for reading passages. With lists of words, one kind at a time did better. In another study, mixing flashcards from two unrelated subjects gave no reliable gain.", src: "Brunmair & Richter 2019; Hausman & Kornell 2014" } },
        { list: ["Mix things you might confuse: length with gradient, one tense with another.", "Hopping between history and chemistry isn't the same thing.", "Meet each method first. With the four solids, everybody was shown how to do a kind before practising it.", "Mixing also leaves gaps between questions of one kind. So part of its gain may be spacing."] },
        { h: "\"If it's hard, it must be working\"" },
        { evidence: { tag: "failed", t: "Hard-to-read print", body: "A 2011 study found that people remembered more when the print was hard to read. Three close repeats of it found no gain. A typeface was then designed to be hard to read, to help memory. People did find it harder, but in three experiments they remembered no more.", src: "Diemand-Yauman, Oppenheimer & Vaughan 2011; repeats, Rummer, Schweppe & Schwede 2016; the typeface, Taylor and others 2020" } },
        { p: "The effort went into making out the letters. It has to go into the ideas." }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "What is interleaving?", options: ["Splitting a single topic over several days", "Mixing kinds of question in one session", "Doing one kind until you find it easy"], a: 1,
        why: ["That is spacing. The two often come together, but they aren't the same.", "In a mix, such as A B C, B C A, you have to see which kind each one is.", "That is blocked practice, the thing it is compared with."] },
      { q: "Apply · You have an hour. Which pair is most worth mixing, question by question?", options: ["French verbs, and the dates of the Tudors", "Essay plans, and labelling a plant cell", "Questions on area, and on perimeter"], a: 2, apply: true, concept: "interleaving",
        why: ["Nobody mistakes a verb for a date, so there is nothing to learn to tell apart.", "They are too unlike to be confused. Changing over may be a rest, but that is another matter.", "Area and perimeter look alike and need different methods. Mixing makes you choose."] },
      { q: "Apply · Which of these is a desirable difficulty when you learn the steps of a proof?", options: ["Recalling the steps before you look at them", "Reading the steps while loud music is playing", "Reading the steps in very small, faint print"], a: 0, apply: true, concept: "desirable-difficulty",
        why: ["Recalling puts the effort into the steps, and those are what you want to keep.", "The effort goes into shutting out the music.", "The effort goes into making out the letters. That is the hard-to-read print mistake."] },
      { q: "Apply · Kai has never met simultaneous equations. His tutor starts him on a mixed exam paper covering ten topics. He can't begin a single question. Is this a desirable difficulty?", options: ["Yes: the harder it is, the better", "Yes: each failure teaches him a lot", "No: he can't yet manage any of it"], a: 2, apply: true, concept: "desirable-difficulty",
        why: ["Harder is only better when the effort leads somewhere.", "A mistake can teach you something once you can see what went wrong. He can't start.", "A difficulty only helps if you know enough to get somewhere with it. Teach him first, then mix."] },
      { q: "Apply · Mia gets 95% on homework that is all one kind, and 65% when three kinds are mixed. What should she make of it?", options: ["Mixing has damaged what she knew", "The one-kind score flattered her", "She should go back to one kind"], a: 1, apply: true, concept: "interleaving",
        why: ["She knows what she knew. The mixed set asks for something more.", "On the one-kind set, the heading told her which method to use. The mixed score is nearer to what an exam asks.", "It would feel better. It would also hide the very thing she needs to practise."] }
    ],
    stories: "A fencer beats every drill her master names aloud. In her first duel nobody names anything. Show the half second in which she waits to be told.",
    ref: "Interleaving: mix kinds of question that are easy to confuse, so that you practise choosing. Learn each one first. A desirable difficulty slows you down now and helps later, but only if the effort goes into the thing you're learning and you can manage it.",
    dialogue: { id: "Y1.12", title: "Six out of twelve", start: "a",
      nodes: {
        a: q("ren", "sceptical", "In order, I got eleven out of twelve. Shuffled, I got six. You've made me worse!", [
          c("You're practising how to choose now.", ["practising", "choose", "choosing"], "b1", "You told Ren that he is practising the choice as well."),
          c("The order was helping you before.", ["order", "helping", "before"], "b2", "You told Ren that the order had been helping him."),
          c("Then go back to one kind at a time.", ["go back", "one kind", "then"], "b1", "You let him go back to one kind at a time.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("kurenai", "curious", "What can he learn from a shuffled set that a tidy one would never show him?", [
          c("How the kinds differ.", ["kinds", "differ", "apart"], "c", "You said that shuffling shows how the kinds differ."),
          c("Nothing. The questions are the same.", ["nothing", "same", "questions"], "c", "You said that the same questions teach the same things. Shuffled, they also make him choose.")],
          c("", [], "c", "You looked for what shuffling adds.")),
        b2: q("kurenai", "thinking", "On Friday, will the paper tell him which chapter each question came from?", [
          c("No. He'll have to work it out.", ["no", "work", "out"], "c", "You said that he'll have to work out the method himself."),
          c("Some questions give you a hint.", ["some", "hint", "give"], "c", "You thought that some questions would give it away.")],
          c("", [], "c", "You compared the homework with the exam.")),
        c: q("ren", "amused", "Fine. Harder is better. Tonight I'll revise in the bath, in the dark, in Latin.", [
          c("Only if the effort goes into the maths.", ["effort", "maths", "only"], "e1", "You said that the effort has to go into the maths."),
          c("Good. Harder is always better.", ["good", "harder", "always"], "e2", "You agreed that harder is always better."),
          c("The dark won't teach you a thing.", ["dark", "teach", "thing"], "e1", "You told him that the dark teaches him nothing.")],
          c("", [], "e1", "You had a view on the bath.")),
        e1: end("kurenai", "pleased", "Mixed questions make him work at choosing. The dark only makes him work at seeing. Keep the first, Ren, and turn on the light."),
        e2: end("kurenai", "thinking", "Then the best textbook would be the one that nobody can read. Ask what the effort is going into.")
      } }
  });

  /* ================= Y1.13 Knowing what you know ================= */
  C({ id: "metacognition", name: "Metacognition", lesson: "Y1.13", gist: "Judging your own thinking and learning, and deciding what to do next.",
    keyPoints: ["Metacognition is thinking about your own thinking", "In study it means judging what you know, and choosing what to do about it", "You stop studying when you think you know it, so a bad judgement costs you", "Judge after a wait, with the answer out of sight", "Choose what to study next from the result, not from the feeling"],
    cards: [["What is metacognition?", "Thinking about your own thinking. In study: judging what you know, and deciding what to do next."],
      ["You want to know whether you'll remember something. When, and how, should you check?", "After a wait, with the answer out of sight, by trying to recall it."],
      ["Why does a wrong judgement of what you know do harm?", "It decides what you study. If you think you know it, you stop too soon."]],
    links: [{ to: "calibration", type: "aims at" }, { to: "fluency-illusion", type: "misled by" }, { to: "testing-effect", type: "informed by" }] });
  C({ id: "fluency-illusion", name: "The fluency illusion", lesson: "Y1.13", gist: "Taking \"this is easy to read\" to mean \"I know this\".",
    keyPoints: ["When something is easy to take in, it feels as if you know it", "The ease can come from the page, not from your memory", "Recognising an answer isn't the same as recalling it", "Shut the book and produce it to find out"],
    cards: [["What is the fluency illusion?", "Mistaking how easily something goes in for how well you know it."],
      ["Recognising and recalling: what is the difference?", "Recognising is knowing it when you see it. Recalling is producing it with nothing in front of you.", "distinction"],
      ["You follow a worked solution with no trouble. What has that shown?", "That you can follow it. Only doing one on your own shows whether you can do it."]],
    links: [{ to: "metacognition", type: "misleads" }, { to: "desirable-difficulty", type: "argues against" }] });
  R("metacognition", {
    evaluate: judge("Before he marks a practice paper, Sam writes down how sure he is of each answer. It adds ten minutes. His sister says that he should spend those ten minutes on more questions.",
      "Is Sam's habit worth the time?",
      "Takes a side, and says what he can or can't learn from his guesses",
      "Gives the best point for the other side",
      "Says when, or for whom, the answer would change") });
  R("fluency-illusion", {
    explain: { q: "Explain to a friend why notes that are easy to read can fool you about what you know." },
    evaluate: judge("A teacher explains everything so clearly that nobody ever has to ask a question. Her students love it. A colleague says, \"It's too smooth. They only think they've learned it.\"",
      "Is the colleague right to worry?",
      "Gives a verdict, and separates feeling that you've learned from having learned",
      "Gives the best point for the opposite verdict",
      "Says what evidence, or what change to the lessons, would settle it for you") });
  L({ id: "Y1.13", n: 4, unit: "Y1.U2", title: "Knowing what you know", kind: "explain",
    can: "Find out what you really know before the exam does.",
    concepts: ["metacognition", "fluency-illusion"], main: "metacognition", sittings: [2],
    prompt: { q: "Explain to a friend how to find out what they really know, and why the feeling of knowing isn't enough." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "\"Of course I know what a bicycle looks like. I ride one every day.\" Kurenai hands Ren a pencil. \"Draw it, then. The frame, the pedals and the chain.\" Ren draws two very confident wheels. Then the pencil slows down." },
        { vote: { q: "Before you try it: how well could you draw a bicycle that would work?", options: ["Well: I've seen thousands", "Roughly", "Badly"] } },
        { p: "Now try it, on any scrap of paper. Then check it against a photo or the real thing. Where did you go wrong?" }
      ] },
      { t: "The idea", blocks: [
        { h: "Two jobs at once" },
        { list: ["When you study, you do two things. You learn, and you judge how well you've learned.", "The second is metacognition: thinking about your own thinking.", "It decides everything else. You stop studying a thing when you think you know it."] },
        { h: "\"It feels easy, so I must know it\"" },
        { p: "A clear page is easy to read. So is a page you've read before. That ease feels just like knowing. But it may come from the page, and the page won't be there in the exam. This is the fluency illusion." },
        { table: { head: ["What you notice", "What you conclude", "What it may only mean"], rows: [["This page looks familiar", "I know this", "You've seen it before"], ["Every step made sense", "I could do that", "You can follow someone who can"], ["I said it straight after reading it", "It has gone in", "It hadn't left yet"]] } },
        { h: "A better gauge" },
        { list: ["Wait. A few minutes at least, and a day is better.", "Shut the book.", "Produce it: say it, write it, solve one.", "Check it.", "Choose what to study next from what you got wrong."] },
        { callout: { t: "You've met this in Foundation", body: "F2.1 asked whether your numbers matched your results, and called it calibration. This is the same question, asked about your own memory." } },
        { concepts: ["metacognition", "fluency-illusion"] }
      ] },
      { t: "The case", blocks: [
        { h: "Three ways the feeling goes wrong" },
        { evidence: { tag: "robust", t: "Large print feels easier to remember", body: "Students saw words in large and in small print, and said how likely they were to recall each one. They expected more of the large words. In one of the experiments they then recalled about 21% of each. A review of later studies found that large print does help, but only a tiny amount: far less than people expect.", src: "Rhodes & Castel 2008; review, Chang & Brainerd 2022" } },
        { evidence: { tag: "robust", t: "Wait before you judge", body: "People learned pairs of words, and judged how likely they were to recall the second word from the first. Judgements made at once were a poor guide. Judgements made after a delay, with only the first word in sight, were a much better one. One likely reason is that by then you have to try to recall it, and you see whether you can.", src: "Nelson & Dunlosky 1991; Dunlosky & Nelson 1992" } },
        { evidence: { tag: "robust", t: "Explaining it shows you the gap", body: "Graduate students rated how well they understood everyday things such as a zip and a flush toilet. Then they had to write out how each one works. Nearly all of them lowered their ratings. In a study of bicycles, many people put the chain or the frame where it couldn't work. Keen cyclists did much better, but a few of them slipped too.", src: "Rozenblit & Keil 2002; Lawson 2006" } },
        { h: "And it picks the wrong method" },
        { evidence: { tag: "robust", t: "Surer, and knew less", body: "In a second study by the team in Y1.10, some students read a passage over and over. Others read it, then kept recalling it. The readers were surer that they would remember it. A week later they recalled 40% of it, and the others recalled 61%.", src: "Roediger & Karpicke 2006" } }
      ] },
      { t: "The pushback", blocks: [
        { h: "\"But I do know what I know\"" },
        { list: ["Often you do. Things you know well do come easily, so ease is a real clue.", "It misleads you when the ease comes from somewhere else: the print, the clear teacher, the answer in front of you.", "A feeling you have after you've tried to recall is worth a lot more than one you have before."] },
        { h: "It can be too harsh as well" },
        { list: ["Spaced and mixed practice feel bad. You may come away sure that you know nothing.", "Don't trust that feeling either. Count what you got right."] },
        { h: "\"Checking takes time\"" },
        { p: "It does. So check a sample: a few questions from each topic, not all of it. That is enough to choose what comes next. And checking by recall isn't lost time, because it is studying too." }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "What does metacognition mean when you are studying?", options: ["Judging what you know, and acting on it", "Knowing more facts than other people do", "Thinking faster when the clock is running"], a: 0,
        why: ["Metacognition is what decides whether to go on, go back or stop.", "You can know a great deal and still judge badly which parts you know.", "Speed is a separate thing. This is about how well you see your own learning."] },
      { q: "Apply · Jo reads a model answer and nods at every line. \"I could have written that.\" What has she shown?", options: ["That she could write one just as good", "That she'll remember it until the exam", "That she can follow what it says"], a: 2, apply: true, concept: "fluency-illusion",
        why: ["Perhaps she could. She hasn't tried, so she doesn't know.", "It is clear while it is in front of her. That says little about next month.", "Following is a start. To see whether she can write one, she has to write one."] },
      { q: "Apply · Amir learned thirty words this morning. He wants to know which of them still need work. What is his best check?", options: ["Go down the list and tick those he recognises", "Cover the meanings tonight and say each one", "Rate every word now, while it's still fresh"], a: 1, apply: true, concept: "metacognition",
        why: ["He may recognise all thirty and be able to recall ten.", "By tonight there has been a wait, the meanings are hidden, and he has to produce them.", "Straight after learning, nearly everything feels known."] },
      { q: "Apply · A video explains gears so smoothly that Zoe gives her understanding 9 out of 10. What would best show whether the 9 is right?", options: ["Watching it again to see if it is still clear", "Explaining gears on her own, step by step", "Asking friends whether it was clear to them"], a: 1, apply: true, concept: "fluency-illusion",
        why: ["It will be. The video is doing the explaining, not Zoe.", "Without the video, she will find the step where her explanation stops.", "That would tell her about the video. She needs to know about herself."] },
      { q: "Apply · Priya has one evening left. On quick questions she gets 9 out of 10 on cells, 4 on enzymes and 8 on genes. All three count for the same marks. What should she do first?", options: ["Enzymes: that is where the gap is", "Cells: it feels good to get them right", "A third of the evening on each topic"], a: 0, apply: true, concept: "metacognition",
        why: ["She has a result, and she uses it to choose. That is the whole point of checking.", "It would feel good, and it would teach her very little.", "Fair to the topics, but not to her marks. She has more to gain on enzymes."] }
    ],
    stories: "A guide is sure of the path across the marsh. She has walked it behind her father a hundred times. Now let her go first, in fog, with someone she loves behind her.",
    ref: "Metacognition: judging what you know and choosing what to do next. The fluency illusion: easy to read feels like known. Wait, shut the book, produce it, check it. Then study what you got wrong.",
    dialogue: { id: "Y1.13", title: "Where the chain goes", start: "a",
      nodes: {
        a: q("ren", "surprised", "I ride the thing every day! How can I not know where the chain goes?", [
          c("You've never needed to know.", ["never", "needed"], "b1", "You told Ren that he had never needed to know."),
          c("Riding isn't the same as explaining.", ["riding", "same", "explain"], "b1", "You told Ren that riding and explaining are different."),
          c("You do know. You just can't draw.", ["do know", "draw", "just"], "b2", "You blamed the drawing.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("kurenai", "curious", "He felt sure, and the paper said otherwise. Where else might that happen to him this week?", [
          c("With notes he has read many times.", ["notes", "read", "times"], "c", "You thought of the notes he keeps rereading."),
          c("In a subject that feels easy.", ["subject", "feels", "easy"], "c", "You thought of the subjects that feel easy.")],
          c("", [], "c", "You looked for the same trap somewhere else.")),
        b2: q("kurenai", "thinking", "Then here is a test with no drawing in it. The chain runs from the pedals to which wheel?", [
          c("The back wheel.", ["back"], "c", "You said that it runs to the back wheel, and it does."),
          c("The front wheel, I think.", ["front", "think"], "c", "You said the front wheel. It runs to the back one, so the drawing wasn't to blame.")],
          c("", [], "c", "You tried the question without a pencil.")),
        c: q("ren", "serious", "So I can't trust the feeling that I know something. Then what can I trust?", [
          c("What you can do with the book shut.", ["book", "shut", "do"], "e1", "You told him to trust what he can do with the book shut."),
          c("How sure you are the next day.", ["sure", "next", "day"], "e2", "You told him to ask himself again the next day."),
          c("Nothing, really.", ["nothing", "really"], "e3", "You told him to trust nothing.")],
          c("", [], "e1", "You told him what you would trust.")),
        e1: end("kurenai", "pleased", "Wait a little, shut the book and see what comes out. Then let that choose what you study. Next: some things that everyone says about learning."),
        e2: end("kurenai", "pleased", "Better than asking at once. Better still if he tries to recall it first, and only then says how sure he is."),
        e3: end("kurenai", "thinking", "That goes too far. The feeling is a clue, but it often arrives too early. Try to recall it first, then ask how sure you are.")
      } }
  });
  M.spine();
})();
