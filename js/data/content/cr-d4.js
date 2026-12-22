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

  /* ================= D4.2 · A palette with jobs ================= */
  C["creatives:D4.2"] = {
    pages: [
      { t: "Three colours, three jobs", blocks: [
        { p: "A palette isn't a set of colours you like. It's a cast, and each member has a job." },
        { list: ["Background: most of the page. It sets the mood and stays quiet.", "Text: everything that is read.", "Accent: the one thing you want noticed or pressed."] },
        { ex: { label: "A palette, written down properly", text: "Background: #FBF6EC, a warm off-white\nText: #2E2A25, a brown that is nearly black\nAccent: #B4472E, brick red\n \nText #2E2A25 on #FBF6EC is 13.23 : 1\nAccent #B4472E on #FBF6EC is 5.02 : 1", note: "A name, a code, a job and a ratio. If you can't write the job, you don't need the colour." } },
        { pair: { before: "\"I'll use teal, coral, mustard and navy.\"", after: "\"Off-white behind, dark brown to read, brick red for the button.\"", why: "The first is a list of colours. The second tells you what goes where, so the page is half designed." } },
        { callout: { t: "This lesson's skill", body: "Every colour has one job, and the accent goes to the one thing that matters." } }
      ] },
      { t: "An accent works because it is rare", blocks: [
        { ex: { label: "The accent everywhere", text: "Red title. Red line under it. Red date. Red star. Red box round the picture. Red button.", note: "Six red things. Where should you press? The button is only one more red thing." } },
        { ex: { label: "The accent once", text: "Dark title. Dark date. Plain picture. Red button.", note: "One red thing. Nobody has to look for it." } },
        { p: "A common rule of thumb is about 60% background, 30% text and quiet areas, 10% accent. Treat 10% as a ceiling, not a target. On a page with a lot of empty space, one small button is plenty." },
        { list: ["One accent job on a page: the thing to press, OR the date, OR the price.", "Two at the very most, and only if they say the same thing.", "If the accent isn't getting noticed, take it away from something else. Don't make it brighter."] },
        { callout: { t: "Test it", body: "Look away, look back, and notice where your eye lands. If it isn't on the accent, something else is competing with it." } }
      ] },
      { t: "Choose them in order", blocks: [
        { steps: ["Read the brief. Is this a light page or a dark one?", "Choose the background: clearly light or clearly dark, with only a little colour in it.", "Choose the text from the other end. Give it a hint of the background's hue, so that the two feel related.", "Choose an accent whose hue is NOT the background's. Move its lightness until it passes.", "Write down the codes, the jobs and the ratios."] },
        { pair: { before: "Background pure white, text pure black, accent pure blue.", after: "Background #F2F5EC, text #25352A, accent #A63D74.", why: "Nothing is wrong with the first, but it says nothing either. In the second, the pale green and the dark green belong together, and the plum stands out from both." } },
        { p: "Its ratios: #25352A on #F2F5EC is 11.75 : 1, and #A63D74 on #F2F5EC is 5.38 : 1. Both pass AA for any text." },
        { callout: { t: "A dark page works the same way", body: "Swap the ends: a very dark background, pale text, and an accent that is LIGHTER than you expect. Deep reds and blues sink into a dark page." } },
        { pair: { before: "#C2452D on #16202E is 3.27 : 1.", after: "#E8735A on #16202E is 5.49 : 1.", why: "The same red family, two steps lighter. On navy it now reads as text as well as a shape." } }
      ] },
      { t: "The accent has two tests", blocks: [
        { p: "A button is a shape with words on it, so check it twice." },
        { list: ["The shape against the page: 3 : 1 or more.", "The label against the shape: 4.5 : 1 or more."] },
        { p: "If the label is in the background's colour, both tests use the same two colours, so the number is the same. In that case aim for 4.5 and you pass both at once." },
        { ex: { label: "A light orange button on the off-white page", text: "#E8A13A on #FBF6EC is 2.03 : 1. The shape fails.\nAn off-white label on it has the same 2.03 : 1. The label fails too.", note: "It looks cheerful, and the words on it are nearly invisible." } },
        { ex: { label: "Two ways to put it right", text: "1. A darker accent. #B4472E on #FBF6EC is 5.02 : 1, so an off-white label works.\n \n2. Keep the orange, and use a dark label. #2E2A25 on #E8A13A is 6.51 : 1. The shape is still pale against the page, so give the button a thin dark outline.", note: "The first is simpler. The second keeps the bright colour." } },
        { callout: { t: "Watch this pair", body: "Dark text on a dark accent: #2E2A25 on #B4472E is only 2.63 : 1. Each of them is fine on the page, and they are unreadable together. Check every pair that really touches." } }
      ] },
      { t: "Fit the brief", blocks: [
        { p: "Three things about a palette carry its mood:" },
        { list: ["Light or dark: a light page feels like daytime, a dark one like evening.", "Warm or cool: oranges and reds feel close, blues and greens feel further off.", "Strong or muted: strong colours are loud, greyed ones are calm."] },
        { ex: { label: "One page, two briefs", text: "A spring plant sale\nBackground #F2F5EC, text #25352A, accent #A63D74\n#25352A on #F2F5EC is 11.75 : 1\n#A63D74 on #F2F5EC is 5.38 : 1\n \nAn evening of ghost stories\nBackground #1B1A22, text #D9D4E3, accent #8FD0B4\n#D9D4E3 on #1B1A22 is 11.89 : 1\n#8FD0B4 on #1B1A22 is 9.73 : 1", note: "The same layout and the same three jobs. Only the codes change, and nobody would mix up the two pages." } },
        { p: "Colours don't have fixed meanings. Red can say sale, danger, luck or love, depending on where you are and what is next to it. So start from the brief, not from a list of what colours \"mean\"." },
        { callout: { t: "Steal the hue", body: "If the page has a photo, pick the accent's hue from something small in it: a scarf, a sign. Then fix its lightness until it passes." } }
      ] },
      { t: "More room without more colours", blocks: [
        { p: "Sometimes three feel too few. Before you add a hue, make a lighter or darker version of one you already have." },
        { ex: { label: "Two helpers for the brick palette", text: "Quiet text: #6E655A, the brown made lighter, for small details\nPanel: #F0E4CE, the off-white made darker, for a box behind something\n \n#6E655A on #FBF6EC is 5.31 : 1\n#2E2A25 on #F0E4CE is 11.33 : 1\n#6E655A on #F0E4CE is 4.55 : 1\n#B4472E on #F0E4CE is 4.30 : 1", note: "Look at the last one. The brick red passes on the page (5.02) and just misses for text on the panel. As a button shape it is still fine, because a shape needs 3." } },
        { p: "So a palette with helpers has more pairs to check. Check each pair where you actually use it." },
        { list: ["Three jobs and up to two helpers is a full palette.", "A helper has a job too: quiet, or panel.", "If a helper is only used once, try the page without it."] }
      ] },
      { t: "Material for the studies", blocks: [
        { p: "Study a is the palette drill again, with a stricter target. In the drill, the button's label is in your background colour, so the accent's number is the label's number too. That's why 3 isn't enough here." },
        { ex: { label: "D4.2·b · Cast the colours", text: "Page: 1080 by 1080, margins 64. Ten parts, from top to bottom:\n1. The page itself\n2. The Long Table (size 96, bold)\n3. A small star after the title\n4. A thin line under the title, 952 wide\n5. Sunday at one (size 40, bold)\n6. The community garden, Pond Street (size 28)\n7. A flat box for a picture, 952 wide and 360 high\n8. Everyone brings one dish and one chair. We bring the table, and it is forty metres long. (size 28)\n9. A button, 300 wide and 88 high\n10. Its label: Bring a dish (size 28, bold)\n\nYour three colours:\nA #FBF6EC, off-white\nB #2E2A25, dark brown\nC #B4472E, brick red\n#2E2A25 on #FBF6EC is 13.23 : 1\n#B4472E on #FBF6EC is 5.02 : 1\n#2E2A25 on #B4472E is 2.63 : 1", note: "Give each of the ten parts A, B or C. You choose the parts, not the colours. A part may also be left out, if you can't say what its job is." } },
        { ex: { label: "D4.2·c · New brief, same page", text: "Take your finished page from study b. Every part keeps its job. Choose ONE brief and find three new colours for it:\n \nA late-night radio show about space\nA chess final, very serious\nA beach clean on the first day of summer\nA reading of ghost stories in a library\n \nWrite down three words for the mood first. Then choose in order: background, text, accent.\nThe text must pass 4.5 : 1 on the background, and so must the accent, because the button's label is in the background's colour.", note: "Change three codes and nothing else. If you want to move something, write it down for another day." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "A usual first go at \"Cast the colours\". It passes this unit's check." },
        { beginner: { text: "Off-white page. Dark brown title, line, date, place and details.\nThe picture is a flat dark brown box.\nThe button is brick red with an off-white label. The star is brick red too.\nI left everything else in.\nIt looks like an old café menu.", note: "The star shares the accent without having anything to say, and the big brown box is heavy. But you can name the job of all three colours, and the button is still the first thing you notice: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["Background, text, accent. One job each.", "The accent works because it is rare. One job a page.", "In order: background, text, accent.", "Text shares a hint of the background's hue. The accent doesn't.", "A button has two tests: shape 3 : 1, label 4.5 : 1.", "On a dark page the accent has to be light.", "Need more? A lighter or darker version, not a new hue.", "Check every pair that touches.", "Write down code, job and ratio."] }
      ] }
    ],
    flashcards: [
      ["What are the three jobs in a simple palette?", "Background, text and one accent."],
      ["Why does an accent colour stop working when it is used in six places?", "It works by being rare. If six things share it, none of them stands out."],
      ["In what order should you choose a palette's colours?", "Background, then text from the other end of the lightness range, then the accent."],
      ["A button needs two contrast checks. What are they?", "Its shape against the page, 3 : 1 or more, and its label against its shape, 4.5 : 1 or more."],
      ["A button's label uses the page's background colour. Which ratio should the accent reach?", "4.5 : 1. The shape and the label use the same two colours, so one number covers both."],
      ["How does an accent for a dark page differ from one for a light page?", "It has to be lighter. Deep reds and blues sink into a dark background."],
      ["You feel three colours aren't enough. What should you try before adding a hue?", "A lighter or darker version of a colour you already have, with its own job."],
      ["Text and accent both pass on the background. Why might text ON the accent still fail?", "They are a new pair. Two dark colours can each pass on a light page and be unreadable together."],
      ["What should you write down for every colour in a palette?", "Its code, its job and its contrast ratio against what it sits on."]
    ]
  };
  CR.lesson({ id: "D4.2", unit: "D4", title: "A palette with jobs", min: 45, skill: "three colours with one job each, and an accent that is rare",
    studies: [
      { id: "a", t: "An accent that carries its label", min: 8, tool: "drill:palette",
        give: "Two briefs, each with a background, a text colour and an accent to put right", vary: "The ACCENT. Settle the background and the text in the first minute, then leave them. Move the accent's hue and lightness until it suits the brief and reaches 4.5 : 1, not only 3" },
      { id: "b", t: "Cast the colours", min: 18, tool: "outside",
        give: "A notice for a long lunch, ten numbered parts, and three colours with their contrasts. All of it is on the notes page \"Material for the studies\"", vary: "Which of the three COLOURS each part gets, in " + FREE + ". The words, the sizes and the codes stay as they are. Save it as a picture and add it here" },
      { id: "c", t: "New brief, same page", min: 18, tool: "outside",
        give: "Your page from \"Cast the colours\", with every part's job already decided, and four briefs to choose from on the notes page \"Material for the studies\"", vary: "The three colour CODES only, in " + FREE + ", to suit the brief you choose. Text and accent both pass 4.5 : 1 on the background. Write the brief and the two ratios under it, save it as a picture and add it here" }
    ],
    check: { skill: "Each colour has a job, and the accent is rare", rows: ["Can you say each colour's job in one word?", "Is the accent on one thing, or two at the most?"],
      good: "The colours may be safe, or a little dull. That is fine. Pass if a friend could say what each colour is for, and your eye goes to the accent. Ignore whether it is fashionable, and how exciting the layout is.",
      ignore: IGNORE } });

  CR.spine();
})();
