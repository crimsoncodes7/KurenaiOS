/* Kurenai OS — data/content/cr-d7.js (AUTHORED)
   Creatives · Graphic design, Unit 7: UI and screens. Three lessons (D7.1–D7.3) and the unit's
   project, WHOLE in this one file (loaded on first use), laid out as cr-d4.js. The block types are
   cr-w1.js's (KOS.crTopic). The Lending Shed, its screens and every line of its copy are original
   to KurenaiOS.
   THE PHONE PAGE is 390 by 844 and THE TABLET PAGE 820 by 1180, the sizes a 1170 by 2532 phone and an
   upright 1640 by 2360 tablet lay a screen out at (three and two dots to a pixel). Sizes are real sizes.
   In an example of a screen, █ words █ is a filled button, | words | an outlined one, and plain
   words a quiet one.
   THE CASE STUDY is this app: every value quoted from it was read out of css/tokens.css, css/themes.css,
   css/base.css, css/components.css, js/core/ui.js and docs/invariants/ui.md (its colours are written
   there as oklch; the codes here are those, turned to hex and rounded, by program). Contrast
   ratios are the WCAG 2 formula, computed by program, as in cr-d4.js.
   Lesson ids, study ids and the order of the cards are permanent: work and schedules key on them. */
(function () {
  "use strict";
  var C = window.KOS_CONTENT = window.KOS_CONTENT || {};
  var CR = window.KOS_CR;
  var FREE = "Figma or Canva (free)";
  var IGNORE = [["Export formats", "Design 8"], ["Animation", "not in this track"]];

  /* ================= D7.1 · One screen, one main action ================= */
  C["creatives:D7.1"] = {
    pages: [
      { t: "A screen is for doing something", blocks: [
        { p: "A poster is looked at. A screen is USED. Somebody opened it because they want to get something done, and then they want to leave." },
        { p: "So a screen starts with a job. Finish this sentence before you draw: \"Someone comes here to…\"" },
        { p: "This unit designs an app for the Lending Shed, where a street shares its tools. You borrow a ladder, use it and bring it back." },
        { ex: { label: "Two screens, two jobs", text: "The list of your loans: someone comes here to see what has to go back, and when.\n\nThe step ladder: someone comes here to keep it a bit longer.", note: "The same app and the same ladder. But the first screen has to answer a question, and the second has to offer a button." } },
        { pair: { before: "\"Someone comes here to manage their account.\"", after: "\"Someone comes here to change the phone number the shed calls.\"", why: "\"Manage\" could mean twenty things, so the screen gets twenty equal buttons. A definite job tells you what to put first." } },
        { callout: { t: "This lesson's skill", body: "A stranger can see what the screen is for, and the main action clearly leads." } }
      ] },
      { t: "Three voices for a button", blocks: [
        { p: "If every button looks the same, the reader has to read them all. Give your buttons three voices instead:" },
        { list: ["Primary: filled with the accent. The thing most people came to do.", "Secondary: an outline and no fill. A real choice, but not the usual one.", "Quiet: only the words, in grey. There if you look for it."] },
        { ex: { label: "The step ladder's three buttons", text: "█ Keep it another week █\n| Return it today |\nReport damage", note: "In these notes a solid bar means filled, thin lines mean an outline, and bare words mean quiet." } },
        { p: "KurenaiOS, the app you are reading this in, does the same. Its main button is filled with red. Its ordinary one has a line round it, one pixel thick. Its quiet one is only grey words." },
        { callout: { t: "Say what it does", body: "Start the label with a verb: \"Return it today\", not \"OK\" or \"Submit\". Somebody who reads only the button should know what will happen." } }
      ] },
      { t: "Only one can shout", blocks: [
        { p: "Design 4 made the accent work by keeping it rare. The primary button is where that pays off: one to a screen." },
        { ex: { label: "Every button is important", text: "█ Keep it another week █\n█ Return it today █\n█ Report damage █", note: "Nothing is wrong with any of them. Together they say: you work it out." } },
        { p: "It isn't only a matter of taste. The UK government's design system tells its teams to avoid more than one main button on a page, because it gets harder to know what to do next." },
        { p: "Two buttons both feel primary? Go back to the job sentence. The one that finishes the sentence wins, and the other gets an outline." },
        { callout: { t: "The main action isn't always a button", body: "On KurenaiOS's Reminders page it is a wide box at the top that says \"Add a reminder…\". On a list of loans, the list itself comes first." } }
      ] },
      { t: "The order people ask in", blocks: [
        { p: "A screen is read from the top, and the reader arrives with questions. Answer them in the order they are asked:" },
        { steps: ["Where am I? A short title.", "What do I need to know? The one fact that matters today.", "What can I do about it? The main action.", "Anything else? Details, other actions, help."] },
        { ex: { label: "The step ladder, out of order", text: "The shed was started by six neighbours.\nBorrowed on Friday\nWeighs nine kilos\nStep ladder\n█ Keep it another week █\nDue back tomorrow", note: "The reason to press the button comes after the button, and the history of the shed comes before everything." } },
        { ex: { label: "The step ladder, in order", text: "Step ladder\nDue back tomorrow\n█ Keep it another week █\nWeighs nine kilos\nBorrowed on Friday", note: "The title, the fact, the action, the rest. The history has gone to another screen." } },
        { p: "On a phone this matters even more. Only the top part shows, so whatever is lower down may never be seen." }
      ] },
      { t: "Small sizes, clear voices", blocks: [
        { p: "A post is shrunk on its way to a phone. A screen isn't: it is drawn at the size it is seen. Text of size 16 on your phone page is seen at 16." },
        { p: "So there is no room for poster sizes, and the steps are small. Here are the ones KurenaiOS uses:" },
        { ex: { label: "KurenaiOS, on a computer", text: "The title of a page: 32\nThe heading of a section: 17\nThe title of a card: 15\nOrdinary text: 13.5\nSmall details: 12", note: "From 17 down, each step is 1 to 2 pixels. Size alone couldn't tell you which is which." } },
        { p: "Two quieter tools do the rest:" },
        { list: ["Weight: titles are bold, ordinary text isn't.", "Grey: details are grey. In KurenaiOS's dark theme, text is #EDEEF2 on #0D0E12, which is 16.64 : 1, and details are #83868E on #0D0E12, which is 5.30 : 1."] },
        { p: "The grey is much quieter and still passes 4.5 : 1. Quiet never means unreadable." },
        { callout: { t: "For your own phone screens", body: "Four styles are enough. Title: 28, bold. Heading: 18, bold. Body: 16. Quiet: 14, grey." } }
      ] },
      { t: "Put the action beside its thing", blocks: [
        { p: "You already group with gaps. Screens add one more tool: the card, a box of a slightly different shade that holds one thing and everything about it." },
        { p: "A KurenaiOS card has no outline and no shadow. It is one shade away from the page, with rounded corners and about 20 pixels of space inside. That is enough to say \"these belong together\"." },
        { pair: { before: "A list of three loans, and one button under it: \"Renew\".", after: "Three cards. Each has its own small button: \"Keep it longer\".", why: "Renew which one? A button acts on the thing it sits in, so put it in there." } },
        { list: ["One card, one thing.", "A button inside a card is about that card. A button outside is about the whole screen.", "Buttons repeated in every card are secondary or quiet. Three filled ones would shout again."] }
      ] },
      { t: "Dangerous buttons", blocks: [
        { p: "Deleting, leaving, cancelling a booking: these are hard to undo, and nobody should press them by accident." },
        { list: ["Keep them away from the button people press most. In KurenaiOS's Calendar, Delete is kept apart from Save.", "Ask first, and name the thing: \"Delete the step ladder?\"", "Give them their own look. A red one is usual, with a word that says why."] },
        { p: "When KurenaiOS asks before it deletes something, the Cancel button is the one already chosen, and the Enter key doesn't delete. The easy mistake is the harmless one." },
        { pair: { before: "\"Are you sure?\"  | Yes |  | No |", after: "\"Delete this loan?\"  | Keep it |  | Delete it |", why: "People press Yes without reading. In the second, each button says what it does even if the question is skipped." } },
        { callout: { t: "Can it be undone instead?", body: "If the app can put things back, let people delete straight away and offer an Undo. That is kinder than asking every time." } }
      ] },
      { t: "Material for the studies", blocks: [
        { p: "All three studies use one phone page, 390 wide and 844 high, white. Everything starts at left 16 and is 358 wide. Leave the top 56 empty: the phone puts its clock there." },
        { p: "Judge it with the zoom at 100%. One check first: a capital letter at size 100, in a plain typeface, should be about 70 high. If yours is nearer 95, your app counts in points: multiply every text size here by 0.75." },
        { ex: { label: "D7.1·a · Eight lines, four voices", text: "The step ladder's screen. Start with every line at size 16, regular, #1F1F1F:\n1. Back to my loans: top 56, 24 high\n2. Step ladder: top 88, 40 high\n3. Due back tomorrow: top 132, 28 high\n4. Nobody is waiting for it: top 164, 24 high\nA picture, a flat box, #D9D9D9: top 204, 180 high\n5. How to carry it: top 404, 28 high\n6. Fold it flat first. It weighs nine kilos, so take a friend: top 436, 48 high\n7. Shelf 3, by the window: top 500, 24 high\n8. The shed is open on Saturdays, 10 to 12: top 528, 24 high\n\nUnder them, three finished buttons, 358 wide and 48 high, their words centred, size 16:\nKeep it another week: top 612, filled #1F4E5F, white bold words\nReturn it today: top 668, white with a thin outline, #767676\nReport damage: top 724, only the words, #595959\n\nGive each line ONE of these styles:\nTitle: 28, bold, #1F1F1F\nHeading: 18, bold, #1F1F1F\nBody: 16, #1F1F1F\nQuiet: 14, #595959", note: "You don't have to share the styles out evenly. One of them should be used once." } },
        { ex: { label: "D7.1·b · Five equal buttons", text: "The same screen, with a different job: someone comes here because the ladder has BROKEN.\n\nStep ladder (28, bold): top 56, 40 high\nDue back tomorrow (18, bold): top 100, 28 high\nThe picture box: top 148, 180 high\n\nFive buttons, all 358 wide and 48 high, their words in the middle, size 16. Start with all five outlined:\nKeep it another week: top 352\nReport damage: top 408\nReturn it today: top 464\nAsk the shed a question: top 520\nBack to my loans: top 576\n\nGive each button ONE voice:\nPrimary: filled #1F4E5F, white bold words. #FFFFFF on #1F4E5F is 9.08 : 1\nSecondary: white, a thin outline #767676, words #1F1F1F. #767676 on #FFFFFF is 4.54 : 1\nQuiet: no fill and no outline, words #595959. #595959 on #FFFFFF is 7.0 : 1", note: "Only the voices change. The words, the places and the order stay, even if you would like to move them." } },
        { ex: { label: "D7.1·c · The right way down", text: "The list of loans. Its job: someone comes here to see what has to go back, and when.\n\nSeven finished blocks. Build them once, then only move them:\nThe shed has a new wheelbarrow. Come and try it (14, #595959): 24 high\nBorrow something else (a filled button, #1F4E5F, white bold words, 16): 48 high\nHand drill (18, bold), Due back in 9 days (16), on a card, #F3F3F3: 80 high\nYour loans (28, bold): 40 high\nOpen on Saturdays, 10 to 12 (14, #595959): 24 high\nStep ladder (18, bold), Due back tomorrow (16), on a card, #F3F3F3: 80 high\nFind a tool (16, #595959, in a box with a thin outline, #767676): 48 high\n\nThe first block goes at top 56. Leave 16 under every block. The seven blocks and their six gaps take 440, so they end at 496 and the rest of the page stays empty.", note: "They are listed in no order at all. Any order you can give a reason for is allowed." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "A usual first go at \"The right way down\". It passes this unit's check." },
        { beginner: { text: "Your loans, big, at the top.\nHand drill, due back in 9 days.\nStep ladder, due back tomorrow.\n█ Borrow something else █\nFind a tool.\nOpen on Saturdays.\nThe new wheelbarrow.\nEverything has the same gap, so it looks like one long list.", note: "The ladder has to go back first, so its card should come first. But you can see at once that this is the list of your loans, the loans come before the news, and one button leads: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["\"Someone comes here to…\" One definite job.", "Three voices: filled, outlined, only words.", "One filled button to a screen.", "Labels start with a verb.", "Title, fact, action, the rest.", "Sizes are real: 28, 18, 16 and 14 on a phone. Weight and grey help.", "A button sits in the thing it acts on.", "Dangerous? Apart, named, and easy to back out of."] }
      ] }
    ],
    flashcards: [
      ["Which sentence should you finish before you design a screen?", "\"Someone comes here to…\", with one definite job."],
      ["What is a primary button?", "The filled one: the action most people came to that screen to do."],
      ["How do a secondary and a quiet button differ in looks?", "A secondary button has an outline and no fill. A quiet one is only words, in a softer colour."],
      ["Why should a screen have only one primary button?", "If several shout, none leads, and it is harder to know what to do next."],
      ["In what order should a screen answer its reader?", "Where am I, what do I need to know, what can I do about it, and then everything else."],
      ["A screen has a list of loans and one Renew button under it. What is wrong?", "It doesn't say which loan it renews. Put the button inside the thing it acts on."],
      ["Text sizes on a screen are close together. What else tells a title from a detail?", "Weight and grey: titles are bold, and details are a grey that still passes 4.5 : 1."],
      ["Why is \"Return it today\" a better button label than \"OK\"?", "It says what will happen, even to someone who read nothing else."],
      ["How do you make a Delete button safe?", "Keep it away from the main button, ask first by naming the thing, and make backing out the easy choice."]
    ]
  };
  CR.lesson({ id: "D7.1", unit: "D7", title: "One screen, one main action", min: 45, skill: "a screen that shows what it is for, with one action that leads",
    studies: [
      { id: "a", t: "Eight lines, four voices", min: 14, tool: "outside",
        give: "A phone screen for a borrowed ladder, laid out, with its buttons finished and all its words the same size. The numbers are on the notes page \"Material for the studies\"", vary: "Only the STYLE of the eight lines, in " + FREE + ": title, heading, body or quiet. Save the page as a picture and add it here" },
      { id: "b", t: "Five equal buttons", min: 10, tool: "outside",
        give: "The ladder's screen again, for somebody whose ladder has broken, with five buttons that all look the same. It is on the notes page \"Material for the studies\"", vary: "Only the VOICE of each button, in " + FREE + ": primary, secondary or quiet, with one primary. Save the page as a picture and add it here" },
      { id: "c", t: "The right way down", min: 14, tool: "outside",
        give: "Seven finished blocks for the list of your loans, in a muddle, with their sizes on the notes page \"Material for the studies\"", vary: "Only the ORDER from top to bottom, in " + FREE + ". The gaps stay at 16. Write one line at the side: why the second block is second. Save the page as a picture and add it here" }
    ],
    check: { skill: "The screen's job is clear and one action leads", rows: ["In about five seconds, could a stranger say what this screen is for?", "Does one action clearly lead, and is it the right one for the job?"],
      good: "It will look plain, and two of the smaller things may be in an odd place. That is fine. Pass if the first thing you read tells you where you are and only one button is filled. Ignore how pretty it is, whether the corners match, and what happens when the list is empty: those are the next two lessons.",
      ignore: IGNORE } });

  /* ================= D7.2 · A system, not a pile ================= */
  C["creatives:D7.2"] = {
    pages: [
      { t: "How a pile happens", blocks: [
        { p: "Nobody plans an untidy app. It grows one small decision at a time." },
        { ex: { label: "Three cards, made on three days", text: "Monday's card: corners 10, title 17, button 43 high\nTuesday's card: corners 14, title 19, button 46 high\nFriday's card: corners 18, title 18, button 50 high", note: "Each one looked right on its own day. Side by side they look like three different apps." } },
        { p: "A poster is one page, so you can settle it by eye. An app has forty screens. By the tenth, you can't remember what you chose on the first." },
        { pair: { before: "\"How big should this gap be?\"", after: "\"Is this gap inside a group or between two groups?\"", why: "The first question starts from nothing every time. The second already has an answer waiting for it." } },
        { p: "A design system is a set of decisions you have made once, written down, and used everywhere." },
        { callout: { t: "This lesson's skill", body: "Every size, gap, corner and colour comes from a short list, and the same thing looks the same each time." } }
      ] },
      { t: "Give the decision a name", blocks: [
        { p: "A decision with a name and a value is called a token. Screens use the name. The value is written in one place only." },
        { ex: { label: "Four tokens from KurenaiOS", text: "space 8: 8 pixels\ncorner 24: 24 pixels\nordinary button height: 32 pixels\nbutton height on a touch screen: 44 pixels", note: "Change the 44 in that one place, and every button on the iPad and the phone changes with it." } },
        { p: "For your own screens, start with four short lists:" },
        { list: ["Space: 4, 8, 16, 32. It is Design 3's doubling, moved one step down, because a phone page is only 390 wide.", "Text: 28, 18, 16, 14.", "Corners: 8 for small things, 16 for cards, 24 for a button 48 high.", "Heights: 48 for anything you press."] },
        { p: "A button 48 high with corners of 24 has fully round ends, because 24 is half of 48. KurenaiOS's buttons have round ends too." },
        { callout: { t: "A list on paper is enough", body: "Some apps can store named values for you. A box in the corner of your page, with the four lists in it, does the same job." } }
      ] },
      { t: "Short lists stay short on purpose", blocks: [
        { p: "Here is a confession from the case study. KurenaiOS's list of spaces has grown to 28 steps between 2 and 64." },
        { p: "It has 8, 9, 10, 11 and 12. Nobody can see which of those a gap is. And five of the steps (8, 10, 12, 6 and 4) do about 60% of all the work." },
        { p: "A list grows like that one special case at a time. So make adding hard:" },
        { steps: ["Something doesn't fit. Try the next step up and the next step down first.", "Still wrong? Change the thing: a shorter label, a smaller picture.", "Still wrong, and in two different places? Now add a step, and write its job beside it."] },
        { pair: { before: "\"16 is a bit tight here, so I'll use 19.\"", after: "\"16 is a bit tight here. Is it between two groups? Then it's 32.\"", why: "The feeling that something is wrong is usually right. It is telling you about the job, not about three pixels." } }
      ] },
      { t: "Colours are named by their job", blocks: [
        { p: "Design 4 gave each colour a job. A system goes one step further and calls the colour BY its job. Such a name is a colour role." },
        { ex: { label: "KurenaiOS's main roles, in its dark theme", text: "Page #0D0E12\nCard #14161A\nText #EDEEF2\nQuiet text #83868E\nAccent #EA6972, for the main button\nWords on the accent #150A0A", note: "The button's rule doesn't say \"red\". It says \"filled with the accent\"." } },
        { p: "Why does the name matter? Because one day the value changes, and the job doesn't." },
        { p: "KurenaiOS learned this the hard way. Late work was painted in the accent, which was red. Then themes arrived that changed the accent. In one of them, late turned teal, and teal says nothing about being late." },
        { p: "Now late has a role of its own, called alarm. It stays red whatever happens to the accent." },
        { callout: { t: "Two jobs, two names", body: "Do it even if both have the same code today. In KurenaiOS both are reds, almost equally light, so late things need a word as well." } }
      ] },
      { t: "Dark isn't light upside down", blocks: [
        { p: "With roles, a second theme is only a second set of codes. No screen has to be drawn again. But you do have to choose the codes, not just turn them round." },
        { ex: { label: "The same roles, two themes", text: "Dark: words on the accent\n#150A0A on #EA6972 is 6.26 : 1\nLight: words on the accent\n#FDFCFA on #B8323F is 5.74 : 1\n\nDark: quiet text on a card\n#83868E on #14161A is 4.97 : 1\nLight: quiet text on a card\n#6A635C on #FDFCFA is 5.77 : 1", note: "KurenaiOS's own codes. Look at the button: its fill got lighter for the dark theme, so its words changed from near-white to near-black." } },
        { list: ["The accent needs its own version for the dark: lighter, as in Design 4.", "Then check the words ON it again. White may not pass any more.", "The page isn't pure black, and the text isn't pure white. Both are one step softer.", "In both themes, a card is a little lighter than the page behind it."] },
        { pair: { before: "The light theme's button, #B8323F, on a dark card: 3.08 : 1.", after: "The dark theme's button, #EA6972, on the same card: 5.83 : 1.", why: "The first just passes as a shape and looks sunken. The second leads again, which is a primary button's job." } }
      ] },
      { t: "Build a part once", blocks: [
        { p: "A component is a finished part that you use again and again: a button, a card, a search box. It is made only of tokens." },
        { ex: { label: "A recipe for a button", text: "Height 48, corners 24\nSpace at each side of the words: 16\nWords: 16, bold, in the middle\n\nPrimary: filled with the accent\nSecondary: an outline, words in the text colour\nQuiet: no fill, no outline, words in the quiet colour", note: "One recipe, three versions. Designers call the versions variants. Everything above the gap is the same for all of them." } },
        { p: "In Figma you can turn a part into a main component. Its copies, called instances, follow it when it changes. In Canva, group the part and copy it, and go back to the first one when you want to change it." },
        { p: "How few can you manage with? For the Lending Shed: a button, a card, a search box and a line of quiet text." },
        { pair: { before: "A new kind of card, because this loan is late.", after: "The same card, with \"Late\" in front of its date, in the alarm colour.", why: "Whoever learned the first card already knows how to read this one. Only what is different looks different." } },
        { callout: { t: "Same look, same behaviour", body: "The promise works both ways. If two things look alike, people expect them to do the same. So a label mustn't look like a button." } }
      ] },
      { t: "Tidying a pile", blocks: [
        { p: "Most of the time you don't start with a system. You start with a screen that already exists, and you find the system hiding in it." },
        { steps: ["List every number and colour on the screen, with where it is used.", "Put them in families: corners, gaps, text sizes, heights, colours.", "In each family, find the ones that do the same job.", "Give each job ONE value from your short list.", "Replace them all, and look at the whole screen again."] },
        { ex: { label: "The corners of one screen", text: "Before: 10, 14 and 18 on three cards. 6, 23 and 12 on three buttons.\n\nAfter: every card 16, every button 24.", note: "Six numbers were doing two jobs. The list got shorter and no decision got lost." } },
        { p: "Don't simply round each number to the nearest one. 14 rounds to 16 and 10 rounds to 8, and then two cards that do the same job still don't match. Ask about the job first, then choose the number." },
        { callout: { t: "It will look calmer, not cleverer", body: "Nobody will say \"what lovely corners\". They will find the button faster, and not know why." } }
      ] },
      { t: "Material for the studies", blocks: [
        { p: "The short lists for all three studies: space 4, 8, 16, 32. Text 28, 18, 16, 14. Corners 8, 16, 24. Height of a button 48. The phone page is 390 by 844, everything starts at left 16 and is 358 wide." },
        { ex: { label: "D7.2·a · Twenty numbers", text: "The page is #F4F2EE. Your loans (28, bold) at top 56, 40 high. Under it, three white cards, each 160 high. The first is at top 112.\n\nIn each card: a bold title, a quiet line straight under it, and an outlined button (150 wide, words 16) at the bottom left. \"Inside\" is the empty space round all of that.\n\nStep ladder, due back tomorrow\ncorners 10, inside 15, title 17, line 13, button 43 high with corners 6\nGap under it: 14\n\nHand drill, due back in 9 days\ncorners 14, inside 18, title 19, line 15, button 46 high with corners 23\nGap under it: 19\n\nWheelbarrow, due back on Sunday\ncorners 18, inside 13, title 18, line 14, button 50 high with corners 12\n\nEvery button says: Keep it longer. Build it like this once, copy the page, and tidy the copy.", note: "Six numbers in each card and two gaps: twenty. When you have finished, there should be seven different decisions." } },
        { ex: { label: "D7.2·b · The same screen at night", text: "Take your tidy screen from study a. Add one filled button, 32 under the last card, 358 wide and 48 high: Borrow something else. Copy the whole page and put the copy beside it.\n\nThe light page: page #F4F2EE, card #FFFFFF, text #1F1F1F, quiet text #595959, outline #767676, accent #1F4E5F, words on the accent #FFFFFF.\n\nThe dark page, five roles done for you: page #141617, card #1E2224, text #EDEDED, quiet text #A9B0B3, outline #7A8286.\n\nChoose the last two, the accent and the words on it:\nAccents, on the dark page\n#1F4E5F on #141617 is 2.0 : 1\n#4F9DB3 on #141617 is 5.88 : 1\n#7FC4D6 on #141617 is 9.31 : 1\nWords on them\n#FFFFFF on #1F4E5F is 9.08 : 1\n#FFFFFF on #4F9DB3 is 3.09 : 1\n#FFFFFF on #7FC4D6 is 1.95 : 1\nThe other choice for the words is near-black, #141617. That is the page's own colour, so its numbers are the ones in the first list.", note: "The filled button needs 3 : 1 against the page for its shape, and 4.5 : 1 for its words." } },
        { ex: { label: "D7.2·c · One card, three places", text: "One card, built once: 358 wide, 160 high, corners 16, inside 16. It has three slots: a title (18, bold), a quiet line (14) and an outlined button (48 high, corners 24).\n\nUse it three times on one page, at tops 56, 248 and 440, for the same step ladder:\n1. In your own list. It is with you, and it goes back tomorrow.\n2. In a search. It is at the shed, on shelf 3, and you can take it.\n3. In a search. A neighbour has it until Friday, and you can wait for it.\n\nWrite the words for the three slots, three times. A title and a quiet line are one line each. A button has four words at the most.", note: "If you want to change the card for one of them, change the words instead." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "A usual first go at \"Twenty numbers\". It passes this unit's check." },
        { beginner: { text: "Cards: corners 16, inside 16.\nTitles 18, quiet lines 14.\nButtons 48 high, corners 8.\nGaps between the cards: 32.\nI wrote the seven numbers beside the page.\nThe cards look a bit far apart.", note: "Three cards of the same kind would sit better 16 apart, and square buttons look stiff in round cards. But every number is from the lists, and the three cards match in all six ways: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["Decide once, name it, use it everywhere.", "Token: a name and a value. Space, text, corners, heights, colours.", "Ask \"what is its job?\", then take the number.", "Adding a step is the last thing you try.", "Colour roles: page, card, text, quiet, accent, words on the accent, alarm.", "Alarm and accent are two roles.", "A second theme is a second set of codes, chosen and checked.", "Component: one recipe, a few variants.", "Different job, different look. Same job, same look."] }
      ] }
    ],
    flashcards: [
      ["What is a design system?", "A set of decisions made once, written down and used on every screen."],
      ["In a design system, what is a token?", "A decision with a name and a value. Screens use the name, and the value is written in one place."],
      ["What is a colour role?", "A colour named by its job, such as card or accent, not by its hue."],
      ["Why should \"late\" and the accent be two separate roles, even if both are red today?", "If the accent changes, late would change with it and stop meaning late."],
      ["You use a light theme's accent on a dark page. What usually has to change?", "It has to get lighter. Then check the words on it again, because white may not pass any more."],
      ["What is a component?", "A finished part, such as a button or a card, that is built once and used again and again."],
      ["What is a variant of a component?", "A version of the same part for another case, such as a primary and a secondary button."],
      ["A gap from your short list feels wrong. What do you try before you add a new number?", "The next step up or down, and then changing the thing itself. Ask what job the gap does."],
      ["When you tidy a messy screen, why not round every number to the nearest one on your list?", "Two things with the same job may round to different numbers. Group them by job first."]
    ]
  };
  CR.lesson({ id: "D7.2", unit: "D7", title: "A system, not a pile", min: 50, skill: "a few decisions, named and used again everywhere",
    studies: [
      { id: "a", t: "Twenty numbers", min: 18, tool: "outside",
        give: "A list of three loans whose cards were made on three different days, with all twenty numbers and the short lists on the notes page \"Material for the studies\"", vary: "Only the NUMBERS, in " + FREE + ": give each job one value from the short lists, the same on all three cards. Write your seven numbers beside the page, save before and after in one picture and add it here" },
      { id: "b", t: "The same screen at night", min: 14, tool: "outside",
        give: "Your tidy screen, the codes for its light theme and most of the codes for its dark one, on the notes page \"Material for the studies\"", vary: "Only the colour CODES, in " + FREE + ". You choose two of them, the accent and the words on it, and every size stays as it is. Save light and dark side by side in one picture and add it here" },
      { id: "c", t: "One card, three places", min: 12, tool: "outside",
        give: "One finished card with three slots, and three situations for the same ladder, on the notes page \"Material for the studies\"", vary: "Only the WORDS in the slots, in " + FREE + ". The card itself is the same all three times. Save the page as a picture and add it here" }
    ],
    check: { skill: "Few decisions, used the same way everywhere", rows: ["Does every size, gap, corner and colour come from the short lists you were given or wrote down?", "Do things with the same job look the same each time?"],
      good: "Your choices may not be the best ones on the lists, and the screen may look stiff. That is fine. Pass if you could name every number and colour, and the same kind of part never appears in two styles by accident. Ignore whether the look is exciting, and what happens with very long words or an empty list: that is the next lesson.",
      ignore: IGNORE } });

  CR.spine();
})();
