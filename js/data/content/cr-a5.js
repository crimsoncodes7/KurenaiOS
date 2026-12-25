/* Kurenai OS — data/content/cr-a5.js (AUTHORED)
   Creatives · Art, Unit 5: Colour basics. Three lessons (A5.1–A5.3) and the unit's project, WHOLE in
   this one file (loaded on first use), laid out as cr-d4.js. The block types are cr-w1.js's
   (KOS.crTopic); step and beginner pictures come from art-source/creatives (see cr-a1.js).
   NUMBERS. Hue, saturation and brightness are HSB (also called HSV) everywhere: hue 0–360, the other
   two 0–100, as the sliders of a painting app show them. Every code was turned into H, S and B, or
   made from them, by program and rounded to whole numbers. VALUE is how light a colour looks, CIE L*
   (0 black, 100 white, D65) from the code; a "grey twin" is the grey with the same relative
   luminance. The sun-and-sky, window-and-lamp and sunset examples are a small light model, also by
   program: each thing's own colour times the light that reaches it, in linear light, with one main
   light and one weaker light left over in the shadow. They are examples, not measurements.
   THE APP. ibisPaint X, checked on ibispaint.com's tutorials and the App Store page on 25 December
   2026: free with ads; H, S and B sliders with their numbers and a code box; layers; an eyedropper;
   a reference window; a Grayscale filter; PNG export.
   Lesson ids, study ids and the order of the cards are permanent: work and schedules key on them. */
(function () {
  "use strict";
  var C = window.KOS_CONTENT = window.KOS_CONTENT || {};
  var CR = window.KOS_CR;
  var IGNORE = [["Figures", "Art 6"], ["Backgrounds and detail", "Art 11"], ["Composition", "Art 12"], ["A clean layered finish", "Art 13"]];

  /* ================= A5.1 · Hue, value, saturation ================= */
  C["creatives:A5.1"] = {
    pages: [
      { t: "Three things in every colour", blocks: [
        { p: "\"Make it bluer.\" \"Make it darker.\" \"Make it less loud.\" Those are three different changes, and every colour can be moved in all three ways." },
        { list: ["Hue: which colour it is. Its place on the colour circle: red, yellow, green, blue, and round to red again.", "Value: how light or dark it looks. The same value as in Art 4.", "Saturation: how strong it is, from plain grey to as strong as it goes."] },
        { ex: { label: "One blue, moved three ways", text: "Start: #3D7A99\nOnly the hue turned: #7A3D99, a violet\nOnly darker: #295266, a deep blue\nOnly less saturated: #7A8F99, a greyish blue", note: "Each one is a single move away from the start." } },
        { p: "When a colour looks wrong, ask which of the three is wrong. Then you have one thing to fix, and you can stop guessing." },
        { callout: { t: "This lesson's skill", body: "Move a colour in one direction only." } }
      ] },
      { t: "Step by step", blocks: [
        { steps: ["One colour, painted once in each of three rows", "Top row: only the hue turns", "Middle row: only the value moves, dark to light", "Bottom row: only the saturation moves, grey to strong"], art: "A5.1" },
        { callout: { t: "The middle never changes", body: "The same start colour sits in the middle of all three rows. That gives your eye something to compare with." } }
      ] },
      { t: "Your colour app", blocks: [
        { p: "The sketchbook here has no colour picker, so this unit uses ibisPaint X on your iPad. It is free and shows ads. Setting it up takes about five minutes, once." },
        { steps: ["Get ibisPaint X from the App Store. If it offers a membership, say no: nothing here needs one.", "Tap My Gallery, then the button for a new canvas, then Any Size. Make it 2400 wide and 1800 high.", "Choose a brush with a hard edge, such as Felt Tip Pen (Hard), and make it thick. Set its opacity to 100%, so that no paper shows through.", "Tap the coloured square in the toolbar. You get a colour circle and sliders. The first three are hue (H), saturation (S) and brightness (B), each with its number.", "Near them is a code such as #3D7A99. Tap it to type a code of your own.", "To save a picture, tap the back arrow in the toolbar, then Save Image, and choose PNG. Then add it here."] },
        { list: ["Menus move between versions. If a name is different, look for the same job.", "Another painting app is fine if it has H, S and B sliders, a code box, layers (clear sheets, one on top of another) and an eyedropper (it copies a colour from a picture).", "Turn off Night Shift and True Tone in the iPad's settings while you work. They tint the whole screen."] }
      ] },
      { t: "One slider at a time", blocks: [
        { p: "The sliders pull the three changes apart for you." },
        { list: ["H turns the hue. 0 is red, 120 green, 240 blue, and 360 is red again.", "S makes the colour stronger or greyer.", "B makes it lighter or darker."] },
        { pair: { before: "Dragging the ring inside the coloured box to get a darker blue: #3D7A99 became #0F4966.", after: "Moving only B: #3D7A99 became #295266.", why: "Dragging in the box moves S and B together. The first blue went darker AND stronger (S from 60 to 85). A slider moves one thing." } },
        { p: "B has a top end. When it reaches 100, that colour can't get any lighter by B alone. For a paler blue, bring S down as well:" },
        { ex: { label: "Past the top of B", text: "#66CCFF: S 60, B 100\n#BFEAFF: S 25, B 100", note: "Paler means less saturated here. It is a second move, so make it on purpose." } },
        { callout: { t: "Where hue disappears", body: "At S 0 every hue is grey, and at B 0 every hue is black. If H seems to do nothing, look at the other two." } }
      ] },
      { t: "The B slider is not the whole of value", blocks: [
        { p: "Two colours can have the same B and still look very different in value." },
        { ex: { label: "Both at S 100 and B 100", text: "Yellow #FFD500 has the grey twin #D8D8D8\nBlue #0000FF has the grey twin #4C4C4C", note: "A grey twin is the grey that looks as light as the colour. The yellow's is a pale grey. The blue's is a dark one." } },
        { p: "So when you turn the hue, some colours in the row will look lighter than others. When you raise S, a colour gets darker too: blues, violets and reds a lot, yellows and greens only a little. That's how these sliders work. It isn't your mistake." },
        { list: ["To judge value, squint, as in Art 4.", "Or look at the picture in grey. In ibisPaint, open the tools, then Filter, then Grayscale. Look, then undo it.", "Need two hues at the same value? Turn H first, then move B until they match when you squint."] },
        { callout: { t: "Brown is a hue too?", body: "Most browns are dark oranges. Take #D98041, bring down only B, and you get #734422." } }
      ] },
      { t: "Material for the studies", blocks: [
        { ex: { label: "A5.1·a · Three rows, one move each", text: "Start colour: #3D7A99 (H 200, S 60, B 60)\n\nPaint three rows of five dabs, each about as big as a thumbprint. Put the start colour in the middle of every row first.\nTop row, only H. These are chosen for you: 120, 160, 200, 240, 280.\nMiddle row, only B: two darker on the left, two lighter on the right. You choose the numbers.\nBottom row, only S: two greyer on the left, two stronger on the right. You choose the numbers.\n\nBefore each new dab, check that the other two numbers are still where the start colour had them.", note: "To get the start colour back, type its code again, or tap it in Color History: that is behind the arrow at the top of the Color window. Aim for steps you can see from arm's length." } },
        { ex: { label: "A5.1·b · One slider away", text: "Pair 1: #CC553D to #CCA83D\nPair 2: #4D6633 to #8FBF60\nPair 3: #642DB2 to #937DB2\nPair 4: #E6A15C to #8C6238\n\nFor each pair:\n1. Type the second code and paint it on the right. Don't look at its numbers.\n2. Type the first code and paint it on the left.\n3. From the first colour, move ONE slider until your dab matches the one on the right. Paint your tries in between.\n4. Now type the second code again and compare its numbers with yours.", note: "Within 5 of the right number is very close. A difference of 1 is only rounding." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "A usual first go at \"Three rows, one move each\". It passes this unit's check." },
        { beginner: { text: "Three rows of five dabs, with the same blue in the middle of each.\nThe top row runs from green to violet. In the middle row, the two darkest blues are almost the same. In the bottom row, the last dab turned toward violet as well as getting stronger.\nThe edges of the dabs are ragged, and they aren't all the same size.", note: "One dab moved in two directions and one step is too small. But you can say what each row does without being told: a pass for this unit.", art: "A5.1" } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["Hue: which colour. Value: how light or dark. Saturation: how strong.", "Something looks wrong? Ask which of the three it is.", "One slider at a time. Check that the other two numbers stayed.", "B at 100 and still too dark? Bring S down.", "Same B is not the same value: yellow looks light, blue looks dark.", "Judge value by squinting, not by the number.", "Dark orange is brown."] }
      ] }
    ],
    flashcards: [
      ["What is a colour's hue?", "Which colour it is: its place on the colour circle, such as red, green or blue."],
      ["What is saturation?", "How strong a colour is, from plain grey to as strong as it goes."],
      ["How can you check that two different hues have the same value?", "Squint at them, or look at them in grey: neither should look lighter than the other."],
      ["A yellow and a blue have the same B number. Which looks lighter?", "The yellow. The same B is not the same value."],
      ["B is already at 100 and you want a paler colour. Which slider do you move?", "S, down."],
      ["Why use a slider instead of dragging in the coloured box of a colour picker?", "Dragging in the box changes saturation and brightness together. A slider changes one."],
      ["What hue are most browns?", "Orange: brown is usually a dark orange."],
      ["You move H and nothing seems to happen. Why?", "The colour is grey, white or black: with no saturation or no brightness, hue doesn't show."]
    ]
  };
  CR.lesson({ id: "A5.1", unit: "A5", title: "Hue, value, saturation", min: 35, skill: "a colour moved in one direction only",
    studies: [
      { id: "a", t: "Three rows, one move each", min: 12, tool: "outside",
        give: "A start colour, the layout of three rows of five, and the numbers for the first row, on the notes page \"Material for the studies\". ibisPaint X (free) is set up on the page \"Your colour app\"", vary: "ONE slider a row: hue in the top row, brightness in the middle, saturation at the bottom. Save the page as a picture and add it here" },
      { id: "b", t: "One slider away", min: 10, tool: "outside",
        give: "Four pairs of colours on the notes page \"Material for the studies\". In each pair, only one slider was moved", vary: "WHICH slider, and how far. Match each pair by eye in ibisPaint X (free), then check the numbers. Save the page as a picture and add it here" }
    ],
    check: { skill: "Only one thing changes at a time", rows: ["In each row or pair, did you move only one of hue, saturation and brightness?", "Can you say which one moved just by looking?"],
      good: "Your steps will be uneven, and one or two dabs will have moved in two directions. That is fine. Pass if each row or pair clearly does one thing and you can name it. Ignore how neat the dabs are, and whether the colours look nice together.",
      ignore: IGNORE } });

  /* ================= A5.2 · Light and shadow in colour ================= */
  C["creatives:A5.2"] = {
    pages: [
      { t: "The same thing in less light", blocks: [
        { p: "An orange scarf in shadow is still an orange scarf. It just gets less light. Its shadow colour has to say both: darker, and still the scarf." },
        { ex: { label: "One orange scarf, three shadows", text: "Light side: #E68D40\n\nShadow 1: #6E6E6E, a grey. It looks like another material.\nShadow 2: #8A278A, a purple. It looks like another scarf.\nShadow 3: #8A3F27, a dark red-brown. It looks like the same scarf in shadow.", note: "All three are darker than the light side. Only the third belongs to it." } },
        { p: "Light side and shadow side work as a pair. Choose the light side first, then make the shadow side from it." },
        { callout: { t: "This lesson's skill", body: "A light side and a shadow side that read as the same thing." } }
      ] },
      { t: "Step by step", blocks: [
        { steps: ["A box in line, with the lamp at the upper left", "The lit sides and the table in their own colours; the dark side and the shadow left empty", "The dark side: darker, the hue turned a little", "The cast shadow: the table's colour, made darker"], art: "A5.2" },
        { p: "In Art 4 the top of the box was a step lighter than the left side. Here both lit sides share one colour, so that you can put all your attention on the shadows." },
        { callout: { t: "Whose colour is the cast shadow?", body: "It lies on the table, so it is the TABLE in less light. Start from the table's colour, never from the box's." } }
      ] },
      { t: "Where a shadow's colour comes from", blocks: [
        { p: "A shadow is a place the main light can't reach. It is rarely black, because other light still gets in: from the sky, from pale walls, from a second lamp. Call it the leftover light." },
        { p: "Leftover light is weaker, so shadows are darker. It often has a colour of its own, and it tints what it falls on." },
        { ex: { label: "Outdoors, warm sun, blue sky left over", text: "White shirt: light #E5E2E2, shadow #6B7A95\nRed bag: light #BD3F35, shadow #571E20\nGreen leaf: light #699744, shadow #2D4F2A", note: "The white shirt changes most: its shadow is a grey-blue. The green turns toward blue-green. The red hardly turns at all." } },
        { ex: { label: "Indoors, cool window light, a warm lamp left over", text: "White shirt: light #D9D2DB, shadow #8D6B4A", note: "The other way round. Now the shadow is the warm one." } },
        { callout: { t: "Common, not a law", body: "\"Warm light, cool shadow\" fits a sunny day, because the sky is blue. Somewhere else, ask what light is left over." } }
      ] },
      { t: "A recipe to start from", blocks: [
        { steps: ["Start from the light side's colour.", "Bring B down to about six tenths: 90 becomes 54.", "Turn H by 10 to 20 toward the leftover light's hue, the short way round the circle. Don't know what is left over? Try blue.", "Leave S alone at first. Then paint it beside the light side, squint, and adjust."] },
        { ex: { label: "The scarf again", text: "Light side: #E68D40 (H 28, S 72, B 90)\nB down only: #8A5527 (H 28, S 72, B 54)\nB down and H turned: #8A3F27 (H 15, S 72, B 54)", note: "B down only is the same as laying see-through black over the colour. It isn't wrong, but a whole picture of it can look flat and lifeless. The small turn brings in the leftover light." } },
        { h: "Which way is blue?" },
        { list: ["Reds: down, toward crimson. The slider stops at 0, so carry on from its other end: 4 becomes about 350.", "Oranges and skin: down, toward red.", "Greens: up, toward blue-green.", "Blues: already there. Leave H alone.", "Yellows: nearly opposite blue, so either way is about as far. B alone makes yellow look olive. Many painters turn it toward orange, to keep it golden.", "White and grey: they have hardly any colour to turn. Set H to the leftover light's hue and give S a little, 10 to 20."] },
        { callout: { t: "It's a painter's habit", body: "Real light turns some colours more than this and some less. Use the recipe to get close, then trust your eyes." } }
      ] },
      { t: "What goes wrong", blocks: [
        { pair: { before: "The same grey for every shadow in the picture.", after: "Each shadow made from its own light side.", why: "One grey makes a scarf, a face and a wall look as if they share a layer of dust." } },
        { pair: { before: "Light #E68D40, shadow #D17936.", after: "Light #E68D40, shadow #8A3F27.", why: "The first two are so close that they join when you squint, and the form goes flat." } },
        { pair: { before: "Orange turned all the way to purple, #8A278A.", after: "Orange turned a little, to #8A3F27.", why: "A turn of 13 still says orange. A turn of 88 says purple." } },
        { callout: { t: "Two questions", body: "Squint: are there clearly two sides? Open your eyes: is it still one thing?" } }
      ] },
      { t: "Material for the studies", blocks: [
        { ex: { label: "A5.2·a · Four things, four shadows", text: "It is a clear day. The main light is the sun, and the leftover light is the blue sky.\n\nDone for you: orange scarf, light #E68D40, shadow #8A3F27\n1. Red apple: light #D14C43\n2. Green leaf: light #75A851\n3. White shirt: light #F2F0EB\n4. Yellow raincoat: light #EBC73B\n\nFor each one:\nType the light code and paint a block about as wide as three fingers.\nOpen the Color window. Bring B down first, then turn H a little. The shirt needs some S too.\nPaint the shadow block touching the light one, on its right.\nSquint. If the two join, take B lower. If it looks like another thing, turn H back.", note: "Paint the finished scarf at the top first, and keep comparing with it. The raincoat is the hard one." } },
        { ex: { label: "A5.2·b · A box and its table", text: "The lamp is at the upper left. A blue evening window gives the leftover light.\nBox, lit sides: #D96B4A\nTable, in the light: #D9BA8D\n\n1. With a thin dark brush, draw a box as in Art 2, turned so you see its top, its left side and its right side. Make it a third to a half of the page wide.\n2. Draw the outline of the cast shadow flat on the table, the same kind of shape as in Art 4. Keep it simple here, without the guide lines: this study is about its colour. Go from the bottom front corner out to the right, about as far as the box is tall. Then draw an edge that runs the same way as the bottom of the right side. Then go back to the left, until the line disappears behind the box.\n3. Open the Layer window, tap + for a new layer, and drag it below the line layer. A layer is like a clear sheet: paint on a lower sheet can't cover the lines on a higher one. Paint on the lower one.\n4. Paint the top and the left side in the box colour, the same for both. Paint a patch of table round the box in the table colour, but leave the cast shadow empty.\n5. Mix the right side from the BOX colour. Mix the cast shadow from the TABLE colour.\n6. Squint, and adjust those two only.", note: "Painting on the wrong layer is the usual slip. If your lines disappear under the paint, undo and check which layer is chosen." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "A usual first go at \"A box and its table\". It passes this unit's check." },
        { beginner: { text: "An orange-red box on a pale wooden table, with the lamp at the upper left.\nThe right side is a deep red. The cast shadow is a brown that has gone a little too pink.\nPaint crosses the lines in a few places, and the shadow's edge is ragged.", note: "The cast shadow is a shade off and the edges are untidy. But the dark side is clearly the same box, and the shadow is clearly on the table: a pass for this unit.", art: "A5.2" } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["Shadow colour: darker, and still the same thing.", "Light side first. Make the shadow from it.", "B to about six tenths, H turned 10 to 20 toward the leftover light, S alone at first.", "White in shadow takes the leftover light's colour.", "A cast shadow is the colour of what it falls ON.", "Warm light and cool shadow is common, not a law.", "Squint: two sides. Eyes open: one thing."] }
      ] }
    ],
    flashcards: [
      ["You make a shadow colour from a light side. Which of H, S and B changes most?", "B: it goes down."],
      ["A red box throws a shadow on a green table. Which colour do you start the shadow from?", "The table's green. It is the table in less light."],
      ["Why are most shadows not black?", "Other light still reaches them, from the sky, walls or other lamps."],
      ["Why do outdoor shadows often look cool on a sunny day?", "The sun is blocked, and the light left over comes from the blue sky."],
      ["You lay see-through black over a colour. What happens to its H, S and B?", "Only B goes down. Hue and saturation stay the same."],
      ["The shadow side of an orange scarf looks like purple cloth. What went wrong?", "The hue was turned too far."],
      ["What happens to a yellow when you only darken it?", "It looks olive, a dull greenish brown."],
      ["What do you do if light side and shadow side join when you squint?", "Make the shadow darker: they are too close in value."]
    ]
  };
  CR.lesson({ id: "A5.2", unit: "A5", title: "Light and shadow in colour", min: 40, skill: "a light side and a shadow side that read as the same thing",
    studies: [
      { id: "a", t: "Four things, four shadows", min: 12, tool: "outside",
        give: "The light colour of four things, the light they stand in, and one pair done for you, on the notes page \"Material for the studies\"", vary: "The SHADOW colour of each, in ibisPaint X (free): darker, and still the same thing. Save the page as a picture and add it here" },
      { id: "b", t: "A box and its table", min: 18, tool: "outside",
        give: "A box to draw, a lamp at the upper left, and the lit colours of the box and the table, on the notes page \"Material for the studies\"", vary: "TWO colours, in ibisPaint X (free): the box's dark side and the cast shadow on the table. Save it as a picture and add it here" }
    ],
    check: { skill: "Light side and shadow side are the same thing", rows: ["Does each shadow look like the same thing in less light, not like another material?", "When you squint, is each shadow clearly darker than its light side?"],
      good: "One shadow will come out muddy, or a bit too colourful. That is fine. Pass if you could still name each thing from its shadow side, and light and dark stay apart when you squint. Ignore how straight the box is, soft shading, and paint over the lines.",
      ignore: IGNORE } });

  /* ================= A5.3 · A palette from a frame ================= */
  C["creatives:A5.3"] = {
    pages: [
      { t: "A few colours, in the right amounts", blocks: [
        { p: "A frame from an anime has thousands of colours in it. What stays with you is a few of them, and how much there was of each." },
        { list: ["Main: the colour that covers the most. It sets the mood.", "Support: one or two colours that sit beside it and give it shape.", "Accent: a little of something clearly different. Your eye goes there."] },
        { ex: { label: "An evening harbour, in four colours", text: "Main #456681, the sky and the water: about two thirds\nSupport #182324, the hills, and the near bank with its one small house: about a quarter\nSupport #D99E98, a pink band low in the sky: a narrow strip\nAccent #F29938, the lit window of the house: a speck", note: "Read the amounts as well as the colours. The orange works because there is so little of it." } },
        { p: "The amounts are half of the palette. Swap two of them, so that the orange fills the sky and the water and the blue is one small window. Same four colours, completely different picture." },
        { callout: { t: "This lesson's skill", body: "A small palette: one main colour, some support and a little accent." } }
      ] },
      { t: "Step by step", blocks: [
        { steps: ["The frame, squinted at: only its big areas", "The main colour: the widest block", "Two support colours: narrower blocks", "The accent: one small block"], art: "A5.3" },
        { callout: { t: "Draw the amounts", body: "Each block is roughly as wide as that colour's share of the frame. The accent may be a little wider than it really is, so that you can see it." } }
      ] },
      { t: "Finding the main colour", blocks: [
        { p: "Squint until the details go. What's left is a few big patches. The one that covers the most is your main colour." },
        { pair: { before: "\"The red scarf is the main colour. I saw it first.\"", after: "\"The grey-blue street is the main colour. The scarf is the accent.\"", why: "The strongest colour is often the smallest one. Main means most area." } },
        { list: ["Group the relatives. Five blues in one sky are one blue in your palette: take one from the middle.", "Judge areas roughly: about half? A quarter? A thin strip?", "Two patches the same colour in different places count together.", "Skip black outlines, unless large areas are black."] },
        { callout: { t: "No accent?", body: "Some frames don't have one, and that can be lovely. For this study, choose a frame that does." } }
      ] },
      { t: "Guess first, then pick", blocks: [
        { p: "An eyedropper copies a colour from a picture. If you go straight to it, you get a code and learn nothing. So guess first, paint your guess, and then pick." },
        { p: "Your guess will often be wrong, because the neighbours fool you, as they did with greys in Art 4. Try it: paint a large block of #E0772E and one of #2E6FE0, and put a dab of #8C8C8C in the middle of each. To most people the two greys don't look the same, though they are." },
        { pair: { before: "A white shirt in an evening scene, guessed as white: #FFFFFF.", after: "The same shirt, picked: #8E9BB5, a greyish blue.", why: "You know the shirt is white, so you see white. The eyedropper only sees the colour that is there." } },
        { list: ["Pick from the middle of an area, away from edges and lines.", "One pick is only one dot. Pick three times and keep the one in between.", "Compare H, S and B with your guess. Which one were you furthest out on?"] }
      ] },
      { t: "New light, new palette", blocks: [
        { p: "Things keep their own colour, but a picture shows them in a light. Change the light and every colour moves together." },
        { ex: { label: "The same three things, twice", text: "At midday:\nWhite wall: light #E5E2E2, shadow #6B7A95\nRed roof: light #BD3F35, shadow #571E20\nGrass: light #699744, shadow #2D4F2A\n\nAt sunset:\nWhite wall: light #CF8C78, shadow #4E4866\nRed roof: light #AB2318, shadow #3F0D13\nGrass: light #5E5C20, shadow #1F2D1A", note: "At sunset the white wall is a dull orange-pink and the lit grass is olive. The same orange light falls on everything, so everything belongs together." } },
        { callout: { t: "Paint what the light makes", body: "Ask \"What colour is this wall NOW?\", not \"What colour are walls?\"" } },
        { p: "The project uses this: one scene, two times of day. A quick way to make the second copy in ibisPaint:" },
        { list: ["Paint the scene in flat shapes on the left half of a wide page, all on one layer.", "Open the Layer window and use Duplicate Layer, then slide the copy across with the Transform tool.", "Change a shape's colour with one tap of the Bucket tool."] }
      ] },
      { t: "Material for the studies", blocks: [
        { h: "A frame of your own" },
        { list: ["Use a screenshot from a game or visual novel you own, a cover, or a photo of yours. Some video apps give a black screenshot, so pick something else if that happens.", "In ibisPaint, open the View menu at the top and turn on Reference Window. Tap Reference Mode, then Import Reference, and choose your picture. It floats beside your page.", "To pick a colour, hold a finger on the picture. If that doesn't work for you, import the picture on a layer of its own, use the Eyedropper tool, and hide that layer before you save.", "The frame is for private study. Keep it out of the page you save here, so that everything on that page is yours."] },
        { ex: { label: "A5.3·a · Four colours from one frame", text: "1. Squint at the frame. Decide on one main colour, two support colours and one accent.\n2. Without picking, mix your guess for each. Paint them as four dabs in a row.\n3. Now pick the real four from the frame. Paint each one under its guess.\n4. Below, paint a long bar from the picked colours: main, support, support, accent. Make each block as wide as its share of the frame.", note: "Rough blocks from a thick brush are fine. Keep the page: the next study uses it." } },
        { ex: { label: "A5.3·b · Same four, new picture", text: "Use your four colours from study a (find them in Color History) for this room, in flat shapes:\nWall: the top two thirds of the page\nFloor: the bottom third\nWindow: in the wall, on the left, about a quarter of the page wide\nStrip of light: thin, lying on the floor below the window\nTable: one plain block on the right. It stands on the floor, and its top is about halfway up the page\nCup: small, on the table, with the wall behind it\n\nSix shapes and four colours, so some of them share. Two shapes that touch and share a colour become one shape. Only let that happen if the picture still reads.\nPaint a very small version first, no bigger than a matchbox, then a large one. No lines and no detail.", note: "Your colours needn't make sense as a real room. Start by asking which shapes your main colour covers. Then look for a small one for the accent." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "A usual first go at \"Four colours from one frame\". It passes this unit's check." },
        { beginner: { text: "Four guesses in a row, the four picked colours under them, and one long bar below.\nThe guesses are all brighter than the picked colours. In the bar, a dull blue fills more than half. The two support colours are very alike, and the accent block is wider than it should be.\nThe blocks have ragged edges.", note: "Two of the four could nearly be one colour. But there is clearly one main colour, some support and a small, different accent: a pass for this unit.", art: "A5.3" } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["One main, one or two support, a little accent.", "Main means the most area, not the strongest colour.", "The amounts are half of the palette.", "Squint, group the relatives, then choose.", "Guess first, then pick. Compare the numbers.", "Pick from the middle of an area, three times.", "New light moves every colour together.", "The frame stays private and off the page you save."] }
      ] }
    ],
    flashcards: [
      ["What makes a colour the MAIN colour of a picture?", "It covers the most area. It needn't be the strongest."],
      ["What makes an accent stand out?", "It is clearly different from what's around it, and there is only a little of it."],
      ["Why guess a colour before you pick it with the eyedropper?", "The gap between the guess and the pick shows how your eye was fooled."],
      ["A shirt looks white in an evening frame, but the eyedropper gives a greyish blue. Why did you see white?", "You know the shirt is white, and the colours around it fool your eye."],
      ["A sky has five slightly different blues. How many of them go in a small palette?", "One, from the middle of the group."],
      ["Where in a patch of colour should you use the eyedropper?", "In the middle, away from edges and lines."],
      ["Two pictures use the same four colours but look nothing alike. How can that be?", "The amounts are different."],
      ["You are painting a white wall at sunset. Why not use white?", "The light is orange, so the wall you see is a dull orange-pink."]
    ]
  };
  CR.lesson({ id: "A5.3", unit: "A5", title: "A palette from a frame", min: 45, skill: "a small palette with one main colour, some support and a little accent",
    studies: [
      { id: "a", t: "Four colours from one frame", min: 16, tool: "outside",
        give: "A frame, cover or photo of your own, and the layout of the page, on the notes page \"Material for the studies\"", vary: "WHICH four colours, and how wide each one is, in ibisPaint X (free). Save the page without the frame and add it here" },
      { id: "b", t: "Same four, new picture", min: 18, tool: "outside",
        give: "Your four colours from study a, and a simple room in six flat shapes, on the notes page \"Material for the studies\"", vary: "WHERE each colour goes, in ibisPaint X (free), so that the main colour still covers most and the accent stays small. Save it as a picture and add it here" }
    ],
    check: { skill: "One main colour, some support, a little accent", rows: ["Does one colour clearly cover the most?", "Is the accent small, and clearly different from the rest?"],
      good: "Your amounts will be rough, and two of the colours may be nearly the same. That is fine. Pass if anyone could point to the main colour and the accent. Ignore how the shapes are drawn, and whether the picture is well arranged.",
      ignore: IGNORE } });

  CR.unit("A5", { project: { t: "One scene, two times of day", after: "A5.3",
    brief: "One simple scene, painted twice in flat colour: midday, and an evening or a night. The drawing stays exactly the same. Only the light changes, so every colour changes with it. A small three-value scene from Art 4 is a good start, or use the harbour on the first page of A5.3, with a night instead of its evening: sky, a band of glow, hills, water, a near bank with a house, one window. Work in ibisPaint X (free).",
    milestones: ["The scene in five to seven flat shapes, in three greys: light, middle and dark", "Two small palettes for it, one for each time of day: a main colour, support and an accent, painted in their amounts", "The midday version in flat colour. One thing in it has a light side and a shadow side that belong together", "The second time of day, painted on a copy of the same shapes. Save the two side by side in one picture"] } });

  CR.spine();
})();
