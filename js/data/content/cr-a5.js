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
        { steps: ["Get ibisPaint X from the App Store. If it offers a membership, say no: nothing here needs one.", "Tap My Gallery, then the button for a new canvas, then Any Size. Make it 2400 wide and 1800 high.", "Choose a brush with a hard edge, such as Felt Tip Pen (Hard), and make it thick. Set its opacity to 100%.", "Tap the coloured square in the toolbar. You get a colour circle and sliders. The first three are hue (H), saturation (S) and brightness (B), each with its number.", "Near them is a code such as #3D7A99. Tap it to type a code of your own.", "To save a picture, tap the back arrow in the toolbar, then Save Image, and choose PNG. Then add it here."] },
        { list: ["Menus move between versions. If a name is different, look for the same job.", "Another painting app is fine if it has H, S and B sliders, a code box, layers and an eyedropper.", "Turn off Night Shift and True Tone in the iPad's settings while you work. They tint the whole screen."] }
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
        { ex: { label: "Both at S 100 and B 100", text: "Yellow #FFD500 has the grey twin #D8D8D8\nBlue #0000FF has the grey twin #4C4C4C", note: "A grey twin is the grey that looks as light as the colour. The yellow's is nearly white. The blue's is a dark grey." } },
        { p: "So when you turn the hue, some colours in the row will look lighter than others. When you raise S, a colour gets a little darker too. That's how these sliders work. It isn't your mistake." },
        { list: ["To judge value, squint, as in Art 4.", "Or look at the picture in grey. In ibisPaint, open the tools, then Filter, then Grayscale. Look, then undo it.", "Need two hues at the same value? Turn H first, then move B until they match when you squint."] },
        { callout: { t: "Brown is a hue too?", body: "Most browns are dark oranges. Take #D98041, bring down only B, and you get #734422." } }
      ] },
      { t: "Material for the studies", blocks: [
        { ex: { label: "A5.1·a · Three rows, one move each", text: "Start colour: #3D7A99 (H 200, S 60, B 60)\n\nPaint three rows of five dabs, each about as big as a thumbprint. Put the start colour in the middle of every row first.\nTop row, only H. These are chosen for you: 120, 160, 200, 240, 280.\nMiddle row, only B: two darker on the left, two lighter on the right. You choose the numbers.\nBottom row, only S: two greyer on the left, two stronger on the right. You choose the numbers.\n\nBefore each new dab, check that the other two numbers are still where the start colour had them.", note: "To get the start colour back, type its code again, or tap it in Color History: that is behind the arrow at the top of the Color window. Aim for steps you can see from arm's length." } },
        { ex: { label: "A5.1·b · One slider away", text: "Pair 1: #CC553D to #CCA83D\nPair 2: #4D6633 to #8FBF60\nPair 3: #642DB2 to #937DB2\nPair 4: #E6A15C to #8C6238\n\nFor each pair:\n1. Type the second code and paint it on the right. Don't look at its numbers.\n2. Type the first code and paint it on the left.\n3. From the first colour, move ONE slider until your dab matches the one on the right. Paint your tries in between.\n4. Now type the second code again and compare its numbers with yours.", note: "Within 5 of the right number is very close. A difference of 1 is only rounding." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "A usual first go at \"Three rows, one move each\". It passes this unit's check." },
        { beginner: { text: "Three rows of five dabs, with the same blue in the middle of each.\nThe top row runs from green to violet. In the middle row, the two darkest blues are almost the same. In the bottom row, the last dab went darker as well as stronger.\nThe dabs are different sizes and the rows aren't straight.", note: "One dab moved in two directions and one step is too small. But you can say what each row does without being told: a pass for this unit.", art: "A5.1" } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["Hue: which colour. Value: how light or dark. Saturation: how strong.", "Something looks wrong? Ask which of the three it is.", "One slider at a time. Check that the other two numbers stayed.", "B at 100 and still too dark? Bring S down.", "Same B is not the same value: yellow looks light, blue looks dark.", "Judge value by squinting, not by the number.", "Dark orange is brown."] }
      ] }
    ],
    flashcards: [
      ["What is a colour's hue?", "Which colour it is: its place on the colour circle, such as red, green or blue."],
      ["What is saturation?", "How strong a colour is, from plain grey to as strong as it goes."],
      ["What is the value of a colour?", "How light or dark it looks."],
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

  CR.spine();
})();
