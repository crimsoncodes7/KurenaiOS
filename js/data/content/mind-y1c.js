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
    keyPoints: ["Feedback shows you the right answer after you have tried", "It matters most when your answer was wrong", "Without it, a mistake can stay with you", "Try first, then look: the order matters"],
    cards: [["When you practise from memory, when does feedback help most?", "After a wrong answer, when it shows you what the right one was."],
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
        { evidence: { tag: "robust", t: "After a mistake, see the right answer", body: "258 people learned words in a language they didn't know. Seeing the right answer after a mistake made a big difference to what they knew a week later. After a right answer, feedback added little. Reviews disagree about how much feedback adds overall.", src: "Pashler, Cepeda, Wixted & Rohrer 2005" } }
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
        why: ["By then it was well behind: 42% against 56%.", "It had already lost its lead: 54% against 68%.", "81% against 75%. The lead was real, and it was gone within two days."] },
      { q: "Apply · Sana has twenty minutes. Her history test is next Friday. Which of these is retrieval practice?", options: ["Writing the notes out again, in two neat colours", "Listing the causes from memory, then checking", "Reading the notes aloud to her brother, twice"], a: 1, apply: true, concept: "testing-effect",
        why: ["The words go from the page to her pen. Her memory isn't asked for anything.", "She has to find the causes herself, and then she sees what she missed.", "Aloud or not, the answers are in front of her the whole time."] },
      { q: "Apply · Omar answers twenty practice questions from memory. He never looks at the answers. What is he losing?", options: ["The chance to put his mistakes right", "Nothing, since effort is all that counts", "Everything he gained on the right ones"], a: 0, apply: true, concept: "feedback",
        why: ["He may go on believing his wrong answers. Seeing the right ones is what mends them.", "Effort helps with what he got right. It can't tell him what he got wrong.", "Those still gain from being recalled. It is the wrong ones that need him to look."] },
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
          c("The wonderful one. He did read it all.", ["wonderful", "did read", "all"], "c", "You gave him credit for the reading.")],
          c("", [], "c", "You weighed a good feeling against a bad result.")),
        b2: q("kurenai", "thinking", "Six of the ten ideas are missing. He has five minutes. What should he do with them?", [
          c("Look up those six, then try once more.", ["look", "six", "once more"], "c", "You sent him to the six gaps, and then back to recalling."),
          c("Read the whole chapter again.", ["whole", "chapter", "again"], "c", "You sent him back to the whole chapter.")],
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
        { callout: { t: "Your flashcards already do this", body: "A card you get right in Review goes away, and the wait usually grows each time you know it. A card you miss comes back sooner. So it is meant to feel as if you had nearly forgotten." } },
        { concepts: ["spacing-effect"] }
      ] },
      { t: "The case", blocks: [
        { h: "Postmen at the keyboard" },
        { p: "The British Post Office had to teach postmen to type. In one study, 72 of them were put into four groups by chance, and each group had a different timetable. Here are the two extremes." },
        { table: { head: ["Practice each day", "Hours to learn the keyboard", "So the days it took"], rows: [["1 hour", "about 35", "about 35"], ["2 hours, twice", "about 50", "about 12"]] } },
        { list: ["An hour a day saved about 15 hours of practice.", "When everyone was asked later, the hour-a-day group was the least happy with its timetable. Slow and steady didn't feel fast."] },
        { evidence: { tag: "robust", t: "Practice goes further when it is spread", body: "That is one study, of one skill. The same pattern has turned up again and again, with words, facts and movements.", src: "Baddeley & Longman 1978" } },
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
      { q: "You learn one thing for next week and another for next summer. How should the gaps compare?", options: ["Longer for next summer", "Longer for next week", "The same for both"], a: 0,
        why: ["The further away the day you need it, the longer the best gap.", "A long gap before a near test leaves no time to come back at all.", "In the study of odd facts, the best gap went from 1 day to 3 weeks as the test moved away."] },
      { q: "Apply · Lina has two hours to give to chemistry. The test is in ten days. Which plan should leave her with the most?", options: ["Two hours tonight, while it is still fresh", "Two hours on the evening before the test", "Half an hour on each of four of the days"], a: 2, apply: true, concept: "spacing-effect",
        why: ["Going over what is still fresh does little, and then ten days of forgetting follow.", "It may do for the test. Much of it will fade soon after.", "Four half hours is the same two hours, with time in between to begin to forget."] },
      { q: "Apply · Theo goes over twenty new words six times in a row. By the last round he gets them all right, with no effort. What should he conclude?", options: ["They are in his mind for now, and may not last", "They are learned, so he need not see them again", "He should do six more rounds before he stops"], a: 0, apply: true, concept: "spacing-effect",
        why: ["He has only seen them with no gap at all. Tomorrow will tell him more.", "Being easy after five rounds in a row says little about next week.", "With no gap, more rounds add little. The same time tomorrow would do more."] },
      { q: "Apply · The exam is tomorrow at nine. There is one topic Ren has never opened. What is the honest advice?", options: ["Leave it: cramming never does any good at all", "Cram it tonight, but expect it to fade", "Spread it out: start it after the exam"], a: 1, apply: true, concept: "spacing-effect",
        why: ["For a test this close, it can do some good. The cost comes later.", "It may still be there at nine. If he needs it in the summer, he will have to come back to it.", "Then he would have nothing tomorrow. Spacing needs days that he doesn't have."] }
    ],
    stories: "A swordmaster gives a pupil ten minutes a day and nothing more. The pupil thinks it is an insult. A year later a rival who trained for one brutal month comes back to fight.",
    ref: "The spacing effect: the same study lasts longer spread over days than in one block. The longer you need it, the longer the gap. Cramming can work for tomorrow, then fades. It costs days, so start early.",
    dialogue: { id: "Y1.11", title: "Three small blocks", start: "a",
      nodes: {
        a: q("ren", "amused", "By Tuesday I'll have forgotten half of Saturday. How is that a better plan?", [
          c("Getting it back is what makes it stick.", ["getting", "stick", "back"], "b1", "You told Ren that getting it back is what makes it stick."),
          c("It isn't. Saturday is wasted.", ["isnt", "wasted", "saturday"], "b2", "You agreed that Saturday would be wasted."),
          c("You'd forget it after Friday as well.", ["forget", "friday", "after"], "b2", "You pointed out that he'll forget it after Friday too.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("kurenai", "curious", "Suppose he opens his notes on Tuesday and nothing has slipped at all. What would you say about the gap?", [
          c("It could have been longer.", ["longer", "could"], "c", "You said that a gap with no forgetting could be longer."),
          c("It was perfect. He lost nothing.", ["perfect", "lost", "nothing"], "c", "You liked a gap in which nothing was lost.")],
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
  M.spine();
})();
