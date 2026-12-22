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
        { pair: { before: "A green title, #2F7F3A, on a red page, #C93A3A.", after: "A white title, #FFFFFF, on the same red page.", why: "Red and green look as different as two colours can. In black and white they are almost the same grey, and the title vanishes. White stays readable." } },
        { p: "The first pair has a contrast of 1.02 : 1, which is almost none. The second has 5.06 : 1." },
        { p: "A code such as #C93A3A names one exact colour: a # and six letters or numbers. To see a colour in this unit, type its code into the colour box of your design app." },
        { callout: { t: "This lesson's skill", body: "Text that reads because it is much lighter or much darker than what is behind it." } }
      ] },
      { t: "The number", blocks: [
        { p: "A contrast ratio compares how light two colours are. It runs from 1 : 1 (the same) to 21 : 1 (black on white)." },
        { p: "The targets come from WCAG, the guidelines most websites and apps are checked against. Level AA is the usual one to aim for." },
        { list: ["Text: 4.5 : 1 or more (AA).", "Large text: 3 : 1 or more (AA).", "The shape of a button or an icon against its background: 3 : 1 or more (AA).", "The stricter level, AAA: 7 : 1 for text, 4.5 : 1 for large text."] },
        { ex: { label: "Greys on white, #FFFFFF", text: "#000000 on #FFFFFF is 21 : 1. AAA.\n#595959 on #FFFFFF is 7.0 : 1. Just AAA.\n#767676 on #FFFFFF is 4.54 : 1. Just AA.\n#949494 on #FFFFFF is 3.03 : 1. Large text only.\n#AAAAAA on #FFFFFF is 2.32 : 1. No text at all.", note: "#767676 is about as light as grey text on white can go. A pale, elegant grey is a very common way to make a page hard to read." } },
        { callout: { t: "Don't round up", body: "#777777 on #FFFFFF is 4.48 : 1. That isn't 4.5, so it doesn't pass." } }
      ] },
      { t: "How large is large?", blocks: [
        { p: "Large text has thicker strokes, so it needs less contrast. WCAG counts text as large from 24 pixels, or from about 19 pixels if it is bold, at the size people SEE it." },
        { p: "A post is made big and shown small. On a phone 390 wide, a 1080-wide post shrinks to about a third:" },
        { list: ["Text of size 28 is seen at about 10.", "Text of size 48 is seen at about 17.", "To be seen at 24, it has to be about 67 on your page."] },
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
        { steps: ["Select the text and write down its colour code.", "Do the same for what is directly behind it.", "Type both codes into a contrast checker. There are many free ones on the web, and some design apps have one built in.", "Read the number. Under 4.5? Move the TEXT's lightness further from the background's, and check again.", "At the end, turn a copy of the page black and white, and try to read every word."] },
        { ex: { label: "A notice on pale yellow, before", text: "Title: #FFC300 on #FFF3B0 is 1.43 : 1\nDate: #8FBF9F on #FFF3B0 is 1.85 : 1\nDetails: #B0B0B0 on #FFF3B0 is 1.93 : 1", note: "Soft and pretty, and almost unreadable." } },
        { ex: { label: "The same notice, after", text: "Title: #7A5200 on #FFF3B0 is 6.16 : 1\nDate: #2E6B45 on #FFF3B0 is 5.66 : 1\nDetails: #5A5A5A on #FFF3B0 is 6.14 : 1", note: "Still a golden title, a green date and a grey line. Only the lightness moved, and everything passes AA." } }
      ] },
      { t: "Material for the studies", blocks: [
        { p: "Study a is a drill in the app. It asks for 4.5 : 1 for the text and 3 : 1 for the accent, and shows both numbers as you move the sliders. The words on the accent button don't count yet: they need more than 3 : 1, and the next lesson deals with them." },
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
      ["What does a contrast ratio of 1 : 1 mean?", "The two colours are equally light, so there is no contrast. The scale runs up to 21 : 1, black on white."],
      ["What contrast does WCAG's stricter level, AAA, ask for in ordinary text?", "7 : 1. (The usual target, AA, asks for 4.5 : 1.)"],
      ["From what size does WCAG count text as large?", "From 24 pixels, or about 19 pixels if it is bold, at the size it is seen."],
      ["A coloured text fails the contrast check on a white page. How do you fix it without giving up the colour?", "Make it darker and keep its hue."],
      ["Why does white text usually fail on bright orange or yellow?", "They are light colours, however strong they look. They need dark text."],
      ["Why is a mid-grey background hard to design on?", "Nothing is far from it. On #777777, white text reaches only 4.48 : 1 and black only 4.69 : 1."],
      ["How do you make words readable on a busy photo?", "Put a flat strip behind them, or move them to a part of the photo that is one even tone."]
    ]
  };
  CR.lesson({ id: "D4.1", unit: "D4", title: "Value first", min: 40, skill: "text that is light enough or dark enough to read",
    studies: [
      { id: "a", t: "Lightness only", min: 8, tool: "drill:palette",
        give: "Two briefs, each with a muddy background, text and accent whose hues are already chosen", vary: "The three LIGHTNESS sliders and nothing else, until the text reaches 4.5 : 1 and the accent 3 : 1. Leave every hue slider where it is, and ignore the words on the accent button for now" },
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
        { p: "A rule of thumb borrowed from decorating rooms: about 60% main colour, 30% second colour, 10% accent. Treat the 10% as a ceiling, not a target. On a page with a lot of empty space, one small button is plenty." },
        { list: ["One accent job on a page: the thing to press, OR the date, OR the price.", "Two at the very most, and only if they say the same thing.", "If the accent isn't getting noticed, take it away from something else. Don't make it brighter."] },
        { callout: { t: "Test it", body: "Look away, look back, and notice where your eye lands. If it isn't on the accent, something else is competing with it." } }
      ] },
      { t: "Choose them in order", blocks: [
        { steps: ["Read the brief. Is this a light page or a dark one?", "Choose the background: clearly light or clearly dark, with only a little colour in it.", "Choose the text from the other end. Give it a hint of the background's hue, so that the two feel related.", "Choose an accent whose hue is clearly different from the background's: that is the simplest way to make it stand out. Move its lightness until it passes.", "Write down the codes, the jobs and the ratios."] },
        { pair: { before: "Background pure white, text pure black, accent pure blue.", after: "Background #F2F5EC, text #25352A, accent #A63D74.", why: "Nothing is wrong with the first, but it says nothing either. In the second, the pale green and the dark green belong together, and the plum stands out from both." } },
        { p: "Its ratios: #25352A on #F2F5EC is 11.75 : 1, and #A63D74 on #F2F5EC is 5.38 : 1. Both pass AA for any text." },
        { callout: { t: "A dark page works the same way", body: "Swap the ends: a very dark background, pale text, and an accent that is LIGHTER than you expect. Deep reds and blues sink into a dark page." } },
        { pair: { before: "#C2452D on #16202E is 3.27 : 1.", after: "#E8735A on #16202E is 5.49 : 1.", why: "The same red family, two steps lighter. On navy it now reads as text as well as a shape." } }
      ] },
      { t: "The accent has two tests", blocks: [
        { p: "A button is a shape with words on it, so check it twice." },
        { list: ["The shape against the page: 3 : 1 or more.", "The label against the shape: 4.5 : 1 or more."] },
        { p: "If the label is in the background's colour, both tests use the same two colours, so the number is the same. In that case aim for 4.5 and you pass both at once." },
        { ex: { label: "A light orange button on the off-white page", text: "#E8A13A on #FBF6EC is 2.03 : 1. The shape fails.\nAn off-white label on it has the same 2.03 : 1. The label fails too.", note: "It looks cheerful, and the words on it are a struggle to read." } },
        { ex: { label: "Two ways to put it right", text: "1. A darker accent. #B4472E on #FBF6EC is 5.02 : 1, so an off-white label works.\n \n2. Keep the orange, and use a dark label. #2E2A25 on #E8A13A is 6.51 : 1. The shape is still pale against the page, so give the button a thin dark outline.", note: "The first is simpler. The second keeps the bright colour." } },
        { callout: { t: "Watch this pair", body: "Dark text on a dark accent: #2E2A25 on #B4472E is only 2.63 : 1. Each of them is fine on the page, and together they are hard to read. Check every pair that really touches." } }
      ] },
      { t: "Fit the brief", blocks: [
        { p: "Three things about a palette carry its mood:" },
        { list: ["Light or dark: a light page feels like daytime, a dark one like evening.", "Warm or cool: oranges and reds often feel close, blues and greens further off.", "Strong or muted: strong colours are loud, greyed ones are calm."] },
        { ex: { label: "One page, two briefs", text: "A spring plant sale\nBackground #F2F5EC, text #25352A, accent #A63D74\n#25352A on #F2F5EC is 11.75 : 1\n#A63D74 on #F2F5EC is 5.38 : 1\n \nAn evening of ghost stories\nBackground #1B1A22, text #D9D4E3, accent #8FD0B4\n#D9D4E3 on #1B1A22 is 11.89 : 1\n#8FD0B4 on #1B1A22 is 9.73 : 1", note: "The same layout and the same three jobs. Only the codes change, and nobody would mix up the two pages." } },
        { p: "Colours don't have fixed meanings. Red can say sale, danger, luck or love, depending on where you are and what is next to it. So start from the brief, not from a list of what colours \"mean\"." },
        { callout: { t: "Steal the hue", body: "If the page has a photo, pick the accent's hue from something small in it: a scarf, a sign. Then fix its lightness until it passes." } }
      ] },
      { t: "More room without more colours", blocks: [
        { p: "Sometimes three feel too few. Before you add a hue, make a lighter or darker version of one you already have." },
        { ex: { label: "Two helpers for the brick palette", text: "Quiet text: #6E655A, the brown made lighter, for small details\nPanel: #F0E4CE, the off-white made darker, for a box behind something\n \n#6E655A on #FBF6EC is 5.31 : 1\n#2E2A25 on #F0E4CE is 11.32 : 1\n#6E655A on #F0E4CE is 4.55 : 1\n#B4472E on #F0E4CE is 4.30 : 1", note: "Look at the last one. The brick red passes on the page (5.02) and just misses for text on the panel. As a button shape it is still fine, because a shape needs 3." } },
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
      ["Text and accent both pass on the background. Why might text ON the accent still fail?", "They are a new pair. Two dark colours can each pass on a light page and still be hard to read together."],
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
    check: { skill: "Each colour has a job, and the accent is rare", rows: ["Can you say each colour's job in one word, and does it have the contrast that job needs?", "Is the accent on one thing, or two at the most?"],
      good: "The colours may be safe, or a little dull. That is fine. Pass if a friend could say what each colour is for, every word clears 4.5 : 1 on what is behind it, and your eye goes to the accent. Ignore whether it is fashionable, and how exciting the layout is.",
      ignore: IGNORE } });

  /* ================= D4.3 · Colour never works alone ================= */
  C["creatives:D4.3"] = {
    pages: [
      { t: "Who doesn't get the message?", blocks: [
        { ex: { label: "A sign on a door", text: "Rooms with a green dot are free. Rooms with a red dot are taken.", note: "Clear, unless you can't tell the two dots apart." } },
        { p: "Quite a lot of people can't, some of the time or all of the time:" },
        { list: ["Around 1 man in 12 and 1 woman in 200 of European descent find some reds and greens hard to tell apart. The figures differ in other populations.", "Anyone looking at a black and white print.", "Anyone with a phone in bright sun, or a screen turned down at night.", "Anyone who hasn't been told what your colours stand for."] },
        { p: "WCAG makes this a rule at its most basic level, A: colour must not be the ONLY way you show something." },
        { callout: { t: "This lesson's skill", body: "Take the colour away, and every meaning is still there." } },
        { p: "That doesn't mean using less colour. It means giving colour a partner." }
      ] },
      { t: "Contrast doesn't save you here", blocks: [
        { p: "Lesson 1 was about reading words on a background. This is a different problem: telling two colours APART." },
        { ex: { label: "Three dots on a white page", text: "Free: #2F7F3A on #FFFFFF is 4.98 : 1\nBooked: #8F6B00 on #FFFFFF is 4.92 : 1\nClosed: #C93A3A on #FFFFFF is 5.06 : 1\n \n#2F7F3A on #8F6B00 is 1.01 : 1\n#2F7F3A on #C93A3A is 1.02 : 1", note: "All three show up well against the page. Against each other they have almost no contrast, so in black and white they are three grey dots." } },
        { p: "You could make one much lighter and one much darker, and that helps. But the reader still has to remember which is which. A word doesn't need remembering." },
        { pair: { before: "Three dots, ● ● ●, in green, amber and red.", after: "● Free, ◐ Booked, ✕ Closed, in the same three colours.", why: "The shape and the word carry the meaning. The colour makes it quicker to find." } }
      ] },
      { t: "Partners for colour", blocks: [
        { p: "Any of these can stand beside a colour. The first is nearly always the best:" },
        { list: ["A word: Free, Late, Needed, Sold out.", "A shape or an icon: a tick, a cross, an empty circle.", "A place: finished things on the left, unfinished on the right.", "Size or weight: the open tab is bold.", "A line: a link is underlined.", "A sign: + and − in front of an amount."] },
        { pair: { before: "The boxes you have to fill in have red names.", after: "The boxes you have to fill in say \"(needed)\" after the name, in red.", why: "The red still helps you skim. The word tells everyone." } },
        { pair: { before: "A sentence with one word in blue, which is a link.", after: "The same sentence with the blue word underlined.", why: "#1B4F9C on #1F1F1F is only 2.08 : 1, so beside near-black text a dark blue word hardly shows. The underline does." } },
        { callout: { t: "Icons need care", body: "A tick and a cross are widely known. A leaf, a drop or a bolt isn't: people have to guess. If you made the icon up, put a word next to it." } }
      ] },
      { t: "Charts and maps", blocks: [
        { p: "Charts often break this rule, because a key at the side is the usual way to explain the lines." },
        { ex: { label: "Four lines on one chart", text: "Mon to Thu, visitors to four stalls\nBread #2B6CB0 · Plants #B8442A · Books #3B7A2A · Toys #7B4FB5\nThe key is a row of four small squares under the chart.", note: "In black and white these four are nearly the same grey. Even in colour, your eye has to go back and forth between a line and the key." } },
        { ex: { label: "The same chart, with its names on", text: "Each line has its name at its right-hand end: Bread, Plants, Books, Toys.\nThe name is in the line's own colour.\nThere is no key.", note: "Now the PLACE of the word does the work. The colour ties the word to the line." } },
        { list: ["Write the name on the line, the bar or the slice, or right beside it.", "If the names won't fit, use different line styles: solid, dashed, dotted.", "On a map, give each kind of place its own shape as well as its own colour.", "If one line matters most, make it thick and dark, and the rest thin and grey."] }
      ] },
      { t: "The grey test", blocks: [
        { steps: ["Take a screenshot or save a copy of the page.", "Turn the copy black and white with the photo editor on your phone or computer.", "Point at each thing that had a meaning. Say the meaning out loud.", "If you have to think, or remember the colour, give it a partner.", "Test the new version again."] },
        { ex: { label: "A homework list, in grey", text: "French essay\nChemistry questions\nHistory reading\nMaths sheet", note: "In colour, two of these were red for late. In grey, nothing is late. The meaning is gone." } },
        { ex: { label: "With a partner, in grey", text: "Late: French essay\nLate: Chemistry questions\n \nHistory reading\nMaths sheet", note: "One word and one gap. You could print it on anything." } },
        { callout: { t: "A strict test, on purpose", body: "Most colour-blind people do see colours, only some pairs look alike to them. Grey removes every hue, so a page that keeps its meaning in grey isn't leaning on any of them." } },
        { p: "One more thing grey won't show you: to some people, reds look darker than they do to you. Red text on black is risky even when the number passes." }
      ] },
      { t: "Don't throw the colour out", blocks: [
        { p: "It is tempting to finish this lesson with a grey page. Don't. Colour is one of the fastest signals there is, for the people who can see it." },
        { pair: { before: "A list of rooms with words only: Free, Closed, Free, Booked, Free.", after: "The same words, each with a dot in its colour and a shape of its own.", why: "With words alone you read every line. With both, most people find a free room at a glance, and everyone can check." } },
        { list: ["Words carry the meaning.", "Shape and place back it up.", "Colour makes it fast."] },
        { p: "It fits the last lesson too. Red, amber and green on a board are three jobs, not three accents: each of them means one thing, everywhere on the page." },
        { callout: { t: "Same colour, same meaning", body: "If red means closed on this page, don't also use it for the button." } }
      ] },
      { t: "Material for the studies", blocks: [
        { p: "Study a is the hierarchy drill from Design 1. It has no colour at all, which is the point: size and weight have to do everything." },
        { ex: { label: "D4.3·b · A partner for each", text: "Page: 1080 by 1080, white, four equal strips. Make each strip exactly as it says, size 36, near-black #1F1F1F unless a colour is given.\n\n1. A form: Name, Email, Phone, Shoe size. Name and Email have to be filled in, so they are red, #C93A3A.\n2. A sentence: You can read the full rules before you enter. The words \"full rules\" are a link, so they are blue, #1B4F9C.\n3. A money list: Pocket money 15.00, Bus 3.20, Birthday 20.00, Lunch 4.75. Money in is green, #2F7F3A. Money out is red, #C93A3A.\n4. Three tabs: Today, This week, Later. You are on This week, so it is purple, #5B2A86.\n\nAdd ONE partner to each strip: a word, a sign, a shape, a line, a weight or a place. Leave the colours as they are.", note: "Try to use a different partner in each strip." } },
        { ex: { label: "D4.3·c · The grey test", text: "Page: 1080 by 1080, white. Title: Music rooms, now (size 72, bold). Under it, six rows, size 36. Each row has the room's name and a dot 40 wide:\nRoom 1, the piano: green\nRoom 2, drums: red\nRoom 3: amber\nRoom 4: green\nRoom 5, very small: green\nRoom 6, recording: amber\n\nGreen #2F7F3A means free. Amber #8F6B00 means booked, but the person isn't here yet. Red #C93A3A means closed.\n\nThe page has no key. Give each of the three meanings a partner, so that someone who has never seen the board knows what every row means. Then make a second copy in black and white.", note: "Save both copies side by side in one picture: colour on the left, grey on the right." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "A usual first go at \"The grey test\". It passes this unit's check." },
        { beginner: { text: "Left, in colour. Room 1, the piano: a green dot, then FREE. Room 2, drums: a red dot, then CLOSED. Room 3: an amber dot, then BOOKED (not here yet).\nThe words are in capitals and don't line up, because the names are different lengths.\nRight, in grey. The dots are all the same grey. You can still read FREE, CLOSED and BOOKED on every row.", note: "The words would be quicker to scan on one shared left edge, and the dots have no shapes of their own. But the grey copy says everything the colour one says: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["Colour is never the only signal. (WCAG level A)", "A word is the best partner. Then shape, place, weight, line or sign.", "Good contrast with the page doesn't mean the colours differ from EACH OTHER.", "Links: underline them.", "Charts: names on the lines, no key.", "Made-up icon? Add a word.", "Grey test: say every meaning out loud.", "Keep the colour. It makes the page fast.", "Same colour, same meaning, all over the page."] }
      ] }
    ],
    flashcards: [
      ["What does \"colour must not be the only signal\" mean?", "Anything shown by colour must also be shown another way: by a word, shape, place, weight or line."],
      ["Besides colour-blind readers, who misses a message that is only in colour?", "Anyone with a black and white print, a screen in bright sun, or no idea what the colours stand for."],
      ["What is usually the best partner for a colour that carries meaning?", "A word. It needs no key and no memory."],
      ["Red and green dots both pass 3 : 1 on a white page. Why can they still fail the reader?", "They pass against the page, not against each other. If they are equally light, they turn the same grey."],
      ["How should you label the lines on a chart, instead of using a colour key?", "Write each line's name on the line or at its end, in the same colour."],
      ["How do you do a grey test?", "Turn a copy black and white, point at everything that had a meaning, and see if you can still say it."],
      ["Why keep the colour once a word already carries the meaning?", "It makes the page faster to scan for everyone who can see it."],
      ["A link inside a sentence is only a different colour. What is the simplest fix?", "Underline it."]
    ]
  };
  CR.lesson({ id: "D4.3", unit: "D4", title: "Colour never works alone", min: 40, skill: "meaning that survives without colour",
    studies: [
      { id: "a", t: "Order without colour", min: 8, tool: "drill:hierarchy",
        give: "Two flyers with every line the same size, and no colour to help you", vary: "SIZE and weight only, until what matters most comes first without any colour" },
      { id: "b", t: "A partner for each", min: 14, tool: "outside",
        give: "Four small pieces of design that use colour as their only signal, with the words and the codes on the notes page \"Material for the studies\"", vary: "One added PARTNER for each, in " + FREE + ": a word, a sign, a shape, a line, a weight or a place. The colours stay as they are. Save it as a picture and add it here" },
      { id: "c", t: "The grey test", min: 16, tool: "outside",
        give: "A board of six music rooms with a green, amber or red dot each and no key. The rows and the codes are on the notes page \"Material for the studies\"", vary: "The PARTNER that each of the three meanings gets, in " + FREE + ". Then save the board beside a black and white copy of itself, in one picture, and add it here" }
    ],
    check: { skill: "Nothing is lost when the colour goes", rows: ["In black and white, can you still say what everything means?", "Does each meaning have a partner: a word, shape, place, size, weight, line or sign?"],
      good: "Your labels may be clumsy, or a bit too many. That is fine. Pass if someone could read the black and white copy and miss nothing. Ignore how neat the icons are, and whether the page looks stylish.",
      ignore: IGNORE } });

  CR.unit("D4", { project: { t: "Your programme, in colour", after: "D4.3",
    brief: "Take the programme you made in Design 3 (or any page of your own in black, white and grey) and give it a palette in " + FREE + ": a background, a text colour and one accent, with one or two helpers if you need them. All the text passes 4.5 : 1, the accent goes to one thing, and nothing is said by colour alone.",
    milestones: ["The page in greys: every word passes 4.5 : 1, and it reads in the right order", "A palette card for your brief: each colour's code, its job and its contrast ratio", "The page in colour, with the accent on one thing. The layout stays as it is", "A grey test: a black and white copy, anything lost given a partner, saved as a second version"] } });

  CR.spine();
})();
