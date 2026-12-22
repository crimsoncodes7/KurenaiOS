/* Kurenai OS — data/content/cr-d4.js (AUTHORED)
   Creatives · Graphic design, Unit 4: Colour in design. Three lessons (D4.1–D4.3) and the unit's
   project, WHOLE in this one file (loaded on first use), laid out as cr-w4.js. The block types are
   cr-w1.js's (KOS.crTopic). Every example, palette and line of copy is original to KurenaiOS.
   Every contrast ratio is the WCAG 2 formula, (lighter + 0.05) ÷ (darker + 0.05) on relative
   luminance, computed by program and rounded to two places (whole figures to one). Levels as WCAG
   states them: AA 4.5 : 1 for text, 3 : 1 for large text (24 px, or about 19 px bold) and for the
   shape of a control; AAA 7 : 1 and 4.5 : 1.
   Lesson ids, study ids and the order of the cards are permanent: work and schedules key on them. */
(function () {
  "use strict";
  var C = window.KOS_CONTENT = window.KOS_CONTENT || {};
  var CR = window.KOS_CR;
  var FREE = "Figma or Canva (free)";
  var IGNORE = [["Logos and marks", "Design 5"], ["Cover composition", "Design 6"], ["Files for screen and print", "Design 8"]];

  /* ================= D4.1 · Value first ================= */
  C["creatives:D4.1"] = {
    pages: [
      { t: "Take the hue away", blocks: [
        { p: "A colour has a hue (red, green, blue) and a value: how light or dark it is. Hue gives the mood. Value does the reading." },
        { p: "To see value on its own, turn the page black and white. Whatever disappears was relying on hue." },
        { pair: { before: "A green title, #2F7F3A, on a red page, #C93A3A.", after: "A white title, #FFFFFF, on the same red page.", why: "Red and green look as different as two colours can. In black and white they are the same grey, and the title vanishes. White stays readable." } },
        { p: "The first pair has a contrast of 1.02 : 1, which is almost none. The second has 5.06 : 1." },
        { callout: { t: "This lesson's skill", body: "Text that reads because it is much lighter or much darker than what is behind it." } }
      ] },
      { t: "The number", blocks: [
        { p: "A contrast ratio compares how light two colours are. It runs from 1 : 1 (the same) to 21 : 1 (black on white)." },
        { p: "The targets come from WCAG, the guidelines most websites and apps are checked against. Level AA is the usual one to aim for." },
        { list: ["Text: 4.5 : 1 or more (AA).", "Large text: 3 : 1 or more (AA).", "The shape of a button or an icon against its background: 3 : 1 or more (AA).", "The stricter level, AAA: 7 : 1 for text, 4.5 : 1 for large text."] },
        { ex: { label: "Greys on white, #FFFFFF", text: "#000000 on #FFFFFF is 21 : 1. AAA.\n#595959 on #FFFFFF is 7.0 : 1. Just AAA.\n#767676 on #FFFFFF is 4.54 : 1. Just AA.\n#949494 on #FFFFFF is 3.03 : 1. Large text only.\n#AAAAAA on #FFFFFF is 2.32 : 1. No text at all.", note: "#767676 is about as light as grey text on white can go. A pale, elegant grey is the most common way to make a page hard to read." } },
        { callout: { t: "Don't round up", body: "#777777 on #FFFFFF is 4.48 : 1. That isn't 4.5, so it doesn't pass." } }
      ] },
      { t: "How large is large?", blocks: [
        { p: "Large text has thicker strokes, so it needs less contrast. WCAG counts text as large from 24 pixels, or from about 19 pixels if it is bold, at the size people SEE it." },
        { p: "A post is made big and shown small. On a phone 390 wide, a 1080-wide post shrinks to about a third:" },
        { list: ["Text of size 28 is seen at about 10.", "Text of size 48 is seen at about 17.", "To be seen at 24, it has to be about 66 on your page."] },
        { pair: { before: "\"It's size 36, so 3 : 1 will do.\"", after: "\"It's size 36 on a post, so people will see it at 13. It needs 4.5 : 1.\"", why: "The size on your screen while you work isn't the size it is read at." } },
        { callout: { t: "The easy rule", body: "Give every word 4.5 : 1. Then you never need to work out which text is large." } }
      ] },
      { t: "Move the lightness, keep the hue", blocks: [
        { p: "When a colour fails, you don't have to give it up. Keep its hue and make it darker (on a light page) or lighter (on a dark page)." },
        { ex: { label: "One orange, getting darker", text: "#F28C28 on #FFFFFF is 2.45 : 1. No text.\n#D97400 on #FFFFFF is 3.26 : 1. Large text only.\n#B85C00 on #FFFFFF is 4.60 : 1. Any text, AA.\n#7A3B00 on #FFFFFF is 8.56 : 1. Any text, AAA.", note: "Dark orange turns brown. That is normal: brown is what a dark orange looks like." } },
        { p: "If you want the bright version, swap the jobs. Use the orange BEHIND, and put dark text on it:" },
        { pair: { before: "White text on bright orange: 2.45 : 1.", after: "Near-black text, #1F1F1F, on #F28C28: 6.72 : 1.", why: "Orange and yellow are light colours, even when they look strong. They want dark text." } },
        { callout: { t: "Turning the hue is not enough", body: "In the palette drill, take text at 62% lightness on a background at 55%. Slide the text's hue all the way round and the ratio stays near 1.3. Lightness is the slider that matters." } }
      ] },
      { t: "The muddle in the middle", blocks: [
        { p: "A mid-tone background is hard work, because nothing is far away from it." },
        { ex: { label: "Three backgrounds", text: "On mid grey, #777777: white text gets 4.48 : 1 and black text gets 4.69 : 1.\nOn dark grey, #595959: white text gets 7.0 : 1.\nOn near-black, #1F1F1F: white text gets 16.48 : 1.", note: "On the mid grey, even pure black barely passes. There is no room left for a quieter text colour or an accent." } },
        { steps: ["Choose the background first, and make it clearly light or clearly dark.", "Put the text at the other end.", "Let the accent be the only colour that comes near the middle."] },
        { h: "Words on a photo" },
        { p: "A photo has light parts and dark parts, so no single text colour is safe all over it. Put a flat strip behind the words, or move them to a part of the photo that is one even tone." },
        { pair: { before: "White words across a photo of a bright, busy street.", after: "White words on a solid dark strip along the bottom of the photo.", why: "Now you are checking one colour on one colour, and it passes everywhere." } }
      ] },
      { t: "How to check a pair", blocks: [
        { steps: ["Select the text and write down its colour code: six letters and numbers after a #.", "Do the same for what is directly behind it.", "Type both codes into a contrast checker. There are many free ones on the web, and some design apps have one built in.", "Read the number. Under 4.5? Move the TEXT's lightness further from the background's, and check again.", "At the end, turn a copy of the page black and white, and try to read every word."] },
        { ex: { label: "A notice on pale yellow, before", text: "Title: #FFC300 on #FFF3B0 is 1.43 : 1\nDate: #8FBF9F on #FFF3B0 is 1.85 : 1\nDetails: #B0B0B0 on #FFF3B0 is 1.93 : 1", note: "Soft and pretty, and almost unreadable." } },
        { ex: { label: "The same notice, after", text: "Title: #7A5200 on #FFF3B0 is 6.16 : 1\nDate: #2E6B45 on #FFF3B0 is 5.66 : 1\nDetails: #5A5A5A on #FFF3B0 is 6.14 : 1", note: "Still a golden title, a green date and a grey line. Only the lightness moved, and everything passes AA." } }
      ] },
      { t: "Material for the studies", blocks: [
        { p: "Study a is a drill in the app. It asks for 4.5 : 1 for the text and 3 : 1 for the accent, and shows both numbers as you move the sliders." },
        { ex: { label: "D4.1·b · Four pairs that fail", text: "Page: 1080 by 1080. Four strips, each 1080 wide and 270 high. On each one write \"The doors open at seven\" (size 48, one plain typeface).\n\nStrip 1: text #9AA5B1 on #F4F6F8 is 2.31 : 1\nStrip 2: text #5B6B2F on #1E2614 is 2.67 : 1\nStrip 3: text #C98BB9 on #FBEAF5 is 2.31 : 1\nStrip 4: text #3F6FB0 on #17263F is 2.97 : 1\n\nChange the TEXT only. Keep its hue, and move it darker or lighter until it passes 4.5 : 1. Write the new code and the new ratio at the right of each strip.\n\nOne done for you: #F28C28 on #FFFFFF is 2.45 : 1. The same orange made darker, #B85C00 on #FFFFFF, is 4.60 : 1.", note: "Two of the strips are light and two are dark, so two texts go darker and two go lighter." } },
        { ex: { label: "D4.1·c · Grey first", text: "Page: 1080 by 1080. Lay it out like this, margins 64:\nLantern Walk (size 96, bold)\nFriday, when it gets dark (size 40, bold)\nMeet at the boathouse. Bring a jar and a candle, or make a lantern with us from six. (size 28)\nA box 952 wide and 200 high at the bottom, with a button on it: 300 wide, 88 high, saying Save me a jar (size 28, bold)\n\nUse only these four: #1F1F1F, #595959, #D9D9D9 and #FFFFFF. Their contrasts:\n#1F1F1F on #FFFFFF is 16.48 : 1\n#1F1F1F on #D9D9D9 is 11.68 : 1\n#595959 on #FFFFFF is 7.0 : 1\n#595959 on #D9D9D9 is 4.96 : 1\n#1F1F1F on #595959 is 2.35 : 1\n#D9D9D9 on #FFFFFF is 1.41 : 1", note: "Choose a grey for each of the seven parts: the page, the title, the date, the details, the box, the button and its label. A ratio is the same whichever of the two is behind." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "A usual first go at \"Four pairs that fail\". It passes this unit's check." },
        { beginner: { text: "Strip 1: the grey-blue text is much darker now. #5F6B78, 5.02.\nStrip 2: the olive text has become a pale green. #A3B86C, 7.17.\nStrip 3: the pink has turned into a dull purple. #8E4A7E, 5.30.\nStrip 4: light blue on navy. #8FB4E6, 7.10.\nThe numbers at the side are different sizes and not lined up.", note: "The purple is a bit muddy, two texts went further than they had to, and the notes at the side are untidy. But all four pass 4.5 : 1, and each is still recognisably its own hue: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["Value does the reading. Hue gives the mood.", "Text 4.5 : 1. Large text and button shapes 3 : 1. (AA)", "Large means 24 px, or about 19 px bold, as SEEN.", "4.48 is not 4.5.", "Fix lightness, keep hue.", "Orange and yellow are light: give them dark text.", "Background clearly light or clearly dark, never in the middle.", "On a photo, use a flat strip.", "Last test: black and white."] }
      ] }
    ],
    flashcards: [
      ["What is a colour's value?", "How light or dark it is, whatever its hue."],
      ["How can you see the values on a page without the hues?", "Turn a copy of the page black and white. Anything that disappears was relying on hue."],
      ["What does a contrast ratio of 1 : 1 mean, and what is the highest there is?", "1 : 1 means equally light: no contrast. The highest is 21 : 1, black on white."],
      ["Which WCAG level asks for 4.5 : 1 for ordinary text, and what does AAA ask for?", "AA asks for 4.5 : 1. AAA asks for 7 : 1."],
      ["From what size does WCAG count text as large?", "From 24 pixels, or about 19 pixels if it is bold, at the size it is seen."],
      ["A coloured text fails the contrast check on a white page. What do you change, and what do you keep?", "Make it darker and keep its hue. Turning the hue barely moves the ratio."],
      ["Why does white text usually fail on bright orange or yellow?", "They are light colours, however strong they look. They need dark text."],
      ["Why is a mid-grey background hard to design on?", "Nothing is far from it. On #777777 even white and black only reach about 4.5 and 4.7 : 1."],
      ["How do you make words readable on a busy photo?", "Put a flat strip behind them, or move them to a part of the photo that is one even tone."]
    ]
  };
  CR.lesson({ id: "D4.1", unit: "D4", title: "Value first", min: 40, skill: "text that is light enough or dark enough to read",
    studies: [
      { id: "a", t: "Lightness only", min: 8, tool: "drill:palette",
        give: "Two briefs, each with a muddy background, text and accent whose hues are already chosen", vary: "The three LIGHTNESS sliders and nothing else, until the text reaches 4.5 : 1 and the accent 3 : 1. Leave every hue slider where it is" },
      { id: "b", t: "Four pairs that fail", min: 14, tool: "outside",
        give: "Four strips of text whose colours fail the contrast check, with their codes and ratios on the notes page \"Material for the studies\"", vary: "The LIGHTNESS of the four texts, in " + FREE + ", with the hue kept, until each passes 4.5 : 1 on its strip. Write each new code and ratio beside it, then save the page as a picture and add it here" },
      { id: "c", t: "Grey first", min: 16, tool: "outside",
        give: "A notice for a lantern walk, laid out, with four greys and all their contrasts worked out on the notes page \"Material for the studies\"", vary: "Which of the four GREYS each of the seven parts gets, in " + FREE + ". Every word must reach 4.5 : 1 on what is behind it. Save it as a picture and add it here" }
    ],
    check: { skill: "The text reads by its lightness", rows: ["Does every piece of text reach 4.5 : 1 against what is right behind it?", "In black and white, can you still read every word?"],
      good: "The colours may look dull or muddy once they pass. That is fine. Pass if every word clears 4.5 : 1 and still reads in black and white. Ignore whether the colours suit each other: that is the next lesson.",
      ignore: IGNORE } });

  CR.spine();
})();
