/* Kurenai OS — data/content/cr-w8.js (AUTHORED)
   Creatives · Writing, Unit 8: Revision. Three lessons (W8.1–W8.3): cut before you polish, one pass
   one job, read it aloud. Every study is made in the Writing Desk with its versions ("Keep this
   version") and its diff ("Compare with now"), KOS.crWrite. The unit lives whole in this file: its
   notes and theory cards, its lessons and its project (the shape is data/creatives.js's, the block
   types are cr-w1.js's). Every example passage is original to KurenaiOS, and every word count here
   is the Desk's own count (KOS.creatives.words) of the passage it names. */
(function () {
  "use strict";
  var C = window.KOS_CONTENT = window.KOS_CONTENT || {};
  var CR = window.KOS_CR;
  var IGNORE = [["Flash fiction", "Writing 9"], ["VN scripts", "Writing 9"]];

  /* ================= W8.1 · Cut before you polish ================= */
  C["creatives:W8.1"] = {
    pages: [
      { t: "Why cutting comes first", blocks: [
        { p: "A first draft is you telling yourself the story. The second draft is for someone who isn't you." },
        { list: ["If you polish first, you polish sentences that will have to go.", "A line you have polished is a line you can't bear to lose.", "So work from big to small: what goes, then what moves, then how it sounds."] },
        { callout: { t: "This lesson's skill", body: "Take out what the story doesn't need, before you improve a single word." } },
        { p: "In a cutting pass you only delete. You add nothing. That one rule makes it quick, and a little frightening." }
      ] },
      { t: "The Desk keeps you safe", blocks: [
        { p: "It is easier to be brave when nothing can be lost. The Writing Desk keeps your old drafts, in the Versions card beside the page." },
        { steps: ["Press \"Keep this version\". The draft as it stands is now v1.", "Cut. Go further than feels comfortable.", "Press \"Compare with now\", next to v1.", "Read the marks: struck words are gone, underlined words are new.", "If you went too far, press \"Restore this version\". What you had a moment ago is kept too."] },
        { callout: { t: "What a good cutting pass looks like", body: "Lots of struck words, and almost nothing underlined. A capital letter or a full stop where two pieces met is fine." } },
        { callout: { t: "Where versions live", body: "A draft and its versions stay on this device. \"Save to Practice Log\" keeps a copy of the text as it is now, without the older versions." } }
      ] },
      { t: "Five things to cut", blocks: [
        { h: "1. The warm-up" },
        { pair: { before: "It was a normal Tuesday. I got up, had toast, and walked to school. At lunch I found a piano in the gym.", after: "At lunch I found a piano in the gym.", why: "You needed the toast to get going. The reader doesn't." } },
        { h: "2. The same thing twice" },
        { pair: { before: "He was alone, with nobody else near him.", after: "He was alone.", why: "Keep the stronger half." } },
        { h: "3. The line after the line" },
        { pair: { before: "She set a fourth plate. There were only three of them. She was still thinking of him, and she missed him.", after: "She set a fourth plate. There were only three of them.", why: "The plate already says it. The explanation makes it smaller." } },
        { h: "4. The window frame" },
        { pair: { before: "She saw that the doors opened, and she noticed that it was raining.", after: "The doors opened. It was raining.", why: "We are already behind her eyes (Writing 2). We don't need telling that she is using them." } },
        { h: "5. The stage directions" },
        { pair: { before: "He lifted his hand, moved it to the handle, turned it, and opened the door.", after: "He opened the door.", why: "Slow a movement down only when the slowness matters." } }
      ] },
      { t: "A cut, worked through", blocks: [
        { ex: { label: "v1 · 104 words", text: "It was a Saturday in December. It was cold, as it usually is in December. Hinata had woken up early and had her breakfast, and then she had walked to the station. She was feeling nervous. She was nervous because today she was going to see her father for the first time in two years. The train came in. She saw that the doors opened. People began to get off the train. She looked at every face. She looked for his old green coat. Then she saw it. It was the green coat, and it was smaller than she remembered, because she had grown.", note: "Nothing here is bad. Most of it is just not needed." } },
        { ex: { label: "Now · 39 words", text: "Today she was going to see her father for the first time in two years. The train came in. The doors opened. She looked for his old green coat. Then she saw it. It was smaller than she remembered.", note: "Every word was already there. The warm-up went, then a window frame, then \"because she had grown\", which you worked out for yourself." } },
        { p: "Your own cuts will usually be gentler than this. A quarter is plenty for a first try." }
      ] },
      { t: "What to leave alone", blocks: [
        { p: "Shorter is not the aim. Nothing WASTED is the aim." },
        { list: ["A detail that does two jobs: it shows the room AND the mood.", "Something the reader needs later. If the green coat comes back, it stays.", "A long sentence that is long on purpose (Writing 1).", "The odd line that sounds like nobody but you."] },
        { steps: ["Not sure about a line? Take it out.", "Read the lines on either side of the gap.", "If something is missing, put it back. If you had to look for the hole, leave it out."] },
        { callout: { t: "It hurts, so keep an offcuts draft", body: "Paste the lines you love into a draft called \"Offcuts\". You will probably never go back for them. Knowing that you can makes the cut possible." } },
        { callout: { t: "Read as a writer", body: "Take the first page of a book you love. What did the writer NOT tell you? Name three things they left out." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "This is what a first go at study b, \"Cut a quarter\", often looks like. It passes this unit's check." },
        { beginner: { text: "On the last day of term, the whole class cleaned the classroom. Sakura had the job of cleaning the windows. She climbed onto a chair and started to wipe the glass with a cloth. Down in the yard, Yamato was standing by the bicycle racks on his own. He had his bag on his back and his shoes were in his hand. He was wearing only his socks. It was snowing, and there was snow on the ground.\nSakura knocked on the glass. He looked up at her. For a moment neither of them moved. Then he lifted one shoe and waved it slowly, like a flag. She laughed. The cloth fell out of her hand and landed on his head.", note: "From 187 words to 121. \"It was snowing, and there was snow on the ground\" still says one thing twice, and more could go. But nothing was added, and the scene is all there: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["Cut first, polish later. Big before small.", "Keep this version → cut → Compare with now.", "Struck = gone. Underlined = new. In a cut, almost nothing is underlined.", "Cut: warm-ups, repeats, explanations, window frames, stage directions.", "Not sure? Take it out and look for the hole.", "Keep what does two jobs, or is needed later."] }
      ] }
    ],
    flashcards: [
      ["Why should you cut before you polish?", "Polishing first wastes work on lines that will go, and makes them harder to give up."],
      ["What may you do in a cutting pass?", "Delete, and nothing else. No new sentences and no better words."],
      ["In the Writing Desk, what should a cutting pass look like in \"Compare with now\"?", "Many struck words and almost nothing underlined: words went, and none came in."],
      ["What is \"the line after the line\"?", "A sentence that explains what the image or action before it has already shown."],
      ["Why can \"she saw that\" usually be cut?", "We are already behind her eyes. \"The doors opened\" shows the same thing, closer."],
      ["How can you tell whether an uncertain line is needed?", "Take it out and read across the gap. If you have to search for the hole, leave it out."],
      ["What kinds of detail should survive a cut?", "Those that do two jobs at once, and those that the reader will need later."]
    ]
  };
  CR.lesson({ id: "W8.1", unit: "W8", title: "Cut before you polish", min: 40, skill: "taking out what the story doesn't need",
    studies: [
      { id: "a", t: "Find the real start", min: 8, tool: "desk",
        give: "A story that takes too long to begin, every word written", vary: "WHERE IT STARTS: delete from the top until the first line is one where something happens",
        setup: "1. Delete these instructions, and the line under them. Then press \"Keep this version\": the whole story is now v1.\n2. Delete from the TOP only. Stop when the first line left is one where something happens. Change nothing after it.\n3. Press \"Compare with now\". Everything struck should be at the beginning.\n4. Read what is left. Does it need anything you cut? If so, put back that one sentence and no more.\n\n---\n\nLet me tell you about my school. It is on a hill, and it has three floors and a gym with a leaking roof. About four hundred people go there, and I am one of them.\n\nI have always liked the gym best. In my first year I used to eat my lunch there, because it was quiet and nobody asked me anything.\n\nIt was a Thursday. The weather was quite bad, and I had forgotten my umbrella again, which is the kind of thing I do. I had a normal morning. I had maths, and then I had history.\n\nAt lunch I opened the gym door, and there was a piano in the middle of the floor.\n\nIt hadn't been there on Wednesday. It was standing in the one dry place, under the only part of the roof that didn't leak, and somebody had put a bucket on each side of it.\n\nI looked behind me. Then I went in and shut the door.\n" },
      { id: "b", t: "Cut a quarter", min: 14, tool: "desk",
        give: "A scene of 187 words that says many things twice", vary: "The LENGTH only: 140 words or fewer, by deleting and never adding",
        setup: "1. Delete these instructions, and the line under them. The count under the page should say 187 words. Press \"Keep this version\".\n2. Cut until the count is 140 or fewer. Only delete. You may change a capital letter or a full stop where two pieces meet.\n3. Press \"Compare with now\". Nearly everything marked should be struck, not underlined.\n\n---\n\nEvery year, on the last day of term, the whole class cleaned the classroom together as a group. Sakura had the job of cleaning the windows, which were dirty. She climbed up onto a chair and started to wipe the glass with a cloth. Down below in the yard, she could see that Yamato was standing by the bicycle racks on his own. He was just standing there, alone, with nobody else near him. He had his bag on his back and his shoes were in his hand. He was wearing only his socks. It was snowing at the time, and there was snow on the ground.\n\nSakura knocked on the glass of the window with her knuckles. He looked up at her. For a moment neither of them moved at all, and they both stayed completely still. Then he lifted up one shoe in the air and waved it at her slowly, like a flag. She laughed out loud. She couldn't help laughing, because it was funny. The cloth fell out of her hand and dropped down to the ground, and it landed on his head.\n" },
      { id: "c", t: "The line after the line", min: 8, tool: "desk",
        give: "A quiet scene in which the writer explains every moment", vary: "The EXPLANATIONS only: cut each one, and leave every action and every word spoken",
        setup: "1. Delete these instructions, and the line under them. Then press \"Keep this version\".\n2. Something happens, and then the writer explains it. Cut the explanations. Leave every action and every spoken word.\n3. Press \"Compare with now\", then read what is left. Can you still feel what each person feels?\n\n---\n\nGrandad set four places at the table. There were only three of us now. He was still thinking about Grandma, and he missed her.\n\n\"Is someone coming?\" my sister asked. She asked because there was one plate too many.\n\nHe looked at the fourth plate the way you look at a word you have spelt wrong. He had made a mistake, and he was embarrassed about it.\n\n\"Might be,\" he said. He was lying, because he didn't want us to worry about him.\n\nMy sister went to the drawer and got out another pair of chopsticks. She was a kind person, and she wanted him to feel better.\n\nWe sat down and ate. Nobody said anything about the empty chair. It was a sad meal, but it was also a nice one.\n" }
    ],
    check: { skill: "What the story doesn't need is gone, and nothing was added", rows: ["In \"Compare with now\", is nearly everything struck and almost nothing underlined?", "Does it still make sense to someone who never saw the longer version?"],
      good: "You will cut too little at first, or cut one thing that you have to put back. Both are normal. Pass if you only took words away, and what is left still makes sense to someone who never saw the longer version. Ignore any sentence that still sounds plain: improving it is a later pass.",
      ignore: IGNORE } });

  /* ================= W8.2 · One pass, one job ================= */
  C["creatives:W8.2"] = {
    pages: [
      { t: "Why one job at a time", blocks: [
        { p: "\"Make it better\" isn't a job. You read, you fix a comma, you change a word, you fix another comma, and the story is the same as it was." },
        { list: ["Look for everything, and you will fix what is easiest to see.", "Look for ONE thing, and you will find it everywhere.", "A pass has a job, a start and an end. So you know when it's done."] },
        { callout: { t: "This lesson's skill", body: "Go through the whole piece changing only one kind of thing." } },
        { p: "Every unit you have finished is already a pass that you know how to do." }
      ] },
      { t: "The passes, big to small", blocks: [
        { p: "Each pass is one question, asked from the first line to the last." },
        { list: ["STORY: does something turn? (Writing 5)", "CUT: what isn't needed? (Writing 8, the last lesson)", "PEOPLE: does each one want something? (Writing 3 and 6)", "EYES: do we stay behind one person's? (Writing 2)", "SENSES: is there a detail that does some work? (Writing 4)", "SENTENCES: do the lengths vary? Do the verbs work alone? (Writing 1)", "SOUND: does it read aloud? (the next lesson)", "PROOF: spelling and commas. Always last."] },
        { callout: { t: "You don't need all eight", body: "Two or three passes will change a short piece more than eight tired ones. Pick the biggest thing that bothers you, and begin there." } }
      ] },
      { t: "The LATER list", blocks: [
        { p: "While you hunt for one thing, you will see five others. Don't fix them. Write them down." },
        { steps: ["Press \"Keep this version\".", "Type LATER: at the very bottom of the draft.", "Do your one job, from the first line to the last.", "See something else wrong? Add a word or two under LATER, and go back to the job.", "Press \"Compare with now\". Every mark should be the same KIND of mark."] },
        { callout: { t: "Why the list matters", body: "It lets you ignore a problem without losing it. And when the pass is over, it tells you what the next one is." } }
      ] },
      { t: "A pass, worked through", blocks: [
        { ex: { label: "v1", text: "Mrs Arai was walking quickly to the gate. \"You're late\" she said angrily. Taro was looking at his shoes. She was hoping that he had an excuse. He had one shoe untyed.", note: "At least four different things need work. We will do one." } },
        { ex: { label: "After a verb pass", text: "Mrs Arai strode to the gate. \"You're late\" she said angrily. Taro studied his shoes. She hoped that he had an excuse. He had one shoe untyed.\n\nLATER:\nthe comma after \"late\"\ncut \"angrily\"?\nwhose head are we in?\nspelling: untyed", note: "Three verbs changed, and nothing else. The missing comma was hard to walk past, and that's the skill." } },
        { p: "Next would come the EYES pass, because it's the biggest thing on the list. The spelling waits until the very end." }
      ] },
      { t: "Choosing the pass, and stopping", blocks: [
        { steps: ["Read the whole piece once with your hands off the keys.", "Write down the three things that bothered you most.", "Put them in order, biggest first.", "Do the first one. Rest. Then look at the list again."] },
        { list: ["STOP a pass when you reach the last line. Don't go round again.", "STOP revising when a pass makes it different, but not better. Compare the two versions and be honest.", "STOP for today when every sentence looks wrong. That's you, not the draft."] },
        { callout: { t: "Tomorrow is a tool", body: "Leave a night between drafting and revising if you can. You come back a little more like a stranger, and strangers see things." } },
        { callout: { t: "Read as a writer", body: "Read one page of a book three times, with one question each time: whose eyes? how long are the sentences? what does each person want? Notice how much more you see." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "This is what a first go at study a, \"The verb pass\", often looks like. It passes this unit's check." },
        { beginner: { text: "Kana hurried to the roof with the telescope in her arms. The door squeaked loudly when she opened it. Jun sat by the rail with a flask of tea. He thought that she was late again. Kana dumped the telescope on the concrete. She stared at the sky for a long time. The clouds crawled across the moon. Jun felt sorry for her, but he didn't say so. \"It might clear\", he said. Kana laughed.\nLATER:\ncomma after clear is in the wrong place\nJun's thoughts??", note: "\"Squeaked loudly\" still leans on an adverb, and \"felt sorry\" was missed. But every change is a verb, or a word that its verb no longer needed, and the comma was left alone and written down: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["One pass = one question, from first line to last.", "Big to small: story, cut, people, eyes, senses, sentences, sound, proof.", "Keep this version before each pass.", "Everything else goes under LATER.", "In \"Compare with now\", every mark is the same kind.", "Stop when it gets different, not better."] }
      ] }
    ],
    flashcards: [
      ["What is a revision pass?", "One trip through the whole piece, from first line to last, changing only one kind of thing."],
      ["Why is \"make it better\" a poor job for a pass?", "It has no end and no target, so you fix whatever is easiest to see, such as commas."],
      ["What should you do with a different problem that you notice during a pass?", "Write it on a LATER list, and go back to the one job."],
      ["In what order should revision passes go?", "Big to small: the story and the cuts first, then people and point of view, then sentences, then proofreading."],
      ["Why does proofreading come last?", "Earlier passes delete and rewrite lines. There's no sense in correcting a comma in a sentence that will go."],
      ["How do you check a one-job pass in the Writing Desk?", "Keep a version first, then \"Compare with now\": every mark should be the same kind of change."],
      ["When should you stop revising a piece?", "When a pass makes it different but not better."]
    ]
  };
  CR.lesson({ id: "W8.2", unit: "W8", title: "One pass, one job", min: 40, skill: "a pass that changes only one kind of thing",
    studies: [
      { id: "a", t: "The verb pass", min: 10, tool: "desk",
        give: "A scene with several kinds of problem in it", vary: "The VERBS only. Everything else you notice goes on the LATER list",
        setup: "1. Delete these instructions, and the line under them. Then press \"Keep this version\".\n2. One job: the verbs. Swap each weak one for a verb that works alone (Writing 1). You may drop an adverb or a noun that its verb no longer needs.\n3. You will see other problems. Don't fix them. Write each one under LATER in a few words. There are at least two.\n4. Press \"Compare with now\". Is every change about a verb?\n\n---\n\nKana was walking quickly up to the roof with the telescope in her arms. The door made a loud noise when she opened it. Jun was sitting by the rail with a flask of tea. He was thinking that she was late again. Kana put the telescope down hard on the concrete. She was looking at the sky for a long time. The clouds were moving slowly across the moon. Jun was feeling sorry for her, but he didn't say so. \"It might clear\", he said. Kana gave a small laugh.\n\nLATER:\n" },
      { id: "b", t: "The eyes pass", min: 10, tool: "desk",
        give: "The same scene after its verb pass", vary: "The POINT OF VIEW only: stay behind Kana's eyes from start to end",
        setup: "1. Delete these instructions, and the line under them. Then press \"Keep this version\".\n2. One job: we are behind KANA's eyes. Two sentences are inside Jun's head. Turn each one into something Kana could see or hear (Writing 2).\n3. Leave everything else, even the parts you don't like. Write them under LATER.\n4. Press \"Compare with now\". Are only those two places marked?\n\n---\n\nKana hurried up to the roof with the telescope in her arms. The door screeched when she opened it. Jun sat by the rail with a flask of tea. He thought that she was late again. Kana dumped the telescope on the concrete. She searched the sky for a long time. The clouds crept across the moon. Jun pitied her, but he didn't say so. \"It might clear\", he said. Kana snorted.\n\nLATER:\n" },
      { id: "c", t: "The rhythm pass", min: 10, tool: "desk",
        give: "The same scene after its verb and eyes passes", vary: "The SENTENCE LENGTHS only: join, split, and leave one short one where it counts",
        setup: "1. Delete these instructions, and the line under them. Then press \"Keep this version\".\n2. One job: the lengths. Nearly every sentence here is short and starts the same way. Join some. Split one if you like. Put a very short one where you want us to stop (Writing 1). You may add or drop small joining words such as \"and\", \"while\" or \"she\".\n3. Leave everything else, and write it under LATER.\n4. Press \"Compare with now\". Is every change a join, a split or a joining word?\n\n---\n\nKana hurried up to the roof with the telescope in her arms. The door screeched when she opened it. Jun sat by the rail with a flask of tea. He looked at his watch and then at her. Kana dumped the telescope on the concrete. She searched the sky for a long time. The clouds crept across the moon. Jun filled the lid of the flask and held it out to her. \"It might clear\", he said. Kana snorted. She took the tea.\n\nLATER:\n" }
    ],
    check: { skill: "The whole pass changes one kind of thing", rows: ["In \"Compare with now\", is every change the same kind of change?", "Did you write the other problems down instead of fixing them?"],
      good: "You will fix one comma without meaning to. Everyone does. Pass if nearly every mark is the same kind of change, and the other problems you saw are written down, not repaired. Ignore how rough the scene still is: one pass is not supposed to finish it.",
      ignore: IGNORE } });

  CR.spine();
})();
