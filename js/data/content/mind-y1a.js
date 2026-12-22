/* Kurenai OS — data/content/mind-y1a.js
   Mind · Psychology · Y1.U1, How memory works: Y1.1 to Y1.5 (docs/mind-plan.md §2.1). AUTHORED and original.
   Five lessons on the six-page contract in F2's shape (js/data/content/mind-f2.js lists the blocks), each with its
   own concepts and their routes. Y1 adds one block, drawn by js/modules/mindself.js:
     { self: { lab: "order" | "curve" | "scene", t } }   try it on yourself, before the finding is told
   Every finding names its study and carries its mark (invariant 141). A figure is a study's own, or is worked out
   from made-up numbers that the text calls made up.   */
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

  /* ================= Y1.1 Attention is the gate ================= */
  C({ id: "attention", name: "Attention", lesson: "Y1.1", gist: "Picking out a little of what reaches you. What it leaves out is rarely remembered.",
    keyPoints: ["Far more reaches your senses than you can take in", "Attention picks a little of it to work on", "What you don't attend to is rarely stored", "So a lot of \"forgetting\" was never learning in the first place"],
    cards: [["What does attention do?", "It picks out a little of what reaches your senses, so that you can work on it."],
      ["You can't remember a name you heard a minute ago. What may have gone wrong, other than forgetting?", "You may never have stored it. If your attention was elsewhere, there is little to forget."],
      ["Why isn't having your eyes on a page the same as studying it?", "Eyes can rest on words while attention is elsewhere. What you don't attend to is rarely stored."]],
    links: [{ to: "working-memory", type: "feeds" }, { to: "inattentional-blindness", type: "leaves" }] });
  C({ id: "inattentional-blindness", name: "Inattentional blindness", lesson: "Y1.1", gist: "Missing something in plain view because your attention is on something else.",
    keyPoints: ["You can miss something in plain view", "It happens when attention is busy with another task", "The eyes can be right on it", "Most people expect that they would notice"],
    cards: [["What is inattentional blindness?", "Failing to notice something in plain view because your attention is busy with something else."],
      ["Someone looked straight at a thing and didn't see it. How is that possible?", "Looking and attending are different. The eyes can point at it while attention is on another task."]],
    confusables: ["divided-attention"], links: [{ to: "attention", type: "a cost of" }, { to: "calibration", type: "surprises" }] });
  C({ id: "divided-attention", name: "Divided attention", lesson: "Y1.1", gist: "Two tasks that both need thought share one supply, and swapping between them costs.",
    keyPoints: ["Two tasks that both need thought share one supply of attention", "What feels like doing both is mostly swapping between them", "Each swap costs a little time and some mistakes", "Learning suffers more from sharing than remembering does"],
    cards: [["What is a switching cost?", "The extra time and mistakes that come from swapping from one task to another."],
      ["Inattentional blindness and divided attention: what is the difference?", "Blindness: attention is all on one thing, so you miss another. Divided: attention is shared between two tasks, so both suffer.", "distinction"],
      ["When does sharing your attention harm memory more: while learning something, or while recalling it?", "While learning it. Recall gets slower, but memory itself drops far less."]],
    confusables: ["inattentional-blindness"], links: [{ to: "attention", type: "shares out" }, { to: "working-memory", type: "crowds" }] });
  R("attention", {
    evaluate: judge("A student sits in the front row, silent, eyes on the board for the whole hour. Afterwards he can't say what the lesson was about. \"I was paying attention,\" he says. \"I just have a bad memory.\"",
      "Is his memory the problem?",
      "Gives a verdict, and separates looking at something from attending to it",
      "Gives the best point for the other explanation",
      "Says what you would need to know, or try, to tell the two apart") });
  R("inattentional-blindness", {
    explain: { q: "Explain to a friend how somebody can look straight at a thing and not see it." },
    evaluate: judge("A lifeguard is told to count the swimmers in lane four. While she counts, a child in lane one drops his goggles, dives after them and comes up fine. A parent complains: \"It was right in front of her, and she never saw it!\"",
      "Was the lifeguard careless?",
      "Gives a verdict that uses what counting does to attention",
      "Gives the best point for the opposite verdict",
      "Names a change to the job, or to the facts, that would alter your verdict") });
  R("divided-attention", {
    explain: { q: "Explain to a friend what it costs to swap between homework and messages." },
    evaluate: judge("Two friends revise. Ada works in silence. Bo plays music with words he knows by heart. Bo says, \"It isn't a second task. I don't even hear it.\"",
      "Is Bo dividing his attention?",
      "Takes a side, and says what would make the music a second task or not",
      "Gives the best point for the other side",
      "Says how your answer changes with the music, or with the work") });
  L({ id: "Y1.1", n: 1, unit: "Y1.U1", title: "Attention is the gate", kind: "explain",
    can: "Tell a thing you forgot from a thing you never took in, and guard your attention while you learn.",
    concepts: ["attention", "inattentional-blindness", "divided-attention"], main: "attention", sittings: [2],
    prompt: { q: "Explain to a friend why you can't remember something you didn't attend to, even if it was right in front of you." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "Ren is counting cards for a magic trick, lips moving. A visitor walks in, waters every plant on the windowsill and leaves. \"Fifty-two,\" says Ren. \"Did you like her hat?\" Kurenai asks. Ren looks up. \"…Whose hat?\"" },
        { vote: { q: "You watch a short film and count how often a ball is passed. Halfway through, a person in a gorilla suit walks into the middle, beats their chest and walks off. Would you notice?", options: ["Yes, of course", "Probably", "Probably not"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "Memory has a gate" },
        { p: "Right now you are being offered a great deal: the hum of the room, the feel of your sleeve, the edge of the screen. You weren't aware of most of it until you read this line." },
        { list: ["Attention picks out a little of what reaches you.", "What it picks, you can work on, and perhaps keep.", "What it passes over is rarely stored."] },
        { map: { rows: [{ t: "Everything that reaches your senses", d: 0 }, { t: "What you attend to: a small part", j: "then", d: 1 }, { t: "What you work on: smaller still", j: "then", d: 2 }, { t: "What you can remember tomorrow", j: "then", d: 3 }], caption: "Each step keeps only part of the one before. Attention is the first cut." } },
        { callout: { t: "Forgotten, or never there?", body: "You walk upstairs and can't recall locking the door. You may not have forgotten it. If you were thinking about something else, there may be nothing to recall." } },
        { h: "Two ways to miss something" },
        { table: { head: ["", "Where attention is", "What it costs"], rows: [["Inattentional blindness", "All on one thing", "You miss something else in plain view"], ["Divided attention", "Shared between two tasks", "Both tasks get slower or worse"]] } },
        { concepts: ["attention", "inattentional-blindness", "divided-attention"] }
      ] },
      { t: "The case", blocks: [
        { h: "The gorilla" },
        { p: "The film in the first question is real. People counted passes between basketball players while someone in a gorilla suit walked through the game." },
        { evidence: { tag: "robust", t: "Half of us miss the gorilla", body: "Across several versions of the film, about half of the people counting didn't notice the gorilla, or a woman with an umbrella. The harder the counting, the more people missed it.", src: "Simons & Chabris 1999" } },
        { evidence: { tag: "robust", t: "Experts miss it too", body: "24 radiologists searched chest scans for small lumps. The last scan had a picture of a gorilla in it, about 48 times the size of a lump. 20 of the 24 didn't report it. An eye tracker showed that 12 of those 20 had looked right at it.", src: "Drew, Võ & Wolfe 2013" } },
        { list: ["The radiologists weren't careless. They were searching hard for something else.", "Their eyes landed on it. Their attention didn't."] },
        { h: "\"I can do both\"" },
        { p: "Two tasks that both need thought share one supply of attention. So you swap. Here is what swapping can cost, with made-up numbers:" },
        { table: { head: ["A chapter that takes 40 minutes", "Time"], rows: [["Read straight through", "40 minutes"], ["A look at your phone every 5 minutes", "7 looks"], ["Each look: 20 seconds, plus 40 to find your place", "1 minute"], ["The chapter now takes", "47 minutes"]] } },
        { evidence: { tag: "robust", t: "Swapping has a price", body: "Right after a switch from one task to another, people are slower and usually make more mistakes. Having time to get ready makes the cost smaller, but doesn't remove it.", src: "Monsell 2003, a review" } },
        { evidence: { tag: "robust", t: "Sharing attention while you learn", body: "People learned words while also doing a second task. They remembered far fewer later. Doing the second task while recalling the words did much less harm: recall was slower, but memory held up.", src: "Craik, Govoni, Naveh-Benjamin & Anderson 1996" } },
        { p: "So the time to guard your attention is while the thing is going in." }
      ] },
      { t: "The pushback", blocks: [
        { h: "\"But I always notice things\"" },
        { p: "Most people think so. In one American survey, about 78% agreed that something unexpected will grab your attention even when you are busy (Simons & Chabris 2011)." },
        { list: ["You can't notice your own misses. Nobody tells you about the hat.", "So \"I always notice\" is what it feels like, whether or not it is true."] },
        { h: "Does unattended mean gone?" },
        { list: ["Not always. Some of what you don't attend to still has small effects on you.", "People told to ignore a voice sometimes catch their own name in it. In one careful repeat, about 29% did (Röer & Cowan 2021).", "So the gate is not a wall. But what slips past it is little to build an exam answer on."] },
        { h: "Is a phone on the desk enough?" },
        { evidence: { tag: "debated", t: "A silent phone drains your mind", body: "One study found that people did worse on thinking tasks with their own phone in sight, even silent. A careful repeat of one of its experiments found no difference. Reviews of later studies don't settle it.", src: "Ward, Duke, Gneezy & Bos 2017; Ruiz Pardo & Minda 2022" } },
        { p: "USING a phone while you learn is a different matter. That is a second task." }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "What does attention have to do with memory?", options: ["Memory records everything, and attention looks it up later", "What you don't attend to is rarely stored", "They have little to do with one another"], a: 1,
        why: ["That makes memory a camera. Most of what reaches you is never kept at all.", "Attention comes first. What it passes over leaves little or nothing to remember.", "They are tightly linked: attention decides what memory gets to work with."] },
      { q: "In the scan study, many radiologists looked right at the gorilla and didn't report it. What does that show?", options: ["Their eyes were too tired by then to focus on it", "The picture was too faint for anybody to see it", "Looking at something isn't attending to it"], a: 2,
        why: ["The same eyes were finding tiny lumps. Focus wasn't the trouble.", "It could be seen by anyone told to look for it. What mattered was what they were searching for.", "The eyes pointed at it while attention was on lumps. That is why it went unseen."] },
      { q: "Apply · Mei reads a page while planning her weekend. At the bottom she can't say what it was about. What is the best thing to do?", options: ["Read it again, with the planning put aside", "Rest, as her memory must be worn out by now", "Read on, as the page will come back to her later"], a: 0, apply: true, concept: "attention",
        why: ["The page never got past the gate. She needs to attend to it once, not to remember harder.", "Nothing points to a tired memory. Her attention was simply somewhere else.", "It can't come back if it was never stored."] },
      { q: "Apply · A driver looks carefully for cars at a junction, then pulls out in front of a cyclist. \"I looked, and there was nothing there!\" What probably happened?", options: ["Nobody at the junction could have seen the cyclist", "He saw the cyclist, then forgot", "Searching for cars, he missed a bicycle"], a: 2, apply: true, concept: "inattentional-blindness",
        why: ["Possible, but he was close enough to be pulled out on. The driver's own words point elsewhere.", "Forgetting needs something stored. More likely he was never noticed.", "Attention was set for cars. A bicycle in plain view can slip past that."] },
      { q: "Apply · Theo answers messages while he watches a recorded lesson. He says, \"I'm fast, so I lose nothing.\" What is he leaving out?", options: ["Swaps cost time, and learning suffers", "Messages are harder work than lessons are", "Fast people are the worst at swapping tasks"], a: 0, apply: true, concept: "divided-attention",
        why: ["He pays at every swap, and he is sharing his attention at the moment that harms memory most.", "It doesn't matter which one is harder. Both need thought, so they compete.", "Nothing here says so. Fast or slow, he is still swapping."] }
    ],
    stories: "Show the clue on page two, while your hero is busy counting something else. She looked straight at it. When she remembers the room later, let there be a gap where it should be, and let your reader fill it.",
    ref: "Attention is the gate: what you don't attend to is rarely stored. Inattentional blindness: missing what is in plain view. Divided attention: every swap costs, and it hurts most while you are learning.",
    dialogue: { id: "Y1.1", title: "Whose hat?", start: "a",
      nodes: {
        a: q("ren", "sceptical", "I was in the room the whole time. If a woman in a big hat had walked in, I'd have seen her. So was she really there?", [
          c("She was. You were busy counting.", ["busy", "counting", "count"], "b1", "You told Ren that his counting hid the visitor."),
          c("You saw her, then forgot.", ["saw", "forgot", "then"], "b2", "You thought Ren had seen her and forgotten."),
          c("Maybe Kurenai is joking.", ["maybe", "joking", "joke"], "b1", "You wondered whether it was a joke.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("kurenai", "curious", "The plants are wet, so she was here. Ren's eyes were open. What was missing?", [
          c("His attention.", ["attention", "attend"], "c", "You said that his attention was missing."),
          c("Nothing. He's just careless.", ["nothing", "careless", "just"], "c", "You called it carelessness.")],
          c("", [], "c", "You looked for what was missing.")),
        b2: q("kurenai", "thinking", "Forgotten in ten seconds? Ask him the colour of the hat. If he ever had it, a hint might bring it back. What if no hint does?", [
          c("Then he never stored it.", ["never", "stored", "store"], "c", "You decided that it was never stored."),
          c("Then he needs a better hint.", ["better", "needs", "hint"], "c", "You wanted a better hint first.")],
          c("", [], "c", "You asked whether it was ever stored.")),
        c: q("ren", "thinking", "Fine. So from now on I'll attend to everything. Problem solved?", [
          c("You can't. Attention is limited.", ["cant", "limited", "limit"], "e1", "You told Ren that nobody can attend to everything."),
          c("Yes, with enough practice.", ["yes", "practice", "enough"], "e2", "You thought practice might do it."),
          c("Choose what matters, and do that.", ["choose", "matters", "one thing"], "e1", "You told Ren to choose what matters.")],
          c("", [], "e1", "You gave Ren your own advice.")),
        e1: end("kurenai", "pleased", "So the question is never whether you miss things. It is whether you chose what to miss. Next: how much fits on the desk behind the gate."),
        e2: end("kurenai", "thinking", "The radiologists had years of practice, and most of them missed a gorilla. Practice makes you better at finding what you are looking for.")
      } }
  });

  M.spine();
})();
