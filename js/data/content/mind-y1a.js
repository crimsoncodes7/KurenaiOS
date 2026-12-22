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
  /* the last question again, said to somebody who took another road to it: news = { id: what is said } */
  function twin(d, news) {
    var n = d.nodes.c;
    Object.keys(news).forEach(function (id) { d.nodes[id] = q(n.who, n.face, news[id], n.choices, n.other); });
    return d;
  }
  function end(who, face, say) { return { end: true, who: who, face: face, say: say }; }

  /* ================= Y1.1 Attention is the gate ================= */
  C({ id: "attention", name: "Attention", lesson: "Y1.1", gist: "Picking out a little of what reaches you. What it leaves out is rarely remembered.",
    keyPoints: ["Far more reaches your senses than you can take in", "Attention picks a little of it to work on", "What you don't attend to is rarely stored", "So some \"forgetting\" is a thing that never went in"],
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
    keyPoints: ["Two tasks that both need thought share one supply of attention", "What feels like doing both is mostly swapping between them", "Each swap costs a little time and some mistakes", "Sharing harms memory most while you are learning"],
    cards: [["What is a switching cost?", "The extra time and mistakes that come from swapping from one task to another."],
      ["Inattentional blindness and divided attention: what is the difference?", "Blindness: attention is all on one thing, so you miss another. Divided: attention is shared between two tasks, so both suffer.", "distinction"],
      ["When does sharing your attention harm memory more: while learning something, or while recalling it?", "While learning it. A second task during recall takes much less away from what you remember."]],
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
        { fork: { from: "Everything that reaches your senses", to: ["What you attend to: you can work on it, and perhaps keep it", "All the rest: rarely stored"], caption: "Attention makes the first cut. Memory only gets one side of it." } },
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
        { table: { head: ["One chapter", "What it takes"], rows: [["Read straight through", "40 minutes"], ["A look at your phone after every 5 minutes of reading", "7 looks"], ["Each look: 20 seconds, plus 40 to find your place", "1 minute"], ["The chapter with the looks", "47 minutes"]] } },
        { evidence: { tag: "robust", t: "Swapping has a price", body: "Right after a switch from one task to another, people are slower and usually make more mistakes. Having time to get ready makes the cost smaller, but doesn't remove it.", src: "Monsell 2003, a review" } },
        { evidence: { tag: "robust", t: "Sharing attention while you learn", body: "People learned words while also doing a second task. They remembered far fewer later. Doing the second task while recalling the words took away much less, though they were slower at the second task.", src: "Craik, Govoni, Naveh-Benjamin & Anderson 1996" } },
        { p: "So the time to guard your attention is while the thing is going in." }
      ] },
      { t: "The pushback", blocks: [
        { h: "\"But I always notice things\"" },
        { p: "Most people think so. In one American survey, about 78% agreed that people generally notice something unexpected, even while attending to something else (Simons & Chabris 2011)." },
        { list: ["You can't notice your own misses. Nobody tells you about the hat.", "So \"I always notice\" is what it feels like, whether or not it is true."] },
        { h: "Does unattended mean gone?" },
        { list: ["Not always. As a group, people who say they saw nothing still do better than chance when asked where it was (Nartker and colleagues 2025).", "People told to ignore a voice sometimes catch their own name in it. In one careful repeat, about 29% did (Röer & Cowan 2021).", "So the gate is not a wall. But what slips past it is little to build an exam answer on."] },
        { h: "Is a phone on the desk enough?" },
        { evidence: { tag: "debated", t: "A silent phone drains your mind", body: "One study found that people did worse on thinking tasks with their own phone in sight, even silent. A careful repeat of one of its experiments found no difference. Later reviews disagree: some find a small cost, others find none.", src: "Ward, Duke, Gneezy & Bos 2017; Ruiz Pardo & Minda 2022" } },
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
      { q: "Apply · A driver looks carefully for cars at a junction, then pulls out in front of a cyclist. \"I looked, and there was nothing there!\" What probably happened?", options: ["Nobody at the junction could have seen the cyclist", "He never really looked, whatever he says", "Searching for cars, he missed a bicycle"], a: 2, apply: true, concept: "inattentional-blindness",
        why: ["Possible, but he was close enough to be pulled out on. The driver's own words point elsewhere.", "He looked, and carefully. But pointing your eyes at a thing isn't the same as attending to it.", "Attention was set for cars. A bicycle in plain view can slip past that."] },
      { q: "Apply · Theo answers messages while he watches a recorded lesson. He says, \"I'm fast, so I lose nothing.\" What is he leaving out?", options: ["Swaps cost time, and learning suffers", "Messages are harder work than lessons are", "Fast people are the worst at swapping tasks"], a: 0, apply: true, concept: "divided-attention",
        why: ["He pays at every swap, and he is sharing his attention at the moment that harms memory most.", "It doesn't matter which one is harder. Both need thought, so they compete.", "Nothing here says so. Fast or slow, he is still swapping."] }
    ],
    stories: "Show the clue on page two, while your hero is busy counting something else. She looked straight at it. When she remembers the room later, let there be a gap where it should be, and let your reader fill it.",
    ref: "Attention is the gate: what you don't attend to is rarely stored. Inattentional blindness: missing what is in plain view. Divided attention: every swap costs, and it hurts most while you are learning.",
    dialogue: twin({ id: "Y1.1", title: "Whose hat?", start: "a",
      nodes: {
        a: q("ren", "sceptical", "I was in the room the whole time. If a woman in a big hat had walked in, I'd have seen her. So was she really there?", [
          c("She was. You were busy counting.", ["busy", "counting", "count"], "b1", "You told Ren that his counting hid the visitor."),
          c("You saw her, then forgot.", ["saw", "forgot", "then"], "b2", "You thought Ren had seen her and forgotten."),
          c("Maybe Kurenai is joking.", ["maybe", "joking", "joke"], "b1", "You wondered whether it was a joke.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("kurenai", "curious", "The plants are wet, so she was here. Ren's eyes were open. What was missing?", [
          c("His attention.", ["attention", "attend"], "c", "You said that his attention was missing."),
          c("Nothing. He's just careless.", ["nothing", "careless", "just"], "c2", "You called it carelessness.")],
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
      } }, {"c2": "Careless? I counted all fifty-two! My mind was on the cards, that's all. So from now on I'll attend to everything. Problem solved?"})
  });

  /* ================= Y1.2 Working memory ================= */
  C({ id: "working-memory", name: "Working memory", lesson: "Y1.2", gist: "What you can hold and work on right now. It has room for only a few things at once.",
    keyPoints: ["It holds what you are thinking about right now", "It works on things as well as holding them", "It has room for only a few new things at once", "When it is full, something falls off"],
    cards: [["What is working memory?", "What you can hold and work on in your mind right now. It is small and it empties quickly."],
      ["Why is 47 × 36 hard to do in your head, when each step of it is easy?", "You have to hold the half-way results while you work out the rest, and working memory has room for only a few things."],
      ["Working memory feels full. What is the quickest way to free some room?", "Put something down outside your head: write the half-way step on paper."]],
    confusables: ["attention"], links: [{ to: "attention", type: "fed by" }, { to: "chunking", type: "stretched by" }, { to: "cognitive-offloading", type: "relieved by" }] });
  C({ id: "chunking", name: "Chunking", lesson: "Y1.2", gist: "Joining small things into one that you already know, so that it takes one place.",
    keyPoints: ["A chunk is a group that your mind treats as one thing", "You can hold only a few chunks, but each one can be big", "What counts as a chunk depends on what you already know", "So learning makes the desk feel bigger, though it isn't"],
    cards: [["What is a chunk?", "A group of things that you treat as one because you already know it, like SUN for the letters S, U and N."],
      ["Why can a strong chess player remember a position after a glance?", "They see a few familiar groups of pieces. A beginner sees each piece on its own."],
      ["What makes a group of letters or numbers work as a chunk for you?", "You must already know it. Cutting something into pieces doesn't help much if the pieces mean nothing to you."]],
    links: [{ to: "working-memory", type: "saves room in" }, { to: "background-knowledge", type: "built from" }] });
  R("working-memory", {
    evaluate: judge("A teacher shows one crowded slide: a diagram, eight labels, a formula and a paragraph, while she talks about something else. \"They're bright,\" she says. \"They can take it in.\"",
      "Is being bright enough here?",
      "Gives a verdict that uses how little working memory can hold at once",
      "Gives the best point for the teacher's side",
      "Says for which students, or with what change, your verdict would be different") });
  R("chunking", {
    explain: { q: "Explain to a friend how an expert seems to hold more in mind than a beginner." },
    evaluate: judge("A chess coach has beginners learn 200 common patterns by heart before they play a full game. \"Masters think in patterns,\" he says. \"So we start with the patterns.\"",
      "Is it a good way to begin?",
      "Takes a side, and says what the patterns would or wouldn't do for a beginner",
      "Gives the best point for the other side",
      "Says what kind of learner, or how many patterns, would change your answer") });
  L({ id: "Y1.2", n: 2, unit: "Y1.U1", title: "Working memory: a very small desk", kind: "explain",
    can: "See when your mind is overfull, and make room by writing things down and by chunking.",
    concepts: ["working-memory", "chunking"], main: "working-memory", sittings: [2],
    prompt: { q: "Explain to a friend what working memory is, and why it fills up so fast." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "\"Read me the code for the door,\" says Ren. \"I'll remember it.\" Kurenai reads out twelve letters. Ren gets as far as the fifth. \"Again?\" he says. \"Slower. And shorter.\"" },
        { p: "Your turn. Read this line once, look away, and write down as much as you can:" },
        { h: "SU NCA TEG GMA P" },
        { vote: { q: "How many letters did you get, in the right order?", options: ["All 12", "From 6 to 11", "Fewer than 6"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "Now read it again" },
        { p: "SUN CAT EGG MAP. The same letters in the same order. Only the gaps have moved." },
        { fork: { from: "S U N C A T E G G M A P", to: ["As letters: 12 things to hold", "As words you know: 4 things to hold"], caption: "Nothing on the page got shorter. What you know did the work." } },
        { h: "The desk" },
        { p: "Working memory is what you can hold and work on right now. Think of a very small desk." },
        { list: ["Attention decides what gets put on it.", "There is room for only a few things.", "You do your thinking on it too, so work takes up room as well.", "It clears quickly. What you stop thinking about is soon gone."] },
        { h: "What fits: chunks" },
        { list: ["The desk holds a few chunks. A chunk is a group you already know as one thing.", "SUN is one chunk to you. To somebody who can't read English, it is three shapes.", "So the desk stays small, but the things on it can be big."] },
        { h: "Feel it fill up" },
        { p: "Work out 47 × 36 in your head. Every step is easy. Holding them all isn't:" },
        { table: { head: ["What you do", "What you must also hold"], rows: [["47 × 30 = 1,410", "47, and that a × 6 is still to come"], ["47 × 6 = 282", "1,410"], ["1,410 + 282 = 1,692", "Both parts, and any carrying"]] } },
        { callout: { t: "Paper is a second desk", body: "Write 1,410 down and the sum turns easy. You didn't get cleverer. You got more room." } },
        { concepts: ["working-memory", "chunking"] }
      ] },
      { t: "The case", blocks: [
        { h: "Chess at a glance" },
        { evidence: { tag: "robust", t: "Masters see groups, not pieces", body: "Players saw a chess position for a few seconds and rebuilt it from memory. Strong players got far more of it right than beginners. When the pieces had been put down at random, most of that advantage went. A small one stayed.", src: "Chase & Simon 1973; Gobet & Simon 1996" } },
        { list: ["If masters simply had bigger desks, random boards would be easy for them too.", "They aren't. What masters have is thousands of familiar groups, and a random board has few of them."] },
        { h: "From 7 digits to 79" },
        { evidence: { tag: "robust", t: "The runner who learned to hold 79 digits", body: "A student known as S.F. practised for about two years. He began at 7 digits and reached 79. He was a runner, so he turned digits into race times. When he was given letters instead, he could still hold only about 7. A second person was later trained the same way.", src: "Ericsson, Chase & Faloon 1980; Chase & Ericsson 1982" } },
        { list: ["Say the digits are 4 1 2 5. He might hear \"4 minutes, 12.5 seconds\": one thing, not four.", "His desk never grew. The letters show that.", "What grew was what he could put in each place, and how he filed the groups."] },
        { h: "What this means for you" },
        { list: ["Write down half-way steps. Don't be proud about it.", "Meet new things a few at a time, then join them up.", "Practise the small parts until each is one thing. Then the big task fits."] }
      ] },
      { t: "The pushback", blocks: [
        { h: "Seven things, or four?" },
        { evidence: { tag: "debated", t: "How many fit?", body: "In 1956 George Miller wrote of about 7 chunks, partly as a playful turn of phrase. Nelson Cowan later argued that it is nearer 4, once people can't repeat things to themselves or group them. Others doubt that there is one fixed number at all.", src: "Miller 1956; Cowan 2001" } },
        { p: "\"Only a few\" is safe to say. Be careful of anybody who gives you an exact number." },
        { h: "Can you buy a bigger desk?" },
        { evidence: { tag: "debated", t: "Brain training", body: "Games that drill working memory make people better at tasks much like the drill. A review of 87 studies found no convincing gain in reasoning, reading or arithmetic when the comparison group had also done some training. Some researchers still report small gains.", src: "Melby-Lervåg, Redick & Hulme 2016, a review" } },
        { p: "Learning your subject is a surer way to get more onto the desk. It gives you bigger chunks." },
        { h: "Is it really a desk?" },
        { p: "No. The desk is a picture to think with. Some researchers say working memory isn't a separate place at all, but the part of your long-term memory that is lit up right now." }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "What is working memory?", options: ["A lasting store for facts you have practised", "What you can hold and work on right now", "The part of the brain that does school work"], a: 1,
        why: ["That is long-term memory. Working memory empties within moments.", "It both holds and works, and it has room for only a few things.", "You use it for everything: following a joke, crossing a road, planning tea."] },
      { q: "Why is SUN CAT EGG MAP easier to hold than SU NCA TEG GMA P?", options: ["You already know the groups", "There are fewer letters in it", "The gaps make you read it slowly"], a: 0,
        why: ["Each word is one thing to you, so there are four things to hold.", "Count them: both have 12, in the same order.", "Both lines have gaps. Only one has gaps in places that mean something."] },
      { q: "Apply · Learning the guitar, Ines has to think about six finger positions for one change of chord. A year later she just thinks \"now G\". What changed?", options: ["Her working memory grew to hold more", "The songs she plays now are easier ones", "Six positions became one thing to hold"], a: 2, apply: true, concept: "chunking",
        why: ["That is what it feels like. Give her a new instrument and the old limit is back.", "The chord is the same chord. What changed is how she holds it.", "Practice tied the six into one chunk, which leaves room to think about the music."] },
      { q: "Apply · Omar understands every step of a long maths problem. He does it in his head and loses track half-way. What would help most?", options: ["Working faster, before he can forget", "Writing down each half-way result", "Reading the question over once more"], a: 1, apply: true, concept: "working-memory",
        why: ["Hurrying adds slips, and the results still take up room.", "It takes the results off the desk and leaves room for the next step.", "He understood it. The trouble starts later, when he has too much to hold."] },
      { q: "Apply · Someone who loves history has to hold 106614922012 in mind for a minute. Which way of seeing it should work best for her?", options: ["1066, 1492, 2012", "10, 66, 14, 92, 20, 12", "106, 614, 922, 012"], a: 0, apply: true, concept: "chunking",
        why: ["Three dates she already knows, so three things to hold.", "Six things, and none of them means anything to her yet.", "Four tidy groups, but tidy isn't the same as known. Each is still three digits."] }
    ],
    stories: "Give your genius a full desk. He plans the perfect robbery, and then someone asks his name, and the third step is gone. What a clever person drops under pressure tells us what they were holding.",
    ref: "Working memory: what you hold and work on right now. Room for only a few things. A chunk is a group you already know, and it takes one place. Too much to hold? Write it down.",
    dialogue: twin({ id: "Y1.2", title: "Twelve letters and a door", start: "a",
      nodes: {
        a: q("ren", "serious", "I read a whole novel in a day, and I can't hold twelve letters. Is something wrong with my memory?", [
          c("No. They were just twelve loose things.", ["twelve", "loose", "things"], "b1", "You told Ren that twelve loose things won't fit."),
          c("You should practise more.", ["practise", "practice", "more"], "b2", "You told Ren to practise."),
          c("Novels are easier than letters.", ["novels", "easier", "novel"], "b1", "You said that a novel is easier to hold.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("kurenai", "curious", "The novel had hundreds of thousands of letters. Why didn't those spill off the desk?", [
          c("He read words, not letters.", ["words", "meaning", "not letters"], "c", "You said that he took in words, not letters."),
          c("He forgot most of them.", ["forgot", "most", "forget"], "c3", "You said that most of the letters were forgotten.")],
          c("", [], "c", "You compared the novel with the door code.")),
        b2: q("kurenai", "thinking", "S.F. practised for two years and got to 79 digits. Then they gave him letters, and he was back to about 7. What did his practice build?", [
          c("Ways to group digits.", ["group", "ways", "digits"], "c", "You said that practice built ways to group digits."),
          c("A bigger memory.", ["bigger", "memory"], "c2", "You thought practice had built a bigger memory.")],
          c("", [], "c", "You asked what practice builds.")),
        c: q("ren", "thinking", "So how do I get through the door tomorrow?", [
          c("Turn it into words you know.", ["words", "turn", "know"], "e1", "You told Ren to find words in the code."),
          c("Write it on your hand.", ["write", "hand", "paper"], "e2", "You told Ren to write it down."),
          c("Repeat it all night.", ["repeat", "night", "over"], "e3", "You told Ren to repeat it.")],
          c("", [], "e1", "You gave Ren a plan for tomorrow.")),
        e1: end("kurenai", "pleased", "Sun, cat, egg, map. Four things, and he'll have them at the door without trying. Next: why meaning keeps things after they leave the desk."),
        e2: end("kurenai", "thinking", "It will work, until he washes his hands. Paper is a fine second desk. Just know what you have put there, and what you have learned."),
        e3: end("kurenai", "thinking", "That may get him to the door, if nobody speaks to him on the way. Four words he knows would weigh far less than twelve letters he doesn't.")
      } }, {"c2": "If his memory had grown, the letters would have fitted too. So he got better at digits, not bigger. How do I get through the door tomorrow?", "c3": "The letters, yes. I never needed them: I had the words, and what they meant. So how do I get through the door tomorrow?"})
  });

  /* ================= Y1.3 Meaning makes it stick ================= */
  C({ id: "deep-processing", name: "Deep processing", lesson: "Y1.3", gist: "Working on what a thing means. It sticks better than working on how it looks or sounds.",
    keyPoints: ["Working on meaning is deeper than working on looks or sound", "What you do with a thing decides how well it sticks", "Trying hard to remember adds little if you skip the meaning", "Practise in the way you will have to use it"],
    cards: [["What is deep processing?", "Working on what something means and how it fits with what you know, not just on how it looks or sounds."],
      ["A surprise memory test: which question about a word helped most, its capitals, its rhyme, or whether it fits a sentence?", "Whether it fits a sentence. You can't answer that without its meaning."],
      ["When can shallow practice beat deep practice?", "When the test asks for the shallow thing, such as a rhyme or an exact spelling. Practise what you will need to do."]],
    confusables: ["elaboration"], links: [{ to: "elaboration", type: "done by" }, { to: "attention", type: "needs" }] });
  C({ id: "elaboration", name: "Elaboration", lesson: "Y1.3", gist: "Adding links between something new and what you already know.",
    keyPoints: ["Elaboration ties something new to what you already know", "\"Why is that true?\" is the simplest way to start", "Each link is one more way back to the fact", "It needs some knowledge to work with, and a right answer"],
    cards: [["What is elaboration?", "Tying something new to what you already know: a reason, an example, a comparison."],
      ["What is the simplest question to elaborate a fact with?", "\"Why is that true?\" Answer it from what you already know, then check the answer."],
      ["Deep processing and elaboration: what is the difference?", "Deep processing means working on the meaning at all. Elaboration is one way to do it: adding links to what you know.", "distinction"]],
    confusables: ["deep-processing"], links: [{ to: "deep-processing", type: "a way to" }, { to: "retrieval-cues", type: "makes" }, { to: "background-knowledge", type: "needs" }] });
  R("deep-processing", {
    evaluate: judge("To prepare for a spelling bee, Tam writes each word out ten times. His sister says, \"That's shallow. Learn what they mean, and the spelling will come.\"",
      "Whose advice should he take?",
      "Takes a side, and says what the test will ask him to do",
      "Gives the best point for the other side",
      "Says for what kind of word, or test, your answer would change") });
  R("elaboration", {
    explain: { q: "Explain to a friend why asking \"why is that true?\" helps a fact to stick." },
    evaluate: judge("Ivo is new to chemistry. For every fact in chapter one he makes up a reason of his own and moves on. \"I'm elaborating,\" he says. He hasn't checked any of them.",
      "Is Ivo studying well?",
      "Gives a verdict, and says what making up reasons does for him",
      "Gives the best point for the opposite verdict",
      "Says what he could change, or know first, that would alter your verdict") });
  L({ id: "Y1.3", n: 3, unit: "Y1.U1", title: "Meaning makes it stick", kind: "explain",
    can: "Turn a fact you are staring at into one that stays, by asking what it means, why it is true and where it belongs.",
    concepts: ["deep-processing", "elaboration"], main: "deep-processing", sittings: [2],
    prompt: { q: "Explain to a friend why copying a page out neatly can leave so little behind, and what to do instead." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "Ren has copied out the whole chapter. Twice. In blue, with a ruler. \"Beautiful,\" says Kurenai, and closes the book. \"What was it about?\" Ren opens his mouth. Ren closes his mouth. \"…It was about nine pages.\"" },
        { vote: { q: "You see the word CANDLE for a moment, and answer one question about it. Later there is a surprise memory test. Which question would leave the word easiest to remember?", options: ["Is it in capital letters?", "Does it rhyme with \"handle\"?", "Would it fit: \"She lit the ___\"?"] } }
      ] },
      { t: "The idea", blocks: [
        { h: "It matters what you do with it" },
        { p: "Each of those questions makes you work on the same word. They don't make you work on the same part of it." },
        { table: { head: ["The question is about", "What you have to do", "Depth"], rows: [["How it looks", "Glance at the letters", "Shallow"], ["How it sounds", "Say it in your head", "In between"], ["What it means", "Think about candles, and about lighting one", "Deep"]] } },
        { list: ["Deep processing is working on what a thing means.", "Copying neatly can be done with looks alone. So Ren's hand did the work, and Ren did not.", "You can't answer \"what does it mean?\" with looks alone."] },
        { h: "Elaboration: give it neighbours" },
        { p: "A fact on its own has one way in. Tie it to things you know, and it has several." },
        { map: { rows: [{ t: "Ice floats on water", d: 0 }, { t: "Ice is less dense than water", j: "because", d: 1 }, { t: "Water spreads out as it freezes", j: "because", d: 2 }, { t: "A pipe can burst in a hard frost", j: "therefore", d: 3 }], caption: "One fact, three neighbours. Think of the burst pipe, and you can work your way back to the ice." } },
        { list: ["Why is that true?", "What would be an example?", "What is it like, and how is it different?", "What follows from it?"] },
        { p: "Any one of these will do. It takes a minute, and you can't do it while your mind is somewhere else." },
        { h: "Organising: give it a place" },
        { table: { head: ["Nine loose words", "Sorted"], rows: [["flute, drum, cello", "Wind: flute, oboe, clarinet"], ["oboe, violin, gong", "Strings: cello, violin, harp"], ["harp, clarinet, triangle", "Percussion: drum, gong, triangle"]] } },
        { p: "Remember three headings, and each one hands you three words. It works for a chapter as well as for an orchestra." },
        { concepts: ["deep-processing", "elaboration"] }
      ] },
      { t: "The case", blocks: [
        { h: "The surprise test" },
        { evidence: { tag: "robust", t: "Meaning beats looks", body: "Students answered one quick question about each word, then met a memory test they hadn't been told about. In the first experiment, where the answer had been yes, they recognised 18% of the words they had checked for capitals, 78% of those they had checked for rhyme and 96% of those they had fitted into a sentence.", src: "Craik & Tulving 1975, ten experiments" } },
        { list: ["Nobody was trying to memorise anything.", "It wasn't only a matter of time, either. A slow, fiddly question about letters still left less behind than a quick one about meaning."] },
        { evidence: { tag: "robust", t: "Trying is not the main thing", body: "Some people were told to remember a list of words. Others were only asked how pleasant each word was, with no mention of a test. The second group did about as well. Knowing that a test was coming helped only a little.", src: "Hyde & Jenkins 1973" } },
        { h: "\"Why?\" at work" },
        { evidence: { tag: "robust", t: "Asking why helps facts to stick", body: "Students read simple sentences about a man, such as what a hungry man did. Those asked to say why he might do it answered about 72% of later questions about who did what. Those who only read, or were handed a reason, answered about 37%.", src: "Pressley and colleagues 1987, as reported by Dunlosky and colleagues 2013" } },
        { p: "Being handed a reason didn't help much. Finding one did." },
        { h: "A place for everything" },
        { evidence: { tag: "robust", t: "Sorted lists are easier to recall", body: "People studied over a hundred words. For some, the words were laid out as a tree, with each one under its kind. For others, the same words were in the same shape at random. Those with the real tree recalled far more, and used the headings to find the words.", src: "Bower, Clark, Lesgold & Winzenz 1969" } }
      ] },
      { t: "The pushback", blocks: [
        { h: "Deep isn't always best" },
        { evidence: { tag: "robust", t: "It depends on the test", body: "People worked on words by meaning or by rhyme. On an ordinary memory test, meaning won. When the test asked which new words rhymed with the old ones, those who had worked on rhyme did better.", src: "Morris, Bransford & Franks 1977" } },
        { p: "So practise what you will be asked to do. For a spelling test, spell." },
        { h: "How deep is deep?" },
        { list: ["Critics saw a circle: \"It stuck because it was deep. How do we know it was deep? It stuck.\"", "It is a fair complaint. Nobody has a ruler for depth.", "The advice survives anyway: ask what it means, and compare with what you did before."] },
        { h: "\"Why?\" needs something to work with" },
        { list: ["If you know nothing about a subject, your \"because\" is a guess. A wrong reason can stick too.", "So check it. In a brand-new subject, get the basics first.", "Reviewers rate asking why as useful, not as magic. Most of the tests were on short facts, and soon after (Dunlosky and colleagues 2013)."] }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "Which of these works on the word RIVER most deeply?", options: ["Counting how many letters it has", "Repeating it aloud, over and over", "Thinking of one you have swum in"], a: 2,
        why: ["That is about how it looks. You could do it in a language you can't read.", "That is about how it sounds. Your mind can wander while your mouth works.", "You need the meaning to do it, and it ties the word to something you know."] },
      { q: "The students didn't know that a memory test was coming, and still remembered the words they had judged by meaning. What does that suggest?", options: ["People always guess when a test is coming", "What you do with a word matters a lot", "Surprise tests are easier than expected ones"], a: 1,
        why: ["Then they would have remembered the capital-letter words just as well.", "The same students, the same test. Only the question they had answered was different.", "Nothing here compares the two kinds of test. The words differed in how they were worked on."] },
      { q: "Apply · Priya has one evening for 20 biology terms. Which plan should leave the most behind?", options: ["Say in her own words what each one does", "Copy each one out in her very best handwriting", "Give each one a colour by its first letter"], a: 0, apply: true, concept: "deep-processing",
        why: ["She can't do that without the meaning, so that is what she works on.", "Her hand can do it while her mind is elsewhere, as Ren's did.", "Sorting helps when the groups mean something. The first letter tells her nothing about the term."] },
      { q: "Apply · \"The desert fox has very large ears.\" You want this fact to stick. Which question is the best one to ask?", options: ["Which page of the book was that on, left or right?", "How many words are there in that sentence?", "What use would big ears be in a hot place?"], a: 2, apply: true, concept: "elaboration",
        why: ["That ties it to a page, not to anything about foxes.", "You would be working on how it looks, and learning nothing about ears.", "Answer it (big ears help it lose heat) and the fact has a reason to hold on to. Then check it."] },
      { q: "Apply · Lena thinks hard about what ten French words mean. In the test she has to write them down, and she misspells six. What was missing?", options: ["Nothing: deep study helps with any test", "Practice at what the test asks", "More time spent on what they mean"], a: 1, apply: true, concept: "deep-processing",
        why: ["It helps with a lot, but this test asked for letters, and she never worked on those.", "Meaning got her the right words. Only spelling them would have practised the spelling.", "She already knew what they meant. The marks went on something else."] }
    ],
    stories: "When your hero must remember a stranger's name, let her do something with it. \"Wren. Like the bird, and he never sits still.\" Your reader will remember it too, and for the same reason.",
    ref: "Shallow: how it looks or sounds. Deep: what it means. To go deeper, ask why it is true, find an example, or sort it under a heading. Then practise it in the way you'll be asked for it.",
    dialogue: twin({ id: "Y1.3", title: "It was about nine pages", start: "a",
      nodes: {
        a: q("ren", "sceptical", "I copied every single word. Twice. How can I not know what it says?", [
          c("You copied shapes, not meaning.", ["shapes", "meaning"], "b1", "You told Ren that he had copied shapes."),
          c("Three times would have done it.", ["three", "times", "again"], "b2", "You thought that one more copy would do it."),
          c("You were thinking of something else.", ["thinking", "else", "attention"], "b1", "You suspected that his mind was elsewhere.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("kurenai", "curious", "He has ten minutes left before the bell. What should he do with page one?", [
          c("Close it and say what it means.", ["close", "say", "own words"], "c", "You told him to close the book and say what it means."),
          c("Underline the important parts.", ["underline", "important", "highlight"], "c2", "You told him to underline the important parts.")],
          c("", [], "c", "You gave him a plan for ten minutes.")),
        b2: q("kurenai", "thinking", "The first two copies left him with \"nine pages\". What would the third one do that they didn't?", [
          c("Nothing new, really.", ["nothing", "new", "same"], "c", "You decided that a third copy would add nothing."),
          c("More practice is always better.", ["more", "always", "better"], "c2", "You held that more practice is always better.")],
          c("", [], "c", "You asked what a third copy would add.")),
        c: q("ren", "thinking", "All right. This line says that ice floats. I understand it. I don't need to do anything else with it, do I?", [
          c("Ask why it floats.", ["why", "ask"], "e1", "You told Ren to ask why."),
          c("Think of an example.", ["example", "think of"], "e1", "You told Ren to find an example."),
          c("No. Understanding it is enough.", ["no", "understanding", "enough"], "e2", "You said that understanding it was enough.")],
          c("", [], "e1", "You gave Ren something to do with the line.")),
        e1: end("kurenai", "pleased", "Because water spreads out as it freezes. So pipes burst. So ponds freeze from the top. Now it has company. Next: why the middle of a list gets so lonely."),
        e2: end("kurenai", "thinking", "He understood it today. A fact with nothing tied to it is hard to find again next week. Give it one neighbour, at least.")
      } }, {"c2": "Then I'd have more ink on the page and still no idea what it says. All right. This line says that ice floats. I understand it. I don't need to do anything else with it, do I?"})
  });

  /* ================= Y1.4 First and last ================= */
  C({ id: "primacy", name: "Primacy effect", lesson: "Y1.4", gist: "The first few things in a list are remembered better than the middle.",
    keyPoints: ["The first few things in a list beat the middle", "The usual reason: they get the most practice while the list goes on", "It survives a short wait", "Giving less time to each thing makes it smaller"],
    cards: [["What is the primacy effect?", "The first few things in a list are remembered better than the ones in the middle."],
      ["Why are the first words in a list usually remembered well?", "There is little else to think about yet, so you go over them more. That gives them a better chance of lasting."],
      ["Primacy and recency: which one survives 30 seconds of counting before you write?", "Primacy. The first words keep their lead, while the last words lose theirs.", "distinction"]],
    confusables: ["recency"], links: [{ to: "recency", type: "pairs with" }, { to: "working-memory", type: "uses" }] });
  C({ id: "recency", name: "Recency effect", lesson: "Y1.4", gist: "The last few things in a list are remembered best, if you are asked straight away.",
    keyPoints: ["The last few things in a list do best if you are asked at once", "The usual reason: they are still in working memory", "A short, busy wait takes most of it away", "Why it also appears over longer times is still argued about"],
    cards: [["What is the recency effect?", "The last few things in a list are remembered best, as long as you are asked straight away."],
      ["What happens to the recency effect if you count aloud for 30 seconds before recalling?", "It goes, or nearly goes. The usual reason is that the counting pushes the last words out of working memory."],
      ["You can say the end of a list perfectly the moment it stops. What does that tell you about tomorrow?", "Very little. You may just be reading it off working memory. Wait, do something else, then try."]],
    confusables: ["primacy"], links: [{ to: "primacy", type: "pairs with" }, { to: "working-memory", type: "read from" }, { to: "fluency-illusion", type: "can cause" }] });
  R("primacy", {
    evaluate: judge("A choir director always starts practice with the song that needs the most work. \"They remember the start best,\" she says. A singer replies, \"That's from lists of words. We're not a list.\"",
      "Should the director keep her rule?",
      "Takes a side, and says how far the list finding reaches here",
      "Gives the best point for the other side",
      "Names another reason, or a result, that would change your answer") });
  R("recency", {
    explain: { q: "Explain to a friend why the last words of a list are easy to say at once, and gone a minute later." },
    evaluate: judge("A teacher ends each lesson by reading out five key facts. The class chants them back perfectly. \"See?\" he says. \"They've learned them.\"",
      "Has the class learned them?",
      "Gives a verdict, and says where the facts may be coming from",
      "Gives the best point for the teacher's side",
      "Says what he could do to find out, and what result would change your mind") });
  L({ id: "Y1.4", n: 4, unit: "Y1.U1", title: "First and last", kind: "explain",
    can: "Predict which part of a list will slip away, and rescue it.",
    concepts: ["primacy", "recency"], main: "primacy", sittings: [2],
    prompt: { q: "Explain to a friend why the start of a list is remembered better than the middle, and how the end is different." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "Kurenai reads out fifteen things to buy for the festival, once. \"Say them back,\" she says, and Ren manages six. She turns over a slip of paper that she wrote before she began. All six are on it. \"How?\" says Ren." },
        { vote: { q: "Kurenai can't read minds. Which of the fifteen did she write down?", options: ["The first six", "The last six", "Some from each end", "The six most interesting"] } },
        { self: { lab: "order", t: "Before you find out, try it: 15 words, once each. Which will stay with you?" } }
      ] },
      { t: "The idea", blocks: [
        { h: "Where a thing sits changes its chances" },
        { p: "Read people a list once and ask for it straight away, in any order. Average over many people, and the same shape appears:" },
        { table: { head: ["Place in the list", "How it does", "The usual reason"], rows: [["The first few", "Well", "Practised most: nothing else was in the way yet"], ["The middle", "Worst", "Little practice, and pushed off the desk"], ["The last few", "Best of all, if asked at once", "Still on the desk"]] } },
        { list: ["Primacy effect: the first few beat the middle.", "Recency effect: the last few beat the middle, if you are asked at once."] },
        { p: "So Kurenai wrote down a few from the top and a few from the bottom. On one person and one list she could easily have been wrong. She got lucky, and she knows it." },
        { h: "Two effects, not one" },
        { p: "If the reasons in that table are right, you should be able to remove one effect and leave the other. What would you try?" },
        { list: ["To hurt the last few: fill the desk with something else before you ask.", "To hurt the first few: read faster, so that there is less time to practise them."] },
        { callout: { t: "This is what a good idea does", body: "It doesn't only explain what you have seen. It says what should happen next, so that you could find it wrong." } },
        { concepts: ["primacy", "recency"] }
      ] },
      { t: "The case", blocks: [
        { h: "The shape" },
        { evidence: { tag: "robust", t: "Ends beat the middle", body: "People heard lists of 10 to 40 words and wrote down what they could at once. Lists of every length gave the same shape. The first few words did well, the last several did best, and the middle was low and flat.", src: "Murdock 1962" } },
        { h: "Taking away the end" },
        { evidence: { tag: "robust", t: "Thirty seconds of counting", body: "Some people wrote the words down straight away. Others first counted aloud for 10 or 30 seconds. After 30 seconds the last words had lost their lead. The first words kept theirs. In another experiment, reading the list more slowly helped the earlier words and not the last ones.", src: "Glanzer & Cunitz 1966" } },
        { p: "Each effect moved without the other. That is good evidence that they have different causes. The lab in this lesson makes you count, too. Try it again without counting, and compare your last five." },
        { h: "Watching the practice happen" },
        { evidence: { tag: "robust", t: "The first words get more turns", body: "People were asked to say aloud whatever they were going over as the list went by. The first words came up again and again. The more often a word was said, the better its chance of being recalled later.", src: "Rundus 1971" } },
        { h: "What to do with it" },
        { list: ["Shuffle. If you always start at the top, the top gets all the good places.", "Start in the middle now and then.", "Cut long lists up. One list of 15 has one start and one end. Three lists of 5 have three of each.", "Don't trust the end of a list you have only just read. Do something else, then test it."] }
      ] },
      { t: "The pushback", blocks: [
        { h: "The desk isn't the whole story" },
        { evidence: { tag: "debated", t: "Why are the last things best?", body: "People saw pairs of words, and did a distracting task after every pair, the last one included. The desk should have been empty. The last pairs still did better than the middle. So something more than working memory can favour what came last.", src: "Bjork & Whitten 1974" } },
        { p: "One rival idea: the last things stand out, like the nearest trees in a long row beside a road. Researchers still argue about whether you need the desk, the row of trees, or both." },
        { h: "How far does it stretch?" },
        { list: ["The findings are about lists of separate things, usually words.", "A lesson isn't a list. It has a point, and some parts of it matter more than others.", "So \"put the big idea first\" is a sensible guess for a lesson. It is not something these studies showed."] },
        { p: "And first impressions of people are another question. How you judge a stranger isn't settled by how you remember a shopping list." }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "What is the primacy effect?", options: ["The most important things are remembered best", "The first few things beat the middle ones", "The newest things are the easiest to recall"], a: 1,
        why: ["\"Primacy\" is about place, not importance. The first word can be a dull one.", "It is about where things sit in the list, whatever they are.", "That is closer to recency: the last few do best when you are asked at once."] },
      { q: "After 30 seconds of counting aloud, the last words of a list lose their lead. What is the usual explanation?", options: ["They were only in working memory", "Counting tires people out for all of the words", "The first words come back and push them out"], a: 0,
        why: ["The counting needs the same small desk, so what was on it goes.", "Then the first words would suffer as well. They kept their lead.", "Nothing suggests that. The counting came in between, and that is what took the room."] },
      { q: "Apply · A coach reads out ten instructions and asks for them back at once. The team gets the last three right. What should she conclude?", options: ["They will know the last three tomorrow", "They stopped listening to the first seven", "The last three may be gone in a minute"], a: 2, apply: true, concept: "recency",
        why: ["They may be reading them off the desk. That says little about tomorrow.", "Good recall of the end doesn't show that. The end has an advantage however well you listen.", "They could still be in working memory. She should ask again after the warm-up."] },
      { q: "Apply · Every evening Sol goes through the same 20 words from the top. He knows the first few perfectly and keeps missing the middle. What should he change first?", options: ["Go through the list from the top, more slowly", "Shuffle the words before he starts each time", "Leave the middle, since it is always the worst"], a: 1, apply: true, concept: "primacy",
        why: ["The same words would still get the best place, evening after evening.", "Then no word is always stuck in the middle, and the good places are shared out.", "The middle is worst because of where it sits. Those words are probably no harder than the rest."] },
      { q: "Apply · Two people hear the same list of names. Ana is asked at once. Ben is asked after a busy half-minute of mental sums. How should Ben's result differ?", options: ["He should lose names from all over the list", "He should lose the first names most of all", "He should lose mostly names from the end"], a: 2, apply: true, concept: "recency",
        why: ["A long wait may do that. A busy half-minute hits the end hardest.", "Those had the most practice, and they hold up well over a short wait.", "The sums fill working memory, and that is where the last names were."] }
    ],
    stories: "In a list of suspects, your reader will hold on to the first name and the last. So hide the culprit in the middle, between a man with a parrot and a woman who shouts.",
    ref: "First few: practised most, and they last (primacy). Last few: still on the desk, and soon gone (recency). The middle suffers. Shuffle, cut long lists up, and test after a gap.",
    dialogue: twin({ id: "Y1.4", title: "The slip of paper", start: "a",
      nodes: {
        a: q("ren", "surprised", "She wrote down my six before she had even read the list! How did she know?", [
          c("She guessed from both ends.", ["ends", "both", "first", "last"], "b1", "You told Ren that she had guessed from both ends."),
          c("She knows what you like.", ["like", "knows", "interest"], "b2", "You thought that she knows what Ren likes."),
          c("It was luck.", ["luck", "lucky", "chance"], "b1", "You put it down to luck.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("kurenai", "curious", "Partly luck, I admit. But suppose I'd made Ren count backwards for half a minute before he answered. Which should I have left off my slip?", [
          c("The last ones.", ["last", "end", "bottom"], "c", "You said that the counting would cost him the last ones."),
          c("The first ones.", ["first", "start", "top"], "c2", "You said that the counting would cost him the first ones.")],
          c("", [], "c", "You thought about what the counting would do.")),
        b2: q("kurenai", "thinking", "Then I should be right about any list, whatever order I read it in. How would you test that?", [
          c("Read it in another order.", ["order", "another", "shuffle"], "c", "You suggested reading the list in another order."),
          c("Ask what he likes.", ["ask", "likes"], "c3", "You suggested asking Ren what he likes.")],
          c("", [], "c", "You looked for a test.")),
        c: q("ren", "thinking", "So next time I'll just say them all back really fast. Then I'll have them for the shop. Right?", [
          c("No. Go over the middle first.", ["middle", "go over", "no"], "e1", "You told Ren to work on the middle."),
          c("Wait a minute, then try again.", ["wait", "minute", "later", "try again"], "e1", "You told Ren to wait, and then test himself."),
          c("Yes, if you say them fast enough.", ["yes", "fast", "enough"], "e2", "You thought that speed would do it.")],
          c("", [], "e1", "You gave Ren a plan for the shop.")),
        e1: end("kurenai", "pleased", "What you can say this second and what you will still have at the shop are two different things. Next: how fast the second one goes."),
        e2: end("kurenai", "thinking", "He'd be reading them off the desk. The shop is ten minutes away, and there is a dog on the way.")
      } }, {"c2": "No, I'd been saying those to myself since she began. Counting would wipe out the end. So next time I'll just say them all back really fast, before it goes. Then I'll have them for the shop. Right?", "c3": "I like noodles. Noodles were eighth, and I forgot them. So it isn't that. Next time I'll just say them all back really fast. Then I'll have them for the shop. Right?"})
  });

  /* ================= Y1.5 The forgetting curve ================= */
  C({ id: "forgetting-curve", name: "Forgetting curve", lesson: "Y1.5", gist: "What you learn once and leave fades fast at first, then more and more slowly.",
    keyPoints: ["Learn something once, leave it, and most of the loss comes early", "After that the loss gets slower and slower", "How steep it is depends on what you learned and how well", "No single percentage fits everybody and everything"],
    cards: [["What shape is the forgetting curve?", "Steep at first, then flatter and flatter. Most of the loss comes soon after learning."],
      ["Ebbinghaus found savings of about 34% after a day. What does that mean?", "Learning the list again took him about 34% less time than the first time. It doesn't mean that he could recall 34% of it."],
      ["\"You forget 80% of everything in a week.\" What is wrong with that?", "There is no single figure. How much goes depends on what you learned, how well, and how you are tested."]],
    links: [{ to: "interference", type: "partly explained by" }, { to: "retrieval-cues", type: "partly explained by" }, { to: "spacing-effect", type: "answered by" }] });
  C({ id: "interference", name: "Interference", lesson: "Y1.5", gist: "Similar memories get in each other's way.",
    keyPoints: ["Memories that are alike compete with each other", "New learning can get in the way of old, and old in the way of new", "The more alike they are, the worse it tends to be", "What happens after you learn matters, not only how long ago it was"],
    cards: [["What is interference?", "Forgetting that happens because similar memories get in each other's way."],
      ["You changed your passcode, and keep typing the old one. Which way round is the interference?", "The old one is getting in the way of the new. It can also happen the other way round."],
      ["Which will disturb a list of Spanish words more: an hour of Italian words, or an hour of drawing?", "The Italian. The more alike two things are, the more they tend to interfere."]],
    confusables: ["retrieval-cues"], links: [{ to: "forgetting-curve", type: "helps explain" }, { to: "consolidation", type: "may be eased by" }] });
  C({ id: "retrieval-cues", name: "Retrieval cues", lesson: "Y1.5", gist: "Anything that helps you find a memory that is there but won't come.",
    keyPoints: ["A memory can be stored and still not come when you want it", "A cue is anything that helps you find it", "The best cues were tied to the thing when you learned it", "So \"I can't recall it\" doesn't mean \"it's gone\""],
    cards: [["What is a retrieval cue?", "Anything that helps you find a stored memory: a heading, a first letter, a place, a question."],
      ["You can't recall a word, then its first letter brings it back. What does that show?", "It was stored all along. You couldn't reach it without a cue."],
      ["Stored and reachable: what is the difference?", "Stored means it is in memory. Reachable means you can get at it with the cues you have now. A thing can be the first without the second.", "distinction"]],
    confusables: ["interference"], links: [{ to: "elaboration", type: "made by" }, { to: "testing-effect", type: "practised by" }] });
  R("forgetting-curve", {
    evaluate: judge("A study app shows a sad graph and warns: \"You will have lost 70% of today's lesson by tomorrow! Review NOW.\" A user says, \"The number may be made up, but it gets me to review. So what's the harm?\"",
      "Is it all right for the app to say this?",
      "Takes a side, and says what the evidence does or doesn't back up",
      "Gives the best point for the other side",
      "Says what wording, or what kind of lesson, would change your answer") });
  R("interference", {
    explain: { q: "Explain to a friend why two similar things are hard to keep apart in memory, with an example of your own." },
    evaluate: judge("A school puts French and Spanish back to back on the timetable, \"so that everybody is already in the mood for languages\".",
      "Is it a good plan?",
      "Takes a side, and says what learning two similar things so close together may do",
      "Gives the best point for the other side",
      "Says for which pupils, or with what change, your answer would be different") });
  R("retrieval-cues", {
    explain: { q: "Explain to a friend why something can be in your memory and still not come when you want it." },
    evaluate: judge("A quiz has two halves. In the first, you write the answers from nothing. In the second, you choose from four. Jo scores 4 out of 10, then 9 out of 10. \"So I know nine tenths of it,\" she says.",
      "Is she right?",
      "Gives a verdict, and says what the choices were doing for her",
      "Gives the best point for the opposite verdict",
      "Says what she will have to do with it, and how that would change your verdict") });
  L({ id: "Y1.5", n: 5, unit: "Y1.U1", title: "The forgetting curve", kind: "explain",
    can: "Say how forgetting usually goes, and spot a claim about it that nobody measured.",
    concepts: ["forgetting-curve", "interference", "retrieval-cues"], main: "forgetting-curve", sittings: [2],
    prompt: { q: "Explain to a friend how forgetting usually goes over time, and why no single percentage can be right for everything." },
    pages: [
      { t: "Hook", kind: "hook", blocks: [
        { story: "On Monday Ren learns thirty words of a new language and says them all without a slip. \"Done,\" he says, and puts the list in a drawer. \"What will you have on Friday?\" asks Kurenai. \"Thirty,\" says Ren. \"Perhaps twenty-nine.\"" },
        { vote: { q: "You learn a list until you know it perfectly, then never look at it again. When do you lose the most?", options: ["In the first day or so", "A little every day, evenly", "Weeks later, all at once"] } },
        { self: { lab: "curve", t: "Choose first. Then see how your own cards have done, by the days since you last saw them." } }
      ] },
      { t: "The idea", blocks: [
        { h: "Fast, then slow" },
        { list: ["Learn something once and leave it, and much of the loss comes early.", "What is left goes more and more slowly.", "Drawn as a line, it drops like a slide and then runs almost flat. That is the forgetting curve."] },
        { h: "Three ways to have \"forgotten\"" },
        { table: { head: ["What went wrong", "What it is like", "What would help"], rows: [["It never went in", "You weren't attending, so there is nothing to find", "Learn it properly, once"], ["Something similar is in the way", "Your old phone number comes instead of the new one", "Learn lookalikes at different times, then practise telling them apart"], ["You can't find it", "\"It begins with a B…\"", "A cue: a heading, a first letter, a question"]] } },
        { list: ["The second is interference. It runs both ways: new can block old, and old can block new.", "The third is a missing retrieval cue. The memory is stored, but you can't reach it from here."] },
        { callout: { t: "So the clock isn't the whole story", body: "Time passes in all three. What you attended to, what came after and what hints you have all matter too." } },
        { concepts: ["forgetting-curve", "interference", "retrieval-cues"] }
      ] },
      { t: "The case", blocks: [
        { h: "One man and a great many syllables" },
        { p: "Hermann Ebbinghaus wanted to measure memory itself, without meaning helping. So he made up syllables that meant nothing (think of WUX or ZOF), learned lists of them by heart, and learned them again after a wait." },
        { p: "He timed himself. If a list took 100 seconds to learn, and 66 seconds to learn again a day later, he had saved 34 seconds: 34%." },
        { table: { head: ["Wait", "Work saved on learning again"], rows: [["20 minutes", "58%"], ["1 hour", "44%"], ["9 hours", "36%"], ["1 day", "34%"], ["2 days", "28%"], ["6 days", "25%"], ["31 days", "21%"]] } },
        { list: ["In the first day, savings fell from 100% to 34%: 66 points.", "In the next 30 days they fell from 34% to 21%: only 13 points."] },
        { evidence: { tag: "robust", t: "The shape comes back", body: "In 2015 another man spent 70 hours doing it all again, with the same method. His curve had much the same shape. The numbers were his own: after 31 days he saved only about 4%, where Ebbinghaus had saved 21%.", src: "Ebbinghaus 1885; Murre & Dros 2015; one person each" } },
        { h: "What came after matters" },
        { evidence: { tag: "robust", t: "Similar things get in the way", body: "People learned a list of adjectives, then spent ten minutes on something else. A second list with much the same meanings did the most harm to the first. Numbers did far less. Later work adds that not every kind of likeness hurts.", src: "McGeoch & McDonald 1931" } },
        { p: "It happens outside the lab too. Rugby players tried to name the teams they had met that season. How many games they had played since mattered more than how long ago a match had been (Baddeley & Hitch 1977)." },
        { h: "Stored, but out of reach" },
        { evidence: { tag: "robust", t: "A cue brings words back", body: "People heard lists of words that belonged to kinds, such as animals or fruit. Those who were given the names of the kinds recalled more. When people who had recalled without help were then given the names, they found extra words that they had missed.", src: "Tulving & Pearlstone 1966" } }
      ] },
      { t: "The pushback", blocks: [
        { h: "What the curve does NOT say" },
        { table: { head: ["You may read", "In fact"], rows: [["\"You forget 80% in a week\"", "He measured time saved, not the share he could recall"], ["\"Science has shown it for everyone\"", "The famous numbers come from one man, on syllables with no meaning"], ["\"Everything fades like that\"", "Some things, learned well, last for decades"]] } },
        { evidence: { tag: "robust", t: "There is no one number", body: "A review looked at what people had lost after between three days and a week. It ran from about 2% to about 89%, depending on what they had learned, how, and how they were tested.", src: "Thalheimer 2010, a review for people who design training" } },
        { evidence: { tag: "robust", t: "Some of it stays", body: "733 people were tested on Spanish that they had learned at school, up to 50 years before. Much was lost in the first three to six years. What was left then held for up to 30 years before it slipped again. Those who had studied it for longer, and done better, kept more.", src: "Bahrick 1984" } },
        { h: "A famous story that didn't hold up" },
        { evidence: { tag: "failed", t: "Learn underwater, recall underwater", body: "Divers were said to recall words best in the place where they had learned them, on land or underwater. It is in many textbooks. When 16 divers did it again in a careful repeat, the matching place gave them no advantage.", src: "Godden & Baddeley 1975; Murre 2021" } },
        { p: "Studies in ordinary rooms do find a small gain from a matching place (Smith & Vela 2001, a review). Cues work. That doesn't mean you must revise in the exam hall. Headings, questions and reasons are cues you can take in with you." },
        { callout: { t: "Why your own log looks different", body: "KurenaiOS brings a card back before you are likely to lose it, and well-known cards wait longest. So your bars stay high. A true forgetting curve needs things that were left alone." } }
      ] },
      { t: "Check", kind: "check" },
      { t: "Close", kind: "close" }
    ],
    check: [
      { q: "What shape is forgetting, for something learned once and then left?", options: ["Fast at first, then slower and slower", "Steady: about the same loss every day", "Slow at first, then sudden after a month"], a: 0,
        why: ["Most of the loss comes early, and what survives that is lost slowly.", "If so, the first day would cost no more than the thirtieth. It costs far more.", "That is what it can feel like when you find the gap. The loss itself came earlier."] },
      { q: "After a day, Ebbinghaus's savings were about 34%. What does that mean?", options: ["He could recall about 34% of the list", "Learning it again took about 34% less time", "He had forgotten about 34% of the whole list"], a: 1,
        why: ["He didn't measure that. He could recall very little and still save time.", "Something was left, even if he couldn't say it. It showed up as time saved.", "Savings aren't a count of words lost. They compare two learning times."] },
      { q: "Apply · Nadia learns Spanish words, then Italian ones straight after. In the Spanish test, Italian words keep coming out. What is going on?", options: ["The Spanish words were never stored at all", "Italian words are easier for people to hold on to", "The two sets are getting in each other's way"], a: 2, apply: true, concept: "interference",
        why: ["Perhaps some weren't. But the wrong answers are Italian ones, and that is a clue.", "Nothing here shows that. In an Italian test, the Spanish may come out.", "They are very alike and were learned close together. That is when interference is worst."] },
      { q: "Apply · In an exam, Kai can't recall three causes of a war. He pictures the heading they were under, and two come back. What does that tell him?", options: ["They were stored, and he needed a cue", "He must have worked them out just then", "His memory gets better under pressure"], a: 0, apply: true, concept: "retrieval-cues",
        why: ["The heading was tied to them when he learned them, so it led him back.", "He could have, but they came back when he thought of the heading, not of the war.", "Pressure was there before the heading was. It was the heading that made the difference."] },
      { q: "Apply · A poster says: \"SCIENCE: you forget 80% of a lesson in a week.\" What is the fairest reply?", options: ["True: a German scientist measured it long ago", "It depends on what you learned, and how", "False: people keep whatever matters to them"], a: 1, apply: true, concept: "forgetting-curve",
        why: ["He measured time saved on meaningless syllables, on himself. He never measured a lesson.", "Losses in studies run from almost nothing to almost everything. No one number covers a lesson.", "They lose plenty that matters. The shape is real. It is the fixed number that isn't."] },
      { q: "Apply · You have just learned twelve chemistry terms, and you have one more hour to study. Which would disturb them most?", options: ["A walk by the canal with a friend who talks a lot", "A page of geometry problems from last week", "Twelve more terms that look much the same"], a: 2, apply: true, concept: "interference",
        why: ["Time passes on a walk too, but nothing on it is much like a chemistry term.", "It takes effort, but the shapes and the terms have little in common.", "The more alike two sets are, the more they tend to get in each other's way."] }
    ],
    stories: "He swears that he has forgotten her. Then a stranger on the train peels an orange, and the whole kitchen comes back. A memory isn't gone until every cue is. Choose which one you leave lying about.",
    ref: "The forgetting curve: steep at first, then nearly flat. No single percentage fits. Interference: similar things compete. Retrieval cues: stored isn't the same as reachable. Before you say \"gone\", try a cue.",
    dialogue: twin({ id: "Y1.5", title: "Thirty on Friday", start: "a",
      nodes: {
        a: q("ren", "conceding", "It's Friday. I got four. Out of thirty! On Monday I had every one of them. Where did they go?", [
          c("Most went on the first day.", ["first", "day", "early"], "b1", "You told Ren that most of the loss came early."),
          c("They may still be in there.", ["still", "there", "stored", "hidden"], "b2", "You told Ren that the words might still be stored."),
          c("You didn't learn them properly.", ["properly", "learn", "didnt"], "b1", "You doubted that Ren had really learned them.")],
          c("", [], "b1", "You answered Ren in your own words.")),
        b1: q("kurenai", "curious", "By Tuesday evening he had probably lost most of what he was going to lose this week. When should he have opened the drawer?", [
          c("Before the big drop, on Monday night.", ["before", "monday", "night"], "c", "You would have opened the drawer on Monday night."),
          c("On Thursday, just before Friday.", ["thursday", "just before"], "c", "You would have opened the drawer on Thursday.")],
          c("", [], "c", "You chose a day to open the drawer.")),
        b2: q("kurenai", "thinking", "Let's see. Ren, one of them was a kind of bird, and it starts with S. …Ah, look at his face. What did I just give him?", [
          c("A cue.", ["cue", "hint", "clue"], "c", "You said that Kurenai had given him a cue."),
          c("The answer.", ["answer", "told"], "c2", "You thought that Kurenai had given the answer away.")],
          c("", [], "c", "You asked what a hint does.")),
        c: q("ren", "thinking", "So it's twenty-six out of thirty gone in four days. Is that the law of forgetting? Can I put it on a poster?", [
          c("No. That was you, with that list.", ["you", "that list", "one"], "e1", "You told Ren that one list doesn't make a law."),
          c("Yes. Science agrees with you.", ["yes", "science", "agrees"], "e2", "You told Ren that science agrees with his number."),
          c("Only the shape, not the number.", ["shape", "number", "only"], "e1", "You told Ren to keep the shape and drop the number.")],
          c("", [], "e1", "You helped Ren with his poster.")),
        e1: end("kurenai", "pleased", "Then the poster can say: fast at first, slower later, and never the same number twice. Next: what comes back isn't always what went in."),
        e2: end("kurenai", "thinking", "On which list? Tested how? Somebody else may lose three. Draw him a curve if you like, Ren, but leave the numbers off.")
      } }, {"c2": "She never said the word. I did! So it was in there. All the same, it's twenty-six out of thirty gone in four days. Is that the law of forgetting? Can I put it on a poster?"})
  });

  M.spine();
})();
