/* Kurenai OS — data/content/cr-a4.js (AUTHORED)
   Creatives · Art, Unit 4: Value. Three lessons (A4.1–A4.3) and the unit's project, WHOLE in this
   one file (loaded on first use), laid out as cr-d4.js. The block types are cr-w1.js's
   (KOS.crTopic); the step and beginner pictures come from art-source/creatives (see cr-a1.js).
   Every scene and example is original to KurenaiOS.
   THE FIVE GREYS are worked out by program, not picked by eye. Hatching whose gaps are as wide as
   its lines covers half the paper; each layer that crosses it covers half of what was left (50, 75,
   87.5, 93.75%). The grey is the average LIGHT of #FFFFFF paper and #1F1F1F ink (linear light, back
   to sRGB), and its lightness is CIE L*:
     none #FFFFFF 100 · one #BDBDBD 76 · two #8C8C8C 58 · three #676767 44 · four #4E4E4E 33 · solid
     #1F1F1F 12
   So none, one, two, four and solid are five steps 18 to 25 apart. A drawn hatching with uneven
   lines, measured the same way, came within 1 of each.
   THE LAMP: the box's cast shadow, the ball's edge of the light and the ball's shadow (lamp three
   balls up, its foot two balls from under the middle: 1.6 balls long, "about one and a half") were
   worked out in 3D and match the drawing steps given here.
   The sketchbook has no fill, layers or opacity: tone here is hatching with the pen (Ink, Bold).
   Lesson ids, study ids and the order of the cards are permanent: work and schedules key on them. */
(function () {
  "use strict";
  var C = window.KOS_CONTENT = window.KOS_CONTENT || {};
  var CR = window.KOS_CR;
  var IGNORE = [["Colour", "Art 5"], ["Figures", "Art 6"], ["Composition", "Art 12"]];

  /* ================= A4.1 · Five values ================= */
  C["creatives:A4.1"] = {
    pages: [
      { t: "Light and dark, not lines", blocks: [
        { p: "So far you have drawn edges. A line says where a thing stops. It doesn't say where the light is." },
        { p: "Value is how light or dark something is. With values alone you can show a lamp, a night sky or a round cheek." },
        { ex: { label: "The five values of this unit", text: "1. #FFFFFF, lightest: bare paper\n2. #BDBDBD, light\n3. #8C8C8C, middle\n4. #4E4E4E, dark\n5. #1F1F1F, darkest: nearly solid ink", note: "Your eye can tell many more greys apart. Five is enough to draw with, and few enough to keep apart by hand." } },
        { callout: { t: "This lesson's skill", body: "Five steps from light to dark that are clearly apart." } }
      ] },
      { t: "Step by step", blocks: [
        { p: "The sketchbook's pen makes one dark ink, not greys. So you make a grey by hatching: rows of parallel lines with paper showing between them." },
        { steps: ["Five boxes in a row, touching", "One layer of hatching in every box but the first", "A second layer, crossed over it, in the last three", "Two more layers in the fourth; fill in the last"], art: "A4.1" },
        { callout: { t: "Why the boxes touch", body: "With a white gap between them, two greys that are almost the same look different enough. Side by side, you see at once if they match." } }
      ] },
      { t: "Hatching that stays even", blocks: [
        { p: "Choose the Ink colour and the Bold width. Then keep three things the same:" },
        { list: ["The direction: every line in a layer runs the same way.", "The gap: about as wide as the line itself.", "The pressure: the Pencil draws a wider line when you press harder, so press evenly."] },
        { p: "To go darker, don't press harder. Add a layer that runs another way." },
        { ex: { label: "What each layer does", text: "No layers: #FFFFFF\nOne, slanting one way: #BDBDBD\nTwo, the second slanting the other way: #8C8C8C\nThree, with level lines added: #676767\nFour, with upright lines added: #4E4E4E\nFilled in until almost no paper shows: #1F1F1F", note: "Each layer covers only about half of the paper that is left, so each one adds less than the one before. That is why box 4 needs two extra layers, not one." } }
      ] },
      { t: "Squint", blocks: [
        { p: "Half close your eyes until the page goes blurry. The lines melt into plain greys, and you see the values instead of the hatching." },
        { steps: ["Finish the row, then squint at it.", "Count the steps you can see.", "Do two boxes melt into one? Find the darker one of the two.", "Add a layer to it, or fill in some gaps.", "Squint again."] },
        { p: "Making a box darker is easy. Making it lighter means rubbing out, so stop a layer early and look." },
        { callout: { t: "Another way to blur", body: "Prop the iPad up and look at it from across the room. It does the same job." } }
      ] },
      { t: "The neighbours fool you", blocks: [
        { p: "A grey looks darker beside something light, and lighter beside something dark. The grey itself hasn't changed." },
        { ex: { label: "One grey, twice", text: "#8C8C8C on #FFFFFF: on white it looks fairly dark.\n#8C8C8C on #1F1F1F: on near-black it looks light.", note: "The letters in both boxes are the same grey, #8C8C8C." } },
        { p: "So don't judge a box alone. Ask two questions:" },
        { list: ["Is it darker than the lighter one next to it?", "Is it lighter than the darker one next to it?"] },
        { p: "In a drawing the same rule helps: a pale thing looks brighter with something dark behind it." }
      ] },
      { t: "What goes wrong", blocks: [
        { pair: { before: "Bare, pale grey, pale grey, grey, grey.", after: "Bare, light, middle, dark, nearly solid ink.", why: "Beginners stop too early, because real dark feels like a mistake. Without a true dark there is no room for five steps." } },
        { ex: { label: "The same two rows", text: "Bunched: #FFFFFF #D9D9D9 #CFCFCF #A8A8A8 #A0A0A0\nSpread out: #FFFFFF #BDBDBD #8C8C8C #4E4E4E #1F1F1F", note: "In the first row you can count about three steps." } },
        { list: ["Gaps that start wide and end tight: one box turns into two greys.", "A second layer in the same direction as the first: it fills some gaps and misses others, so the tone goes patchy.", "Heavy outlines round the boxes: you see the lines, not the greys."] }
      ] },
      { t: "Expected beginner output", blocks: [
        { beginner: { text: "One row of five boxes, touching.\nThe first is bare and the last is nearly black. The second and third are close to each other, some strokes poke out over the edges, and the fourth is patchy.", note: "Squint, and there are still five steps, though the second and third are only just different: a pass for this unit.", art: "A4.1" } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["Value: how light or dark.", "Hatch with a gap as wide as the line.", "Darker means another layer, in another direction.", "No layers, one, two, four, filled in.", "Boxes touch.", "Squint, count, darken the one that melts away.", "Go properly dark at the dark end."] }
      ] }
    ],
    flashcards: [
      ["In drawing, what does \"value\" mean?", "How light or dark something is."],
      ["What is hatching?", "Rows of parallel lines with paper showing between them, which look like a grey from a distance."],
      ["How do you make a hatched tone darker without pressing harder?", "Add another layer that runs in a different direction."],
      ["What does squinting at a drawing do?", "It blurs the lines and details, so you see only the lights and darks."],
      ["Why does each new layer of hatching darken less than the one before?", "It can only cover paper that is still bare, and there is less of that each time."],
      ["The same grey is drawn on white and on black. Where does it look lighter?", "On black. A grey looks lighter beside something dark."],
      ["Why should the boxes of a value scale touch each other?", "So you can see whether two neighbours are really different. A white gap hides it."],
      ["What is the usual fault in a beginner's value scale?", "The dark end isn't dark enough, so the steps bunch together."]
    ]
  };
  CR.lesson({ id: "A4.1", unit: "A4", title: "Five values", min: 25, skill: "five steps from light to dark, clearly apart",
    studies: [
      { id: "a", t: "A scale of five", min: 10, tool: "sketch", timer: 10, light: true,
        give: "The recipe: five touching boxes in a row across the page, then no layers, one, two, four, and filled in", vary: "The TONE of each box, by hatching. Then squint, and darken any box that melts into the one before it" },
      { id: "b", t: "Five, shuffled", min: 8, tool: "sketch", timer: 8, light: true,
        give: "Five touching boxes in a row and a new order: middle, darkest, lightest, dark, light", vary: "The TONE of each box again, now without a neat run from light to dark to lean on" }
    ],
    check: { skill: "Five steps you can tell apart", rows: ["Squinting, can you see five different tones?", "Is the lightest box bare paper and the darkest nearly solid?"],
      good: "Your hatching will be uneven, some strokes will stick out, and two of the middle tones will be close. That is right for now. Pass if you can still see five tones when you squint. Ignore how neat the lines are, and whether the steps are exactly equal.",
      ignore: IGNORE } });

  /* ================= A4.2 · One light ================= */
  C["creatives:A4.2"] = {
    pages: [
      { t: "One lamp, three areas", blocks: [
        { p: "Put one lamp by a plain box on a table. You get three areas:" },
        { list: ["The light side: every face the lamp can reach.", "The shadow side: every face turned away from the lamp.", "The cast shadow: the patch of table that the box keeps the light from."] },
        { p: "All three come from one thing: where the lamp is. So decide that first, and mark it on the page." },
        { callout: { t: "This lesson's skill", body: "Every shadow on the page agrees with one lamp." } }
      ] },
      { t: "Step by step", blocks: [
        { steps: ["The box, the lamp, and the lamp's foot on the table", "Lines past two corners, from the foot and from the lamp", "The crossings joined: the cast shadow's shape", "Tones: light side, shadow side, cast shadow"], art: "A4.2" },
        { callout: { t: "The lamp's foot", body: "The foot is the spot on the table straight below the lamp. Shadows lying on the table run away from the foot, not from the lamp." } }
      ] },
      { t: "Where the cast shadow goes", blocks: [
        { p: "The same demonstration, slowly. Draw the box in Ink. Draw its hidden edges and the guide lines in Teal, at the Fine width, so you can find them again and rub them out." },
        { steps: ["Draw a small box in the lower half, near the middle and about a third of the page wide, with two sides showing. Draw its hidden back corner through.", "Put a dot for the foot about half a box-width to the left, level with the box's left bottom corner. Put the lamp straight above it, about three box-heights up.", "The front corner, nearest you: draw a line from the foot past the bottom corner, and one from the lamp past the top corner above it. Where they cross is that corner's shadow.", "Do the same for the right-hand corner.", "Join the two crossings.", "From the second crossing, draw a line the same way as the box's edge from its right corner to its back corner. Stop where it meets a line from the foot past the hidden back corner.", "Go over the shadow's outline in Ink, still Fine. Then rub out the Teal lines, so the top of the box is clean paper. Go back to Ink and Bold for the tones."] },
        { p: "To rub out a line in one touch, set the eraser to Whole stroke." },
        { callout: { t: "A quick check", body: "The shadow's edge between the two crossings runs almost the same way as the box's edge above it. If it swings off, one of your four lines missed its corner." } },
        { p: "If the lines never cross, the lamp is too low. Move it up." }
      ] },
      { t: "How dark is each part?", blocks: [
        { ex: { label: "The box, lamp high on the left", text: "Top: bare paper, #FFFFFF\nLeft side: one layer, #BDBDBD\nRight side, the shadow side: four layers, #4E4E4E\nCast shadow: filled in, #1F1F1F", note: "Two light tones for the light side, two dark ones for the shadows. The gap between them is what makes the box look lit." } },
        { list: ["The more squarely a face meets the light, the lighter it is. This lamp is high, so the top wins. A low lamp could make the left side lighter.", "On a plain, pale thing, keep every tone on the shadow side darker than every tone on the light side. Shiny or patterned things can break this.", "The cast shadow is often the darkest part, most of all right beside the box.", "Its edge is sharp close to the box and softer further away. Let your strokes end a little unevenly at the far end."] }
      ] },
      { t: "A ball turns slowly", blocks: [
        { p: "A box turns away from the light at a corner. A ball has no corners, so the light fades, and then the shadow starts along a curve: the edge of the light." },
        { steps: ["Draw the ball. Put the lamp up and to one side, about three balls high above its foot. Put the foot about two balls to the side of the ball's middle, and a little lower on the page than its bottom, so the lamp is nearer to you than the ball is.", "Draw a thin Teal line from the lamp to the middle of the ball. Draw another across it, at right angles, from rim to rim.", "Join the two ends of that second line with a curve that bows away from the lamp, like half an ellipse. This is the edge of the light. Rub out the two straight lines.", "Go back to Ink and Bold. Past the curve is the shadow side: three layers. Add a fourth in a band just past the curve.", "On the light side, put one layer beside the curve. Leave the part that faces the lamp bare.", "Add the cast shadow: a flat ellipse that starts right under the ball and runs away from the foot, about one and a half balls long. Fill it in."] },
        { ex: { label: "From the lamp outwards", text: "Facing the lamp: #FFFFFF\nTurning away: #BDBDBD\nJust past the edge of the light: #4E4E4E\nThe rest of the shadow side: #676767\nThe cast shadow: #1F1F1F", note: "The band just past the edge is called the core shadow." } }
      ] },
      { t: "Bounced light, and what goes wrong", blocks: [
        { p: "Why isn't the whole shadow side equally dark? The table is lit too, and some of its light bounces back up onto the ball. This is reflected light." },
        { pair: { before: "A bright rim along the bottom of the shadow side, as light as the lit side.", after: "A rim one step lighter than the core shadow, and still clearly dark.", why: "Bounced light is weaker than the lamp's. Make it too light and the ball looks lit from two sides." } },
        { callout: { t: "A mug instead of a ball", body: "An upright cylinder has upright stripes: the lightest facing the lamp, then a straight edge of the light, then the darkest just past it. Its flat top is one even tone." } },
        { h: "Look for these" },
        { list: ["A cast shadow on the lamp's side. It belongs on the far side, like the shadow side.", "A cast shadow that doesn't touch the box: the box seems to float.", "A dark outline all round the ball: it flattens it. Let the tones make the edge.", "The lamp in your head only. Mark it, then check each shadow against it."] }
      ] },
      { t: "Expected beginner output", blocks: [
        { beginner: { text: "A box with a lamp marked at the upper left, and a cast shadow lying to the right.\nThe shadow stops a little short, so its far edge isn't quite in line with the box. The hatching is patchy, and strokes poke out past the edges.", note: "Cover the lamp with a finger, and the shadows still tell you where it is: a pass for this unit.", art: "A4.2" } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["Lamp first, then its foot straight below.", "Foot line and lamp line cross at a corner's shadow.", "Guide lines thin and Teal; rub them out before the tones.", "Shadow side and cast shadow: both on the far side from the lamp.", "Light side always lighter than shadow side, on plain pale things.", "Cast shadows touch the thing that makes them.", "Ball, with the lamp nearer to you than the ball: the edge of the light bows away from the lamp.", "Core shadow darkest, reflected light a step lighter.", "Cylinder: upright stripes."] }
      ] }
    ],
    flashcards: [
      ["What is a cast shadow?", "The patch on another surface that a thing keeps the light from."],
      ["What is the shadow side of a thing?", "The part of the thing itself that is turned away from the light."],
      ["What is the \"foot\" of a lamp in a drawing?", "The spot on the table straight below the lamp."],
      ["How do you find where a box corner's shadow lands?", "Draw a line from the lamp's foot past the bottom corner, and one from the lamp past the top corner above it. The shadow is where they cross."],
      ["What is the core shadow on a ball?", "The darkest band of the shadow side, just past the edge of the light."],
      ["What is reflected light?", "Light that bounces off a nearby surface into the shadow side and lightens it a little."],
      ["Where is a lamp's cast shadow sharpest?", "Close to the thing that casts it. It softens further away."],
      ["Which face of a box is lightest?", "The one that meets the light most squarely."],
      ["On an upright cylinder lit from one side, what shape is the edge of the light?", "A straight, upright line."]
    ]
  };
  CR.lesson({ id: "A4.2", unit: "A4", title: "One light", min: 35, skill: "every shadow agreeing with one light",
    studies: [
      { id: "a", t: "A box and a lamp", min: 12, tool: "sketch", timer: 12, light: true,
        give: "A lamp high on the left, its foot below it, and the four tones: bare, one layer, four layers, filled in. Guide lines thin and Teal, rubbed out before the tones", vary: "The SHADOWS of one box: the shape on the table from the crossing lines, then the tone of each part" },
      { id: "b", t: "One ball, two lamps", min: 15, tool: "sketch", timer: 15, light: true,
        give: "Two small balls, each about a fifth of the page wide, one in the top half of the page and one in the bottom half. For each: the lamp three balls up, its foot two balls to the side and a little lower than the ball. A thin line from lamp to ball, another across it, and a curve joining its ends that bows away from the lamp. Past the curve three layers, with a fourth right beside it; one layer on its lit side; the cast shadow filled in", vary: "Where the LAMP is: high on the left for the first ball, high on the right for the second. Turn the steps round, and every tone moves with it" }
    ],
    check: { skill: "The shadows point back to one lamp", rows: ["Does each cast shadow touch its form and run away from the lamp's foot?", "Is the side turned away from the lamp clearly darker than the side facing it?"],
      good: "Your cast shadow will be a bit the wrong shape, the ball a bit lumpy and the hatching patchy. That is fine. Pass if someone could cover the lamp and still say which side it is on. Ignore smooth fades and exact shadow lengths.",
      ignore: IGNORE } });

  /* ================= A4.3 · Three values, no lines ================= */
  C["creatives:A4.3"] = {
    pages: [
      { t: "A scene in three tones", blocks: [
        { p: "Squint at a frame from an anime. The faces, leaves and windows go first. What stays is a few big shapes: some light, some middle, some dark." },
        { p: "If those shapes read, the scene reads. Detail can't rescue a scene whose big shapes don't." },
        { p: "You test this with a thumbnail: a very small drawing, made in a few minutes, to try an idea before you spend an evening on it." },
        { ex: { label: "Only three this time", text: "Light: bare paper, #FFFFFF\nMiddle: two crossed layers, #8C8C8C\nDark: filled in until almost no paper shows, #1F1F1F", note: "These are steps 1, 3 and 5 of your scale, so they can't be mistaken for each other." } },
        { callout: { t: "This lesson's skill", body: "A scene that reads from three values." } }
      ] },
      { t: "Step by step", blocks: [
        { steps: ["A small frame, with dots where the big shapes turn", "Middle: two crossed layers over the hills and the road", "Dark: the pole and the machine, filled in", "The same shapes again, lit for night"], art: "A4.3" },
        { callout: { t: "No outlines", body: "Only the frame is a line. The dots tell you where to stop hatching. It doesn't matter if some still show." } }
      ] },
      { t: "Light, middle or dark?", blocks: [
        { steps: ["Name the big shapes. Three to five is plenty.", "Find the lightest one and the darkest one.", "Give every other shape one of the three values.", "Do two shapes that touch have the same value? Draw them as one shape."] },
        { p: "Go by the light, not by what a thing is. A white wall in shade can be darker than a grey wall in sun." },
        { pair: { before: "\"The tree has a hundred leaves, some light, some dark.\"", after: "\"The tree is one dark shape.\"", why: "At this size you are drawing the pattern, not the leaves." } },
        { callout: { t: "No fourth value", body: "If a shape seems to fall between two values, push it to one of them. Having to choose is the exercise." } }
      ] },
      { t: "Edges without lines", blocks: [
        { p: "An edge is where two tones meet. You don't need a line there as well." },
        { list: ["Light against dark is the strongest edge. The eye usually goes there first, so put it at the main thing.", "Middle against light or dark is a quieter edge. It suits hills, walls and clouds.", "The same tone on both sides: the edge disappears."] },
        { p: "A lost edge isn't always a fault. The bottom of a pole can sink into dark hills, and we still read a pole. But if the main thing sinks into what is behind it, the scene is lost." },
        { callout: { t: "Hatch up to an edge", body: "Finish the strokes at the edge instead of drawing the edge first. If it looks ragged, add a few short strokes along the inside." } }
      ] },
      { t: "What goes wrong", blocks: [
        { pair: { before: "Every shape outlined, then lightly shaded in.", after: "No outlines. Bare paper, crossed layers, solid dark.", why: "With outlines, the lines do the work, and you can't tell whether the values read." } },
        { list: ["A pale middle and a pale dark: from across the room they are one grey.", "Many small patches of all three: it looks like camouflage. Join them into bigger shapes.", "The same amount of each: nothing leads. Try letting one value fill about half the frame.", "Detail. If you are drawing a window handle, the thumbnail is too big."] }
      ] },
      { t: "Material for the studies", blocks: [
        { ex: { label: "A4.3·a · The corner by the vending machine", text: "Two frames, side by side. Each is a little less than half the page across, and nearly twice as wide as it is high.\n\nThe road: the bottom quarter of the frame, with a level top edge.\nThe hills: one low, wavy shape behind the road, reaching about halfway up.\nThe pole: thin and tall, a quarter of the way in from the left, from the road almost to the top. One short bar crosses it near its top.\nThe machine: an upright rectangle, two thirds of the way across. It stands on the road, and its top is above the hills.", note: "Mark the shapes with dots, in the same places in both frames. The road and the hills share a value in both frames, so draw them as one shape. The road's top edge only tells you where the pole and the machine stand." } },
        { ex: { label: "Frame 1, evening", text: "Light, #FFFFFF: the sky, just after sunset\nMiddle, #8C8C8C: the hills and the road\nDark, #1F1F1F: the pole and the machine, with the light behind them" } },
        { ex: { label: "Frame 2, night", text: "Light, #FFFFFF: the machine, lit from inside, and a patch of road in front of it\nMiddle, #8C8C8C: the sky, still glowing a little\nDark, #1F1F1F: the hills, the road and the pole", note: "The lower part of the pole disappears into the hills. That is right: they are both dark. The machine and its patch of road join too, into one bright shape. Don't draw a line between them." } },
        { h: "A4.3·b · Your own frame" },
        { p: "Choose a frame with one clear light in it: a sunset, a lit window, a street at night. Keep it beside you, on your phone or on paper. It is for private study, so don't share it with your drawing." }
      ] },
      { t: "Expected beginner output", blocks: [
        { beginner: { text: "Two small frames of the same corner, evening and night.\nBoth read at once. But the hills and the machine have thin outlines that didn't need to be there, and at night a line cuts the machine off from its light on the road.", note: "Squint, and you can tell which is evening and which is night: a pass for this unit.", art: "A4.3" } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["Small frame, a few minutes.", "Three to five big shapes.", "Light: bare. Middle: two layers. Dark: filled in.", "Go by the light, not by the thing.", "Same value and touching: one shape.", "Strongest edge, light against dark, at the main thing.", "No outlines, no fourth value.", "Squint. Does it still read?"] }
      ] }
    ],
    flashcards: [
      ["What is a thumbnail sketch for?", "Trying out a picture quickly and very small, before you spend time on it."],
      ["In a drawing with no outlines, what makes an edge?", "Two different tones meeting."],
      ["Two shapes touch and have the same value. What happens to the edge between them?", "It disappears, and they read as one shape."],
      ["Which kind of edge usually catches the eye first?", "Light right against dark."],
      ["Why can a white wall need a darker tone than a grey one?", "Value depends on the light as well as the thing. The white wall may be in shade and the grey one in sun."],
      ["In a three-value sketch, a shape seems to fall between middle and dark. What do you do?", "Push it to one of the two. There is no fourth value."],
      ["How can you turn an evening scene into a night scene without moving anything?", "Change which shapes are light, middle and dark."]
    ]
  };
  CR.lesson({ id: "A4.3", unit: "A4", title: "Three values, no lines", min: 35, skill: "a scene that reads from three values",
    studies: [
      { id: "a", t: "One corner, evening and night", min: 15, tool: "sketch", timer: 15, light: true,
        give: "A wide frame, twice: a road along the bottom quarter, low hills behind it to halfway up, a tall pole a quarter of the way in from the left, a vending machine two thirds of the way across. Evening: sky light, hills and road middle, pole and machine dark. Night: the machine and a patch of road in front of it light, sky middle, all the rest dark", vary: "Which VALUE each shape gets: two small frames with the same shapes, the first for evening and the second for night" },
      { id: "b", t: "Three values from your frame", min: 10, tool: "sketch", timer: 10, light: true,
        give: "A frame, cover or screenshot of your own with one clear light in it, kept beside you", vary: "One thumbnail of it in light, middle and dark. Squint, and give each big shape ONE value" }
    ],
    check: { skill: "The scene reads from light, middle and dark", rows: ["Squinting, can you still tell what the main shapes are?", "Are there only three tones, with no outlines doing the work?"],
      good: "The shapes will be simple and a bit crooked, and the hatching will be rough. That is what a thumbnail looks like. Pass if someone could name the main thing and point to where the light is. Ignore detail, and whether the picture is well arranged.",
      ignore: [["Colour", "Art 5"], ["Backgrounds with detail", "Art 11"], ["Composition", "Art 12"]] } });

  CR.unit("A4", { project: { t: "A still life by one lamp", after: "A4.3",
    brief: "Three plain things on a table: one like a box, one like a cylinder (a mug or a tin) and one round (an orange or a ball). One lamp to the side, higher than all of them, and every other light off. Draw what you see in hatched values. Use paper and a pencil or any free drawing app, and add a picture of each page here.",
    milestones: ["Two thumbnails in three values, with the lamp in a different place in each. Pick the one that reads better", "The three things drawn large and light, as a box, a cylinder and a ball, with the edge of the light and the cast shadows marked", "The tones in five values: light sides, shadow sides, cast shadows. Squint, and darken whatever melts away", "A second page with the lamp on the other side, saved as a second version"] } });

  CR.spine();
})();
