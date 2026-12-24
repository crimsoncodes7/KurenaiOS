/* Kurenai OS — data/content/mind-x3.js
   Mind · Crossings · X3, Happiness: X3.1 to X3.6 (docs/mind-plan.md §2.1). AUTHORED and original, on F2's
   shape (js/data/content/mind-f2.js lists the page blocks). A crossing: every lesson keeps both sides in
   view, Aristotle (P1) and the psychology (Y1). Aristotle is quoted only in W. D. Ross's translation, by
   book and chapter; everyone later is in our own words with a name and a year. A finding carries its
   evidence tag (invariant 141); a philosopher's view never does. The people, the town and the surveys
   without a source are invented. */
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

  /* ================= X3.1 What do you mean by happy? ================= */
  C({ id: "subjective-wellbeing", name: "Subjective well-being", lesson: "X3.1", gist: "How well your life is going as you feel it and judge it yourself.",
    keyPoints: ["Subjective well-being is how your life goes as you see it yourself", "One part is feeling: more pleasant feelings than unpleasant ones", "The other part is life satisfaction: your judgement of your life as a whole", "The two parts can come apart", "It isn't eudaimonia, which is living well and not only seeming to"],
    cards: [["What is subjective well-being made of?", "How you feel (more pleasant feelings than unpleasant ones), and how you judge your life as a whole."],
      ["Subjective well-being and eudaimonia: what is the difference?", "Subjective well-being is how your life feels and looks to you. Eudaimonia is living and acting well, and you can be wrong about it.", "distinction"],
      ["How do researchers measure how people feel from day to day?", "They ask at random moments, \"How do you feel now?\", or ask how people felt yesterday."]],
    confusables: ["life-satisfaction"], links: [{ to: "life-satisfaction", type: "includes" }, { to: "eudaimonia", type: "is not the same as" }] });
  C({ id: "life-satisfaction", name: "Life satisfaction", lesson: "X3.1", gist: "Your own judgement of how your life is going, taken as a whole.",
    keyPoints: ["Life satisfaction is a judgement about your life as a whole", "You make it by your own standards, not somebody else's", "It is measured by asking, often with a score from 0 to 10", "It can be high when your days are hard, and low when they are pleasant"],
    cards: [["What is life satisfaction?", "Your own judgement of how your life is going, taken as a whole."],
      ["How does the \"ladder\" question measure life satisfaction?", "Step 10 is the best possible life for you, and step 0 is the worst. You say which step you are on."],
      ["Feeling happy and life satisfaction: what is the difference?", "Feeling happy is a state that comes and goes. Life satisfaction is a judgement about your whole life.", "distinction"]],
    confusables: ["subjective-wellbeing"], links: [{ to: "subjective-wellbeing", type: "is one part of" }, { to: "eudaimonia", type: "may miss" }] });
  R("subjective-wellbeing", {
    evaluate: judge("A head teacher wants one number for how happy her school is. She will add up \"How did you feel yesterday?\" and \"How is your life going?\" \"One number is easy to act on,\" she says.",
      "Should she put the two answers together into one score?",
      "Takes a side, and says what one number shows, or what it hides",
      "Gives the best reason that someone would have for the other choice",
      "Names a school, or a use for the number, where your answer would change") });
  R("life-satisfaction", {
    explain: { q: "Explain to a friend what life satisfaction is, and how someone can have it on a bad day." },
    evaluate: judge("Abe says that his life is a 9. He has few friends left, he has given up painting, and he rarely goes out. \"It's my life, and I say it's a 9,\" he says. His sister isn't so sure.",
      "Does Abe's 9 settle how well his life is going?",
      "Takes a side, and says why his own judgement is, or isn't, the last word",
      "Says fairly what Abe, or his sister, would answer to you",
      "Says what you could learn about Abe that would change your mind") });
  L({ id: "X3.1", n: 1, unit: "X3", title: "What do you mean by happy?", kind: "explain",
    can: "Tell three things that people call happiness apart, and say how each one is measured.",
    concepts: ["subjective-wellbeing", "life-satisfaction"], main: "subjective-wellbeing", sittings: [2],
    prompt: { q: "Explain to a friend what psychologists mean by subjective well-being, and what Aristotle would say is missing from it." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "A survey has come round at school. \"How happy are you, from 0 to 10?\" Ren writes a 4 and looks at it. He crosses it out and writes an 8. Then he crosses that out as well. \"What changed?\" says Kurenai. \"Nothing,\" says Ren. \"I keep answering a different question.\"" },
        { vote: { q: "What does \"How happy are you?\" ask about?", options: ["How you feel right now", "How your life is going, all in all", "Whether you're living well", "It could be any of these"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "One word, three questions" },
        { table: { head: ["", "The question", "How it is measured"], rows: [
          ["Feeling", "How do you feel, from hour to hour?", "Ask at random moments, or ask about yesterday"],
          ["Life satisfaction", "How is your life going, all in all?", "Ask for one score for the whole of it"],
          ["Eudaimonia", "Are you living and acting well?", "No agreed test. Some surveys ask if what you do feels worthwhile"]] } },
        { p: "Psychologists put the first two together and call them subjective well-being. \"Subjective\" doesn't mean \"made up\". It means that you are the one who reports it." },
        { fork: { from: "Subjective well-being", to: ["How you feel: more pleasant feelings than unpleasant ones", "How you judge it: life satisfaction"], caption: "Both halves are your own report. Eudaimonia is a different question." } },
        { h: "Two ways to ask about a whole life" },
        { list: ["The ladder. Step 10 is the best possible life for you, and step 0 is the worst. Which step are you on?", "Five statements about your life. You say how far you agree with each, from 1 to 7. Your total falls between 5 and 35 (Diener and colleagues 1985)."] },
        { callout: { t: "Where Aristotle stands", body: "For him, eudaimonia is something you do over a whole life. You can feel fine, score your life a 9, and still be missing it." } },
        { concepts: ["subjective-wellbeing", "life-satisfaction"] }
      ] },
      { t: "The case", blocks: [
        { h: "Three people, one survey" },
        { table: { head: ["Who", "Most days", "\"My life as a whole?\""], rows: [
          ["Priya, training as a nurse", "Tired, and often worried", "\"8. This is just what I want to be doing.\""],
          ["Colm, on a very long holiday", "Cheerful", "\"4. I'm putting my life off.\""],
          ["Dita, who thinks that everyone admires her work", "Cheerful", "\"9. I couldn't ask for more.\""]] } },
        { list: ["Priya and Colm show the two halves coming apart. Hard days, good life. Good days, stalled life.", "Dita has both halves. There is one thing that she doesn't know. Her friends laugh at the work, and nobody has told her.", "Nothing in her score is a lie. Aristotle would still say that something in her life isn't going well."] },
        { h: "Can you trust the answers?" },
        { evidence: { tag: "robust", t: "People don't answer at random", body: "People who say that they are happy are also rated as happier by their friends, on average, and they smile more. The match is real, and it is far from perfect.", src: "Pavot 2008, a review" } },
        { evidence: { tag: "failed", t: "\"A sunny day makes your whole life look better\"", body: "In 1983, 84 people were asked about their lives. Those asked on sunny days gave much higher scores than those asked on rainy ones. It became a famous reason not to trust these surveys. Nine new tests, with more people, asked if a passing mood changes how you judge your life. Most found nothing clear, and the rest found much less than before. The weather made almost no difference.", src: "Schwarz & Clore 1983; Yap and colleagues 2017" } },
        { h: "What a careful survey does" },
        { p: "The UK's Office for National Statistics doesn't ask \"How happy are you?\" and stop. It asks four questions, each from 0 to 10: how satisfied you are with your life, how worthwhile the things you do feel, how happy you felt yesterday, and how anxious. It says that the four shouldn't be added into one score." }
      ] },
      { t: "The pushback", blocks: [
        { h: "Is it really more than one thing?" },
        { evidence: { tag: "debated", t: "Feeling good and living well, on paper", body: "People from many countries filled in two questionnaires. One was about feeling good and being satisfied. The other was about purpose, growth and good relationships. Once slips in the measuring were allowed for, the two went together almost perfectly: 0.96, where 1 is a perfect match. The authors say that there is one thing here, and not two. Other teams still find two that are closely related.", src: "Disabato, Goodman, Kashdan, Short & Jarden 2016" } },
        { list: ["If they are right, the third row of our table adds little to a survey.", "Aristotle has an answer. Both questionnaires ask you. Neither one looks at how you live.", "So the result may show that people who like their lives also call them worthwhile. Whether they are right is a further question."] },
        { also: { ref: "maths:S2.2", t: "Maths measures how closely two things go together." } },
        { h: "The best case for just asking you" },
        { list: ["You are the one who has to live your life. Nobody else feels it from the inside.", "Someone who says \"You're not really happy\" may only want you to live their way.", "Feelings and satisfaction can be counted. That lets you find out what helps, and be shown to be wrong."] },
        { h: "The best case for asking more" },
        { list: ["People get used to little, and may score a poor life well. You'll meet that worry in the next lesson.", "Dita would want to know. If she found out, she wouldn't say that her 9 had been the whole truth."] },
        { callout: { t: "For the rest of this unit", body: "When you read \"X makes you happier\", stop at the last word. Ask which of the three was measured. Half of the quarrels about happiness end there." } }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "What is subjective well-being made of?", options: ["Your feelings, added up over one whole day", "Your feelings, and how you judge your life", "How well you live, as a wise friend would see it"], a: 1,
        why: ["That is only half of it, and only for one day. It leaves out what you make of your life as a whole.", "Both halves are your own report: how it feels, and how you think it is going.", "That is closer to eudaimonia. \"Subjective\" means that the report comes from you."] },
      { q: "Apply · Zeke's phone buzzes at random moments, and each time he scores how he feels. After a month he has a hundred scores. What do they tell him about?", options: ["One of the two parts of his subjective well-being", "His life satisfaction, measured a hundred times over", "Whether he is living well, in Aristotle's sense of it"], a: 0, apply: true, concept: "subjective-wellbeing",
        why: ["They show how he feels, hour by hour. What he makes of his life as a whole is the other part.", "He never judged his life. He only said how he felt when the phone buzzed.", "Somebody can feel fine all month and be living badly. Aristotle would look at what Zeke does."] },
      { q: "Apply · \"How happy did you feel yesterday?\" Ashby's average is 7, and Bramley's is 6. \"So we live better lives here,\" says the mayor of Ashby. What has gone wrong?", options: ["Nothing: a higher score means that they live better lives", "Averages can't ever be compared between two towns", "He went from how people felt to how well they live"], a: 2, apply: true, concept: "subjective-wellbeing",
        why: ["It means that they felt a bit better yesterday. That is one part of one kind of happiness.", "They can, if people were asked in the same way. The trouble is what he thinks the number is about.", "The question was about one day's feelings. Whole lives, and living well, are other questions."] },
      { q: "Apply · Priya is worn out most evenings. Asked about her life as a whole, she says 8 out of 10, and means it. What is the best way to read that?", options: ["Her days are hard, and she judges her life good", "She can't really be satisfied if she is worn out so often", "Her 8 is an average of her good and bad evenings"], a: 0, apply: true, concept: "life-satisfaction",
        why: ["The two parts have come apart. That is common when hard days are for something that you care about.", "She can. Life satisfaction is a judgement about the whole, and tired evenings needn't decide it.", "She didn't add up her evenings. If she had, the score would be lower. She judged her life."] },
      { q: "Apply · You want to know about people's life satisfaction. Which question should you ask?", options: ["\"How many times did you laugh yesterday?\"", "\"Taking it all in, how is your life going?\"", "\"Would your oldest friend call you a good person?\""], a: 1, apply: true, concept: "life-satisfaction",
        why: ["That is about one day's feelings. Someone can laugh a lot and think that their life has stalled.", "It asks for their own judgement of the whole. That is what life satisfaction means.", "That asks for a friend's view of their character. Aristotle would like it, but it isn't satisfaction."] }
    ],
    stories: "Give someone a high score and a wrong life, or a hard life that they wouldn't swap. Let another character ask, \"But are you happy?\" Each of them can hear a different question, and nobody has to lie.",
    ref: "Three questions hide in \"happy\". How do you feel? How do you judge your life? Are you living well? The first two make up subjective well-being, and we find out by asking you. The third is eudaimonia, and there you could be wrong. When you read a claim about happiness, ask which was measured.",
    dialogue: { id: "X3.1", title: "Four or eight?", start: "a",
      nodes: {
        a: q("ren", "thinking", "I wrote 4, then 8. I got soaked today, and lost my good pen. But I like my life. Which one do I hand in?", [
          c("The 8. They want your life, not your day.", ["8", "life", "eight"], "b1", "You told Ren to hand in the 8, for his life."),
          c("The 4. It's how you feel.", ["4", "feel", "four"], "b2", "You told Ren to hand in the 4, for how he feels."),
          c("Ask them which one they mean.", ["ask", "which", "mean"], "b3", "You sent Ren back to ask what the survey means.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("kurenai", "curious", "Then what do we do with the wet shoes and the pen? Did they not happen?", [
          c("They're one bad day in a good life.", ["one", "bad day"], "c", "You weighed one bad day against a good life."),
          c("Count them, but in a separate score.", ["count", "separate"], "c", "You wanted a separate score for the day."),
          c("Feelings pass. They don't matter much.", ["pass", "matter", "much"], "b4", "You said that feelings pass and don't matter much.")],
          c("", [], "c", "You found a place for the bad day.")),
        b2: q("kurenai", "curious", "And if they ask tomorrow, when he's dry and has his pen back?", [
          c("Then he's happier. That's honest.", ["happier", "honest"], "c", "You were content for the answer to move with the day."),
          c("Then the 4 was only about today.", ["only", "today"], "c", "You saw that the 4 was only about today."),
          c("Ask him every day, and take them all.", ["every", "take", "all"], "c", "You wanted many days instead of one.")],
          c("", [], "c", "You looked at what tomorrow's answer would show.")),
        b3: q("ren", "amused", "I did! They said, \"Just whatever happy means to you.\" That's no help at all.", [
          c("Then give them two answers.", ["two", "answers", "give"], "c", "You had Ren give two answers."),
          c("Then the survey can't tell them much.", ["survey", "tell", "much"], "c", "You doubted that such a survey tells anyone much."),
          c("Then pick your life as a whole.", ["pick", "whole", "life"], "c", "You picked life as a whole.")],
          c("", [], "c", "You worked out what to do with a vague question.")),
        b4: q("ren", "sceptical", "Don't matter? Suppose that every day felt like today, for ten years. Would you still give my life an 8?", [
          c("No. Enough bad days change the life.", ["no", "enough", "change"], "c", "You let enough bad days count against the whole."),
          c("Maybe, if you were doing what you love.", ["maybe", "doing", "love"], "c", "You said that hard days could still make a good life.")],
          c("", [], "c", "You said how far feelings count.")),
        c: q("kurenai", "thinking", "Now suppose that both scores are 10. He feels wonderful and he loves his life. Is there anything left to ask?", [
          c("Yes: whether he's living well.", ["yes", "living well"], "e1", "You kept Aristotle's question open."),
          c("No. If he's content, leave him be.", ["no", "content", "leave"], "e2", "You said that there was nothing left to ask."),
          c("Yes: whether what he believes is true.", ["believes", "true"], "e3", "You asked whether his happiness rests on something true.")],
          c("", [], "e1", "You answered Kurenai in your own words.")),
        e1: end("kurenai", "pleased", "Then you have all three questions now: how it feels, how he judges it, and how he lives. Most arguments about happiness use only one."),
        e2: end("ren", "conceding", "Good, I'd like to be left be! But if my friends saw me wasting it, I think I'd want them to say so. Once."),
        e3: end("kurenai", "thinking", "Hold on to that one. In two lessons somebody will offer you a machine that gives you two perfect tens, and nothing true.")
      } }
  });

  M.spine();
})();
