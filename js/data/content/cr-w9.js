/* Kurenai OS — data/content/cr-w9.js (AUTHORED)
   Creatives · Writing, Unit 9: Forms. Three lessons (W9.1–W9.3): flash fiction, the visual novel
   script, the short story taken to finished. The studies are made in the Writing Desk, KOS.crWrite.
   The unit lives whole in this file: its notes and theory cards, its lessons and its project (the
   shape is data/creatives.js's, the block types are cr-w1.js's). Every passage is original to
   KurenaiOS, and every word count is the Desk's own (KOS.creatives.words) of the passage it names.
   The script layout in W9.2 is plain text for people to read: the app does not play it. */
(function () {
  "use strict";
  var C = window.KOS_CONTENT = window.KOS_CONTENT || {};
  var CR = window.KOS_CR;
  var IGNORE = [["Drawing the characters", "Art 8"], ["A cover for it", "Design 6"]];

  /* ================= W9.1 · Flash fiction ================= */
  C["creatives:W9.1"] = {
    pages: [
      { t: "One moment, not one life", blocks: [
        { p: "Flash fiction is a whole story in very few words: usually under 1,000, and often far fewer. You could read one while a kettle boils." },
        { list: ["It is NOT a long story squeezed until it fits.", "It is NOT the first page of something bigger.", "It is one moment in which something changes, and the reader feels the rest."] },
        { callout: { t: "This lesson's skill", body: "Choose the ONE moment that carries the whole story, and stop when it has turned." } },
        { p: "You already have the parts: in late and out early (Writing 5), one want (Writing 6), and the quarter you know how to cut (Writing 8)." }
      ] },
      { t: "Find the moment", blocks: [
        { p: "Start with the long version, told as a list. Then look for the moment that has the others hiding inside it." },
        { ex: { label: "The long version", text: "1. Two sisters share a room for fourteen years.\n2. They draw a line down the middle in chalk, and fight over it.\n3. The older one gets a place at a college far away.\n4. The night before she leaves, the younger one rubs out the line.\n5. The room is too big.", note: "Five events, fourteen years. Which one would you film, if you could only film one?" } },
        { p: "Number 4. If we watch her rub out a chalk line, we can guess the years, the fights and the empty room. None of the others gives us number 4." },
        { steps: ["Write the whole story as four to six short lines.", "For each line, ask: if I saw only this, how many of the others could I guess?", "Take the line with the highest score.", "Start as close to it as you can."] }
      ] },
      { t: "Small cast, one place, one thing", blocks: [
        { p: "Every new person, place and hour costs words. You have very few." },
        { list: ["PEOPLE: one or two. A third only if they walk in and change something.", "PLACE: one. If they have to travel, start when they arrive.", "TIME: minutes, not months.", "A THING: one object that matters. It can hold the past, so that you don't have to explain it."] },
        { pair: { before: "Ren had been friends with Sora since primary school, when they had both joined the swimming club, and they had swum together every summer until Sora hurt his shoulder.", after: "Ren still had Sora's goggles. They had a crack across one eye from the summer of the shoulder.", why: "The goggles carry the friendship, the swimming and the accident, and they are something Ren can give back." } }
      ] },
      { t: "The turn, and then stop", blocks: [
        { p: "Near the end, something shifts: what a person does, or what we understand. After that, get out. One line is often enough." },
        { ex: { label: "A whole story · 80 words", text: "The vet said ten minutes, so Kaito went out to the car park and rang his brother.\n\"It's Biscuit,\" he said.\nThere was a long gap. They hadn't spoken since the funeral.\n\"Is he in pain?\"\n\"No. He's asleep. He's got your sock.\"\n\"Which sock?\"\n\"The green one. He's had it since you left.\"\nA lorry went past, at one end of the phone or the other.\n\"Put me on speaker,\" said his brother, \"and hold it by his ear.\"", note: "One place, minutes long. The sock holds the years. The turn is \"Put me on speaker\", and the story ends on it." } },
        { callout: { t: "Read it twice", body: "A good turn makes the lines before it mean more (Writing 7). Read the story again: the sock is better the second time. If your own story is no better the second time, look for another turn." } }
      ] },
      { t: "Let the title carry something", blocks: [
        { p: "In a story this short the title is a whole extra sentence, and the reader sees it first. Give it a job the story doesn't do." },
        { list: ["It can say WHERE or WHEN, so that you needn't: \"Platform 2, Last Train\".", "It can name the thing: \"The Green One\".", "It can say what nobody in the story says: \"Things We Still Share\"."] },
        { pair: { before: "The Dog", after: "The Green One", why: "\"The Dog\" tells us what we find out anyway. \"The Green One\" means nothing at first, and a great deal by the end." } },
        { callout: { t: "Don't let it spoil the turn", body: "\"The Day My Brother Forgave Me\" gives the whole story away. Choose a title that is only fully understood afterwards." } },
        { callout: { t: "Read as a writer", body: "Look at the titles of five stories you have finished. Which one means more to you now than it did before you began?" } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "This is what a first go at study c, \"The second half\", often looks like. It passes this unit's check." },
        { beginner: { text: "Tomo unfolded it slowly. It was the class photo from the first year. Everyone was smiling except the two of them, because they had just had an argument about a rubber.\n\"You kept this?\" he said.\n\"It fell out of a book,\" said Nao. Her ears were red.\nThe bus came round the corner with its lights on. Tomo got a pen out of his bag and wrote something on the back, and he gave it to her.\nIt was his new address. He was happy that she had come.", note: "90 words. The last sentence explains what the address already told us, and could go (Writing 8). But it is one moment, nothing gives the address away first, and it stops one line after it: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["Usually under 1,000 words. One moment that changes something.", "List the long version, then pick the line that has the others inside it.", "One or two people, one place, minutes, one thing.", "Turn, then stop.", "The title does a job that the story doesn't."] }
      ] }
    ],
    flashcards: [
      ["What is flash fiction?", "A whole story in very few words (usually under 1,000), usually built on one moment in which something changes."],
      ["How do you choose the moment for a very short story?", "List the whole story in a few lines, then take the one from which a reader could guess most of the others."],
      ["What can one object do in a very short story?", "Hold the past, so that you don't have to explain it, and give someone something to do."],
      ["When should a very short story end?", "Straight after its turn, often within a line."],
      ["How can you test the turn of a very short story?", "Read the story a second time. After a good turn, the lines before it mean more."],
      ["What should the title of a very short story do?", "A job the story doesn't do itself: say where or when, name the thing, or say what nobody says, without giving away the turn."],
      ["What does every extra person or place cost in flash fiction?", "Words you need for the moment itself. Use one or two people and one place."]
    ]
  };
  CR.lesson({ id: "W9.1", unit: "W9", title: "Flash fiction", min: 40, skill: "one moment that carries a whole story",
    studies: [
      { id: "a", t: "Which moment?", min: 8, tool: "desk",
        give: "Two long stories, each told in five lines", vary: "The MOMENT only: choose one line from each, and say what a reader could guess from it",
        setup: "Read each story. Choose the ONE line you would write as a scene. Under it, list what a reader could guess from that line alone. More than one answer can work, so go by your list. Don't write the scene.\n\nSTORY 1\n1. An old man runs a noodle cart for forty years.\n2. His grandson helps him after school. Nobody has ever written the recipe down.\n3. One night the boy makes the broth. A regular customer tastes it, puts down her spoon, and asks where the old man is.\n4. The boy leaves school and takes over the cart.\n5. He puts up a new sign, with the old name on it.\n\nI'd write number:\nFrom it, a reader could guess:\n\nSTORY 2\n1. Mei and Aya grow up in the same street.\n2. They promise to go to the same high school.\n3. Mei fails the entrance exam, and tells nobody.\n4. All through the spring holiday, Aya makes plans for the two of them.\n5. On the first morning Mei puts on the uniform, walks Aya to the school gate, and stops.\n\nI'd write number:\nFrom it, a reader could guess:\n" },
      { id: "b", t: "Five titles", min: 8, tool: "desk",
        give: "A whole story of 105 words, with no title", vary: "The TITLE only: write five, each with a different job, and keep one",
        setup: "Don't change the story. Write five titles: one that says where or when, one that names a thing, one that says what nobody says, and two more of any kind. Then put an X next to any that gives the ending away, and keep one of the others.\n\n---\n\nThe piano had been on the landing for six days, because it would not go round the corner. People from the other flats squeezed past it. Mrs Oda from the third floor put her shopping down on the lid, every time, to get her breath.\n\nOn the seventh day the men came back with a saw.\n\n\"Wait,\" said Mrs Oda. She put her shopping on the floor. She lifted the lid, and wiped each key with her sleeve, and sat down on the stairs, because there was no stool, and reached up.\n\nShe only knew one song. All the way up the building, doors opened.\n\n---\n\n1.\n2.\n3.\n4.\n5.\n\nI'm keeping number:\nThe job it does:\n" },
      { id: "c", t: "The second half", min: 14, tool: "desk",
        give: "The first half of a story: two people, one place, one thing", vary: "The SECOND half only: 100 words or fewer, one turn, then stop",
        setup: "The first half is done. Write the second half under it, in 100 words or fewer. Tomo sees what is on the paper. Something changes between them. Then stop. Don't add a person or a place, and leave the first half as it is. (The first half is 82 words long, so the count under the page should end at 182 or fewer once you have deleted these instructions and the line under them.)\n\n---\n\nThe night bus was late. Tomo sat on one end of the bench with everything he owned in two bags, and Nao stood at the other end, reading the timetable as if it might have changed.\n\n\"You didn't have to come,\" he said.\n\n\"I was passing.\"\n\nIt was twenty to twelve. Nobody passed here. She put her hand into her coat pocket, and took it out, and put it in again. Then she held out a piece of paper, folded very small.\n\n" }
    ],
    check: { skill: "One moment changes something, and the story stops there", rows: ["Is it built on one moment, in one place, that lets the reader guess more than it says?", "Can you point to where something changes, with nothing that gives it away first, and only a line or two after it?"],
      good: "Yours may explain a little too much at the end. That is the last habit to go. Pass if it is one moment, you can point to where it turns, nothing gives the turn away first, and it stops soon after. Ignore whether it feels big enough: small is the form.",
      ignore: IGNORE } });

  /* ================= W9.2 · The visual novel script ================= */
  C["creatives:W9.2"] = {
    pages: [
      { t: "A script is not the story", blocks: [
        { p: "In a visual novel, the player reads your words. But they also SEE the room and the face, and they HEAR the rain. A script says what each of those should do, one step at a time." },
        { list: ["PROSE (ordinary story writing) does everything with words.", "A SCRIPT shares the work: pictures, faces, sound and words.", "So a script needs fewer words, and each one counts for more."] },
        { callout: { t: "This lesson's skill", body: "Write a scene as short boxes and clear stage lines, with one choice that matters." } }
      ] },
      { t: "The layout we use here", blocks: [
        { p: "In Writing 3 you put every beat in square brackets. This layout is stricter: it says which beats we SEE and which we HEAR, and it gives narration its own brackets. It is plain text, so you can type it in the Desk." },
        { ex: { label: "Six kinds of line", text: "[SCENE: bus shelter, night, rain]\n[SOUND: rain on a metal roof]\n[SHOW: Aki, soaked, smiling]\nAKI: Nice weather.\nME: You've been here an hour.\n(I have counted six buses. She didn't get on any of them.)", note: "Square brackets are for what we see and hear. A NAME and a colon is somebody speaking; ME is the person the player is playing. Round brackets are narration: what no picture can show." } },
        { callout: { t: "Not computer code", body: "This layout is for people. To make a real game you would copy the lines into an engine. Ren'Py is a free one that many visual novels are made in, and it has its own words for the same things: scene, show, menu (a choice) and jump (an arrow). This app doesn't play your script." } }
      ] },
      { t: "Write in boxes", blocks: [
        { p: "The player sees one text box at a time, and taps or presses a key for the next. So the box is your unit, not the paragraph." },
        { list: ["Keep a box to 25 words or fewer. That is a rule of thumb, not a law. Two short sentences are plenty.", "One box, one thought. The tap is a small pause, like a paragraph break.", "Put the surprise in a box of its own."] },
        { ex: { label: "Before · one box", text: "AKI: I didn't miss the bus, I let it go, because if I'd got on it I would have been home by nine and Mum would have asked how the audition went, and I didn't go to the audition." } },
        { ex: { label: "After · five boxes", text: "AKI: I didn't miss the bus.\nAKI: I let it go.\nME: Why?\nAKI: Because Mum's going to ask how the audition went.\n[SHOW: Aki, looking away]\nAKI: And I didn't go.", note: "What matters is all still there. Now each piece lands, ME asks what the player is thinking, and the face changes before the worst line." } }
      ] },
      { t: "Don't say what we can see", blocks: [
        { p: "If the picture shows it, the words needn't. This is the biggest difference from prose." },
        { ex: { label: "Before", text: "[SHOW: Aki, crying]\n(Aki is crying. Tears are running down her face. She looks very sad.)\nAKI: I'm fine." } },
        { ex: { label: "After", text: "[SHOW: Aki, crying]\nAKI: I'm fine.", note: "The face and the line disagree, and that is the whole moment. The narration was in the way." } },
        { list: ["Use narration for what NO picture can show: a smell, a memory, a thought.", "Use it for what ME does, too. We look out through ME's eyes, so the player can't see it: \"(I sit down next to her.)\"", "Use a SHOW line only when what we see CHANGES.", "Silence is a line too: \"AKI: ...\" Once a scene is enough."] }
      ] },
      { t: "A choice that matters", blocks: [
        { p: "A choice is a promise: what you pick will matter. It doesn't have to change the ending. It has to change SOMETHING." },
        { list: ["What you learn (she tells you, or she doesn't).", "How someone feels about you.", "Where you go next."] },
        { p: "Both answers must be things a sensible person might do. \"Help her\" or \"Push her into the road\" is not a choice." },
        { callout: { t: "Read as a writer", body: "Think of a choice in a visual novel or a game you have finished. What did it change: what you learned, how someone felt, or where you went? Or was it nothing at all?" } }
      ] },
      { t: "Two paths, one way back", blocks: [
        { p: "Write the choice, then each path, then the place where the paths meet." },
        { ex: { label: "A choice, two paths, one way back", text: "AKI: You can go home, you know.\n[CHOICE]\n  > \"I'll wait with you.\"  -> WAIT\n  > Give her your umbrella.  -> UMBRELLA\n\n== WAIT\nAKI: Why?\nME: My bus goes from here too.\nAKI: No, it doesn't.\n-> JOIN\n\n== UMBRELLA\n[SHOW: Aki, holding the umbrella, not opening it]\nAKI: Then what will you use?\n(I hadn't thought about that.)\n-> JOIN\n\n== JOIN\n[SOUND: a bus, far away]\nAKI: That's the last one.", note: "Each path has a name, after ==. An arrow says where to go next. The two paths meet again at JOIN, so the story doesn't double in size with every choice." } },
        { h: "Remember it later" },
        { p: "Paths that join can still matter, if the script remembers which one you took." },
        { ex: { label: "At night, then the next morning", text: "== UMBRELLA\n[REMEMBER: umbrella]\n[SHOW: Aki, holding the umbrella, not opening it]\nAKI: Then what will you use?\n\n[SCENE: school gate, morning, sun]\n[IF: umbrella]\nAKI: Here. I kept it dry.", note: "An [IF] belongs to the one line under it. Only a player who gave Aki the umbrella sees that line, and that makes the choice feel real." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "This is what a first go at study c, \"One choice\", often looks like. It passes this unit's check." },
        { beginner: { text: "== TRUTH\nME: I broke it. On Tuesday.\n[SHOW: Hana, surprised]\nHANA: I know. I heard it fall.\nHANA: I was waiting to see if you'd say.\n-> JOIN\n\n== LIE\nME: Maybe it was the cat.\n[SHOW: Hana, smiling, but not with her eyes]\nHANA: We haven't got a cat.\n(Oh no.)\n-> JOIN", note: "\"Oh no\" says what the player is already thinking, and the lie is a bit silly. But the boxes are short, each path changes how Hana feels about you, and both go back to JOIN: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["[SCENE], [SOUND], [SHOW] for what we see and hear. NAME: for speech. (Brackets) for narration.", "One box, one thought, 25 words or fewer.", "Don't say what the picture shows.", "A choice changes what you learn, how someone feels, or where you go.", "Name each path with ==, send it on with ->, and bring the paths back to JOIN.", "[REMEMBER] now, [IF] later."] }
      ] }
    ],
    flashcards: [
      ["What does a visual novel script do that prose doesn't?", "It shares the work between pictures, faces, sound and words, one step at a time."],
      ["About how long should one text box be?", "25 words or fewer, as a rule of thumb: one thought, and no more than two short sentences."],
      ["When should a script use narration?", "For what no picture can show: a smell, a memory, a thought, or what the player's own character does."],
      ["Why is a crying face with the line \"I'm fine\" stronger without narration?", "The face and the words disagree, and that is the moment. Narration would explain it away."],
      ["Name three things a choice can change without changing the ending.", "What you learn, how someone feels about you, and where you go next."],
      ["Why do the paths of a choice usually join again?", "So that the story doesn't double in size with every choice."],
      ["How can a choice still matter after the paths join?", "The script remembers it, and later shows a line that only that player sees."]
    ]
  };
  CR.lesson({ id: "W9.2", unit: "W9", title: "The visual novel script", min: 45, skill: "a scene in boxes, with a choice that matters",
    studies: [
      { id: "a", t: "From prose to script", min: 12, tool: "desk",
        give: "A finished scene in prose, and the layout", vary: "The FORM only: the same events, in the same order, as a script",
        setup: "Turn this scene into a script. Keep every event and all the speech. Use [SCENE: ], [SOUND: ] and [SHOW: ] for what we see and hear, NAME: for speech, and round brackets for what no picture can show. The \"I\" of the scene is ME. You may change it to the present tense (\"it smells\", not \"it smelled\"). The first two lines are done for you.\n\n---\n\nThe music room was dark apart from the red light on the piano. Outside, somebody was locking the gates. Yuzu was sitting under the piano with her knees up.\n\n\"They'll lock us in,\" I said.\n\n\"Good,\" said Yuzu.\n\nShe was smiling, but she stopped when I sat down next to her. It smelled of dust and floor polish, like the first day of term.\n\n\"I got the letter,\" she said. She didn't say whether it was a yes.\n\n---\n\n[SCENE: music room, evening, dark, one red light]\n[SOUND: a gate being locked, outside]\n" },
      { id: "b", t: "Break it into boxes", min: 8, tool: "desk",
        give: "Two speeches that are far too long for one box", vary: "The BREAKS only: where each box ends, with each surprise in a box of its own",
        setup: "Split each speech into boxes of 25 words or fewer. Start every box with the name. You may drop a joining word such as \"and\" or \"but\", and change a capital or a full stop. Leave every other word as it is.\n\n---\n\nDAICHI: I was going to tell you on Friday but then you were so happy about the match that I couldn't, and on Saturday your parents were there, and now it's Sunday and the van comes at eight tomorrow morning, so I suppose I'm telling you now, we're moving.\n\nMIO: I read all of your letters, every one, even the ones you sent to the old house, because the new people kept them in a shoebox and they rang me up last week, and I'm sorry I never wrote back, I thought you were angry, and it turns out I was the one who was.\n" },
      { id: "c", t: "One choice", min: 14, tool: "desk",
        give: "A scene up to the choice, the two answers, and the line where the paths meet", vary: "The two PATHS only: three to five lines each",
        setup: "Write the two paths. Each one is three to five lines, and then -> JOIN, which is already there. The two paths must change different things: what Hana learns, or how she feels about you. Don't change the opening or the JOIN.\n\n---\n\n[SCENE: kitchen, morning]\n[SHOW: Hana, holding two halves of a blue cup]\nHANA: It was Dad's.\nHANA: It was fine on Monday.\n[CHOICE]\n  > \"It was me.\"  -> TRUTH\n  > \"Maybe it was already cracked.\"  -> LIE\n\n== TRUTH\n\n-> JOIN\n\n== LIE\n\n-> JOIN\n\n== JOIN\n[SHOW: the shelf, with the two halves side by side where the cup used to stand]\nHANA: We've got glue somewhere.\n" }
    ],
    check: { skill: "Short boxes, and each one changes something", rows: ["Is every box one thought, in 25 words or fewer?", "Does each box, and each path of a choice, bring something new that we can't already see or hear?"],
      good: "It will look bare next to your prose. That is right: the pictures and the sound do the rest. Pass if the boxes are short and nearly all of them bring something new. If there is a choice, each path should change something and end with an arrow. Ignore how it would look on a screen.",
      ignore: IGNORE } });

  /* ================= W9.3 · The short story, finished ================= */
  C["creatives:W9.3"] = {
    pages: [
      { t: "What \"finished\" means", blocks: [
        { p: "Plenty of people have a drawer full of good beginnings. Finishing is a skill of its own, and you learn it by finishing small things." },
        { list: ["Finished does NOT mean perfect.", "It means: it has an ending, it holds together, and you have decided to stop."] },
        { callout: { t: "This lesson's skill", body: "Take a piece all the way to the end: the ending, the opening, the slips, the title, and then stop." } }
      ] },
      { t: "Pick a form that fits", blocks: [
        { p: "Sometimes a story won't finish because it is in the wrong form. Before you go on, ask how much really changes." },
        { list: ["ONE MOMENT changes: flash fiction (lesson 1).", "ONE PERSON changes, over a few scenes: a short story. Three to five scenes, and 1,000 to 3,000 words is a good size to begin with.", "THE PLAYER should decide something: a visual novel scene (lesson 2).", "A WHOLE WORLD changes: that is a novel. Write one moment from it first."] },
        { p: "A short story is not a small novel. It has one main person, one want and one turn. Every scene leans on that turn." }
      ] },
      { t: "Finish the ending first", blocks: [
        { p: "Get to an ending, even a poor one. You can't fix a page that isn't there, and you can't write a good opening for a story whose end you don't know." },
        { steps: ["Ask: what did my person want on page one?", "Ask: what do they have now? It can be the thing, or not the thing, or something better or worse.", "Show that with an action or an object, not a thought.", "Read the last line aloud. If the one before it is stronger, stop there instead."] },
        { pair: { before: "Emi understood at last that her mother had been proud of her the whole time, and that she didn't need to win to be loved.", after: "Emi turned the medal over. On the back, in her mother's handwriting, was the date of the race she had lost.", why: "The object says it, and the reader does the understanding. That is worth more than being told." } }
      ] },
      { t: "Then go back to the beginning", blocks: [
        { p: "Now that you know the end, you can write a first line that points at it. It is normal to find your real opening last." },
        { ex: { label: "Three openings for Emi's story", text: "1. Emi had always loved running.\n2. The race was on Saturday.\n3. There were nineteen medals on the wall, and Emi had won eighteen of them.", note: "The first two could start any story about running. The third could only start THIS one. It has a person, a thing and a question in it (where did the other one come from?). The last line, on the page before this one, answers it." } },
        { callout: { t: "Three jobs for a first line", body: "Someone or something definite. A small question. A hint of what the story is about. Two out of three is good." } },
        { callout: { t: "Read as a writer", body: "Take a book you have finished. Read its first line, then its last. Does the first one point at the last?" } }
      ] },
      { t: "Check the seams", blocks: [
        { p: "You wrote this over several days. Small things will have shifted. Check them in one pass of their own (Writing 8), because readers trip on them." },
        { list: ["NAMES: is Mrs Ueda ever Mrs Ueno?", "TIME: is it dark when it should be? Do the days come in order?", "BODIES AND THINGS: who is sitting, and who is standing? Who has the letter?", "WEATHER AND CLOTHES: does the snow stop for no reason? Did the hat vanish?", "TENSE AND POINT OF VIEW: the same all the way through?"] },
        { p: "Keep a list on paper. Write down each name, day and thing the first time it appears. When it appears again, compare. If the two disagree, change one of them: usually the later one." }
      ] },
      { t: "Decide to stop", blocks: [
        { p: "You will always see one more thing to fix. After a while you are only changing it, not improving it (Writing 8). These are the signs:" },
        { list: ["You are putting back a comma that you took out yesterday.", "You are changing a word to one that is just as good.", "You are avoiding the next story."] },
        { steps: ["List everything you still want to fix.", "Choose the three that a reader would notice.", "Fix those three. Nothing else.", "Give it a title, and save it to your Practice Log.", "Write one line: what the next piece will try."] },
        { callout: { t: "Then show it, or don't", body: "A finished story doesn't have to be shown to anyone. If you want it seen, promote it to your Portfolio. If you don't, it still counts." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "This is what a first go at study a, \"The first line, last\", often looks like. It passes this unit's check." },
        { beginner: { text: "1. Every Sunday at six, the phone rang in the hall.\n2. The phone in the hall was green.\n3. Nobody in Jun's house ever said who was calling.\n4. It rang eleven times, and then it stopped.\n5. Jun had a rule about the phone.\n\nI'm keeping number: 3\nThe question it leaves: who is it, and why won't they say?\nHow it points at the end: at the end he says \"Hello, Dad\", so we find out.", note: "Number 1 only repeats what we were given, and number 2 has no question in it. But number 3 has a small question and a hint, the ending answers it, and nothing else was touched: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["Finished = it ends, it holds together, you have stopped.", "One moment: flash. One person over a few scenes: short story. A decision: VN scene.", "Ending first, then the opening.", "First line: something definite, a question, a hint.", "Seams: names, time, bodies and things, weather, tense.", "Three last fixes. Title, save, stop."] }
      ] }
    ],
    flashcards: [
      ["What does \"finished\" mean for a piece of writing?", "It has an ending, it holds together, and you have decided to stop. It doesn't mean perfect."],
      ["What makes something a short story and not a small novel?", "One main person, one want and one turn, over a few scenes."],
      ["Why write the ending before you polish the opening?", "You can only write a first line that points at the end once you know what the end is."],
      ["What three jobs can a first line do?", "Give us something definite, leave a small question, and hint at what the story is about."],
      ["What do you look for when you check the seams?", "Slips in names, time, bodies and things, weather and clothes, and tense or point of view."],
      ["How can you tell that you should stop revising?", "Your changes make it different, not better: you put back what you took out, or swap a word for one just as good."],
      ["What do you do with the last list of things to fix?", "Choose the three a reader would notice, fix those, and stop."]
    ]
  };
  CR.lesson({ id: "W9.3", unit: "W9", title: "The short story, finished", min: 40, skill: "taking a piece all the way to finished",
    studies: [
      { id: "a", t: "The first line, last", min: 10, tool: "desk",
        give: "What happens in a story, and its last three lines", vary: "The FIRST line only: write five, and keep the one that points at the end",
        setup: "Read what happens and how it ends. Then write five different first lines. Try for something definite, a small question and a hint. Don't write the rest of the story.\n\nWHAT HAPPENS: Jun is nine. The phone in the hall rings every Sunday at six. His mother never answers it, and she won't say who it is. Jun counts the rings. One Sunday his mother is out.\n\nHOW IT ENDS:\nHe put down his pencil. He walked into the hall, and picked it up on the ninth ring.\n\"Hello, Dad,\" he said.\n\n---\n\n1.\n2.\n3.\n4.\n5.\n\nI'm keeping number:\nThe question it leaves:\nHow it points at the end:\n" },
      { id: "b", t: "Six slips", min: 10, tool: "desk",
        give: "A finished passage with six slips hidden in it", vary: "The SLIPS only: find all six, fix them, and leave everything else alone",
        setup: "1. Delete these instructions, and the line under them. Then press \"Keep this version\".\n2. Six small things don't match what came before them. Look for names, time, things, clothes and weather. Trust whatever was said FIRST.\n3. Fix each one with as few words as you can.\n4. Press \"Compare with now\". Only those six places should be marked.\n\n---\n\nIt was Monday, and it was raining hard. Mr Kato locked his shop at five and put the key in his left pocket. He pulled up his hood and set off, with the birthday cake in its box under one arm.\n\nAt the bridge he met Mina from the bakery. Water was running off her yellow raincoat.\n\n\"Is that one of ours?\" she asked.\n\n\"It's for my wife,\" said Mr Sato. \"She's sixty today.\"\n\nThey stood and watched the river. The sun was hot on their backs. Mina did up the top button of her red raincoat.\n\n\"You'll be late,\" she said. \"It's nearly half past five.\"\n\nHe felt in his right pocket to make sure of the key. Then he lifted the lid of the box. The biscuits had slid to one side.\n\n\"She won't mind,\" he said. \"It's been a long Thursday.\"\n" },
      { id: "c", t: "Only three", min: 8, tool: "desk",
        give: "Somebody's list of nine last things to fix", vary: "The CHOICE only: pick the three that a reader would notice, and let the rest go",
        setup: "A friend has finished a short story about a lighthouse, 1,400 words long. They want to fix nine more things before they stop. They may fix only three. Put a 1, 2 or 3 next to those, and write \"leave\" next to the rest. Give one reason for each of the three.\n\n( ) Change \"walked\" to \"strolled\" on page one\n( ) The keeper is called Goro at the start and Taro at the end\n( ) Try a different font\n( ) The lamp goes out, and nobody ever says why\n( ) Put back the comma I took out on Sunday\n( ) The last paragraph explains the ending again\n( ) Look up what kind of gull it is\n( ) Maybe set it in winter?\n( ) Check whether \"grey\" is used twice on page three\n\nWhy 1:\nWhy 2:\nWhy 3:\n" }
    ],
    check: { skill: "The story holds together, and you know when to stop", rows: ["Did you choose what helps the whole story hold together: its ending, its names, its times and things?", "Did you do that one job, and then leave everything else alone?"],
      good: "You will still see things that you would change. So does everyone, in everything they finish. Pass if what you chose helps the story hold together, and you stopped there. Ignore the feeling that it could be better: that feeling is what the next story is for.",
      ignore: IGNORE } });

  CR.unit("W9", { project: { t: "A finished piece", after: "W9.3",
    brief: "Write one piece and take it all the way. Choose the form that fits: flash fiction, a short story of three to five scenes, or a visual novel scene with at least one choice and paths that join. If this is the first thing you have ever finished, choose the smallest: flash fiction of about 300 words. A long draft can take several sittings, and the Desk keeps your place. Each milestone opens on a new page, so begin by pasting in where you had got to.",
    milestones: ["The idea in a few lines, the form you chose, and why it fits", "A whole draft, with an ending", "A second draft: cut, then one pass with one job", "Seams checked, first line and title chosen, last three fixes, stopped"] } });

  CR.spine();
})();
