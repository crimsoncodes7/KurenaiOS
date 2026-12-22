/* Kurenai OS — data/content/mind-y1b.js
   Mind · Psychology · Y1.U1, How memory works: Y1.6 to Y1.9 (docs/mind-plan.md §2.1).
   AUTHORED and original, on F2's shape (js/data/content/mind-f2.js lists the page blocks). Every
   finding names its study and carries its evidence tag (invariant 141). One block is new to Y1:
     { self: { lab: "scene", t } }            an experiment on yourself (js/modules/mindself.js)
   The witness, the café, the club and the fair are invented; so is any number called invented. */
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

  /* ================= Y1.6 Memory is rebuilt, not replayed ================= */
  C({ id: "reconstruction", name: "Reconstruction", lesson: "Y1.6", gist: "Remembering builds the scene again from pieces. It doesn't play a recording.",
    keyPoints: ["Remembering rebuilds an event from stored pieces; it doesn't play a recording", "Gaps are filled with what usually happens and with what you heard later", "The filled-in parts feel just like the rest", "The gist tends to survive better than the details"],
    cards: [["What does it mean to say that memory is reconstructive?", "Remembering rebuilds an event from stored pieces, filling the gaps. It doesn't play back a recording."],
      ["When you rebuild a memory, where can the filled-in parts come from?", "From what usually happens in scenes like that, and from what you saw or heard afterwards."],
      ["Why can't you easily spot the filled-in parts of a memory?", "They feel just like the rest. Nothing marks them as guesses."]],
    links: [{ to: "schema", type: "fills gaps from" }, { to: "misinformation-effect", type: "is open to" }] });
  C({ id: "schema", name: "Schema", lesson: "Y1.6", gist: "Your outline of how a kind of thing usually goes.",
    keyPoints: ["A schema is a mental outline of a familiar kind of place, event or person", "It helps you understand quickly and recall what fits", "It can also supply details that fit but were never there", "Odd details may be dropped, or turned into something familiar"],
    cards: [["What is a schema?", "A mental outline of how a familiar kind of place, event or person usually is."],
      ["Name one way a schema helps memory and one way it misleads it.", "It helps you understand and recall what fits. It can also add details that fit but were never there."]],
    links: [{ to: "reconstruction", type: "supplies" }, { to: "base-rate", type: "works like" }] });
  C({ id: "misinformation-effect", name: "The misinformation effect", lesson: "Y1.6", gist: "Something you hear afterwards turns up in what you remember.",
    keyPoints: ["Something false you learn after an event can turn up in your memory of it", "A question can carry the false detail without anyone meaning it to", "Most people in a study may resist it, but some don't", "A clear warning makes it weaker"],
    cards: [["What is the misinformation effect?", "Something false that you learn after an event turns up in how you remember the event."],
      ["How can a question plant a detail?", "By taking it for granted. \"What colour was his hat?\" tells you that he had one."],
      ["What makes the misinformation effect weaker?", "A clear warning that some of what you heard afterwards may be wrong."]],
    confusables: ["source-confusion"], links: [{ to: "source-confusion", type: "often works through" }, { to: "reconstruction", type: "slips into" }] });
  R("reconstruction", {
    evaluate: judge("Two sisters want to write down their grandfather's stories. One says, \"Record him once, now, before he tells them any more. Every telling changes them.\" The other says, \"Let him tell them as often as he likes. The stories are how he remembers.\"",
      "Whose plan would you follow?",
      "Picks a plan, and uses the idea that each telling is a rebuild",
      "Gives the best point for the other sister's plan",
      "Says what the stories are for, or when, your choice would change") });
  R("schema", {
    explain: { q: "Explain to a friend how knowing what a classroom is like can both help and spoil your memory of one." },
    evaluate: judge("A museum shows its new guides a script of what visitors usually ask. After a month, the guides describe their visitors quickly and clearly. A manager worries: \"They're telling me what's in the script, not who came in.\"",
      "Should the museum keep using the script?",
      "Takes a side, and says what the outline does to what the guides notice or recall",
      "Gives the outline's best benefit, or its worst cost, against your side",
      "Names a kind of visitor or a purpose for which your answer would change") });
  R("misinformation-effect", {
    explain: { q: "Explain to a friend how a question asked after an event can change what somebody remembers of it." },
    evaluate: judge("After a scuffle at a match, the coach brings all the players together to talk it over, so that everyone agrees on what happened. Then each of them writes a statement.",
      "Is talking it over first a good idea?",
      "Takes a side, and says how one player's detail could end up in another's memory",
      "Gives the best reason for doing it the other way",
      "Names a situation, or a purpose, where your answer would change") });
  L({ id: "Y1.6", n: 6, unit: "Y1.U1", title: "Memory is rebuilt, not replayed", kind: "explain",
    can: "Say how a memory gets details that were never there, and ask a question that doesn't add any.",
    concepts: ["reconstruction", "schema", "misinformation-effect"], main: "reconstruction", sittings: [2],
    prompt: { q: "Explain to a friend why remembering is more like rebuilding than replaying." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "\"You burned the biscuits at the spring fair,\" Ren says. \"The alarm went off, and I ran in with a wet towel.\" Kurenai puts down her cup. \"There was no alarm. And I was the one holding the towel.\" They look at each other. Each of them can see it perfectly." },
        { vote: { q: "What is going on?", options: ["One of them is lying", "One of them has forgotten it", "Both remember it, and somebody is wrong"] } },
        { self: { lab: "scene", t: "Read a short scene, then answer questions about it. Do it now, before the next page tells you what to look for." } }
      ] },
      { t: "The idea", blocks: [
        { h: "Not a recording: a rebuild" },
        { list: ["You don't store a film of your day.", "You store pieces: what it meant, a few details, how it felt.", "To remember, you put the scene together again from those pieces.", "Where a piece is missing, something likely goes in."] },
        { p: "Say you try to recall a café you sat in last week. Three things go into the picture:" },
        { table: { head: ["Where it comes from", "What it adds", "Was it there?"], rows: [["What you noticed", "a chipped blue cup", "Yes"], ["What cafés are usually like", "an apron on the barista", "No. You filled it in"], ["What a friend said later", "\"that awful music\"", "You only heard it from her"]] } },
        { list: ["In your head, all three look the same.", "Nothing marks the apron as a guess."] },
        { h: "The outline that fills the gaps" },
        { p: "A schema is your outline of how something usually goes. You have one for cafés, lessons, birthdays and boss fights." },
        { fork: { from: "Your café schema", to: ["You recall the till. It was there.", "You \"recall\" the apron. It wasn't."], caption: "One outline, two effects. It helps you remember, and it helps you invent." } },
        { callout: { t: "This is mostly a good design", body: "You seldom need every detail of a day. You need what it meant. Rebuilding from the gist is quick, and it is usually close enough." } },
        { concepts: ["reconstruction", "schema"] }
      ] },
      { t: "The case", blocks: [
        { h: "Schemas at work" },
        { evidence: { tag: "robust", t: "A strange story grows familiar", body: "In Cambridge, Frederic Bartlett asked people to read a Native American story that was strange to them, then to retell it again and again as time passed. Their versions lost details, and odd parts turned into familiar ones: canoes could become boats. He counted very little. When two researchers repeated it in 1999, they did count, and distortion grew with time. There is a limit: people told firmly to avoid errors make fewer of them.", src: "Bartlett 1932; repeated by Bergman & Roediger 1999; the limit, Gauld & Stephenson 1967" } },
        { evidence: { tag: "robust", t: "The books that weren't there", body: "People waited for less than a minute in a room set up as a student's office. Then came a surprise: what was in it? They did best on the things an office should have. Some recalled books as well. There were no books.", src: "Brewer & Treyens 1981" } },
        { h: "A detail that arrives later" },
        { p: "Elizabeth Loftus and John Palmer showed students a film of a car crash. Some were asked how fast the cars were going when they \"smashed into\" each other. For others the words were \"hit\", or there was no question about speed. A week later: did you see any broken glass? There was none." },
        { table: { head: ["The question a week before", "Said yes, out of 50"], rows: [["\"smashed into\"", "16"], ["\"hit\"", "7"], ["no question about speed", "6"]] } },
        { list: ["One word, and more people remembered glass.", "But look at the rest: 34 of the 50 who heard \"smashed\" still said no."] },
        { evidence: { tag: "robust", t: "The misinformation effect", body: "In a later study, people watched slides of a car at a road sign. A question then mentioned a sign: the right one for some, the wrong one for others. Given the right one, about three in four picked the slide they had seen. Given the wrong one, about two in five did. Many studies since have found the effect, though its size varies a lot.", src: "Loftus & Palmer 1974, second experiment (the table above); Loftus, Miller & Burns 1978 (the sign)" } },
        { concepts: ["misinformation-effect"] }
      ] },
      { t: "The pushback", blocks: [
        { h: "\"So memory is useless?\"" },
        { list: ["No. The gist is often right. It is the details that drift.", "What you saw clearly and cared about tends to be harder to change.", "A study shows what can happen, not how often it happens in your life."] },
        { evidence: { tag: "robust", t: "A warning helps", body: "Across 25 studies, people were told afterwards that some of what they had heard might be wrong. On average that cut the effect to less than half. How much it helped differed a lot from study to study.", src: "Blank & Launay 2014, a review that adds up many studies" } },
        { h: "Is the first memory gone?" },
        { evidence: { tag: "debated", t: "Overwritten, or outvoted?", body: "People do report the later detail. Why is argued over. Some may never have noticed the real one, so they take what they are given. Some may hold both and pick the wrong one. When a test offered the real detail against a brand-new one, misled people did about as well as anyone.", src: "McCloskey & Zaragoza 1985; for a real change in memory, Loftus, Schooler & Wagenaar 1985" } },
        { evidence: { tag: "debated", t: "A whole event that never happened", body: "Researchers slipped a made-up story, being lost in a shopping centre as a child, in among true ones. They judged that about a quarter of people came to remember it, at least in part. A larger repeat in 2023 said 35%, though only 14% said themselves that they remembered it. Critics who went back through the answers say that the true figure is far lower, and that some of those people had been lost at another time. Other researchers have defended it.", src: "Loftus & Pickrell 1995; Murphy and colleagues 2023; the critics, Andrews & Brewin 2024; the reply, Wade and colleagues 2025" } },
        { callout: { t: "Ask an open question", body: "\"What happened?\" adds nothing. \"What colour was his hat?\" adds a man and a hat. If you want somebody's memory and not your own, start open." } }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "What do you do when you remember last week's lunch?", options: ["Play back a stored recording of it", "Find the whole memory or none of it", "Rebuild it from pieces and guesses"], a: 2,
        why: ["It can feel that way, but nothing like a film was stored.", "Memory is rarely all or nothing. You often get part of it, and fill in the rest.", "Some pieces were stored. Likely details fill the gaps, and they feel the same."] },
      { q: "Apply · You have told the story of the missed ferry ten times. You now clearly remember the captain waving. Your friend says she made that up as a joke, on the third telling. What is the best explanation?", options: ["The memory was fixed on the day, so she is mistaken", "Each telling rebuilt it, and her joke got in", "You must have been lying a little every time you told it"], a: 1, apply: true, concept: "reconstruction",
        why: ["A memory isn't fixed on the day. Ten tellings are ten chances for it to change.", "You rebuilt it each time from what you had, and by the fourth telling that included the wave.", "Lying needs you to know that it is false. You can see the captain as clearly as the ferry."] },
      { q: "Apply · A guest describes a child's birthday party: the cake, the candles, the balloons. The photos show no balloons at all. Where did they most likely come from?", options: ["Her outline of what parties usually have", "A different party that somebody described", "Her eyesight, which must have been poor"], a: 0, apply: true, concept: "schema",
        why: ["Balloons fit the outline, so they fill the gap without being noticed.", "It could happen, but nothing here says that anybody told her about another party.", "She didn't misread something in the room. There was nothing there to mistake for balloons."] },
      { q: "Apply · Your brother saw what happened in the canteen, and you didn't. You want what he remembers, with nothing added. What do you ask first?", options: ["\"How angry was the boy who pushed in?\"", "\"Which door did the tall boy leave by?\"", "\"What did you see happen in there?\""], a: 2, apply: true, concept: "misinformation-effect",
        why: ["It tells him that somebody pushed in, and that he was angry.", "It hands him a tall boy and an exit. If neither is right, both may stay.", "It takes nothing for granted. You can ask about details once he has told you his own."] },
      { q: "In the crash study, 16 of 50 who heard \"smashed\" said they saw glass, and 7 of 50 who heard \"hit\". What does that show?", options: ["Most people can be made to see things", "A single word can shift some answers", "Everyone stores the wording, not the film"], a: 1,
        why: ["Most didn't. 34 of the 50 who heard \"smashed\" said there was no glass.", "The film was the same. The word differed, and more people said yes to the glass.", "Then all 50 would have said yes. Most of them reported the film correctly."] },
      { q: "Which of these is still argued about?", options: ["Whether the later detail replaces the first memory", "Whether wording can shift what some people report", "Whether a clear warning makes any difference at all"], a: 0,
        why: ["The report changes. Whether the first memory is lost, was never stored or is only outvoted is still debated.", "That has been found again and again since the 1970s.", "Added up over 25 studies, warnings cut the effect to less than half on average."] }
    ],
    stories: "An unreliable narrator doesn't have to lie. Let two characters remember the same night, each sure of it, and let the reader notice the one detail that neither could have seen.",
    ref: "Remembering is rebuilding. Schemas fill the gaps with what is usual, and later questions can add what is false. The gist holds better than the details. Ask open questions first.",
    dialogue: { id: "Y1.6", title: "Who held the towel?", start: "a",
      nodes: {
        a: q("ren", "serious", "I can see myself holding that wet towel. How could I see it if it didn't happen?", [
          c("You rebuilt it, and it feels real.", ["rebuilt", "rebuil", "feels"], "b1", "You told Ren that a rebuilt memory feels like a real one."),
          c("Then it happened. You were there.", ["happened", "were there", "true"], "b2", "You trusted Ren's picture because it was so clear."),
          c("You've told that story too often.", ["told", "often", "telling"], "b1", "You pointed at the many tellings.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("kurenai", "curious", "I see my hands on it just as clearly. Which of us should give way?", [
          c("Neither. Clear isn't the same as right.", ["neither", "clear"], "c", "You said that a clear picture settles nothing."),
          c("The one who tells it more often.", ["more often", "tells", "telling"], "c", "You trusted the memory that had been told less."),
          c("Look for a photo from that day.", ["photo", "look", "picture"], "c", "You wanted something outside both their heads.")],
          c("", [], "c", "You weighed two clear memories.")),
        b2: q("kurenai", "thinking", "I was there too, and I see it in my own hands. What now?", [
          c("Then one clear picture must be wrong.", ["wrong", "one clear", "must be"], "c", "You saw that two clear memories can't both be right."),
          c("Maybe you both held a towel.", ["both", "maybe"], "c", "You looked for a story in which both are right.")],
          c("", [], "c", "You looked for a way out.")),
        c: q("ren", "thinking", "There's Mika. She was in the kitchen too. What do I ask her?", [
          c("\"I held the towel, didn't I?\"", ["didnt i", "i held"], "e2", "You let Ren ask with the answer in the question."),
          c("\"What do you remember about it?\"", ["what do you", "remember"], "e1", "You had Ren ask an open question."),
          c("\"Who was holding the towel?\"", ["who was", "holding"], "e3", "You had Ren ask who, but not whether.")],
          c("", [], "e1", "You chose Ren's question yourself.")),
        e1: end("kurenai", "pleased", "Good. Whatever she says will be hers. If she mentions a towel, that means something, because nobody gave it to her."),
        e2: end("ren", "conceding", "And if she says yes, I'll never know if she remembered it or I did. Fine. I'll ask again, properly. Except that now I've already said it."),
        e3: end("kurenai", "thinking", "Better: it doesn't say who. But it still hands her a towel. Ask what happened first, and save that one for later.")
      } }
  });

  /* ================= Y1.7 Should one confident eyewitness be enough? ================= */
  C({ id: "confidence-accuracy", name: "Confidence and accuracy", lesson: "Y1.7", gist: "How sure a witness is can tell you something, if you ask at the right time and in a fair way.",
    keyPoints: ["At a first, fair test, surer witnesses tend to be right more often", "Low confidence at the first test is a warning sign, however fair the test", "Confidence can grow later without any new memory, as when someone says \"well done\"", "Even a very sure witness can be wrong"],
    cards: [["When does a witness's confidence tell you most about whether they are right?", "At the first test, if the test is fair and nobody has reacted to their answer yet."],
      ["How can a witness become surer without remembering anything more?", "By hearing that they were right, or by being asked again and again."],
      ["What does low confidence at the first test tell you?", "That the risk of a mistake is high, even if the witness sounds certain later on."]],
    links: [{ to: "calibration", type: "is a case of" }, { to: "misinformation-effect", type: "is blind to" }] });
  C({ id: "source-confusion", name: "Source confusion", lesson: "Y1.7", gist: "Remembering something, but being wrong about where it came from.",
    keyPoints: ["You can remember a thing and lose track of where it came from", "The source is often worked out when you recall it, and it can be worked out wrongly", "A face can be familiar for an innocent reason", "Asking \"where do I know this from?\" is a check, not a cure"],
    cards: [["What is source confusion?", "Remembering something but being wrong about where it came from: seen, heard, read or imagined."],
      ["A face in a line-up feels familiar. Why might that mislead a witness?", "It may be familiar from somewhere else, such as a bus, a shop or a photo shown earlier."],
      ["Source confusion and the misinformation effect: what is the difference?", "The misinformation effect is a false detail turning up in a memory. Source confusion is one way it happens: you take what you heard for what you saw.", "distinction"]],
    confusables: ["misinformation-effect"], links: [{ to: "misinformation-effect", type: "helps explain" }, { to: "independent-evidence", type: "can fake" }] });
  R("confidence-accuracy", {
    explain: { q: "Explain to a friend when \"I'm certain\" is good evidence, and when it isn't." } });
  R("source-confusion", {
    explain: { q: "Explain to a friend how you can remember something clearly and still be wrong about where you got it." } });
  L({ id: "Y1.7", n: 7, unit: "Y1.U1", title: "Should one confident eyewitness be enough?", kind: "contested",
    can: "Say when a witness's confidence means something, and take a position on how far to trust it.",
    concepts: ["confidence-accuracy", "source-confusion"], main: "confidence-accuracy", sittings: [2],
    prompt: { q: "Should one confident eyewitness be enough to decide who did it?", options: ["Yes, if she was sure at a first, fair test", "Yes, unless someone can show a reason to doubt her", "No: something else should always back her up", "It depends on what happens to the person she names"] },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "The café's lucky cat is gone from the counter. The only customer at the time was Mika. The owner lays six photos on the table, and she points at once. \"Him. I'm completely sure. I'd know that face anywhere.\" The owner nods slowly. Then he picks up the phone." },
        { vote: { q: "How much should \"completely sure\" add?", options: ["A lot: she was there", "A little: people do make mistakes", "Nothing: anyone can feel sure", "It depends on how she was asked"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "Sure when? Sure how?" },
        { p: "For years many psychologists said that a witness's confidence tells you almost nothing. The answer now looks more interesting. It depends on when you ask, and how." },
        { table: { head: ["When she says how sure she is", "What it tells you"], rows: [["At the first test, and the test was fair", "Quite a lot. Surer witnesses are right more often"], ["At the first test, and she is unsure", "A warning. The risk of a mistake is high"], ["Later, after \"well done\" or many retellings", "Very little. It may have grown by itself"]] } },
        { h: "What makes a test fair?" },
        { p: "In a line-up, a witness looks at several people, or their photos, and says which one it was, or that none of them was." },
        { list: ["One suspect only. The rest are known to be innocent.", "The suspect doesn't stand out from the others.", "She is told that the person may not be there at all.", "Whoever runs the test doesn't know which one is the suspect.", "She says how sure she is at once, before anyone reacts."] },
        { h: "Right face, wrong place" },
        { p: "Memory is often better at keeping a thing than at keeping where it came from. Taking one source for another is called source confusion." },
        { fork: { from: "His face feels familiar", to: ["He was in the café today", "He is on her bus each morning"], caption: "The feeling is the same. The source has to be worked out, and it can be worked out wrongly." } },
        { concepts: ["confidence-accuracy", "source-confusion"] }
      ] },
      { t: "The case", blocks: [
        { h: "For trusting her: the first answer means something" },
        { evidence: { tag: "robust", t: "Surer, and more often right", body: "Two researchers went through many experiments, and studies done with police forces, in which adults picked someone from a line-up. When the test was fair and it was the first one, confidence and accuracy went together, and very sure witnesses were seldom wrong. When they were unsure, the risk of a mistake was high under any conditions.", src: "Wixted & Wells 2017, a review of many studies" } },
        { h: "Against: how sureness grows" },
        { evidence: { tag: "robust", t: "\"Good, you identified the suspect\"", body: "People watched a video of someone, then picked a person from a line-up. The real person wasn't among them, so everyone was wrong. Some, chosen at random, were told, \"Good, you identified the suspect.\" Asked later, those people said they had been surer all along, had had a better view and had paid more attention. Studies with about 7,000 people in all have found the same.", src: "Wells & Bradfield 1998; added up by Steblay, Wells & Douglass 2014" } },
        { list: ["Nothing about their memory had improved.", "They weren't pretending. The praise changed how they saw their own memory."] },
        { h: "Against: an innocent face" },
        { evidence: { tag: "debated", t: "The bystander who gets picked", body: "People watched a film of a robbery. Some had also seen an innocent man elsewhere in it. They were nearly three times as likely to pick him from the line-up as people who hadn't. Most of those who picked him thought the two men were one person, and a warning that they weren't put it right. Other studies, in shops, mostly didn't find the effect. When it happens is still being worked out.", src: "Ross, Ceci, Dunning & Toglia 1994; mostly not found by Read and colleagues 1990" } }
      ] },
      { t: "The pushback", blocks: [
        { h: "How far does it hold outside the laboratory?" },
        { evidence: { tag: "debated", t: "Real cases are messier", body: "In the United States, DNA tests have cleared people whom a witness had wrongly named. Researchers could get the records of 161 of those trials. In 91 of them, 57%, the records show an early warning: the witness had been unsure, had picked somebody else or nobody, or had never seen the face. Some researchers say that listening to the first answer would have helped. Others say the records are too thin to tell, and that sure first answers can be wrong as well.", src: "Garrett 2011, as counted by Berkowitz, Garrett, Fenn & Loftus 2022; the other side, Wixted & Wells 2017" } },
        { h: "The best case for \"enough\"" },
        { list: ["Many wrongs have one witness and nothing else. If one is never enough, nobody can put those right.", "A sure first answer in a fair test is real evidence. Ignoring it is a mistake too.", "We trust one careful person's word all the time."] },
        { h: "The best case for \"never enough\"" },
        { p: "Suppose, to pick a number, that witnesses this sure are right 95 times in 100. That sounds like plenty." },
        { list: ["In 1,000 such cases, 50 innocent people are named.", "You can't tell which 50. Those witnesses are as sure as the rest.", "A second clue that doesn't depend on her memory would catch many of them."] },
        { callout: { t: "Where they really disagree", body: "Both sides can agree about how memory works. The argument is about which mistake is worse, naming the wrong person or letting the right one go, and how much of each we can live with. A study can't settle that for you." } },
        { note: "This lesson is about evidence. What the law asks for differs from country to country, and it isn't covered here." }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "When does a witness's confidence tell you most?", options: ["At a first, fair test, before anyone reacts", "On the day that everything is finally decided", "After she has told the story many times over"], a: 0,
        why: ["Nothing has had a chance to push it up or down yet. That is why it is written down there and then.", "By then she may have been praised, questioned and shown photos. Her sureness may have grown by itself.", "Retelling makes a story smoother and easier to say. It adds no new memory."] },
      { q: "Apply · A shopper picks a photo and says, \"I think so… maybe 40%.\" The manager says, \"That's who we thought!\" A week later she says that she was always sure. What should you use?", options: ["The later answer, since she has had time to think", "The first answer, before the manager spoke", "The middle of the two, to be fair to both of them"], a: 1, apply: true, concept: "confidence-accuracy",
        why: ["What came in between was praise, not a better look. Time added sureness and no memory.", "It is the only one that came from her memory alone. At 40% it is a warning, not a yes.", "One of the two is spoiled. Mixing it in only spoils the other."] },
      { q: "Apply · You tell a great joke at lunch as your own. Your friend says he told it to you last month. You honestly remember making it up. What probably happened?", options: ["You stole it on purpose, and won't admit it", "He is remembering your joke as being his own", "You kept the joke and lost its source"], a: 2, apply: true, concept: "source-confusion",
        why: ["You honestly remember making it up. A thief would know where it came from.", "That happens too, so it is worth asking. But he can name when he told you, and you can't say when you made it up.", "The words stayed and the source didn't. With no source attached, \"I thought of it\" is an easy guess."] },
      { q: "Apply · Before the line-up, a helper shows a witness one man's photo and asks, \"Have you ever seen him?\" Next day she picks that man. Why is that a problem?", options: ["He may be familiar only from the photo", "One night is too long to remember a face", "She can't be sure of anything after a photo"], a: 0, apply: true, concept: "source-confusion",
        why: ["His face would feel familiar either way. She can't easily tell the photo from the scene.", "Faces can last far longer than a night. The trouble is what was added in between.", "Too strong. She may well be right, but her pick no longer shows that she saw him there."] },
      { q: "Apply · Two witnesses, two fair first tests. One says \"certain\", and the other says \"it could be him\". They pick different people. Which is the fairest reading?", options: ["The certain one is right, so the other can be dropped", "Neither tells you anything, since memory can't be trusted", "Lean towards the certain one, then look for more"], a: 2, apply: true, concept: "confidence-accuracy",
        why: ["Likelier, not settled. A sure witness can be wrong, and the other one disagrees.", "In fair first tests, surer witnesses are right more often. That is worth something.", "Her sureness counts here. It moves you, and then you check."] }
    ],
    stories: "Give a mystery an honest witness who is wrong. Show the small moment that made her certain: a nod, a photo, a \"well done\". The reader should be able to find it later.",
    ref: "Ask once, fairly and early, and write down how sure they are. That number means something. A later one may only be an echo. A familiar face may be familiar from somewhere else.",
    dialogue: { id: "Y1.7", title: "I'd know that face anywhere", start: "a",
      nodes: {
        a: q("ren", "serious", "She was there, and she's certain. What more do you want?", [
          c("To know when she became certain.", ["when", "became"], "b1", "You asked Ren when she became certain."),
          c("Something that isn't her memory.", ["something", "isnt", "else"], "b2", "You wanted a clue from outside her head."),
          c("Nothing. That's enough for me.", ["nothing", "enough"], "b3", "You took her word as enough.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("kurenai", "curious", "Suppose her first words were, \"I think it's him.\" The owner smiled, and then it was \"I'm certain.\" What changed?", [
          c("Only how sure she feels.", ["only", "feels", "sure"], "c", "You said that only her sureness had grown."),
          c("She thought it over and remembered.", ["thought", "remembered", "over"], "b4", "You thought that more memory had come back."),
          c("The owner told her with a smile.", ["owner", "smile", "told"], "c", "You blamed the smile.")],
          c("", [], "c", "You looked for what had changed.")),
        b4: q("kurenai", "thinking", "In those few seconds? She had no second look at him. All she got was a smile. Which answer would you write down?", [
          c("The first one, before the smile.", ["first", "before"], "c", "You kept the answer that came before the smile."),
          c("The second. She'd know best.", ["second", "know best"], "c", "You kept the answer that came after the smile.")],
          c("", [], "c", "You chose which answer to write down.")),
        b2: q("ren", "sceptical", "There isn't anything else. No camera, no prints. Do we just let him go?", [
          c("Yes. One memory isn't enough.", ["yes", "one memory"], "c", "You would let him go rather than rely on one memory."),
          c("Not if her first answer was sure.", ["first", "not if"], "c", "You would act on a first answer that was sure."),
          c("Keep looking before we decide.", ["looking", "before", "keep"], "c", "You put off deciding until there was more.")],
          c("", [], "c", "You faced having nothing else.")),
        b3: q("kurenai", "thinking", "Suppose you were the one she pointed at, and you had been at home all day.", [
          c("Then I'd want a second clue.", ["second", "clue", "want"], "c", "In his place, you wanted a second clue."),
          c("I'd accept it. Mistakes happen.", ["accept", "mistakes", "happen"], "c", "You held to your rule, even against yourself.")],
          c("", [], "c", "You put yourself in his place.")),
        c: q("ren", "thinking", "So which is worse: we blame someone who didn't do it, or we let off someone who did?", [
          c("Blaming someone who didn't.", ["blaming", "didnt", "innocent"], "e1", "You said that blaming the wrong person is worse."),
          c("Letting off someone who did.", ["letting", "off", "did"], "e2", "You said that letting the right person go is worse."),
          c("They're equally bad.", ["equal", "same", "equally"], "e3", "You weighed the two mistakes the same.")],
          c("", [], "e3", "You answered Ren in your own words.")),
        e1: end("kurenai", "pleased", "Then you'll ask for more than one memory, and you'll sometimes let the right person go. Say so when you take your position."),
        e2: end("kurenai", "thinking", "Then one good witness may do for you. The price is that some of the people named will be innocent, and you won't know which."),
        e3: end("ren", "amused", "Equal? Then the likelier story wins every time, even at 51%. I'm not sure that you'd really want that.")
      } }
  });

  /* ================= Y1.8 What sleep does for memory ================= */
  C({ id: "consolidation", name: "Consolidation", lesson: "Y1.8", gist: "After you learn something, the memory goes on settling. Sleep seems to help.",
    keyPoints: ["Consolidation is a new memory becoming more stable after you learn it", "It goes on after the studying stops, awake as well as asleep", "On average people keep a little more after sleep than after the same time awake", "Sleep works on what you took in; it can't add what you never learned"],
    cards: [["What is consolidation?", "The way a new memory becomes more stable after you have learned it, awake or asleep."],
      ["How big is the effect of sleep on remembering what you learned before it?", "Real on average, but small to medium, and it varies with the task and the test."],
      ["Name two explanations of why sleep helps memory.", "Shelter: nothing new comes in to get in the way. Active work: the sleeping brain goes over the new memories."],
      ["Why can't sleep help with a page you never took in?", "Consolidation settles what was stored. If nothing was stored, there is nothing to settle."]],
    links: [{ to: "forgetting-curve", type: "slows" }, { to: "interference", type: "may shelter from" }] });
  R("consolidation", {
    apply: [
      { q: "A friend plays a recording of French verbs all night while he sleeps. He has never studied them. From what you know about consolidation, what should he expect in the morning?", options: ["Most of the verbs, since the brain is busy settling memories at night", "Little or nothing, since there was nothing there to settle", "The first and last verbs, but none of the ones in the middle"], a: 1,
        why: ["It is busy with what he took in while he was awake. These verbs never got in.", "Consolidation works on memories that already exist. He has to learn them first.", "That pattern comes from a list you pay attention to. He was asleep."] },
      { q: "You learn a dance on Monday, sleep, and find it a little easier on Tuesday. Your brother says that this proves sleep improved it. What is the fairest reply?", options: ["It fits, but resting or just getting warmed up could also explain it", "He is right: a skill can only get any better while you are fast asleep", "He is wrong: sleep has nothing to do with skills or with movement"], a: 0,
        why: ["One person and one night can't separate sleep from the other things that changed.", "Skills also get better while you practise, and some of the gain after a break is simply rest.", "That goes too far the other way. Sleep and skills have been linked in many studies. How is debated."] }],
    evaluate: judge("A school wants to help its pupils remember more. It could start an hour later, or it could keep the hour and use it for revision. The head says, \"Sleep fixes memories. Science says so. Start later.\"",
      "Is the head's reason good enough?",
      "Takes a side, and uses what studies of sleep and memory do or don't show",
      "Gives the best point for the other plan",
      "Names what you would need to know about these pupils, or this plan, to change your mind") });
  L({ id: "Y1.8", n: 8, unit: "Y1.U1", title: "What sleep does for memory", kind: "explain",
    can: "Say how sleep helps memory, how much, and which parts scientists still argue about.",
    concepts: ["consolidation"], main: "consolidation", sittings: [2],
    prompt: { q: "Explain to a friend what sleep does for what they learned today, without overselling it." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "Kurenai and Ren learn the same twenty words. She learns them at nine in the evening, goes to bed, and is tested at nine in the morning. He learns them at nine in the morning, has a normal day, and is tested at nine in the evening. Twelve hours each. \"May the better brain win,\" says Ren." },
        { vote: { q: "Who will remember more?", options: ["Kurenai, who slept", "Ren, who was awake", "No difference: it's twelve hours each"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "Learning goes on after you stop" },
        { list: ["A new memory is fragile. Then it becomes more stable.", "That settling is called consolidation.", "Some of it happens in hours. Some of it can go on for weeks or longer.", "It happens while you are awake too. Sleep seems to be a good time for it."] },
        { h: "Two ways that sleep could help" },
        { table: { head: ["Idea", "What sleep would do", "If only this were true"], rows: [["Shelter", "Keep new things out, so nothing gets in the way", "Quiet rest while awake could do the same job"], ["Active work", "Go over the day's new memories and strengthen them", "Sleep would do something that rest can't"]] } },
        { list: ["The first is Y1.5's interference: a day is full of new things, and a night isn't.", "For the second, there are signs that the sleeping brain replays patterns from the day.", "Both could be true. How much each one does is still argued about."] },
        { callout: { t: "It settles. It doesn't add.", body: "Sleep can only work on what got in. If you weren't attending, or never understood it, there is little there to settle." } },
        { concepts: ["consolidation"] }
      ] },
      { t: "The case", blocks: [
        { h: "A century of the hook's experiment" },
        { p: "In 1924 John Jenkins and Karl Dallenbach had people learn lists of made-up syllables, then tested them after hours of sleep or hours awake. After sleep they had kept more. It was a tiny study. So what happens when you add up all the later ones?" },
        { evidence: { tag: "robust", t: "People keep more after sleep", body: "One review added up 271 groups of people from 177 papers. On average, those who slept between learning and the test remembered more than those who stayed awake. The gap was medium-sized. It shrank, but didn't vanish, once the authors allowed for studies that find nothing and never get published.", src: "Berres & Erdfelder 2021; the first study, Jenkins & Dallenbach 1924" } },
        { h: "How big is that, really?" },
        { p: "Take one person at random who slept and one who didn't. How often does the sleeper remember more? With no effect at all it would be 50 times in 100." },
        { table: { head: ["What was compared", "The sleeper does better, in 100 pairs"], rows: [["Slept or awake after learning, all studies", "about 62"], ["The same, allowing for missing studies", "about 58"], ["Slept or kept up all night, before learning", "about 67"], ["Slept or kept up all night, after learning", "about 58"]] } },
        { note: "The reviews give the size of the gap, not these counts. The counts are worked out from it, as if scores spread out in the usual bell shape." },
        { list: ["So it is real, and it is modest. Plenty of people who stay awake beat plenty who sleep.", "The biggest number is for sleep before learning. A tired brain takes less in."] },
        { evidence: { tag: "robust", t: "A night without sleep costs you", body: "Another review added up studies in which people were kept awake all night, either before learning or after it. Both hurt memory, and the night before hurt more. The authors add a warning: many of the studies were small, and some with no effect are probably missing.", src: "Newbury, Crowley, Rastle & Tamminen 2021 (the last two rows above)" } }
      ] },
      { t: "The pushback", blocks: [
        { h: "Not every finding has held up" },
        { evidence: { tag: "failed", t: "Sleep as armour", body: "A much-cited study found that sleep protects a memory against something confusing that you learn next day. When another team repeated it with about twice as many people, the confusing words did as much harm to the sleepers as to those who had stayed awake. They don't say there is no such protection, only that the evidence for it is weaker than it looked.", src: "Ellenbogen, Hulbert, Jiang & Stickgold 2009; repeated by Bailes, Caldwell, Wamsley & Tucker 2020" } },
        { evidence: { tag: "debated", t: "How strong is it, and why?", body: "Two sleep researchers looked back over their own field. Several of its key findings had not come out the same way when they were repeated. Their view: sleep's help may be smaller, more tied to the kind of task, and less reliable than the textbooks say.", src: "Cordi & Rasch 2021" } },
        { evidence: { tag: "debated", t: "A nudge in the night", body: "In one version, you learn where objects go while each one makes its own sound. Later, in deep sleep, some of those sounds are played softly. Over 91 experiments with cues like these, the cued memories came out a little stronger on average. The results vary a lot, and the cues were for things that people had already learned while awake.", src: "Hu, Cheng, Chiu & Paller 2020, a review of sleep cueing" } },
        { h: "Was it the sleep?" },
        { p: "Look at the hook again. Ren was tested in the evening and Kurenai in the morning. If she wins, sleep isn't the only difference: the time of day is different too. That is a confounder. Good studies add a second pair who are tested at the same hour, or use a daytime nap." },
        { callout: { t: "What this lesson is not", body: "It says what studies of memory have found. It isn't advice about how you should sleep. If your sleep worries you, talk to someone you trust or to a doctor." } }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "What is consolidation?", options: ["Going over your notes again before bed", "A new memory becoming more stable", "Swapping old memories for new ones"], a: 1,
        why: ["That is studying. Consolidation is what happens to the memory afterwards, without you trying.", "It starts after you learn, and it goes on both awake and asleep.", "Nothing has to be thrown out. The new memory itself is settling."] },
      { q: "Over all the studies, how much does sleep after learning help?", options: ["A lot: people who sleep nearly always win", "Not at all, once you count every study", "Somewhat: a modest gain, on average"], a: 2,
        why: ["The sleeper wins about 58 to 62 times in 100. Without any effect it would be 50.", "It shrinks when missing studies are allowed for, but it doesn't vanish.", "It is real on average, and too small to count on for one person on one night."] },
      { q: "Apply · Ana read a chapter while she watched a film, and took in almost nothing. \"It's fine,\" she says, \"I'll sleep on it.\" What does consolidation do for her?", options: ["Very little: not much got in", "A great deal: that is what the night is for", "It brings back the parts that she missed"], a: 0, apply: true, concept: "consolidation",
        why: ["Attention is the gate. What didn't get in can't be made stable.", "The night works on what the day took in, and this chapter barely got in.", "Nothing brings back what was never stored. She has to read it again."] },
      { q: "Apply · The night before a test, Ben can sleep now, or stay up all night with chapters he hasn't seen. Going only by the memory studies, what is the main cost of staying up?", options: ["None, because he gets eight more hours to study in", "He would forget everything that he learned last week", "New pages go in badly, and settling is disturbed"], a: 2, apply: true, concept: "consolidation",
        why: ["The hours aren't free. A tired brain takes less in, and that is the larger effect in the studies.", "Far too strong. The effects are modest averages, not a wipe-out.", "Both sides are hurt: learning when you haven't slept, and keeping what you have just learned."] },
      { q: "Apply · A study tests sleepers at 9 a.m. and non-sleepers at 9 p.m. The sleepers win. What would best show that it was the sleep?", options: ["A nap study: both groups are tested at the same hour", "A larger study, with the same two times for the tests", "Asking the people in each group how well they slept"], a: 0, apply: true, concept: "consolidation",
        why: ["Now the time of day is the same for both, and only the sleep differs.", "More people would repeat the same problem more exactly. The time of day still differs.", "Useful to know, but it doesn't separate sleep from the hour of the test."] }
    ],
    stories: "A character who has been up all night still remembers last year perfectly well. It is tonight that won't stay: the name she was just told, the turning she just took. Let the mistake come from there.",
    ref: "Consolidation: a new memory settles after you learn it. Sleep helps a modest amount on average, and a night without it hurts new learning more. It works only on what got in. Why it helps is still argued about.",
    dialogue: { id: "Y1.8", title: "I'll sleep on it", start: "a",
      nodes: {
        a: q("ren", "amused", "So I read the chapter once, go to bed, and my brain does the rest. Perfect. What's wrong with that?", [
          c("It can only settle what got in.", ["settle", "got in", "only"], "b1", "You told Ren that sleep works on what got in."),
          c("Nothing. That's what sleep is for.", ["nothing", "for"], "b2", "You agreed that sleep would do the rest."),
          c("The effect is smaller than you think.", ["smaller", "effect", "small"], "b1", "You told Ren that the effect is modest.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("kurenai", "curious", "Then is it worth going to bed at all, with a test tomorrow?", [
          c("Yes. Tired brains take less in.", ["yes", "tired", "less in"], "c", "You said that a tired brain learns badly."),
          c("Yes, for more reasons than memory.", ["reasons", "more reasons"], "c", "You said that sleep isn't only about memory."),
          c("Not if there's a chapter left to read.", ["chapter", "left", "not if"], "c", "You put the unread chapter first.")],
          c("", [], "c", "You weighed a night's sleep.")),
        b2: q("kurenai", "thinking", "Ren read it once, on his phone, with music on. How much did he hand over for the night to work on?", [
          c("Not much, then.", ["not much", "little"], "c", "You saw that little had gone in."),
          c("Enough. He did read it.", ["enough", "read"], "c", "You counted one distracted reading as enough.")],
          c("", [], "c", "You guessed what had gone in.")),
        c: q("ren", "sceptical", "I saw a headline: \"Sleep doubles your memory.\" Do I believe it?", [
          c("No. Ask how big, and in how many people.", ["how big", "how many", "many people"], "e1", "You asked how big the effect was, and in whom."),
          c("Yes. There's a hundred years of research.", ["hundred", "years", "yes"], "e2", "You leaned on a century of research."),
          c("No. Sleep does nothing for memory.", ["does nothing", "nothing"], "e3", "You threw the whole finding out.")],
          c("", [], "e1", "You judged the headline yourself.")),
        e1: end("kurenai", "pleased", "Those two questions do for most headlines. Here the answer is: real, modest, and still being argued about."),
        e2: end("kurenai", "thinking", "A hundred years says that it helps. It doesn't say \"doubles\". A true finding can still have a false headline."),
        e3: end("ren", "conceding", "Now that's too far, even for me. It's small. It isn't nothing.")
      } }
  });

  /* ================= Y1.9 Checkpoint: the witness's statement ================= */
  L({ id: "Y1.9", n: 9, unit: "Y1.U1", title: "Checkpoint: the witness's statement", kind: "checkpoint",
    can: "Read two statements by one honest witness, and say what each can and can't tell you.",
    concepts: [], main: null,
    pages: [
      { t: "The case of the model ship", blocks: [
        { h: "Saturday, the winter fair" },
        { story: "At twenty past four the model ship is gone from the display table. Mika ran the raffle stall across the hall. She is honest, she wants to help, and she has now made two statements. \"They don't match,\" says Ren. \"So she's lying.\" Kurenai lays them side by side. \"Or she's remembering,\" she says." },
        { table: { head: ["She was asked", "First: 20 minutes after", "Second: nine days after"], rows: [
          ["Who was at the table?", "\"Somebody in a grey coat. I didn't see a face.\"", "\"The caretaker, in his grey coat.\""],
          ["Carrying anything?", "\"I don't know.\"", "\"His red toolbox.\""],
          ["What else?", "\"No bear. I'd have noticed a bear.\"", "\"The blue cloth was on the table, like always.\""],
          ["How sure are you?", "\"About 50%.\"", "\"100%.\""]] } },
        { h: "What Kurenai found out" },
        { list: [
          "While it happened, Mika was counting tickets and answering messages.",
          "The door camera can't see the table. It does show the school's bear mascot walking right past her stall.",
          "That evening somebody wrote in the class chat: \"Was it the man with the red toolbox?\"",
          "On Tuesday the head showed her one photo, the caretaker's, and asked, \"Do you know him?\"",
          "On Thursday she said, \"It could have been him.\" The head said, \"That's what we thought. Well done.\"",
          "A photo of the display table from that Saturday shows bare wood."] },
        { p: "Nobody knows who took the ship. You don't have to say who did. You have to say what Mika's memory can and can't tell us." }
      ] }
    ]
  });
  M.checkpoint({ unit: "Y1.U1", title: "How memory works checkpoint · the witness's statement",
    concepts: ["attention", "inattentional-blindness", "divided-attention", "working-memory", "chunking", "deep-processing", "elaboration", "primacy", "recency", "forgetting-curve", "interference", "retrieval-cues", "reconstruction", "schema", "misinformation-effect", "confidence-accuracy", "source-confusion", "consolidation"],
    cards: ["attention:0", "divided-attention:0", "chunking:0", "elaboration:0", "primacy:0", "recency:0", "forgetting-curve:0", "interference:0", "schema:1", "misinformation-effect:1", "source-confusion:0", "consolidation:0"],
    apply: [
      { q: "The camera shows the bear walking right past Mika's stall. She says that there was no bear. What is the best explanation?", options: ["She has a reason to keep quiet about the bear", "Her attention was on the tickets, so she missed it", "It went by too quickly for anyone's eyes to catch it"], a: 1, concept: "inattentional-blindness",
        why: ["Nothing suggests that. Honest people miss large things in plain view when they are busy.", "Counting took her attention. What isn't attended to can pass right in front of you unseen.", "It walked past her stall. She had time to see it, and nothing to spare for noticing it."] },
      { q: "Mika says, \"I was counting and answering messages at once, so I was wide awake to everything.\" What does that suggest about her view of the table?", options: ["Little of it is likely to have been stored", "Being so busy made her notice more of it", "All of it is stored, and only has to be found"], a: 0, concept: "divided-attention",
        why: ["Two tasks were already sharing one supply. The table got what was left.", "It feels like that. But each task takes from the others, and so does every swap between them.", "What was never attended to was mostly never stored. No amount of asking will find it."] },
      { q: "Mid-count, a helper calls out ten prize numbers to Mika, one after another, before she has found a pen. What will she most likely write down?", options: ["All ten of them, since she heard them just now", "None of them, since nothing lasts without a pen", "A few of them, since ten is too many to hold"], a: 2, concept: "working-memory",
        why: ["Just having heard them isn't enough. There is room for only a few separate things at once.", "A few will still be there. Working memory is small, not empty.", "Ten separate numbers won't fit, and she was already holding her count."] },
      { q: "Another stallholder saw the grey coat too, and nobody has talked to him yet. When should you ask him what he saw?", options: ["In a week or so, when all the fuss has died down", "Any day will do, as it fades at a steady rate", "As soon as you can, since most is lost early"], a: 2, concept: "forgetting-curve",
        why: ["By then much of the detail may have gone, and the chat will have had a week to work on him.", "It isn't steady. The curve drops fast at first and then flattens.", "The early loss is the steepest. Ask soon, and before he hears anybody else's version."] },
      { q: "The second statement has a blue cloth on the table, \"like always\". The photo shows bare wood. Where did the cloth most likely come from?", options: ["From how that table looks at most fairs", "From a second, careful look on that same day", "From the message sent to the class chat"], a: 0, concept: "schema",
        why: ["\"Like always\" gives it away. Her outline of the fair filled the gap with what is usual.", "A second look would have shown bare wood. The cloth wasn't there to be seen.", "The chat spoke of a toolbox and a man. It said nothing about a cloth."] },
      { q: "The red toolbox is in the second statement, and not in the first. What is its most likely source?", options: ["Her own memory, which came back bit by bit", "Somebody's question in the class chat", "Her outline of what a thief usually carries"], a: 1, concept: "misinformation-effect",
        why: ["Memories can come back, but this detail was handed to her that same evening. That is far likelier.", "The question took a man with a red toolbox for granted. Nine days later he is in her memory.", "A toolbox isn't part of most people's idea of a thief. And the chat named this very one, red and all."] },
      { q: "Mika says, \"When I picture it, the caretaker's face just feels right.\" What else could make his face feel that way?", options: ["His grey coat, which is easy to remember", "Her good eyesight, even across the hall", "The photo that she was shown on Tuesday"], a: 2, concept: "source-confusion",
        why: ["A coat isn't a face. At first she said that she hadn't seen one.", "She told us that she saw no face. Good eyes can't add one afterwards.", "It made his face familiar. She may be taking \"I've seen him\" for \"I saw him there\"."] },
      { q: "She has gone from 50% to 100% sure. What does the rise tell you?", options: ["Little, since it came after praise", "A lot, since she has had time to think", "That she was too modest the first time"], a: 0, concept: "confidence-accuracy",
        why: ["\"Well done\" makes people surer without giving them any more memory. The 50% is the number to keep.", "Time brought the chat, a photo and praise. None of them is a better look at the table.", "Nothing suggests it. At 50%, with no face seen, her first answer fits what she could have stored."] },
      { q: "It is Saturday again, half an hour after the ship went. You want more of what Mika really saw, and nothing else. What is the best way?", options: ["Show her the photos of all the staff, one by one", "Stand her at her stall and ask what she saw", "Ask whether the thief was tall, and had a beard"], a: 1, concept: "retrieval-cues",
        why: ["She saw no face. Photos would only make some faces familiar.", "The place itself brings back what was stored there, and the open question adds nothing.", "Each question hands her a detail. A tall man with a beard may be there next week."] },
      { q: "The head says, \"She has slept on it nine times. By now her memory has settled and filled itself in.\" What is the best reply?", options: ["It would take far more than nine nights to fill in a face", "Sleep wears a memory away, so nothing can be left by now", "Sleep may settle what she took in, but it adds no face"], a: 2, concept: "consolidation",
        why: ["No number of nights would do it. There was no face there to begin with.", "It is the other way round: on average, people keep a little more after sleep.", "Consolidation works on what was stored. \"I didn't see a face\" is what was stored."] }
    ],
    map: { claims: ["Mika's second statement is weak evidence against the caretaker.", "What it adds could have come from somewhere other than the hall.", "The red toolbox was in the class chat that same evening.", "At first she said that she hadn't seen a face.", "She is 100% certain now.", "She became certain only after the head said \"well done\"."],
      model: [{ t: 0, j: null, d: 0 }, { t: 1, j: "because", d: 1 }, { t: 2, j: "because", d: 2 }, { t: 3, j: "because", d: 1 }, { t: 4, j: "but", d: 1 }, { t: 5, j: "but", d: 2 }] },
    synthesis: { q: "The head says: \"Her second statement is fuller, and she's certain. I'm going to act on it.\" Write a short reply in a few bullets. Which statement deserves more weight, and why? What could she hardly have taken in at the time? How did the second one get fuller and surer, if she isn't lying? What should happen next?",
      rubric: [
        { t: "Gives the first statement more weight, and says why: it came sooner, and before anyone had suggested anything", concept: "forgetting-curve", rung: "Explain" },
        { t: "Traces at least one added detail to where it probably came from: the chat, the photo or how things usually look", concept: "misinformation-effect", rung: "Explain" },
        { t: "Explains why 100% now means less than 50% did then", concept: "confidence-accuracy", rung: "Explain" },
        { t: "Says what Mika could hardly have stored while she was counting and answering messages", concept: "attention", rung: "Explain" },
        { t: "Is fair to her: she isn't lying, and part of what she says, such as the grey coat, may well be right", concept: "reconstruction", rung: "Evaluate" },
        { t: "Suggests a next step that doesn't lean on her memory, since his face may feel right only because of Tuesday's photo", concept: "source-confusion", rung: "Evaluate" }] }
  });

  M.spine();
})();
