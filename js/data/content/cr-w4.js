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

  CR.spine();
})();
