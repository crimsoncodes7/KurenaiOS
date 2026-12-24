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
        { evidence: { tag: "robust", t: "People don't answer at random", body: "People who say that they are happy are also rated as happier by their friends, on average, and they smile more. The match is real, and it is far from perfect.", src: "Kahneman & Krueger 2006, a review" } },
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

  /* ================= X3.2 Do we get used to everything? ================= */
  C({ id: "hedonic-adaptation", name: "Hedonic adaptation", lesson: "X3.2", gist: "A feeling fades while the thing that caused it stays the same.",
    keyPoints: ["Hedonic adaptation is a feeling fading while its cause stays the same", "It works on good things and on bad ones", "People get used to some changes far more than to others", "Losing a job, or becoming disabled, often leaves a mark that lasts for years", "It is about feelings, so it doesn't show whether a life is going well"],
    cards: [["What is hedonic adaptation?", "A feeling, good or bad, fades while the thing that caused it stays the same."],
      ["Do people get used to everything?", "No. Much of the lift of a wedding seems to fade. After losing a job, or after a long-term disability, people on average come only part of the way back."],
      ["What did the famous 1978 study of lottery winners not show?", "That everyone returns to where they began. It asked people once, with no \"before\", and those paralysed in accidents were less happy than the others."]],
    confusables: ["set-point"], links: [{ to: "set-point", type: "leads back to" }, { to: "life-satisfaction", type: "can move" }, { to: "eudaimonia", type: "doesn't measure" }] });
  C({ id: "set-point", name: "Set point", lesson: "X3.2", gist: "The level of well-being that a person tends to drift back to.",
    keyPoints: ["A set point is the level of well-being that you tend to drift back to", "It differs from one person to the next", "For most people it is on the happy side of the middle", "It can move: some events shift it for years"],
    cards: [["What is a set point for happiness?", "The level of well-being that a person tends to drift back to after good or bad events."],
      ["Hedonic adaptation and set point: what is the difference?", "Adaptation is the fading of a feeling. The set point is the level that you drift back to.", "distinction"],
      ["\"About a third of the differences in well-being go with genes.\" What does that not mean?", "That a third of your own happiness is fixed. The figure is about why people differ from one another."]],
    confusables: ["hedonic-adaptation"], links: [{ to: "hedonic-adaptation", type: "is where it ends" }, { to: "subjective-wellbeing", type: "is a level of" }] });
  R("hedonic-adaptation", {
    evaluate: judge("Uma has saved for a year. She could buy a better phone, or go away for a week with two old friends. \"You'll get used to the phone,\" says her brother. \"The week will be over in a week,\" she says.",
      "Is \"you'll get used to it\" a good reason not to buy the phone?",
      "Takes a side, and uses what fades and what doesn't to back it up",
      "Gives the other one's best point its due",
      "Names something about Uma, or about the phone, that would change your answer") });
  R("set-point", {
    explain: { q: "Explain to a friend what a happiness set point is, and why it isn't a fixed score." },
    evaluate: judge("\"I've always been a 6,\" says Gil. \"Good year, bad year, I end up at 6. So there's no point in changing jobs.\" He dreads most Mondays.",
      "Is Gil's set point a good reason to stay where he is?",
      "Takes a side, and says what a set point does, or doesn't, tell him about the future",
      "Says what is right in the other answer",
      "Says what you would ask Gil, and which reply would change your mind") });
  L({ id: "X3.2", n: 2, unit: "X3", title: "Do we get used to everything?", kind: "explain",
    can: "Say what people get used to and what they don't, and spot a famous study being told wrongly.",
    concepts: ["hedonic-adaptation", "set-point"], main: "hedonic-adaptation", sittings: [2],
    prompt: { q: "\"People get used to everything in the end.\" Explain to Ren what is right in that, and what is wrong." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "Six weeks ago Ren got a drawing tablet. He had wanted it for a year. He carried it from room to room, and he said good night to it. Today Kurenai lifts a plate of toast and finds it underneath. \"I still like it,\" says Ren. \"I just stopped noticing.\"" },
        { vote: { q: "Do people get used to everything in the end?", options: ["Yes, good or bad", "The good things, but not the bad ones", "Some things far more than others", "It depends on the person"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "The feeling fades and the thing stays" },
        { p: "Nothing happened to the tablet. What changed is Ren's response to it. That is hedonic adaptation: a feeling fades while its cause stays the same. \"Hedonic\" just means \"to do with pleasure and pain\"." },
        { list: ["It works on good things: the new room, the new phone, the pay rise.", "It works on bad things too: the noisy road, the lost match.", "It is useful. If every thrill and every worry stayed at full strength, you would notice nothing new."] },
        { h: "Where do you drift back to?" },
        { p: "Some researchers think that each of us has a set point: a level of well-being that we tend to return to. Picture a boat on a rope. Waves push it about, and the rope brings it back." },
        { table: { head: ["People once said", "Later work says"], rows: [
          ["Everybody drifts back to neutral", "Most people's usual level is on the happy side"],
          ["The level is much the same for all", "It differs from one person to the next"],
          ["The rope never moves", "Some events move it, and it can stay moved"]] } },
        { note: "Those corrections come from Ed Diener, Richard Lucas and Christie Scollon (2006). Diener had helped to build the older picture himself." },
        { evidence: { tag: "robust", t: "Genes matter, and don't decide", body: "Twin studies compare identical twins with other twins. Put together, they say that about 36% of the differences between people in well-being go with differences in their genes. That is about why people differ. It doesn't say that 36% of your own happiness is fixed.", src: "Bartels 2015, twin and family studies added up, 55,974 people" } },
        { concepts: ["hedonic-adaptation", "set-point"] }
      ] },
      { t: "The case", blocks: [
        { h: "The lottery study that everyone quotes" },
        { p: "In 1978 three researchers asked three groups how happy they were. You will hear it told like this: \"Lottery winners and people paralysed in accidents end up just as happy as each other.\" Here are the scores, out of 5." },
        { table: { head: ["Who was asked", "How many", "Happiness now"], rows: [
          ["People who had won a lottery", "22", "4.00"],
          ["People who hadn't won", "22", "3.82"],
          ["People paralysed in an accident", "29", "2.96"]] } },
        { list: ["The winners were hardly ahead. The gap is small enough to be chance.", "The third group was lower, by more than chance would explain. They were still on the happy side of the middle.", "So the story is half right. The half that people love to repeat isn't what the numbers say."] },
        { evidence: { tag: "debated", t: "Winners and accidents, 1978", body: "It was small, and it asked people once. Nobody knows how happy they had been before. A study like that can't show anyone \"going back\" to anything.", src: "Brickman, Coates & Janoff-Bulman 1978" } },
        { h: "Better: follow the same people for years" },
        { evidence: { tag: "debated", t: "Marriage: much of the way back, on average", body: "More than 24,000 people in Germany were asked about their lives over 15 years. Satisfaction rose around a wedding and then, on average, drifted back towards where it had been. The average hides a lot. Some people stayed far above their old level, and some fell below it. A British study found a full return. Later ones allowed for how satisfaction changes with age anyway, and found that some of the gain lasts.", src: "Lucas, Clark, Georgellis & Diener 2003; Clark & Georgellis 2013; Anusic, Yap & Lucas 2014; Grover & Helliwell 2019" } },
        { evidence: { tag: "debated", t: "Losing a job: only part of the way", body: "In the same German study, people who lost their job became much less satisfied. They then moved back up, but on average not all the way, even after they had found work again. A British study also found no full return. But its two authors had worked on the German one, so other teams need to check how much is lost, and for how long.", src: "Lucas, Clark, Georgellis & Diener 2004; Clark & Georgellis 2013" } },
        { evidence: { tag: "debated", t: "Long-term disability: part of the way, or hardly at all", body: "679 people were followed for about seven years before and seven years after a disability began. On average, satisfaction fell by a moderate to a large amount, and it recovered little. A British study found that people won back about 30% to 50% of what they had lost. Both agree that the return is not complete. And an average isn't a verdict on anyone's life.", src: "Lucas 2007, the first of two studies; Oswald & Powdthavee 2008" } },
        { evidence: { tag: "debated", t: "The lottery again, with far more people", body: "3,362 Swedish lottery players were asked between 5 and 22 years after a draw. Those who had won more were more satisfied with their lives, and there was no sign of it fading. The gain was small. For how happy they felt, it was smaller still. The study was planned in advance and it is a strong one, but it is one study in one country.", src: "Lindqvist, Östling & Cesarini 2020" } }
      ] },
      { t: "The pushback", blocks: [
        { h: "So is happiness a treadmill?" },
        { list: ["The best case for it: you run and run, and the next phone leaves you where you were. In the first studies of marriage, the average looked much like that.", "The best case against: work, health and money can move people for years. A treadmill doesn't do that.", "Both sides can agree on this much. \"You'll get used to it\" is a guess about one thing, and not a law about everything."] },
        { h: "What would Aristotle say?" },
        { p: "He isn't surprised that feelings come and go. That is just why he doesn't build a good life out of them. If we judged it by each turn of luck, he says, we would be:" },
        { callout: { t: "Nicomachean Ethics I.10, trans. W. D. Ross", body: "\"…making the happy man out to be chameleon and insecurely based.\" What holds steady is what you do. Ren's delight in the tablet has faded. His drawing hasn't." } },
        { list: ["It is a real answer. If the good is in the doing, a faded thrill is no loss.", "A psychologist can reply that feelings matter too. Someone who does everything well and feels wretched is missing something, and Aristotle agrees that a good life is pleasant (I.8)."] },
        { h: "Getting used to it isn't the same as being all right" },
        { p: "This is the sharpest worry of all. People who have long had little may learn to expect little. Then they tell a survey that they are satisfied." },
        { list: ["The economist and philosopher Amartya Sen has pressed this point since the 1980s. If you only count satisfaction, he argues, you can miss how badly somebody has been treated.", "So \"they've got used to it\" is never by itself a reason to leave someone in a bad place.", "The other side: be careful before you tell people that their contentment isn't real. They may know something that you don't."] },
        { callout: { t: "Three questions for any claim about getting used to things", body: "Used to what? Compared with when? And was it the feeling that came back, or the life?" } }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "What is hedonic adaptation?", options: ["Learning to want less than you did before", "Choosing whatever gives you most pleasure", "A feeling fading while its cause stays"], a: 2,
        why: ["That may happen as well, but it is about what you want. Adaptation is about how much you feel.", "\"Hedonic\" does mean \"to do with pleasure\". But adaptation isn't a choice. It happens to you.", "The tablet is the same tablet. It is Ren's response that has faded."] },
      { q: "Apply · Which of these is the clearest case of hedonic adaptation?", options: ["Mo sells his old bike, and is sad on the day it goes", "Mo loves his new bike in May, and hardly sees it by July", "Mo's bike breaks in June, and he stops enjoying the way to school"], a: 1, apply: true, concept: "hedonic-adaptation",
        why: ["Something changed, and he felt it. That is a fresh feeling, and it hasn't had time to fade.", "The bike hasn't changed. He has got used to it.", "His feeling changed because the bike did. In adaptation, the cause stays and the feeling goes."] },
      { q: "Apply · Hal has been out of work for a year, and has just found a job. \"You'll be back to normal by Friday,\" says a friend. \"People get used to everything.\" What do the studies suggest?", options: ["He may stay a little below his old level for years", "He is likely to end up happier than he ever was", "He'll be back to normal soon, as everybody is in the end"], a: 0, apply: true, concept: "hedonic-adaptation",
        why: ["On average, people came back only part of the way, even with a new job. Hal may do better or worse than average.", "Some people might. It isn't what happened on average in the German study.", "That is the popular version. Losing a job is one of the things that people don't fully get used to."] },
      { q: "Apply · Ana and Bea each win a school prize, and both are thrilled. Two months later Ana is back at her usual 6, and Bea is back at her usual 8. What would the idea of a set point say?", options: ["Bea must have won a much better prize than Ana did", "Ana has got a problem that she needs to put right", "Each drifted back to the level usual for her"], a: 2, apply: true, concept: "set-point",
        why: ["They were at 6 and 8 before any prize. The gap between them isn't about the prizes.", "A usual level of 6 isn't a fault. Set points differ from person to person.", "The thrill faded for both of them. Where each one ended up depends on where she usually is."] },
      { q: "Apply · Omar reads that about a third of the differences in well-being go with genes. \"So a third of my happiness is fixed,\" he says. What is his mistake?", options: ["The figure is much too small to matter to anybody", "It is about why people differ, not about one person", "Genes can't have anything to do with how people feel"], a: 1, apply: true, concept: "set-point",
        why: ["A third is a good deal. The trouble is what it is a third of.", "It compares many people. It can't be cut out of one person's happiness like a slice of cake.", "Twin studies suggest that they do have something to do with it. He has misread how."] }
    ],
    stories: "Let your hero get the thing they longed for in chapter two. Then show the morning when they put a plate down on it. The reader will feel the fading without being told. Now ask what your hero has that doesn't fade.",
    ref: "Hedonic adaptation: a feeling fades while its cause stays the same. The set point is the level you tend to drift back to. It differs between people, and it can move. Much of the lift of a wedding seems to fade. From losing a job, or a long-term disability, people on average come only part of the way back. Fading feelings don't settle whether a life is good.",
    dialogue: { id: "X3.2", title: "Under the toast", start: "a",
      nodes: {
        a: q("ren", "serious", "I waited a year for that tablet, and I loved it for a week. Now it's a tray. Is there something wrong with me?", [
          c("No. Everybody's feelings fade.", ["everybody", "fade"], "b1", "You told Ren that everybody's feelings fade."),
          c("You wanted the wrong thing.", ["wrong thing", "wanted"], "b2", "You told Ren that he had wanted the wrong thing."),
          c("Do you still draw on it?", ["draw", "still"], "b3", "You asked Ren if he still draws on it.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("ren", "sceptical", "Then why want anything? I could save up for a year, and end up right back here with the toast.", [
          c("Pick things that keep changing.", ["pick", "changing"], "c", "You looked for things that keep changing."),
          c("Because the week was still good.", ["week", "good"], "c", "You said that the good week still counts."),
          c("Because not everything fades.", ["not everything", "because"], "c", "You said that some things don't fade.")],
          c("", [], "c", "You found a reason to go on wanting things.")),
        b2: q("kurenai", "curious", "What would the right thing look like? How would he know before he bought it?", [
          c("It's something he does, not something he has.", ["does", "something"], "c", "You put doing before having."),
          c("He'd still want it if nobody saw it.", ["nobody", "saw"], "c", "You asked whether he'd want it unseen."),
          c("He can't know. He has to try.", ["try", "cant"], "c", "You said that he can only find out by trying.")],
          c("", [], "c", "You said how he could tell.")),
        b3: q("ren", "surprised", "Every day, actually. I just don't think, \"Oh, a tablet!\" any more. I think about the drawing.", [
          c("Then it's doing its job.", ["job", "doing"], "c", "You said that the tablet is doing its job."),
          c("So the drawing is what lasts.", ["lasts", "so"], "c", "You saw that the drawing is what lasts."),
          c("One day you'll be bored of that too.", ["bored", "too"], "b4", "You warned Ren that drawing may fade as well.")],
          c("", [], "c", "You weighed the tablet against the drawing.")),
        b4: q("ren", "thinking", "I've been bored of it lots of times. Then I get stuck on a hand or a foot, and I'm in it again.", [
          c("So there's always something new in it.", ["new", "always"], "c", "You said that there is always something new in drawing."),
          c("So it's the being stuck that you like.", ["stuck", "like"], "c", "You said that being stuck is part of what he likes.")],
          c("", [], "c", "You looked for what brings him back.")),
        c: q("kurenai", "thinking", "Now a harder one. Somebody has lived by a very loud road for ten years. \"I don't hear it any more,\" she says. Should the town still make it quieter?", [
          c("Yes. Used to it isn't the same as fine.", ["yes", "fine", "same"], "e1", "You said that being used to something doesn't make it fine."),
          c("Ask her first. She lives there.", ["ask", "lives"], "e2", "You wanted to ask her first."),
          c("Not first. Others still suffer from theirs.", ["others", "suffer", "not first"], "e3", "You put people who still suffer first.")],
          c("", [], "e1", "You answered Kurenai in your own words.")),
        e1: end("kurenai", "pleased", "Then you don't trust fading to tell you what is good for someone. Remember that when you read a satisfaction score."),
        e2: end("kurenai", "curious", "That respects her. Ask her two things, then: whether she minds, and what she stopped doing because of the noise."),
        e3: end("ren", "conceding", "That's fair, I suppose. But then whoever puts up with the most gets helped last. That bothers me a bit.")
      } }
  });

  /* ================= X3.3 Would you plug in? ================= */
  C({ id: "experience-machine", name: "The experience machine", lesson: "X3.3", gist: "A thought experiment: would you swap your life for perfect experiences that aren't real?",
    keyPoints: ["The machine gives you any experiences you like, and you can't tell that they aren't real", "If only how life feels mattered, you would have no reason to refuse", "Many people do refuse, so Robert Nozick says that something else matters too", "Some may refuse only because they prefer the life they know", "It tests hedonism, the view that a good life is one that feels good"],
    cards: [["What is the experience machine?", "Robert Nozick's thought experiment (1974). A machine could give you any experiences you like, and you couldn't tell that they weren't real. Would you plug in for life?"],
      ["What did Nozick think the experience machine shows?", "That something matters to us besides how our lives feel from the inside, such as really doing things."],
      ["How can \"I prefer the life I know\" weaken Nozick's argument?", "People may refuse because they don't want a change, and not because they value what is real. Then their refusal doesn't show that reality matters."]],
    links: [{ to: "eudaimonia", type: "sides with" }, { to: "higher-pleasures", type: "is a test for" }, { to: "subjective-wellbeing", type: "asks if it is enough" }] });
  R("experience-machine", {
    explain: { q: "Explain to a friend what the experience machine is, and what it is meant to show." } });
  L({ id: "X3.3", n: 3, unit: "X3", title: "Would you plug in?", kind: "contested",
    can: "Say what the experience machine is meant to prove, use what surveys found, and take a position of your own.",
    concepts: ["experience-machine"], main: "experience-machine", sittings: [2],
    prompt: { q: "Would you plug in to the experience machine for life?", options: ["Yes: how life feels from the inside is what counts", "No: what is real matters, however life feels", "No, but only because I prefer the life I know", "For a while perhaps, but not for good"] },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "\"Suppose there were a machine,\" says Kurenai. \"You lie down in it. You finish your comic, and people love it. Your friends are all there. You forget that you ever lay down, so every minute of it feels real. It lasts for the rest of your life.\" Ren thinks about this. \"Is there toast?\" \"The best you've ever tasted,\" she says. \"There isn't any toast.\"" },
        { vote: { q: "Would you lie down in it, for life?", options: ["Yes", "No", "Only for a while", "I can't decide"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "What the machine is for" },
        { p: "Robert Nozick described it in 1974. It isn't a prediction. It is a thought experiment, built to test one idea: that a good life is just one that feels good. That idea is called hedonism." },
        { std: { premises: ["If how life feels from the inside were all that mattered, you would have no reason to refuse.", "But you do have a reason to refuse."], conclusion: "So something matters besides how life feels from the inside." } },
        { list: ["The argument is valid. If you want to reject the conclusion, you must reject a premise.", "The second premise is where the fight is."] },
        { h: "Play by its rules" },
        { list: ["It never breaks, and nobody misuses it.", "Inside, you can't tell. You never miss the real world.", "Anyone you love can have a machine too, so nobody needs you outside."] },
        { h: "What would you lose?" },
        { table: { head: ["If a good life is…", "Then in the machine…"], rows: [
          ["feeling good", "you lose nothing"],
          ["getting what you want", "you wanted to make a comic, and no comic gets made"],
          ["having real friends, knowing real things", "you have only pictures of them"],
          ["living and acting well (Aristotle)", "you do nothing at all. You lie there"]] } },
        { callout: { t: "Aristotle got close to it: Nicomachean Ethics X.3, trans. W. D. Ross", body: "\"And no one would choose to live with the intellect of a child throughout his life, however much he were to be pleased at the things that children are pleased at…\"" } },
        { p: "So he thinks that pleasure is a good thing, and that nobody would take it at any price. He adds that we would still care about seeing, remembering and knowing, \"even if they brought no pleasure\"." },
        { concepts: ["experience-machine"] }
      ] },
      { t: "The case", blocks: [
        { h: "So researchers asked people" },
        { evidence: { tag: "debated", t: "Would you plug in?", body: "Given a version close to Nozick's own, 84% of one group of students preferred real life. That sounds like a win for him. But when some explained why, they had broken the rules. They worried that it would go wrong, or thought of people left behind.", src: "Weijers 2014" } },
        { h: "Now turn it round" },
        { p: "Felipe De Brigard told 72 students that they were already in the machine. Would they like to unplug? Each group heard something different about their real life." },
        { table: { head: ["Your real life is…", "Chose to unplug"], rows: [
          ["(they were told nothing)", "54%"],
          ["a prisoner's, in a top security prison", "13%"],
          ["a very rich artist's, in Monaco", "50%"]] } },
        { list: ["If only feeling good mattered, everyone should stay in. They were happy there.", "If being real mattered most, nearly everyone should leave. About half did, and far fewer when real life was a prison.", "His reading: many people simply prefer the life they are used to."] },
        { evidence: { tag: "debated", t: "Already plugged in", body: "The groups were small, and critics say that the questions left too much for people to guess. Take it as a good reason for doubt, and not as proof.", src: "De Brigard 2010, 72 students" } },
        { h: "Make it less strange" },
        { evidence: { tag: "debated", t: "A machine, or a pill?", body: "In another study 29% would use the machine. When it was a pill that made life feel far better, 53% would take it. When a pill made them better at doing things in the real world, 89% said yes.", src: "Hindriks & Douven 2018" } },
        { p: "So some of the \"no\" is about tanks and wires. And look at the last number. Most people would gladly change how they live, if the living is still theirs." }
      ] },
      { t: "The pushback", blocks: [
        { h: "The best case for plugging in" },
        { list: ["Name what you would miss. You can't, because inside you won't miss it.", "Our love of real things may be a habit. Real food feeds you and real friends help you, so we learned to want what is real. In the machine that reason is gone.", "If you would plug in somebody who is always in pain, you agree that feeling matters. The question is only how much."] },
        { h: "The best case for refusing" },
        { list: ["You want to be a good friend, and not only to feel like one.", "Think of finding out, at eighty, that everyone had only pretended to love you. You would say that you had lost something all along, and not just that day.", "Aristotle: living is something you do. The machine gives you the feeling of having lived."] },
        { h: "A fairer test" },
        { p: "Eden Lin (2016) says that we shouldn't ask \"Would you plug in?\" That mixes up too many things. Ask this instead. Two strangers have lives that feel just the same from the inside. One life is real, and the other is in the machine. Is one of them better?" },
        { list: ["Nobody has to leave the life they know, so habit can't decide it.", "In one study like this, more than 90% picked the real life (Rowland 2017). But they weren't offered \"they are equally good\" as an answer, and that matters.", "Another study asked about a stranger who had already spent half her life in the machine, and enjoyed it more there. Now 55% said that the machine was the better choice for her (Weijers 2014). How you ask changes what you hear."] },
        { h: "Can a survey settle it?" },
        { p: "No. A survey tells you what people would choose. Whether they are right to choose it is another question. You met that gap with David Hume: an \"is\" on its own never gives you an \"ought\"." },
        { list: ["What a survey can do is test an argument that begins \"Everyone would refuse\".", "Then it is up to you to say what your own reason is."] },
        { note: "An evening with a game isn't the machine. You know that it is a game, you really are playing it, and you come back." },
        { callout: { t: "Where the two sides really part", body: "Both agree that feeling good is good. One says that it is the whole of a good life, and the other says that it is a part. Your position turns on what you would say is left when the feelings are the same." } }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "What is the experience machine meant to show?", options: ["That more than how life feels matters to us", "That machines will one day be better than life", "That people are wrong to enjoy made-up worlds"], a: 0,
        why: ["If feeling were all, there would be no reason to refuse. Many of us think that we have one.", "It isn't about what machines will do. It is a test of what we care about.", "Nothing in it says that stories or games are bad. You can enjoy them and still live a real life."] },
      { q: "Apply · \"I wouldn't plug in,\" says Leo. \"It would be sure to break down.\" Why does that miss the point?", options: ["He ought to have more trust in the people who built it", "It would still feel good until the day it broke down", "The case says that it can't ever break down"], a: 2, apply: true, concept: "experience-machine",
        why: ["Nobody has built it. How much we trust engineers isn't what is being tested.", "That argues with him about the breakdown. The case has already ruled that out.", "He has changed the case. To test his values, he must take the machine as it is described."] },
      { q: "Apply · Rosa's friends only pretend to like her, and she will never know. She feels just as happy as if it were true. \"Then nothing is missing from her life,\" says Kit. Which view is Kit taking?", options: ["That a good life needs friends who mean it", "That only how life feels from the inside counts", "That getting what you really want is what counts"], a: 1, apply: true, concept: "experience-machine",
        why: ["Then something would be missing, since they don't mean it. Kit says that nothing is.", "If the feeling is the same, hedonism says that the life is just as good. Rosa is in a small experience machine.", "Rosa wants to be liked, and she isn't. On that view she lacks something, even if she never finds out."] },
      { q: "Apply · People are told that they are already in the machine, and many choose to stay. What does that suggest about the people who refuse to plug in?", options: ["They have shown that hedonism must be false after all", "They were lying about what they would really do", "Some may just prefer the life that they know"], a: 2, apply: true, concept: "experience-machine",
        why: ["If anything, it makes their refusal weaker evidence. Another reason for it has turned up.", "Nothing suggests that. They may be quite sincere, and still be wrong about their reason.", "Staying put explains both results. If so, refusing doesn't prove that they value what is real."] },
      { q: "Apply · You want to know if people value what is real. You don't want their liking for the life they know to get in the way. What should you ask them about?", options: ["Two strangers' lives that feel the same, one of them real", "Plugging in for one weekend, and then deciding about the rest", "A machine that has been tested for years and is perfectly safe"], a: 0, apply: true, concept: "experience-machine",
        why: ["Neither life is theirs, so nobody has to give anything up. If they still prefer one, habit isn't why.", "They would still be leaving their own life, if only for a weekend. The habit is still in the way.", "That deals with fear of accidents. They would still have to swap the life they know."] }
    ],
    stories: "Offer your hero a perfect false world, and make it kind. A cruel one is easy to refuse. Then let the reader see one small thing that is missing, and never let the hero notice. The reader will be the one who has to decide.",
    ref: "Nozick's machine gives you any experience you like, and you can't tell that it isn't real. If feeling good were all that mattered, you'd have no reason to refuse. Many people do refuse. But surveys show that part of it is liking the life we know. Compare two strangers' lives for a fairer test.",
    dialogue: { id: "X3.3", title: "There isn't any toast", start: "a",
      nodes: {
        a: q("ren", "amused", "I finish the comic, everyone loves it, and there's perfect toast. Why would I say no?", [
          c("Because you wouldn't have made anything.", ["made", "anything"], "b1", "You told Ren that he wouldn't have made anything."),
          c("You wouldn't. It sounds wonderful.", ["wonderful", "sounds"], "b2", "You saw no reason to refuse."),
          c("Because of the people you'd leave.", ["people", "leave"], "b3", "You thought of the people he'd leave behind.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("ren", "sceptical", "But I'd remember making it. Every page. I'd have the sore hand and everything. What's the difference?", [
          c("There'd be no comic for anyone to read.", ["comic", "read", "no comic"], "c", "You said that there would be no comic to read."),
          c("You'd be wrong about your own life.", ["wrong", "own life"], "c", "You said that he'd be wrong about his own life."),
          c("To you, none at all.", ["none", "to you"], "c", "You granted that Ren couldn't feel any difference.")],
          c("", [], "c", "You said what the difference would be.")),
        b2: q("kurenai", "curious", "Then would you put Ren in tonight, without telling him? He'd wake up delighted.", [
          c("No. He has to choose it himself.", ["choose", "himself"], "c", "You said that Ren must choose for himself."),
          c("Yes. He'd thank me, if he knew.", ["yes", "thank"], "c", "You would have plugged Ren in tonight."),
          c("No. I'd miss the real one.", ["miss", "real one"], "c", "You said that you'd miss the real Ren.")],
          c("", [], "c", "You decided whether to plug Ren in.")),
        b3: q("kurenai", "thinking", "The rules say that they can all have one too. Nobody is left outside, waiting for you.", [
          c("Then we'd each be alone in there.", ["alone", "each"], "c", "You noticed that everyone would be alone inside."),
          c("Then I've no reason left.", ["no reason", "left"], "c", "You found that your reason had gone."),
          c("I still wouldn't. I like it here.", ["here", "still"], "c", "You stayed because you like it here.")],
          c("", [], "c", "You looked at your reason again.")),
        c: q("kurenai", "curious", "Turn it round. A letter says that this is the machine, and always has been. Your real life is a quieter one. Do you unplug?", [
          c("Yes. I'd want the true one.", ["yes", "true"], "e1", "You would unplug, to have the true life."),
          c("No. My life is here now.", ["no", "here now"], "e2", "You would stay with the life that you know."),
          c("First tell me about the quieter one.", ["tell", "first", "quieter"], "e3", "You asked about the other life first.")],
          c("", [], "e1", "You answered Kurenai in your own words.")),
        e1: end("kurenai", "pleased", "Then what is real counts with you, even when it costs you something. Put that in your position, and say how much it may cost."),
        e2: end("ren", "thinking", "Me too, I think. So was I saying no to the machine, or only to moving house? I'd better work that out first."),
        e3: end("kurenai", "thinking", "Then you're weighing one life against another, and being real is one weight among several. Say so. It is a position, and an honest one.")
      } }
  });

  /* ================= X3.4 Does money buy it? ================= */
  C({ id: "income-and-happiness", name: "Income and happiness", lesson: "X3.4", gist: "People with more money are happier on average, by a little, and part of that is cause.",
    keyPoints: ["People with higher incomes feel better and judge their lives better, on average", "The differences in how people feel are small next to the differences in income", "For most people the rise doesn't stop at a fixed income", "For the least happy people, it seems to level off", "Money really is part of the cause: people given money at random became happier"],
    cards: [["On average, do people with more money feel happier?", "Yes, but by a little. In one large US study, people on $250,000 were about five points out of 100 above people on $15,000."],
      ["In the 2023 study, for whom did more income stop helping with day-to-day feelings?", "Only for the least happy fifth or so, above about $100,000. For everyone else, feelings went on rising."],
      ["What is the best evidence that money itself can make people happier?", "Chance. When people were picked at random to get a large gift of money, they became happier than people who weren't picked."]],
    links: [{ to: "diminishing-returns", type: "follows" }, { to: "confounder", type: "is mixed up with" }, { to: "final-end", type: "can't be" }] });
  C({ id: "diminishing-returns", name: "Diminishing returns", lesson: "X3.4", gist: "Each extra bit of something adds less than the bit before.",
    keyPoints: ["Each extra amount adds less than the one before", "Slowing down isn't the same as stopping", "The same sum of money means more to someone who has little", "With income, it is doubling that seems to add about the same each time"],
    cards: [["What are diminishing returns?", "Each extra amount of something adds less than the one before it."],
      ["Diminishing returns and a limit: what is the difference?", "With diminishing returns the gains get smaller, but go on. At a limit they stop.", "distinction"],
      ["Why does the same £1,000 matter more to someone who earns less?", "It is a bigger share of what they have. Well-being seems to follow the share, not the number of pounds."]],
    links: [{ to: "income-and-happiness", type: "shapes" }, { to: "consequentialism", type: "is used by" }] });
  R("income-and-happiness", {
    evaluate: judge("Zara likes her work at a small museum. A bank offers her twice the pay, for longer hours and an hour more on the train each day. \"The studies say that more money makes you happier,\" says her cousin.",
      "Do the studies settle what Zara should do?",
      "Takes a side, and uses what the studies found, with its size",
      "Gives the best point for the other side",
      "Says what you would need to know about Zara to change your mind") });
  R("diminishing-returns", {
    explain: { q: "Explain to a friend why the same pay rise can matter a lot to one person and hardly at all to another." },
    evaluate: judge("A club has £600 left over. \"Give it to the six members who can't afford the trip,\" says Ola. \"No, share it out,\" says Finn. \"Ten pounds each for all sixty. That's fair.\"",
      "Who has the better plan for the £600?",
      "Picks a plan, and says what the money would do for those who get it",
      "Says fairly what the other plan gets right",
      "Names a change to the case that would make you switch") });
  L({ id: "X3.4", n: 4, unit: "X3", title: "Does money buy it?", kind: "explain",
    can: "Say what is known about money and happiness, how large it is, and how two studies that disagreed were settled.",
    concepts: ["income-and-happiness", "diminishing-returns"], main: "income-and-happiness", sittings: [2],
    prompt: { q: "\"Money can't buy happiness.\" Explain to Ren how far the evidence agrees, and which kind of happiness it is about." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "Ren has pinned two headlines side by side. \"HAPPINESS TOPS OUT AT $75,000 A YEAR.\" \"MORE MONEY, MORE HAPPINESS, AND NO TOP.\" \"Both by scientists,\" he says. \"So one of them is lying.\" \"Neither is,\" says Kurenai. \"And then they did something that hardly anybody does. They sat down and worked it out together.\"" },
        { vote: { q: "Take somebody with a comfortable income. Would more money make their days feel better?", options: ["Yes, however high it goes", "No, it stops helping at some point", "It depends on how happy they are already", "Money never helps with that"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "Each pound does less than the last" },
        { p: "The first slice of toast is wonderful. The fifth is only toast. Economists call this diminishing returns: each extra bit adds less than the bit before." },
        { p: "With income, a simple rule fits the surveys quite well: each doubling adds about the same. Here it is with made-up steps." },
        { table: { head: ["Income", "Steps up", "Extra pounds for that step"], rows: [
          ["£15,000", "0", "(start here)"],
          ["£30,000", "1", "£15,000"],
          ["£60,000", "2", "£30,000"],
          ["£120,000", "3", "£60,000"]] } },
        { list: ["Every step costs twice as much as the one before.", "So by this rule an extra £1,000 does nearly eight times as much for someone on £15,000 as for someone on £120,000.", "Slowing down isn't stopping. The steps never run out. They only get further apart."] },
        { also: { ref: "maths:6.3", t: "A rule where each doubling adds the same amount is a logarithm." } },
        { h: "Which happiness?" },
        { p: "Remember the first lesson. Money could change how you judge your life, or how your days feel, or both. The two headlines are about feelings. On life satisfaction the researchers mostly agree: it goes on rising with income." },
        { concepts: ["income-and-happiness", "diminishing-returns"] }
      ] },
      { t: "The case", blocks: [
        { h: "Round one: it stops" },
        { evidence: { tag: "debated", t: "2010: feelings level off at about $75,000", body: "Daniel Kahneman and Angus Deaton used more than 450,000 answers from people in the US. The more people earned, the better they judged their lives. How they had felt the day before also got better with income, but only up to about $75,000 a year. Above that it was flat.", src: "Kahneman & Deaton 2010" } },
        { h: "Round two: it doesn't" },
        { evidence: { tag: "debated", t: "2021: feelings go on rising, on average", body: "Matthew Killingsworth asked 33,391 working adults in the US, on their phones, how they felt at that moment. He had over 1.7 million answers. Feelings went on getting better well past $75,000, with no sign of a stop. Two large studies now said opposite things.", src: "Killingsworth 2021" } },
        { h: "Round three: together" },
        { p: "Killingsworth and Kahneman then worked as a team, with Barbara Mellers to keep it fair. This is called an adversarial collaboration. They went back to the second set of answers and asked a sharper question: does it depend on how happy people are?" },
        { evidence: { tag: "debated", t: "2023: it stops only for the least happy", body: "Among roughly the least happy fifth, feelings improved with income up to about $100,000 and then hardly moved. Among everybody else they went on improving. Among the happiest third or so, they rose even faster at the top. It is one study of one set of answers, so it still needs repeating.", src: "Killingsworth, Kahneman & Mellers 2023" } },
        { list: ["So the first study had seen something real. It had the wrong name on it.", "It had asked yes-or-no questions, and most well-paid people already gave the top answer. A scale like that can see misery ending. It can't see joy growing.", "Beyond some point, more money seems not to ease the troubles that are left."] },
        { h: "How big is it?" },
        { list: ["Between $15,000 and $250,000 a year, feelings differed by about 5 points on a scale of 100.", "Having four times the income goes with about as much lift in mood as a weekend does.", "It is real, and it is far smaller than most people guess."] },
        { h: "But is it the money?" },
        { p: "Perhaps cheerful people get better jobs. Perhaps good health brings both. To rule that out, let chance decide who gets the money." },
        { evidence: { tag: "robust", t: "$10,000, given at random", body: "Two donors gave $10,000 each to 200 people in seven countries. Another 100 got nothing. Over the next three months, those with the money were happier than the others, and after six months they still were, by less. In the poorer countries the gain was about three times as large. They were people who answered an advert online, so they weren't typical. But 45 other studies of money given to people in poorer countries add up to a small gain too.", src: "Dwyer & Dunn 2022, 300 people; McGuire, Kaiser & Bach-Mortensen 2022" } }
      ] },
      { t: "The pushback", blocks: [
        { h: "Aristotle: useful for what?" },
        { p: "Aristotle would have liked the question more than either headline. Money is \"merely useful and for the sake of something else\" (Nicomachean Ethics I.5, trans. Ross). It can't be the point of a life. But he never says that you can do without it." },
        { callout: { t: "Nicomachean Ethics X.8, trans. W. D. Ross", body: "\"…we can do noble acts without ruling earth and sea; for even with moderate advantages one can act virtuously…\"" } },
        { list: ["He is asking how much you need in order to live well. The surveys ask how much goes with feeling well.", "The two could meet. Money helps most where it lets you do things: eat, rest, travel to a friend."] },
        { h: "The best case that money matters more than this" },
        { list: ["The averages come from a great many lives. For someone who can't pay the rent, there is nothing small about it.", "When things go wrong they hurt more if you are poor. In the 2010 study, headaches and being alone went with more sadness in people on low incomes."] },
        { h: "The best case that it matters less" },
        { list: ["Five points in a hundred is not much to give up your evenings for.", "If the money costs you your friends or your sleep, the sum may come out below zero. No average can tell you that."] },
        { callout: { t: "What to copy from this story", body: "Two people who disagreed looked at the same answers together, and asked a third to keep it fair. Each had been partly right. Think of someone you disagree with. What would the two of you have to look at?" } }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "In the 2023 study, what happened to the feelings of the least happy fifth as income rose?", options: ["They didn't get better, whatever the income was", "They got better up to about $100,000, then stopped", "They got better faster than anyone else's feelings did"], a: 1,
        why: ["They did improve at first. Money helps with troubles that money can fix.", "After that, more income went with hardly any change. For everybody else it went on.", "It was the happiest people whose feelings rose faster at the top."] },
      { q: "Apply · Two friends each get a rise of £1,000 a year. Sol earns £16,000, and Max earns £160,000. If well-being has diminishing returns, what should you expect?", options: ["Both gain the same, as the rise is the same amount", "Max gains more, since he is more used to having money", "Sol gains more, as it's a bigger step for him"], a: 2, apply: true, concept: "diminishing-returns",
        why: ["The pounds are the same. What they do for each friend isn't.", "Being used to money is, if anything, a reason to notice it less.", "It is a sixteenth of what he earns, and only a hundred-and-sixtieth of what Max earns."] },
      { q: "Apply · Which of these is a case of diminishing returns?", options: ["The fourth slice of toast pleases you less than the first", "The bread runs out before everybody has had a slice of toast", "The bread costs a little more each time that you go back for it"], a: 0, apply: true, concept: "diminishing-returns",
        why: ["Each slice adds something, and less than the one before it.", "That is running out. It says nothing about how much each slice adds.", "That is a rising price. The slice itself might please you just as much as ever."] },
      { q: "Apply · \"Rich people say that they're happier. So money made them happy,\" says Bix. Which question should you ask next?", options: ["Is it true that every single rich person is happy?", "Could happier people be earning more?", "Do people ever tell the truth about money?"], a: 1, apply: true, concept: "income-and-happiness",
        why: ["Nobody said \"every\". It is a claim about averages, and one sad rich person doesn't refute it.", "Then it would run the other way, or something else might bring both. That is why gifts made at random are such good evidence.", "People can shade the truth. But that wouldn't explain why the two go together so steadily."] },
      { q: "Apply · \"Study shows that money can't buy happiness past $75,000,\" says a headline. What should you check first?", options: ["If the writer has ever earned as much as that", "If $75,000 is a large sum where you live", "Which kind of happiness they measured"], a: 2, apply: true, concept: "income-and-happiness",
        why: ["That is about the writer. The study would be just as good or bad either way.", "Prices do matter, and you might ask that later. First find out what the claim is even about.", "In that study feelings levelled off, and life satisfaction didn't. The headline hides half of it."] }
    ],
    stories: "Money in a story is dull until it buys a particular thing. Don't write \"now they were rich\". Write that she turned the heating on and didn't look at the meter. Then, three chapters later, show what she still lies awake about.",
    ref: "People with more money are happier on average, by a little: about 5 points in 100 between $15,000 and $250,000. Each doubling adds about the same, so the same sum means more to someone with less. Feelings may level off for the least happy. Gifts made at random show that money is part of the cause.",
    dialogue: { id: "X3.4", title: "Two headlines", start: "a",
      nodes: {
        a: q("ren", "sceptical", "So first a professor says that it stops at $75,000. Then he says that it doesn't. Why should I believe him now?", [
          c("Because he let himself be tested.", ["tested", "because"], "b1", "You trusted him more for letting himself be tested."),
          c("Don't. Wait for another study.", ["wait", "another"], "b2", "You told Ren to wait for another study."),
          c("He was partly right the first time.", ["partly", "first"], "b3", "You said that he had been partly right the first time.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("kurenai", "curious", "Many people would call that weak. He gave up his most famous number.", [
          c("Holding on to it would have been weaker.", ["weaker", "holding"], "c", "You said that holding on would have been weaker."),
          c("He kept the part that was true.", ["kept", "true"], "c", "You saw that he kept what was true."),
          c("It depends on why he changed.", ["depends", "why"], "c", "You said that it depends on his reasons.")],
          c("", [], "c", "You judged how he changed his mind.")),
        b2: q("kurenai", "thinking", "A careful answer. What would the next study have to do, to move you?", [
          c("Ask people in other countries.", ["countries", "other"], "c", "You wanted people from other countries."),
          c("Find the same thing with new people.", ["same", "new"], "c", "You wanted the same result with new people."),
          c("Give the money out at random.", ["random", "give"], "c", "You wanted the money given out at random.")],
          c("", [], "c", "You said what would move you.")),
        b3: q("ren", "thinking", "Right about what? His headline was wrong.", [
          c("About unhappy people. Money stops easing it.", ["unhappy", "easing"], "c", "You said that he was right about unhappy people."),
          c("About how people judge their lives.", ["judge", "lives"], "c", "You said that he was right about life satisfaction."),
          c("Headlines aren't studies.", ["headlines", "studies"], "c", "You kept the headline apart from the study.")],
          c("", [], "c", "You found what he had got right.")),
        c: q("ren", "amused", "Fine. So if I want to be happy, should I try to get rich?", [
          c("Get enough. Then ask what it's for.", ["enough", "for"], "e1", "You told Ren to get enough, and then ask what it's for."),
          c("It helps, but five points isn't much.", ["five", "points", "helps"], "e2", "You told Ren that it helps by five points."),
          c("Only if you'd like the work itself.", ["work", "itself"], "e3", "You told Ren to look at the work itself.")],
          c("", [], "e1", "You answered Ren in your own words.")),
        e1: end("kurenai", "pleased", "Aristotle would nod at that. The hard part is \"enough\". It has a way of moving each time that you get close to it."),
        e2: end("ren", "surprised", "Five in a hundred? I get more than that from finding a clean pair of socks. But I've never had to worry about the rent, either."),
        e3: end("kurenai", "thinking", "Then you count the hours as part of the price. Most sums about money leave them out, and they are where the living is done.")
      } }
  });

  /* ================= X3.5 What helps, honestly ================= */
  C({ id: "social-connection", name: "Social connection", lesson: "X3.5", gist: "Having people you are close to, and spending time with others.",
    keyPoints: ["Social connection is having people you're close to, and time with others", "The happiest people nearly all have good relationships", "That alone doesn't make anyone happy, so it looks needed and not enough", "Even a chat with a stranger can make a journey better", "For Aristotle friends are part of a good life, not a way to a good mood"],
    cards: [["What did a study of the very happiest students find about relationships?", "They nearly all had strong ones. But some less happy students did too, so good relationships don't guarantee happiness."],
      ["What happened when Chicago commuters were picked at random to talk to a stranger?", "They enjoyed the journey more than those who sat alone. Other commuters had guessed that it would be the other way round."],
      ["Friends as a \"happiness strategy\": what would Aristotle object?", "If you want friends for your own mood, that is friendship for pleasure or use. The best kind wants good things for them, for their sake."]],
    links: [{ to: "friendship-of-virtue", type: "is less than" }, { to: "effect-size", type: "is measured by" }] });
  C({ id: "effect-size", name: "Effect size", lesson: "X3.5", gist: "How big a difference something makes, as well as whether it makes one.",
    keyPoints: ["An effect size says how big a difference is", "It isn't the same as how sure we are that the difference is real", "A small effect moves the average a little and misses many people", "Small studies that get published tend to make effects look bigger than they are"],
    cards: [["What does an effect size tell you?", "How big a difference something makes. It doesn't tell you how sure we are that the difference is real."],
      ["What does a small effect (0.2) look like in pairs of people?", "Pick one person who did it and one who didn't. The one who did it scores higher in about 56 pairs out of 100. Pure chance gives 50."],
      ["Why do early studies often show effects that are too big?", "Small studies jump about by luck, and the ones with exciting results are more likely to be published."]],
    links: [{ to: "social-connection", type: "sizes up" }, { to: "random-assignment", type: "is only as good as" }, { ref: "maths:S2.3", type: "measured in" }] });
  R("social-connection", {
    explain: { q: "Explain to a friend what is known about other people and happiness, and what isn't." },
    evaluate: judge("Nils is new in town. \"The studies say that friends make you happy,\" he says, \"so I'm joining three clubs. I'll keep whoever cheers me up the most.\"",
      "Is that a good way for Nils to look for friends?",
      "Takes a side, and uses a finding or an idea from this lesson to back it up",
      "Says what is sensible in the other view",
      "Says what Nils could do, or feel, that would change your answer") });
  R("effect-size", {
    evaluate: judge("A school could spend ten minutes each morning on gratitude lists. The effect is small, it costs nothing, and it seems to be real. \"Ten minutes a day is fifty minutes a week,\" says one teacher.",
      "Should the school do it?",
      "Takes a side, and uses the size of the effect and what it costs",
      "Gives the best point for the other side",
      "Names a result, or a fact about the school, that would change your mind") });
  L({ id: "X3.5", n: 5, unit: "X3", title: "What helps, honestly", kind: "explain",
    can: "Say what the evidence supports about being happier, how large it is, and how sure anyone can be.",
    concepts: ["social-connection", "effect-size"], main: "effect-size", sittings: [2],
    prompt: { q: "A poster says \"Science proves that gratitude makes you happy!\" Explain to a friend what an effect size is, and what the poster leaves out." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "There is a new poster in the corridor. \"SCIENCE PROVES IT! Write down three good things a day and BE HAPPY.\" Ren gets out his notebook at once. \"Toast. Socks. This poster,\" he writes. \"How much happier?\" says Kurenai. Ren looks at the poster again. It doesn't say." },
        { vote: { q: "Take two people, picked by chance. One kept a gratitude list, and one didn't. How often is the one with the list the happier of the two?", options: ["About 95 times in 100", "About 75 times in 100", "About 55 times in 100", "About 50, the same as a coin"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "\"Does it work?\" is half a question" },
        { p: "Three questions make a whole one:" },
        { list: ["How big is the difference? That is the effect size.", "How sure are we? Look for many people, a plan written down in advance, and the same result more than once.", "Compared with what? With doing nothing, or with writing a dull list instead?"] },
        { h: "What a size looks like" },
        { p: "Researchers often measure the gap between two groups against how much people vary anyway. The result is a number like 0.2. That says little on its own, so turn it into pairs. Take one person who did the thing and one who didn't, again and again." },
        { table: { head: ["Effect size", "Often called", "The one who did it comes out ahead"], rows: [
          ["0", "none", "50 times in 100"],
          ["0.2", "small", "56 times in 100"],
          ["0.5", "medium", "64 times in 100"],
          ["0.8", "large", "71 times in 100"]] } },
        { list: ["Even a large effect leaves many people with no gain that you could see.", "A tiny effect can be quite certain, and a large one can be a fluke. Size and sureness are two things."] },
        { also: { ref: "maths:S2.3", t: "Maths measures how much people vary with the standard deviation." } },
        { concepts: ["effect-size", "social-connection"] }
      ] },
      { t: "The case", blocks: [
        { h: "Other people" },
        { evidence: { tag: "debated", t: "The happiest people have good company", body: "Researchers followed 222 students and picked out the happiest tenth. Those students had stronger relationships than the rest. No single thing made people that happy, and good relationships didn't guarantee it. It isn't an experiment, so happy people may also find friends more easily. A wider study in 2018 agreed on the main point, but it came mostly from the same team.", src: "Diener & Seligman 2002; Diener, Seligman, Choi & Oishi 2018" } },
        { evidence: { tag: "debated", t: "Talking to a stranger", body: "Chicago commuters were picked at random to talk to a stranger, to sit alone, or to travel as usual. Those who talked enjoyed the journey most. Other commuters there had guessed the opposite. Near London the talkers enjoyed it most as well, though people there guessed right, and worried about how to start. It is about one journey, and not about a life. Both studies come from one team, so others need to try it.", src: "Epley & Schroeder 2014; Schroeder, Lyons & Epley 2022" } },
        { h: "Giving" },
        { evidence: { tag: "debated", t: "Spending on someone else", body: "In 2008, 46 people were given a little money. Those told to spend it on others ended the day happier. Then came bigger tests, planned in advance. When 712 students bought something for a stranger or for themselves, giving did feel better. When 1,950 people just remembered buying something, it made no difference. With 5,199 people and a better question, there was a small one.", src: "Dunn, Aknin & Norton 2008; Aknin and colleagues 2020" } },
        { h: "Gratitude" },
        { evidence: { tag: "robust", t: "Lists and letters: real, and small", body: "145 papers from 28 countries, with nearly 25,000 people, add up to an effect of 0.19. In pairs, that is about 55 in 100. It wasn't the same in every country, and nobody is sure why.", src: "Choi, Cha, McCullough, Coles & Oishi 2025" } },
        { h: "And the five things that you always read about" },
        { list: ["Two researchers took the five tips that news articles give most: gratitude, company, exercise, mindfulness and time in nature.", "They looked only for strong tests of mood and satisfaction, planned in advance, in people who weren't ill. They found 57.", "For some of the most popular tips, the evidence was thin (Folk & Dunn 2023). Thin isn't the same as \"it doesn't work\". It means that nobody has checked well enough."] },
        { h: "Watch a number shrink" },
        { evidence: { tag: "debated", t: "Exercises that make you happier, all together", body: "In 2009, a review of happiness exercises reported an effect that comes to about 67 in 100 in pairs. Ten years later another team looked at the same studies, and allowed for the way that small ones exaggerate. It came to about 56.", src: "Sin & Lyubomirsky 2009; White, Uttl & Holder 2019" } }
      ] },
      { t: "The pushback", blocks: [
        { h: "\"Small\" isn't \"useless\"" },
        { list: ["A list costs nothing, takes a minute and does little harm. A small gain may be worth that.", "An average can hide a few people who gain a great deal.", "But small things can crowd out large ones. No list makes up for work that you dread."] },
        { h: "Aristotle: friends aren't a method" },
        { callout: { t: "Nicomachean Ethics VIII.1, trans. W. D. Ross", body: "\"For without friends no one would choose to live, though he had all other goods…\"" } },
        { list: ["The surveys agree with him about how much other people matter.", "They part over why. The poster says: have friends, and you'll feel better. He says that friends are part of living well, whatever your mood is today.", "If you visit a friend for the sake of your own score, whose good are you after? That was the question in his lesson on friendship."] },
        { h: "The best reply for the psychologist" },
        { list: ["Nobody has to choose. You can go for her sake, and it can cheer you up as well.", "If people stay silent because they dread starting a chat, it is a kindness to tell them how it tends to go. Then they can go and be good friends."] },
        { note: "All of this is about ordinary days and averages. It isn't treatment. If you have felt low for weeks, talk to someone you trust, or to a doctor." },
        { callout: { t: "What an honest poster would say", body: "\"Writing down good things helps a little, for some people, for a while. It's free. Seeing someone you like may do more.\" Nobody would print it. You can still think it." } }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "What does an effect size tell you?", options: ["How big a difference something makes", "How sure we are that the difference is real", "How many people took part in the study"], a: 0,
        why: ["It is about size. A real effect can be large, small, or far too small to notice.", "That is a separate question. You can be very sure of a tiny difference.", "More people make us surer. They don't make the effect any bigger."] },
      { q: "Apply · An app is tested on a million people. Mood goes up by a hundredth of a point out of ten, and it almost certainly isn't chance. What is a fair way to put it?", options: ["\"It works. A million people can't be wrong.\"", "\"It does something, but hardly anything.\"", "\"It doesn't work. So small a rise can't be real.\""], a: 1, apply: true, concept: "effect-size",
        why: ["\"It works\" hides the size. The million people make it sure, and they don't make it big.", "It is real, and nobody would notice it. Both halves are true, and both should be said.", "It can be real and tiny. A test on so many people can pick up very small differences."] },
      { q: "Apply · Fay kept a gratitude list for a month and feels just the same. The effect is about 55 in 100 in pairs. What should she make of that?", options: ["The studies must be wrong, as it didn't work for her", "She must have done it wrongly, as it works for 55% of people", "Nothing odd: a small effect misses many people"], a: 2, apply: true, concept: "effect-size",
        why: ["One person can't refute an average, just as one tall girl doesn't show that girls are taller than boys.", "The 55 is about pairs of people, where chance alone gives 50. It doesn't mean that 55% are helped.", "The average moves a little. Plenty of people don't move at all, and she may be one of them."] },
      { q: "Apply · Chicago commuters were picked at random to talk to a stranger or to sit alone. The talkers had the better journey. Other commuters had guessed the opposite. What may you conclude?", options: ["They guessed wrongly about such a chat", "People with strangers to talk to live better lives", "People who love talking were the ones who chose to do it"], a: 0, apply: true, concept: "social-connection",
        why: ["They expected it to be worse, and on average it was better. That is just what was tested.", "It was one journey, and one mood. A whole life is a much larger claim.", "Nobody chose. They were picked at random, so the talkers weren't a special kind of person."] },
      { q: "Apply · The happiest students in a study nearly all had strong relationships. \"So find a friend, and you'll be one of the happiest,\" says Wes. What has he missed?", options: ["Nobody can say what a strong relationship really is", "Something can be needed and still not be enough", "The happiest students may not have told the truth"], a: 1, apply: true, concept: "social-connection",
        why: ["The researchers did find ways to measure it. The gap in his reasoning is somewhere else.", "Nearly all of the happiest had it, and so did some who were less happy. It may also run the other way.", "Their friends and their daily notes were checked as well. That isn't where his step goes wrong."] }
    ],
    stories: "A character who follows ten rules for happiness is funny, and a little sad. Let her keep her list faithfully every night. Then let someone turn up at the door with a broken bicycle and nowhere to be, and let her forget the list.",
    ref: "Ask three things of \"X makes you happier\": how big, how sure, and compared with what? Good relationships go with being happy, but don't guarantee it. Giving helps in some tests and not in others. Gratitude lists have a real, small effect, about 55 in 100 in pairs. Thin evidence means \"not checked\", not \"useless\".",
    dialogue: { id: "X3.5", title: "Three good things", start: "a",
      nodes: {
        a: q("ren", "pleased", "Day three of my list! Toast again. I think I feel happier. So it works, doesn't it?", [
          c("How would you know it's the list?", ["know", "how"], "b1", "You asked how Ren would know that it was the list."),
          c("Yes, if you feel better.", ["yes", "better"], "b2", "You said that it works if he feels better."),
          c("A little, for some people.", ["little", "some"], "b3", "You told Ren that it helps some people a little.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("ren", "thinking", "Well, I feel better than on Monday. Although Monday was the dentist.", [
          c("Then compare it with an ordinary week.", ["compare", "ordinary"], "c", "You sent Ren to compare it with an ordinary week."),
          c("That's why studies use two groups.", ["studies", "groups"], "c", "You explained why studies use two groups."),
          c("Then you can't tell, and that's fine.", ["tell", "fine"], "c", "You were content not to know.")],
          c("", [], "c", "You helped Ren to think about the dentist.")),
        b2: q("kurenai", "curious", "He also started going to bed earlier on Monday. Shall we print a poster about that instead?", [
          c("Yes, sleep may be the real reason.", ["sleep", "reason"], "c", "You thought that it might be the sleep."),
          c("It doesn't matter why. He's happier.", ["matter", "why"], "c", "You said that the reason doesn't matter."),
          c("Try each one on its own.", ["each", "own"], "c", "You wanted to try each one on its own.")],
          c("", [], "c", "You weighed the list against the early nights.")),
        b3: q("ren", "conceding", "A little? The poster had capital letters. I was hoping for a lot.", [
          c("A little is still worth one minute.", ["worth", "minute"], "c", "You said that a little is worth a minute."),
          c("Then put your time into something bigger.", ["bigger", "time"], "c", "You pointed Ren at something bigger."),
          c("Capital letters aren't evidence.", ["capital", "evidence"], "c", "You reminded Ren that capitals aren't evidence.")],
          c("", [], "c", "You told Ren what a little is worth.")),
        c: q("kurenai", "curious", "Sana has been on her own all week. You could call on her, or finish your list. If you go, whom are you doing it for?", [
          c("For her. That's what friends are.", ["for her", "friends"], "e1", "You would go for Sana's sake."),
          c("For both of us. Why choose?", ["both", "choose"], "e2", "You would go for both of you."),
          c("For me, to be honest. It cheers me up.", ["for me", "honest", "cheers"], "e3", "You admitted that it cheers you up.")],
          c("", [], "e1", "You answered Kurenai in your own words.")),
        e1: end("kurenai", "pleased", "Then you aren't using a method at all. Aristotle would say that you're just living well. It may show up in your mood, and it may not."),
        e2: end("ren", "pleased", "That's my answer too. And I'm putting it on the list. \"Three: went to see Sana.\" Is that allowed?"),
        e3: end("kurenai", "thinking", "That is honest, and it isn't a crime. Go anyway. See if it is still about you by the time the tea is cold.")
      } }
  });

  /* ================= X3.6 Checkpoint: a good life, measured and lived ================= */
  L({ id: "X3.6", n: 6, unit: "X3", title: "Checkpoint: a good life, measured and lived", kind: "checkpoint",
    can: "Look at one life twice, as a psychologist and as Aristotle, and say what each of them sees.",
    concepts: [], main: null,
    pages: [
      { t: "The happiest man in the valley", blocks: [
        { h: "A prize, and a card to write" },
        { story: "Idris Vane has driven the library van over the hills for years, and he retires on Friday. The council wants to give him a prize: THE HAPPIEST MAN IN THE VALLEY. It has his survey answers to prove it. \"We just need a line for the card,\" says the mayor, and he gives the file to Ren. Ren reads it twice. \"It's a good file,\" he says slowly. \"I'm not sure that it's about the right thing.\"" },
        { h: "What the survey shows" },
        { p: "Every few years the valley survey asked him for two scores from 0 to 10." },
        { table: { head: ["Age", "What was going on", "My life", "Yesterday"], rows: [
          ["45", "Office job in the city", "6", "5"],
          ["46", "First month on the van", "8", "9"],
          ["49", "Same job, same van", "8", "6"],
          ["53", "Van scrapped, a year with no work", "4", "3"],
          ["57", "Three years on a new van", "7", "6"],
          ["61", "This spring", "8", "6"]] } },
        { h: "What else is in the file" },
        { list: [
          "He left the city job for the van, and his pay went from £64,000 to £32,000.",
          "Mrs Pell lives where the road ends. When her eyes failed, he began to stay an hour and read to her. That was nine years ago.",
          "He has a quick temper. He used to shout at drivers on the narrow lanes. He has worked at it, and most days now he waves.",
          "He and Tam have been friends since school. Tam once told him to his face that he was hiding from his family. Idris was furious, and then he rang his sister.",
          "A firm lent him a headset last winter: the drive, the hills, the grateful faces, and none of the rain. He gave it back after one evening. \"It felt just the same,\" he said, \"and nobody got a book.\"",
          "A leaflet is stuck to his dashboard. \"OUR APP LIFTS YOUR MOOD! PROVED ON 40,000 PEOPLE.\" He uses it to stop the window rattling."] },
        { p: "You have two ways of looking at this life. Use both before you write the card." }
      ] }
    ]
  });
  M.checkpoint({ unit: "X3", title: "Happiness checkpoint · The happiest man in the valley",
    concepts: ["subjective-wellbeing", "life-satisfaction", "hedonic-adaptation", "set-point", "experience-machine", "income-and-happiness", "diminishing-returns", "social-connection", "effect-size"],
    cards: ["subjective-wellbeing:1", "life-satisfaction:0", "hedonic-adaptation:1", "set-point:0", "experience-machine:1", "income-and-happiness:0", "diminishing-returns:1", "social-connection:0", "effect-size:0"],
    apply: [
      { q: "\"His scores prove that he lives better than anyone in the valley,\" says the mayor. What do the scores really show?", options: ["How his life feels and looks to him", "How well he lives, as Aristotle meant it", "How much good he has done in the valley"], a: 0, concept: "subjective-wellbeing",
        why: ["Both scores are his own report: one of a day, and one of his life. That is subjective well-being.", "He may well live well. But the survey asked how it seems to him, and not how he lives.", "Mrs Pell could tell you about that. Nobody asked her, and it isn't in the scores."] },
      { q: "This spring he gave his life an 8, and yesterday a 6. Yesterday it rained, and the heater broke. How can both be honest?", options: ["They can't. He is one person, so one score is a slip", "The 8 is the average of all his days so far, wet and dry", "One judges the whole, and the other reports a day"], a: 2, concept: "life-satisfaction",
        why: ["They answer two different questions. There is no need for them to match.", "Nobody adds up thousands of days to answer that. He was asked what he makes of his life as a whole.", "A wet day can be a small part of a life that he is glad of."] },
      { q: "In his first month on the van, his \"yesterday\" was a 9. Three years later it was a 6, with the same job and the same hills. What is the likeliest reason?", options: ["He had come to dislike the van and the valley", "His first delight had faded as he got used to it", "He had stopped being honest with the people who ask"], a: 1, concept: "hedonic-adaptation",
        why: ["Then his score for his life should have dropped too. It stayed at 8.", "The cause stayed the same and the feeling faded. What he thinks of his life didn't fade with it.", "Nothing in the file suggests it, and there is a much more ordinary reason."] },
      { q: "Look down the \"Yesterday\" column. It jumps to 9 once and drops to 3 once. The other four times it is 5 or 6. What does that look like?", options: ["A usual level that he tends to drift back to", "A sign that nothing in life affects him at all", "Proof that his genes have fixed next year's score"], a: 0, concept: "set-point",
        why: ["That is the idea of a set point. Six answers are only a hint of one, and set points can move.", "A new job and a lost one both moved him a long way. He came back, which is a different thing.", "Genes have something to do with why people differ. They don't write one man's score for next year."] },
      { q: "\"It felt just the same, and nobody got a book.\" Which view is Idris taking when he gives the headset back?", options: ["That feeling good is a bad thing and ought to be avoided", "That if it feels the same, nothing can be missing", "That doing it matters, and not only the feeling"], a: 2, concept: "experience-machine",
        why: ["He never says that. He liked the evening. He says that it wasn't enough.", "That is what somebody would say who kept the headset. The feelings were the same, and he still found something missing.", "He wants to bring books to people. The headset gave him the feeling of having done it."] },
      { q: "His pay was halved, and his scores went up. \"So earning less makes you happier,\" says the mayor. What is the best reply?", options: ["\"Yes, and all of the large studies say the same.\"", "\"It's one life, and more than his pay changed.\"", "\"It can't be. People with more money are always happier.\""], a: 1, concept: "income-and-happiness",
        why: ["They say the opposite, by a little: on average, higher pay goes with feeling better.", "He got work that he loves, and hills to drive over. One case with two changes can't tell you which one did it.", "Nobody found \"always\". It is a small difference between averages, with plenty of people on both sides."] },
      { q: "The council has £1,000 left. It could go to Idris, who earns £34,000, or to the hall's cleaner, who earns £17,000. Where would diminishing returns say that it adds most to someone's well-being?", options: ["Idris, as he has earned it over all these years", "The same for both, as £1,000 is always £1,000", "The cleaner, as it's a bigger share of her pay"], a: 2, concept: "diminishing-returns",
        why: ["That may be a good reason to give it to him. It is about what he deserves, not about what the money adds.", "The number is the same. What it changes in a life isn't.", "The same sum is twice as big a share for her. Whether that settles who should get it is a further question."] },
      { q: "\"He's happy, and he has a friend like Tam,\" says the mayor. \"So friends are all you need.\" What does the evidence allow him to say?", options: ["Good friends go with happiness, but don't guarantee it", "Friends will make anyone happy, as long as there is at least one", "Friends have little to do with it, as he works alone all day"], a: 0, concept: "social-connection",
        why: ["The happiest people nearly all have good relationships. So do plenty of people who are less happy.", "That turns \"needed\" into \"enough\". The studies don't support it.", "Working alone isn't having nobody. Tam and Mrs Pell are a large part of the file."] },
      { q: "\"PROVED ON 40,000 PEOPLE,\" says the leaflet. What is the first thing about the app's effect that it leaves out?", options: ["How many people were in the test", "How large the difference was", "If the test was done on people"], a: 1, concept: "effect-size",
        why: ["It is there in capital letters. It is also the easiest thing to be impressed by.", "With that many people, even a change too small to notice can look certain. \"Proved\" says nothing about size.", "It says so. What it doesn't say is what happened to them, and compared with whom."] }
    ],
    map: { claims: ["\"The happiest man in the valley\" is the wrong thing to put on the card.", "The scores show how his life seems to him, and not how he lives.", "He gave back a headset that felt just the same as the real thing.", "What is best in the file is what he does: the reading, the temper, the call to his sister.", "His own judgement of his life is high, and it counts for something.", "Nobody knows his life from the inside as he does."],
      model: [{ t: 0, j: null, d: 0 }, { t: 1, j: "because", d: 1 }, { t: 2, j: "because", d: 2 }, { t: 3, j: "because", d: 1 }, { t: 4, j: "but", d: 1 }, { t: 5, j: "because", d: 2 }] },
    synthesis: { q: "Is Idris's a good life, and what should the card say? Answer in a few bullets. What do his two scores show, and what do they leave out? What would Aristotle look at in the file, and what would he find? Bring in one finding from this unit, with how large or how sure it is. Where do the two ways of looking agree, and where do they part? Finish with where you stand, and what would change your mind.",
      rubric: [
        { t: "Says which kind of happiness the scores measure, and names something that they leave out", concept: "subjective-wellbeing", rung: "Explain" },
        { t: "Says what Aristotle would look at, living and acting well over a whole life, and backs it with a fact from the file", concept: "eudaimonia", rung: "Explain" },
        { t: "Uses a finding from this unit fairly, and says how large it is, how sure it is, or whom it doesn't cover", concept: "effect-size", rung: "Evaluate" },
        { t: "Says where the psychologist and Aristotle agree about Idris, and where they part", concept: "life-satisfaction", rung: "Evaluate" },
        { t: "Says whether feeling good would be enough on its own, with a reason: the headset is one way in", concept: "experience-machine", rung: "Evaluate" },
        { t: "Says where you stand, whichever side that is, and names something that would change your mind", concept: "subjective-wellbeing", rung: "Evaluate" }] }
  });

  M.spine();
})();
