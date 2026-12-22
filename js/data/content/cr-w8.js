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
        { p: "It is easier to be brave when nothing can be lost. The Writing Desk keeps your old drafts, in the Versions card beside the page (below it on a narrow screen)." },
        { steps: ["Press \"Keep this version\". The draft as it stands is now v1.", "Cut. Go further than feels comfortable.", "Press \"Compare with now\", next to v1.", "Read the marks: struck words are gone, underlined words are new.", "If you went too far, press \"Restore this version\". What you had a moment ago is kept too."] },
        { callout: { t: "What a good cutting pass looks like", body: "Lots of struck words, and no NEW words underlined. Where you cut the end of a sentence, the word before it shows as underlined, because it has a full stop now. That is fine." } },
        { callout: { t: "Where versions live", body: "A draft and its versions stay on this device. \"Save to Practice Log\" keeps a copy of the text as it is now, without the older versions." } }
      ] },
      { t: "Five things to cut", blocks: [
        { h: "1. The warm-up" },
        { pair: { before: "It was a normal Sunday. I got up, had toast, and took the bus. There was a horse in my grandmother's kitchen.", after: "There was a horse in my grandmother's kitchen.", why: "In late, as in Writing 5. You needed the toast to get going. The reader doesn't." } },
        { h: "2. The same thing twice" },
        { pair: { before: "The street was silent, and there was no sound at all.", after: "The street was silent.", why: "Keep the stronger half." } },
        { h: "3. The line after the line" },
        { pair: { before: "He kept her umbrella by the door. It hadn't rained for weeks. He was hoping that she would come back for it.", after: "He kept her umbrella by the door. It hadn't rained for weeks.", why: "The umbrella already says it. The explanation makes it smaller." } },
        { h: "4. The window frame" },
        { pair: { before: "She saw that the doors opened, and she noticed that it was raining.", after: "The doors opened. It was raining.", why: "This is the middleman from Writing 4. We are already behind her eyes, so we don't need telling that she is using them." } },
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
        { list: ["Cut first, polish later. Big before small.", "Keep this version → cut → Compare with now.", "Struck = gone. Underlined = new. In a cut, no new word is underlined.", "Cut: warm-ups, repeats, explanations, window frames, stage directions.", "Not sure? Take it out and look for the hole.", "Keep what does two jobs, or is needed later."] }
      ] }
    ],
    flashcards: [
      ["Why should you cut before you polish?", "Polishing first wastes work on lines that will go, and makes them harder to give up."],
      ["What may you do in a cutting pass?", "Delete, and nothing else. No new sentences and no better words."],
      ["In the Writing Desk, what should a cutting pass look like in \"Compare with now\"?", "Many struck words, and no new ones underlined. A word that only gained a full stop or a capital doesn't count."],
      ["What is \"the line after the line\"?", "A sentence that explains what the image or action before it has already shown."],
      ["What five things does a cutting pass look for?", "Warm-ups, things said twice, lines that explain, window frames (\"she saw that\") and stage directions."],
      ["How can you tell whether an uncertain line is needed?", "Take it out and read across the gap. If you have to search for the hole, leave it out."],
      ["What kinds of detail should survive a cut?", "Those that do two jobs at once, and those that the reader will need later."]
    ]
  };
  CR.lesson({ id: "W8.1", unit: "W8", title: "Cut before you polish", min: 40, skill: "taking out what the story doesn't need",
    studies: [
      { id: "a", t: "Every little movement", min: 8, tool: "desk",
        give: "A night-time scene in which five simple actions are told move by move", vary: "The STAGE DIRECTIONS only: cut the small movements, and keep the action they lead to",
        setup: "1. Delete these instructions, and the line under them. The count under the page should say 142 words. Press \"Keep this version\": the whole scene is now v1.\n2. Five simple actions are told move by move. In each one, cut the small movements and keep the action at the end. Only delete.\n3. One other part is slow on purpose. Find it, and leave it alone.\n4. Press \"Compare with now\". You should see five struck pieces, and nothing underlined.\n\n---\n\nHaruto sat up, moved his legs to the side, put his feet on the floor and got out of bed. It was ten past two. He put one foot in front of the other, held on to the rail, and went down to the kitchen.\n\nHe stretched out his arm, bent his fingers, pulled, and opened the fridge. There was one slice of cake left, under a glass lid. The label said MIO.\n\nHe lifted the lid by the width of a finger. He waited. He lifted it a little more. The glass rang, very softly, and he stopped breathing until it was quiet.\n\nBehind him, somebody reached out, felt along the wall, found the switch and turned on the light.\n\nIt was Mio. She crossed the floor, stopped at the drawer, pulled it open, looked inside and took out two forks.\n" },
      { id: "b", t: "Cut a quarter", min: 14, tool: "desk",
        give: "A scene of 187 words that says many things twice", vary: "The LENGTH only: 140 words or fewer, by deleting and never adding",
        setup: "1. Delete these instructions, and the line under them. The count under the page should say 187 words. Press \"Keep this version\".\n2. Cut until the count is 140 or fewer. Only delete. You may change a capital letter or a full stop where two pieces meet.\n3. Press \"Compare with now\". Most marks should be struck words. An underlined word is fine only if all that changed is its full stop, its comma or its capital.\n\n---\n\nEvery year, on the last day of term, the whole class cleaned the classroom together as a group. Sakura had the job of cleaning the windows, which were dirty. She climbed up onto a chair and started to wipe the glass with a cloth. Down below in the yard, she could see that Yamato was standing by the bicycle racks on his own. He was just standing there, alone, with nobody else near him. He had his bag on his back and his shoes were in his hand. He was wearing only his socks. It was snowing at the time, and there was snow on the ground.\n\nSakura knocked on the glass of the window with her knuckles. He looked up at her. For a moment neither of them moved at all, and they both stayed completely still. Then he lifted up one shoe in the air and waved it at her slowly, like a flag. She laughed out loud. She couldn't help laughing, because it was funny. The cloth fell out of her hand and dropped down to the ground, and it landed on his head.\n" },
      { id: "c", t: "The line after the line", min: 8, tool: "desk",
        give: "A quiet scene in which the writer explains every moment", vary: "The EXPLANATIONS only: cut each one, and leave every action and every word spoken",
        setup: "1. Delete these instructions, and the line under them. Then press \"Keep this version\".\n2. Something happens, and then the writer explains it. Cut the explanations. Leave every action and every spoken word.\n3. Press \"Compare with now\", then read what is left. Can you still feel what each person feels?\n\n---\n\nGrandad set four places at the table. There were only three of us now. He was still thinking about Grandma, and he missed her.\n\n\"Is someone coming?\" my sister asked. She asked because there was one plate too many.\n\nHe looked at the fourth plate the way you look at a word you have spelt wrong. He had made a mistake, and he was embarrassed about it.\n\n\"Might be,\" he said. He was lying, because he didn't want us to worry about him.\n\nMy sister went to the drawer and got out another pair of chopsticks. She was a kind person, and she wanted him to feel better.\n\nWe sat down and ate. Nobody said anything about the empty chair. It was a sad meal, but it was also a nice one.\n" }
    ],
    check: { skill: "What the story doesn't need is gone, and nothing was added", rows: ["In \"Compare with now\", are words only taken away, with no new ones underlined?", "Does it still make sense to someone who never saw the longer version?"],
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
        { list: ["STORY: does something turn? (Writing 5)", "CUT: what isn't needed? (the lesson before this one)", "PEOPLE: does each one want something? (Writing 3 and 6)", "EYES: do we stay behind one person's? (Writing 2)", "SENSES: is there a detail that does some work? (Writing 4)", "SENTENCES: do the lengths vary? Do the verbs work alone? (Writing 1)", "SOUND: does it read aloud? (the next lesson)", "PROOF: spelling and commas. Always last."] },
        { callout: { t: "You don't need all eight", body: "Two or three passes will change a short piece more than eight tired ones. Pick the biggest thing that bothers you, and begin there." } }
      ] },
      { t: "The LATER list", blocks: [
        { p: "While you hunt for one thing, you will see five others. Don't fix them. Write them down." },
        { steps: ["Press \"Keep this version\".", "Type LATER: at the very bottom of the draft.", "Do your one job, from the first line to the last.", "See something else wrong? Add a word or two under LATER, and go back to the job.", "Press \"Compare with now\". Your LATER list shows as new, and that's fine. Every mark ABOVE it should be the same kind of change."] },
        { callout: { t: "Why the list matters", body: "It lets you ignore a problem without losing it. And when the pass is over, it tells you what the next one is." } }
      ] },
      { t: "A pass, worked through", blocks: [
        { ex: { label: "v1", text: "Mrs Arai was walking quickly to the gate. \"You're late\" she said angrily. Taro was looking at his shoes. She was hoping that he had an excuse. He was thinking about breakfast. He had one shoe untyed.", note: "At least four different things need work. We will do one." } },
        { ex: { label: "After a verb pass", text: "Mrs Arai strode to the gate. \"You're late\" she said angrily. Taro studied his shoes. She hoped that he had an excuse. He dreamed of breakfast. He had one shoe untyed.\n\nLATER:\nthe comma after \"late\"\ncut \"angrily\"?\nwhose head are we in?\nspelling: untyed", note: "Four verbs changed, one lost the adverb it no longer needed, and nothing else moved. The missing comma was hard to walk past, and that's the skill." } },
        { p: "Next would come the EYES pass, because it's the biggest thing on the list: we are in her head, and then in his. The spelling waits until the very end." }
      ] },
      { t: "Choosing the pass, and stopping", blocks: [
        { steps: ["Read the whole piece once with your hands off the keys.", "Write down the three things that bothered you most.", "Put them in order, biggest first.", "Do the first one. Rest. Then look at the list again."] },
        { list: ["STOP a pass when you reach the last line. Don't go round again.", "STOP revising when a pass makes it different, but not better. Compare the two versions and be honest.", "STOP for today when every sentence looks wrong. That's you, not the draft."] },
        { callout: { t: "Tomorrow is a tool", body: "Leave a night between drafting and revising if you can. You come back a little more like a stranger, and strangers see things." } },
        { callout: { t: "Read as a writer", body: "Read one page of a book three times, with one question each time: whose eyes? how long are the sentences? what does each person want? Notice how much more you see." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "This is what a first go at study a, \"The verb pass\", often looks like. It passes this unit's check." },
        { beginner: { text: "Kana hurried to the roof with the telescope in her arms. The door squeaked loudly when she opened it. Jun sat by the rail with a flask of tea. He thought that she was late again. Kana dumped the telescope on the concrete. She stared at the sky for a long time. The clouds crawled across the moon. Jun felt sorry for her, but he didn't say so. \"It might clear\", he said. Kana laughed.\nLATER:\ncomma after clear is in the wrong place\nJun's thoughts??", note: "\"Squeaked loudly\" still leans on an adverb, and \"felt sorry\" could be one strong verb. But every change is a verb, or a word that its verb no longer needed, and the comma was left alone and written down: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["One pass = one question, from first line to last.", "Big to small: story, cut, people, eyes, senses, sentences, sound, proof.", "Keep this version before each pass.", "Everything else goes under LATER.", "In \"Compare with now\", every mark above LATER is the same kind.", "Stop when it gets different, not better."] }
      ] }
    ],
    flashcards: [
      ["What is a revision pass?", "One trip through the whole piece, from first line to last, changing only one kind of thing."],
      ["Why is \"make it better\" a poor job for a pass?", "It has no end and no target, so you fix whatever is easiest to see, such as commas."],
      ["What should you do with a different problem that you notice during a pass?", "Write it on a LATER list, and go back to the one job."],
      ["In what order should revision passes go?", "Big to small: the story and the cuts first, then people and point of view, then sentences, then proofreading."],
      ["Why does proofreading come last?", "Earlier passes delete and rewrite lines. There's no sense in correcting a comma in a sentence that will go."],
      ["How do you check a one-job pass in the Writing Desk?", "Keep a version first, then \"Compare with now\": every mark above the LATER list should be the same kind of change."],
      ["When should you stop revising a piece?", "When a pass makes it different but not better."]
    ]
  };
  CR.lesson({ id: "W8.2", unit: "W8", title: "One pass, one job", min: 40, skill: "a pass that changes only one kind of thing",
    studies: [
      { id: "a", t: "The verb pass", min: 10, tool: "desk",
        give: "A scene with several kinds of problem in it", vary: "The VERBS only. Everything else you notice goes on the LATER list",
        setup: "1. Delete these instructions, and the line under them. Then press \"Keep this version\".\n2. One job: the verbs. Swap each weak one for a verb that works alone (Writing 1). You may drop an adverb or a noun that its verb no longer needs.\n3. You will see other problems. Don't fix them. Write each one under LATER in a few words. There are at least two.\n4. Press \"Compare with now\". Above LATER, is every change about a verb?\n\n---\n\nKana was walking quickly up to the roof with the telescope in her arms. The door made a loud noise when she opened it. Jun was sitting by the rail with a flask of tea. He was thinking that she was late again. Kana put the telescope down hard on the concrete. She was looking at the sky for a long time. The clouds were moving slowly across the moon. Jun was feeling sorry for her, but he didn't say so. \"It might clear\", he said. Kana gave a small laugh.\n\nLATER:\n" },
      { id: "b", t: "The eyes pass", min: 10, tool: "desk",
        give: "The same scene after its verb pass", vary: "The POINT OF VIEW only: stay behind Kana's eyes from start to end",
        setup: "1. Delete these instructions, and the line under them. Then press \"Keep this version\".\n2. One job: we are behind KANA's eyes. Two sentences are inside Jun's head. Turn each one into something Kana could see or hear (Writing 2).\n3. Leave everything else, even the parts you don't like. Write them under LATER.\n4. Press \"Compare with now\". Above LATER, are only those two places marked?\n\n---\n\nKana hurried up to the roof with the telescope in her arms. The door screeched when she opened it. Jun sat by the rail with a flask of tea. He thought that she was late again. Kana dumped the telescope on the concrete. She searched the sky for a long time. The clouds crept across the moon. Jun pitied her, but he didn't say so. \"It might clear\", he said. Kana snorted.\n\nLATER:\n" },
      { id: "c", t: "The rhythm pass", min: 10, tool: "desk",
        give: "The same scene after its verb and eyes passes", vary: "The SENTENCE LENGTHS only: join, split, and leave one short one where it counts",
        setup: "1. Delete these instructions, and the line under them. Then press \"Keep this version\".\n2. One job: the lengths. Most sentences here are short, and most start with who or what is doing it. Join some. Split one if you like. Put a very short one where you want us to stop (Writing 1). You may add or drop small joining words such as \"and\", \"while\" or \"she\".\n3. Leave everything else, and write it under LATER.\n4. Press \"Compare with now\". Above LATER, is every change a join, a split or a joining word?\n\n---\n\nKana hurried up to the roof with the telescope in her arms. The door screeched when she opened it. Jun sat by the rail with a flask of tea. He looked at his watch and then at her. Kana dumped the telescope on the concrete. She searched the sky for a long time. The clouds crept across the moon. Jun filled the lid of the flask and held it out to her. \"It might clear\", he said. Kana snorted. She took the tea.\n\nLATER:\n" }
    ],
    check: { skill: "The whole pass changes one kind of thing", rows: ["In \"Compare with now\", is every change above LATER the same kind of change?", "Did you write the other problems down instead of fixing them?"],
      good: "You will fix one comma without meaning to. Everyone does. Pass if nearly every mark above LATER is the same kind of change, and the other problems you saw are written down, not repaired. Ignore how rough the scene still is: one pass is not supposed to finish it.",
      ignore: IGNORE } });

  /* ================= W8.3 · Read it aloud ================= */
  C["creatives:W8.3"] = {
    pages: [
      { t: "Your eye forgives, your voice doesn't", blocks: [
        { p: "You know what you meant to write. So when you read in silence, your eye slides over what is really there." },
        { list: ["Your voice has to say every word, in order, with one pair of lungs.", "Where it trips, the reader will trip too.", "It finds missing words, repeated words, sentences that never end, and speech that nobody would say."] },
        { callout: { t: "This lesson's skill", body: "Read the whole piece aloud, and fix only the places where you stumble." } },
        { p: "Out loud means out loud. A whisper is fine. Moving your lips is not." }
      ] },
      { t: "Star first, fix after", blocks: [
        { p: "If you stop to fix each stumble, you stop hearing the piece. So read it twice: once to mark, once to check." },
        { steps: ["Press \"Keep this version\".", "Read aloud at the speed of talking. Don't act it.", "Trip, run out of breath, or feel silly? Type a * there and keep going.", "At the end, go back and fix only the stars. Take each star out as you go.", "Read it all aloud again. New stars? Once more. No stars? Stop."] },
        { callout: { t: "No private corner?", body: "Read it on a walk, or into a voice note with your phone at your ear. Many phones and tablets can also read text to you: a flat machine voice hides nothing." } }
      ] },
      { t: "What a stumble means", blocks: [
        { p: "The star tells you WHERE. This page helps you to see WHAT." },
        { h: "You ran out of breath" },
        { pair: { before: "He opened the letter that his aunt had sent from the island where she had moved after the shop had closed in spring.", after: "He opened the letter. His aunt had sent it from the island. She had moved there in spring, when the shop closed.", why: "One idea a sentence (Writing 1). Your lungs were counting." } },
        { h: "You heard a word twice" },
        { pair: { before: "She looked at the clock, then looked at the door, with a worried look.", after: "She looked at the clock, then at the door.", why: "The echo went. The worry is still there, in the clock." } },
        { h: "Your tongue got tangled" },
        { pair: { before: "She should share the last six slices.", after: "She ought to share what was left.", why: "Too many \"s\" and \"sh\" sounds in a row. Change one word, or turn the sentence round." } },
        { h: "It rhymed, and you didn't mean it to" },
        { pair: { before: "He walked down to the bay on a cold grey day.", after: "He walked down to the harbour in the cold.", why: "A reader who hears the rhyme stops hearing the scene." } }
      ] },
      { t: "Speech, out loud", blocks: [
        { p: "Speech is where reading aloud helps the most, because you know how people talk." },
        { pair: { before: "\"As you know, our mother has owned this shop for twenty years.\"", after: "\"Twenty years, Mum's had this place.\"", why: "Nobody tells a sister what she already knows. If the reader needs the fact, give the speaker a reason to say it." } },
        { list: ["People use short forms: I'm, don't, she'll.", "They leave words out: \"Coming?\" \"In a minute.\"", "They seldom say each other's names.", "They often don't answer in full sentences, unless they are angry or very polite."] },
        { callout: { t: "But not exactly like real talk", body: "Real talk is full of \"um\" and dead ends. You want lines that SOUND like speech with the boring parts gone." } },
        { callout: { t: "Unless it's their voice", body: "A stiff speaker may be stiff on purpose (Writing 2). Ask: would THIS person say it? If so, take the star out and leave the line." } }
      ] },
      { t: "The last line", blocks: [
        { p: "Read the last paragraph aloud and stop. The silence after it is part of the piece. Do you like it?" },
        { list: ["If your voice rises, as if more is coming, it probably isn't the end yet.", "If you hear yourself making a speech, it may have ended one line ago.", "Try ending on a thing or an action, not a thought."] },
        { ex: { label: "Three ways to stop", text: "He locked the shop and gave her the key, and she knew that everything would be different from now on.\n\nHe locked the shop and gave her the key.\n\nHe locked the shop. The key was still warm.", note: "Read all three aloud. The first is a speech. The second stops. The third stops, and leaves something in your hand." } },
        { callout: { t: "Read as a writer", body: "Read the last page of a book you love aloud. Where does the voice come to rest: on a thing, an action, or a word someone says?" } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "This is what a first go at study b, \"Say it like a person\", often looks like. It passes this unit's check." },
        { beginner: { text: "\"I'm off to Nagoya in the morning, for the new job.\"\n\"I know. I'm sad about it.\"\n\"Don't be. I'll be back at New Year. It's only nine weeks.\"\n\"Nine weeks is ages without my brother.\"\n\"I got you something. It's that umbrella you always liked.\"\n\"Thanks. I'll think of you when it rains.\"", note: "\"I'm sad about it\" says the feeling straight out, and \"for the new job\" is there for us, not for her. But you can say every line without tripping, and it sounds like two people: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["Out loud, at the speed of talking, from start to end.", "Star first (*), fix after, then read it all again.", "No breath: split it. An echo: cut one. Tangled: change a word.", "Speech: short forms, gaps, few names, no \"as you know\".", "Stiff on purpose is allowed.", "End on a thing or an action, and listen to the silence."] }
      ] }
    ],
    flashcards: [
      ["Why does reading aloud find problems that silent reading misses?", "Your eye fills in what you meant. Your voice has to say every word that is really there."],
      ["What should you do when you stumble while reading a draft aloud?", "Put a star there and keep going. Fix the stars only after you reach the end."],
      ["What does running out of breath tell you about a sentence?", "It is carrying too many ideas. Split it."],
      ["What is an echo in a piece of writing?", "The same word again, too close and by accident. Cut or change one of them."],
      ["What is wrong with a line of speech that begins \"As you know\"?", "It tells the listener something they already know. The writer is speaking to the reader."],
      ["When is it right to leave a stiff line of speech alone?", "When that character really would talk that way. Then the stiffness is their voice."],
      ["When is the read-aloud pass finished?", "When you can read the whole piece from start to end without needing a new star."]
    ]
  };
  CR.lesson({ id: "W8.3", unit: "W8", title: "Read it aloud, fix what stumbles", min: 40, skill: "fixing the lines your voice trips over",
    studies: [
      { id: "a", t: "Star the stumbles", min: 12, tool: "desk",
        give: "A paragraph with traps in it for your voice", vary: "ONLY the places where you stumble: star them, then fix the stars",
        setup: "1. Delete these instructions, and the line under them. Then press \"Keep this version\".\n2. Read it aloud at the speed of talking. Type a * wherever you trip, run out of breath or feel silly. Don't stop to fix anything.\n3. Now fix only the starred places, and take the stars out.\n4. Read it all aloud again. When there are no new stars, you are done.\n\n---\n\nThe ferry finally left at four, and Sho, who had never been on a ferry, or on any boat, or even, now that he thought about it, on anything that floated apart from a rubber ring at the pool when he was six, held on to the rail with both hands and tried to look bored. Sho's shoes slid slightly on the slick steel steps. A gull landed next to his hand and looked at his sandwich. Sho looked at the gull. The gull looked at the sandwich again, and then the gull looked at Sho. He looked away, at the grey of the day in the bay. The sea was calm. The sea was wide. The sea was much bigger than he had thought the sea would be.\n" },
      { id: "b", t: "Say it like a person", min: 10, tool: "desk",
        give: "A conversation: who speaks, in what order, and what each line has to tell", vary: "The WORDS of each line only, until you could say them to someone",
        setup: "1. Delete these instructions, and the line under them. Then press \"Keep this version\".\n2. Masato and his younger sister Yui are in the kitchen. Nobody talks like this. Read each line aloud, and rewrite it until you could say it to a real person.\n3. Keep six lines, in this order, and keep what each one tells us.\n4. Read the whole thing aloud, both parts. Fix anything that still feels stiff.\n\n---\n\n\"As you know, Yui, I am leaving for Nagoya tomorrow morning in order to begin my new employment.\"\n\n\"Yes, Masato, I am aware of that, and I am experiencing sadness about it.\"\n\n\"Do not be sad, because I shall return at New Year, which is in nine weeks.\"\n\n\"Nine weeks is a very long period of time for me to be without my brother.\"\n\n\"I have purchased a gift for you. It is the umbrella that you have always admired.\"\n\n\"Thank you, Masato. I will think of you whenever it is raining.\"\n" },
      { id: "c", t: "The last line, five ways", min: 10, tool: "desk",
        give: "A whole paragraph, except for its last sentence", vary: "The LAST sentence only: write five, hear all five, keep one",
        setup: "The paragraph below needs a last sentence. Write five different ones. Make at least one of them very short, and end at least one on a thing. Then read the whole paragraph aloud five times, once with each ending. Keep the one where you like the silence afterwards.\n\nThe shop had been shut for eleven years, but the bell over the door still worked. Mei let it ring, and waited, the way you wait when you are a customer. Dust. A calendar that had stopped in March. On the counter, under the glass, was the toy train she had asked for every Saturday when she was five, with a small white card leaning against it.\n\n1.\n2.\n3.\n4.\n5.\n\nI'm keeping number:\nBecause, when I read it aloud:\n" }
    ],
    check: { skill: "Your voice gets through every line without tripping", rows: ["Did you read the whole piece aloud again after your last change?", "Can you say every line you changed without tripping over it?"],
      good: "You will feel silly, and you will want to skip the second reading. Everyone does. Pass if you read the whole piece aloud again after your last change, and you can say every line you changed without tripping. Ignore whether it sounds beautiful: easy to say is enough.",
      ignore: IGNORE } });

  CR.unit("W8", { project: { t: "A second draft", after: "W8.3",
    brief: "Take one piece you wrote in an earlier unit, about 300 to 500 words, and give it a real second draft. Copy its text from the Practice Log. Each milestone opens on a new page, so begin by pasting in where you had got to, and press \"Keep this version\" before you change anything.",
    milestones: ["The cut: a quarter shorter, nothing added", "One pass with one job, and a LATER list", "The biggest thing on the list, as its own pass", "Read aloud, starred and fixed, with an ending you like"] } });

  CR.spine();
})();
