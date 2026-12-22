/* Kurenai OS — data/content/cr-w4.js (AUTHORED)
   Creatives · Writing, Unit 4: Description and the senses. Three lessons (W4.1–W4.3) and the
   unit's project, WHOLE in this one file (loaded on first use): the notes and theory cards, then
   the lessons in js/data/creatives.js's shape, then the spine drawn again. The block types are
   cr-w1.js's (KOS.crTopic). Every example passage is original to KurenaiOS.
   Lesson ids, study ids and the order of the cards are permanent: work and schedules key on them. */
(function () {
  "use strict";
  var C = window.KOS_CONTENT = window.KOS_CONTENT || {};
  var CR = window.KOS_CR;
  var IGNORE = [["Scenes that turn", "Writing 5"], ["Deep characterisation", "Writing 6"], ["Story structure", "Writing 7"]];

  /* ================= W4.1 · One room, one sense ================= */
  C["creatives:W4.1"] = {
    pages: [
      { t: "Take the eyes away", blocks: [
        { p: "Most first descriptions are a list of what the eye sees, left to right." },
        { ex: { label: "A list for the eyes", text: "The classroom had twenty desks. There was a blackboard at the front. The walls were white and there was a clock.", note: "Nothing is wrong with it. But it could be any classroom, and nobody seems to be in it." } },
        { p: "The quickest way out is to take the eyes away. Choose ONE other sense and tell the whole room through it." },
        { callout: { t: "This lesson's skill", body: "One room, one sense, from the first line to the last." } },
        { p: "This is useful in a visual novel, too. The background picture already shows the room. The text can add what a picture can't: the sound, the smell, the cold." }
      ] },
      { t: "What each sense is good at", blocks: [
        { list: ["Sight: shape, colour, distance. It's the one we reach for first.", "Sound: what is HAPPENING, even behind a door or in the dark.", "Smell: what a place is used for, and what went on there earlier.", "Touch: what is close. Heat, damp, weight, rough, smooth.", "Taste: rare in a room, but dust and salt air count."] },
        { ex: { label: "The same classroom, by sound", text: "A chair leg squeaked. Pencils scratched, two rows of them, then one row, then just his. Somewhere under the floor a pipe knocked. The clock clicked on to the next minute.", note: "Now it's an exam, and he is the last one writing. Nobody said so. The sounds did." } },
        { ex: { label: "The same classroom, by smell", text: "Floor polish, first. Under it, a banana somebody had left in a desk, and the sour cloth they wiped the board with. By the open window, rain on warm concrete.", note: "What the room is for, and what happened in it before we came in." } }
      ] },
      { t: "Name the thing, then what it does", blocks: [
        { p: "\"Noisy\", \"smelly\" and \"uncomfortable\" are labels. They tell the reader your verdict and leave out the room." },
        { p: "In Writing 1 every sentence had someone or something doing one thing. Do the same here: whatever makes the sound is the subject." },
        { pair: { before: "The kitchen was noisy.", after: "A lid rattled on the rice pot.", why: "The label became a thing and a verb." } },
        { pair: { before: "There was a bad smell in the corridor.", after: "The corridor smelled of wet gym shoes.", why: "\"Bad\" is a verdict. Wet gym shoes are something the reader's nose already knows." } },
        { pair: { before: "The bench was uncomfortable.", after: "The slats of the bench pressed through his coat.", why: "We feel what he feels, and decide for ourselves that it's uncomfortable." } }
      ] },
      { t: "Two slips to catch", blocks: [
        { h: "A stray sense" },
        { p: "Sight creeps back in, usually as an adjective." },
        { pair: { before: "The red kettle whistled on the old white stove.", after: "The kettle whistled and spat.", why: "Red, old and white are for the eyes. In a piece that is sound only, they go." } },
        { h: "The middleman" },
        { p: "\"She heard\", \"he could smell\" and \"I felt\" stand between the reader and the sense." },
        { pair: { before: "She could hear a clock ticking in the next room.", after: "In the next room a clock ticked.", why: "We are already behind her eyes (Writing 2), so we know who hears it." } },
        { callout: { t: "When to keep it", body: "Keep \"she heard\" when the hearing is the event: \"Then she heard it.\" Cut it when it only introduces a sound." } }
      ] },
      { t: "Built in four passes", blocks: [
        { p: "The room: a ramen shop after closing. The sense: sound." },
        { steps: ["LIST what can make a sound: chairs, the shutter, coins, the fridge, a tap.", "Give each one a VERB: chairs clack, the shutter rattles, coins slide, the fridge shudders, the tap drips.", "ORDER them. Here: loudest first, quietest last.", "CUT every colour and every \"she heard\"."] },
        { ex: { label: "The result", text: "Chairs clacked upside down on to the tables, one, two, six. The shutter came down in a long rattle and hit the step. Coins slid out of the jar and were counted, twice, under somebody's breath. Then only the fridge. Then the fridge shuddered and gave up, and there was the tap: one drop, a wait, one drop.", note: "Five sources, one sense. The order does something as well: we hear the shop empty." } },
        { callout: { t: "Pick an order", body: "Loud to quiet, near to far, or the order someone would meet them walking in. Any order beats a heap." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "This is what a first go at \"The pool before it opens\" usually looks like. It passes this unit's check." },
        { beginner: { text: "The water was slapping on the tiles, slap, slap. There was a hum from the pump and it didn't stop. Nao's feet made a wet noise when she walked. Somewhere a door banged. The caretaker's keys were jingling and then they got quieter. The water was very blue. Rain was hitting the roof really loudly. The clock ticked.", note: "One stray sense (\"very blue\"), some weak verbs, and it reads like a list. But nearly every line is a sound, and you can name what makes each one: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["One room, ONE sense, start to finish.", "List five sources first, then write.", "The source is the subject; give it a verb.", "Labels (noisy, nasty, cosy) → the thing itself.", "Hunt for stray colours and shapes.", "Cut \"she heard\" unless the hearing is the event.", "Give the details an order."] }
      ] }
    ],
    flashcards: [
      ["Why try describing a room through one sense other than sight?", "It stops you listing furniture. You have to find what the room is doing, and the reader imagines how it looks."],
      ["What can sound tell a reader that sight can't?", "What is happening out of view: behind a door, round a corner, in the dark."],
      ["What is smell especially good at showing about a place?", "What it is used for, and what went on there earlier."],
      ["How would you fix \"The kitchen was noisy\"?", "Name what makes the noise and give it a verb: \"A lid rattled on the rice pot.\""],
      ["What is the weakness of \"She could hear a clock ticking\"?", "\"She could hear\" stands between the reader and the sound. \"A clock ticked\" is closer."],
      ["When is it right to keep \"she heard\"?", "When the hearing itself is the event, as in \"Then she heard it.\""],
      ["In a sound-only description, why cut \"red\" from \"the red kettle whistled\"?", "Red is for the eyes. It breaks the one sense the piece is told through."]
    ]
  };
  CR.lesson({ id: "W4.1", unit: "W4", title: "One room, one sense", min: 30, skill: "a room told through one sense",
    studies: [
      { id: "a", t: "Catch the stray senses", min: 6, tool: "desk",
        give: "A paragraph told by sound, with four sentences that slip into another sense", vary: "Those FOUR sentences only: turn each into something heard",
        setup: "This paragraph is meant to be SOUND only. Four sentences use another sense. Find them and change each one into something heard. Leave every other sentence alone.\n\nThe new sentence can be about something else in the same place: a wall can't be heard, but a light in the ceiling can.\n\nIt was eleven at night in the launderette. One drum turned at the far end, and a zip ticked against the glass each time it came round. The walls were pale green. Rain tapped at the door. The air smelled of washing powder. A coin dropped, rolled and settled. An old man in a brown hat was folding shirts. Behind the counter a radio talked to nobody, too low to catch the words. The bench was cold. Then the drum slowed, clicked and stopped.\n" },
      { id: "b", t: "Lights out", min: 8, tool: "desk",
        give: "A room already described by eye, and someone crossing it", vary: "The SENSE only: the same room, in the same order, by touch",
        setup: "The power has gone. Rewrite this room by TOUCH only: Haru crosses it with his hands out. Keep the same things in the same order. No colours, no light, nothing seen.\n\nHaru crossed his grandfather's study. The desk was dark wood, scratched at one corner. A wool coat hung over the back of the chair. Books were stacked on the floor, some of them open. A fan stood by the wall, switched off. The curtains were thick and grey. He pulled them back, and the window was wet.\n\nYour version, by touch:\n\n" },
      { id: "c", t: "The pool before it opens", min: 12, tool: "desk",
        give: "A room, one person in it, and eight things that can make a sound", vary: "The SOUNDS: about 80 words that tell the room by ear alone",
        setup: "Write about 80 words: one room, through SOUND only. Nothing seen, smelled, touched or tasted. Nothing needs to happen.\n\nThe room: a school swimming pool, ten minutes before it opens.\nWho is there: Nao, the first to arrive, walking along the edge.\nThings that can make a sound (use at least five, or find your own):\n- the water against the tiles\n- the pump\n- a changing-room door\n- wet feet\n- a rope of floats\n- the caretaker's keys\n- the clock\n- rain on the metal roof\n\nYour room:\n\n" }
    ],
    check: { skill: "The whole room comes through one sense", rows: ["Does nearly every detail come through the sense you chose?", "Can you name what makes each sound, or what each hand touches?"],
      good: "It will feel strange to leave your eyes out, and one or two seen things will slip in. Pass if nearly every detail comes through your one sense and has a real thing behind it, not just \"noise\". Ignore whether anything happens: a scene is Writing 5.",
      ignore: IGNORE } });

  /* ================= W4.2 · The detail that does the work ================= */
  C["creatives:W4.2"] = {
    pages: [
      { t: "The list nobody can hold", blocks: [
        { ex: { label: "A full list", text: "On the desk there was a lamp, a pot of pens, a diary, a ruler, a stapler, a plant, two books, a mug and a photo in a frame.", note: "Nine things, and no picture. They all weigh the same, so none of them matters." } },
        { ex: { label: "One detail", text: "The photo on the desk had been turned to face the wall.", note: "One thing. You supplied the desk yourself, and now you have a question." } },
        { p: "Readers have seen desks before. Give them one or two good details and they build the rest." },
        { callout: { t: "This lesson's skill", body: "Choose ONE exact detail that does the work of the whole list." } }
      ] },
      { t: "Down the ladder", blocks: [
        { p: "An exact detail can be made on purpose. Start with any ordinary thing and climb down." },
        { steps: ["The kind of thing: a drink.", "Which kind: tea.", "THIS one: tea in a mug with no handle.", "What has happened to it: the tea in the mug with no handle has gone cold, with a skin on top."] },
        { p: "The bottom step often does the most, because it holds time. Somebody made that tea and never drank it." },
        { pair: { before: "There were some shoes by the door.", after: "One football boot stood by the door, the mud on it dry.", why: "Which shoes, how many, and what has happened to them." } },
        { pair: { before: "He had an old bag.", after: "One strap of his bag was mended with fishing line.", why: "\"Old\" is a label. The mend shows the bag is old, and that he takes care of it." } },
        { callout: { t: "Once is enough", body: "One exact thing in a paragraph stands out. Five of them compete, and you are back to a list." } }
      ] },
      { t: "A part for the whole", blocks: [
        { p: "The best details are evidence. One small thing stands for a whole room, or for a whole life." },
        { h: "The fact, and a thing that proves it" },
        { list: ["He has stopped keeping track → The calendar on the wall still says March.", "She is expecting someone → Two cups are out, one with a saucer on top to keep it warm.", "The shop is struggling → The tins stand one deep, pulled to the front of the shelf.", "The children have grown → Pencil marks climb the door frame, the top one above the light switch."] },
        { callout: { t: "Give the thing, then stop", body: "\"The calendar still said March, which showed he had given up\" does the reader's half of the work. Leave the second part out and let them find it." } }
      ] },
      { t: "The any-room test", blocks: [
        { p: "Ask of every detail: would this be true of almost any room like it? If so, the reader has already put it there." },
        { pair: { before: "The bathroom had a sink, a mirror and a toothbrush in a glass.", after: "There were two toothbrushes in the bathroom, and one was still in its wrapper.", why: "Sinks and mirrors come free. A second toothbrush, still wrapped, doesn't: somebody is hoping for a guest." } },
        { pair: { before: "The library was quiet and full of books.", after: "In the library, somebody had left a scarf on every chair at the window table.", why: "\"Quiet and full of books\" is every library. The scarves are this one, today." } },
        { steps: ["Write the whole list. It's how you find the good one.", "Cross out whatever any room like it would have.", "Of what is left, keep the one or two that make you ask a question."] }
      ] },
      { t: "From a list to a line", blocks: [
        { p: "The room: a bedroom in a guest house by the sea. What the reader should feel: nobody has stayed here for a long time." },
        { list: ["a bed with a flowered cover", "a wardrobe", "a kettle", "two wrapped soaps", "a window that sticks", "a welcome card with a date on it"] },
        { steps: ["The any-room test crosses out the bed, the wardrobe and the kettle.", "The soaps only prove it's a guest house. Out.", "The window and the card could both say \"nobody has been here\". The card has a date, so it says it best.", "Down the ladder with the card: where is it, and what has happened to it?"] },
        { ex: { label: "The result", text: "On the pillow stood a card that said Welcome, dated the summer before last. The ink had faded on the side nearest the window.", note: "Two sentences, one thing. The bed, the wardrobe and the kettle are still in the room. You put them there." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "A usual first go at \"Say it with a thing\". It passes this unit's check." },
        { beginner: { text: "1. There was a massive pot on the cooker with one potato in it.\n2. Her posters were gone and you could see the marks where they used to be. There was also a box.\n3. The teacher had a drawer full of spare pens and cereal bars for people who forgot theirs.\n4. The shop had three tins left and a sign saying it was closing for ever.", note: "The last one says the fact out loud, and \"There was also a box\" adds nothing. But most of these are exact things you can draw a meaning from, and none is a long list: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["One or two details, never the whole list.", "Down the ladder: kind → which kind → this one → what has happened to it.", "Any-room test: if every room has it, cut it.", "The best detail is evidence of something.", "Give the thing, then stop. Don't explain it.", "Old, messy and cosy are labels: find the thing behind them."] }
      ] }
    ],
    flashcards: [
      ["Why does a long list of details give a weaker picture than one good one?", "Everything in a list weighs the same, so nothing stands out. One exact detail lets the reader build the rest."],
      ["What are the four steps for making a plain detail exact?", "The kind of thing, which kind, this one, and what has happened to it."],
      ["What is the any-room test?", "Ask whether almost any room like it would have this detail. If so, cut it: the reader has already imagined it."],
      ["Why does \"what has happened to it\" make a detail strong?", "It holds time. Cold tea with a skin on top means somebody made it and never drank it."],
      ["What does it mean for a detail to stand for the whole?", "One small thing is evidence of something bigger, as a calendar still on March shows someone has stopped keeping track."],
      ["Why not add \"which showed that he was lonely\" after a good detail?", "It does the reader's half of the work. The detail has more force when they find the meaning themselves."],
      ["\"He had an old bag.\" How could you show \"old\" instead of saying it?", "Give the thing that proves it: \"One strap of his bag was mended with fishing line.\""]
    ]
  };
  CR.lesson({ id: "W4.2", unit: "W4", title: "The detail that does the work", min: 30, skill: "one exact detail in place of a list",
    studies: [
      { id: "a", t: "Down the ladder", min: 8, tool: "desk",
        give: "Six plain things from one flat, and whose flat it is", vary: "How EXACT each thing is: one sentence each",
        setup: "Take each plain thing down the ladder: which one is it, and what has happened to it? One sentence each. Keep the thing. Don't explain what it means.\n\nExample: a drink → The tea in the mug with no handle has gone cold, with a skin on top.\n\nThe flat belongs to someone who works nights and sleeps in the day.\n\n1. some shoes\n2. a note on the fridge\n3. curtains\n4. a plant\n5. an alarm clock\n6. a plate\n" },
      { id: "b", t: "Cut to two", min: 8, tool: "desk",
        give: "A bedroom described by ten details, every word written", vary: "WHICH TWO details stay",
        setup: "This room is described by ten details. Keep the TWO that tell you most about the person who sleeps here and cut the other eight. You may change a word or two so that what is left joins up.\n\nThere is more than one good answer.\n\nThere was a bed against the wall, with a lamp beside it. There was a desk. A swimming medal hung from the door handle, still in its plastic. The curtains were blue. There was a bin under the desk. Four alarm clocks stood in a row on the shelf, each set five minutes after the last. There was a rug. A wardrobe stood in the corner. A suitcase lay by the door, packed, with dust on the lid.\n\nYour two-detail version:\n\n" },
      { id: "c", t: "Say it with a thing", min: 12, tool: "desk",
        give: "Four places, and the fact the reader should work out about each", vary: "The THING that proves it: one or two sentences each, with the fact never said",
        setup: "For each place, find ONE thing the reader could see that proves the fact. One or two sentences each. Never say the fact itself.\n\n1. A kitchen. The fact: the person who lives here used to cook for five, and now cooks for one.\n\n2. A bedroom. The fact: she is moving out, and has not told anyone yet.\n\n3. A classroom. The fact: this teacher looks after people who forget things.\n\n4. A village shop. The fact: it will close for good this month.\n\n" }
    ],
    check: { skill: "One exact detail does the work of a list", rows: ["Is each detail exact: this one, not just any one?", "Did you stop at one or two details, not a list?"],
      good: "Your first details may be a bit too odd, and you will want to explain them. Both are normal. Pass if most of your details are clearly THIS thing and you stopped at one or two. Ignore whether a reader would guess exactly what you meant.",
      ignore: IGNORE } });

  CR.spine();
})();
