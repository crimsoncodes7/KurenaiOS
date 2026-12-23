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
        { callout: { t: "The main action isn't always a button", body: "On KurenaiOS's Reminders page it is a wide box at the top that says \"Add a reminder…\". On a list of messages, the messages come first." } }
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
        { ex: { label: "KurenaiOS, on a computer", text: "The title of a page: 32\nThe heading of a section: 17\nThe title of a card: 15\nOrdinary text: 13.5\nSmall details: 12", note: "From 17 down, each step is 2 pixels or less. Size alone couldn't tell you which is which." } },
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
        { pair: { before: "\"Are you sure?\" with | Yes | and | No |", after: "\"Delete this loan?\" with | Keep it | and | Delete it |", why: "People press Yes without reading. In the second, each button says what it does even if the question is skipped." } },
        { callout: { t: "Can it be undone instead?", body: "If the app can put things back, let people delete straight away and offer an Undo. That is kinder than asking every time." } }
      ] },
      { t: "Material for the studies", blocks: [
        { p: "All three studies use one phone page, 390 wide and 844 high, white. Everything starts at left 16 and is 358 wide. Leave the top 56 empty: the phone puts its clock there." },
        { p: "Judge it with the zoom at 100%. One check first: type a capital L at size 100, in a plain typeface, and draw a box 70 high beside it. They should nearly match. If the letter is about a third taller than the box, your app counts text in points: multiply every text size here by 0.75." },
        { ex: { label: "D7.1·a · Eight lines, four voices", text: "The step ladder's screen. Start with every line at size 16, regular, #1F1F1F:\n1. Back to my loans: top 56, 24 high\n2. Step ladder: top 88, 40 high\n3. Due back tomorrow: top 132, 28 high\n4. Nobody is waiting for it: top 164, 24 high\nA picture, a flat box, #D9D9D9: top 204, 180 high\n5. How to carry it: top 404, 28 high\n6. Fold it flat first. It weighs nine kilos, so take a friend: top 436, 48 high\n7. Shelf 3, by the window: top 500, 24 high\n8. The shed is open on Saturdays, 10 to 12: top 528, 24 high\n\nUnder them, three finished buttons, 358 wide and 48 high, their words centred, size 16:\nKeep it another week: top 612, filled #1F4E5F, white bold words\nReturn it today: top 668, white with a thin outline, #767676\nReport damage: top 724, only the words, #595959\n\nGive each line ONE of these styles:\nTitle: 28, bold, #1F1F1F\nHeading: 18, bold, #1F1F1F\nBody: 16, #1F1F1F\nQuiet: 14, #595959", note: "You don't have to share the styles out evenly. One of them should be used once." } },
        { ex: { label: "D7.1·b · Five equal buttons", text: "The same screen, with a different job: someone comes here because the ladder has BROKEN.\n\nStep ladder (28, bold): top 56, 40 high\nDue back tomorrow (18, bold): top 100, 28 high\nThe picture box: top 148, 180 high\n\nFive buttons, all 358 wide and 48 high, their words in the middle, size 16. Start with all five outlined:\nKeep it another week: top 352\nReport damage: top 408\nReturn it today: top 464\nAsk the shed a question: top 520\nBack to my loans: top 576\n\nGive each button ONE voice:\nPrimary: filled #1F4E5F, white bold words.\n#FFFFFF on #1F4E5F is 9.08 : 1\nSecondary: white, a thin outline #767676, words #1F1F1F.\n#767676 on #FFFFFF is 4.54 : 1\nQuiet: no fill and no outline, words #595959.\n#595959 on #FFFFFF is 7.0 : 1", note: "Only the voices change. The words, the places and the order stay, even if you would like to move them." } },
        { ex: { label: "D7.1·c · The right way down", text: "The list of loans. Its job: someone comes here to see what has to go back, and when.\n\nSeven finished blocks. Build them once, then only move them:\nThe shed has a new wheelbarrow. Come and try it (14, #595959): 24 high\nBorrow something else (a filled button, #1F4E5F, white bold words, 16): 48 high\nHand drill (18, bold), Due back in 9 days (16), on a card, #F3F3F3: 80 high\nYour loans (28, bold): 40 high\nOpen on Saturdays, 10 to 12 (14, #595959): 24 high\nStep ladder (18, bold), Due back tomorrow (16), on a card, #F3F3F3: 80 high\nFind a tool (16, #595959, in a box with a thin outline, #767676): 48 high\n\nThe first block goes at top 56. Leave 16 under every block. The seven blocks and their six gaps take 440, so they end at 496. Below them, write your one line: why the second block is second.", note: "They are listed in no order at all. Any order you can give a reason for is allowed." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "A usual first go at \"The right way down\". It passes this unit's check." },
        { beginner: { text: "Your loans, big, at the top.\nHand drill, due back in 9 days.\nStep ladder, due back tomorrow.\n█ Borrow something else █\nFind a tool.\nOpen on Saturdays.\nThe new wheelbarrow.\nEverything has the same gap, so it looks like one long list.", note: "The ladder has to go back first, so its card should come first. But you can see at once that this is the list of your loans, the loans lead, and only one button is filled: a pass for this unit." } }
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
  CR.lesson({ id: "D7.1", unit: "D7", title: "One screen, one main action", min: 50, skill: "a screen that shows what it is for, with one action that leads",
    studies: [
      { id: "a", t: "Eight lines, four voices", min: 16, tool: "outside",
        give: "A phone screen for a borrowed ladder, laid out, with its buttons finished and all its words the same size. The numbers are on the notes page \"Material for the studies\"", vary: "Only the STYLE of the eight lines, in " + FREE + ": title, heading, body or quiet. Save the page as a picture and add it here" },
      { id: "b", t: "Five equal buttons", min: 12, tool: "outside",
        give: "The ladder's screen again, for somebody whose ladder has broken, with five buttons that all look the same. It is on the notes page \"Material for the studies\"", vary: "Only the VOICE of each button, in " + FREE + ": primary, secondary or quiet, with one primary. Save the page as a picture and add it here" },
      { id: "c", t: "The right way down", min: 14, tool: "outside",
        give: "Seven finished blocks for the list of your loans, in a muddle, with their sizes on the notes page \"Material for the studies\"", vary: "Only the ORDER from top to bottom, in " + FREE + ". The gaps stay at 16. Write one line under them: why the second block is second. Save the page as a picture and add it here" }
    ],
    check: { skill: "The screen's job is clear and one action leads", rows: ["In about five seconds, could a stranger say what this screen is for?", "Does the right thing for that job clearly lead: one action, or, on a list, the list itself?"],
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
        { p: "Here is a confession from the case study. KurenaiOS's list of spaces has grown to more than 25 steps between 2 and 64." },
        { p: "It has 8, 9, 10, 11 and 12. Nobody can see which of those a gap is. And five of the steps (8, 10, 12, 6 and 4) do more than half of all the work." },
        { p: "A list grows like that one special case at a time. So make adding hard:" },
        { steps: ["Something doesn't fit. Try the next step up and the next step down first.", "Still wrong? Change the thing: a shorter label, a smaller picture.", "Still wrong, and in two different places? Now add a step, and write its job beside it."] },
        { pair: { before: "\"16 is a bit tight here, so I'll use 19.\"", after: "\"16 is a bit tight here. Is it between two groups? Then it's 32.\"", why: "The feeling that something is wrong is usually right. It is telling you about the job, not about three pixels." } }
      ] },
      { t: "Colours are named by their job", blocks: [
        { p: "Design 4 gave each colour a job. A system goes one step further and calls the colour BY its job. Such a name is a colour role." },
        { ex: { label: "KurenaiOS's main roles, in its dark theme", text: "Page #0D0E12\nCard #14161A\nText #EDEEF2\nQuiet text #83868E\nAccent #EA6972, for the main button\nWords on the accent #150A0A", note: "The button's rule doesn't hold a code. It says: use the accent. The code itself is written down once, with the role." } },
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
        { ex: { label: "The gaps on one poster", text: "Before: 5, 7 and 9 inside three groups. 14, 20 and 26 between the groups.\n\nAfter: 8 inside every group, 32 between all of them.", note: "Six numbers were doing two jobs. The list got shorter and no decision got lost." } },
        { p: "Don't simply round each number to the nearest one. 20 rounds to 16 and 26 rounds to 32, and then two gaps that do the same job still don't match. Ask about the job first, then choose the number." },
        { callout: { t: "It will look calmer, not cleverer", body: "Nobody will say \"what lovely corners\". They will find the button faster, and not know why." } }
      ] },
      { t: "Material for the studies", blocks: [
        { p: "The short lists for all three studies: space 4, 8, 16, 32. Text 28, 18, 16, 14. Corners 8, 16, 24. Height of a button 48. The phone page is 390 by 844, everything starts at left 16 and is 358 wide. When a study wants two pages in one picture, put them side by side and take a screenshot of both." },
        { ex: { label: "D7.2·a · Twenty numbers", text: "The page is #F4F2EE, the text #1F1F1F, quiet lines #595959 and outlines #767676. Your loans (28, bold) at top 56, 40 high. Under it, three white cards, each 160 high. The first is at top 112.\n\nIn each card: a bold title, a quiet line straight under it, and an outlined button (150 wide, words 16) at the bottom left. \"Inside\" is the empty space round all of that.\n\nStep ladder, due back tomorrow\ncorners 10, inside 15, title 17, line 13, button 43 high with corners 6\nGap under it: 14\n\nHand drill, due back in 9 days\ncorners 14, inside 18, title 19, line 15, button 46 high with corners 23\nGap under it: 19\n\nWheelbarrow, due back on Sunday\ncorners 18, inside 13, title 18, line 14, button 50 high with corners 12\n\nEvery button says: Keep it longer. Build it like this once, copy the page, and tidy the copy.", note: "Six numbers in each card and two gaps: twenty. When you have finished, there should be seven different decisions." } },
        { ex: { label: "D7.2·b · The same screen at night", text: "Take your tidy screen from study a. Add one filled button, 32 under the last card, 358 wide and 48 high: Borrow something else. Copy the whole page and put the copy beside it.\n\nThe light page: page #F4F2EE, card #FFFFFF, text #1F1F1F, quiet text #595959, outline #767676, accent #1F4E5F, words on the accent #FFFFFF.\n\nThe dark page, five roles done for you: page #141617, card #1E2224, text #EDEDED, quiet text #A9B0B3, outline #7A8286.\n\nChoose the last two, the accent and the words on it:\nAccents, on the dark page\n#1F4E5F on #141617 is 2.0 : 1\n#4F9DB3 on #141617 is 5.88 : 1\n#7FC4D6 on #141617 is 9.31 : 1\nWords on them\n#FFFFFF on #1F4E5F is 9.08 : 1\n#FFFFFF on #4F9DB3 is 3.09 : 1\n#FFFFFF on #7FC4D6 is 1.95 : 1\nThe other choice for the words is near-black, #141617. That is the page's own colour, so its numbers are the ones in the first list.", note: "The filled button needs 3 : 1 against the page for its shape, and 4.5 : 1 for its words." } },
        { ex: { label: "D7.2·c · One card, three places", text: "One card, built once: 358 wide, 160 high, corners 16, inside 16. It has three slots: a title (18, bold), a quiet line (14) straight under it, and an outlined button (200 wide, 48 high, corners 24, words 16) at the bottom left. The colours are the light page's, from study b.\n\nUse it three times on one page, at tops 56, 248 and 440, for the same step ladder:\n1. In your own list. It is with you, and it goes back tomorrow.\n2. In a search. It is at the shed, on shelf 3, and you can take it.\n3. In a search. A neighbour has it until Friday, and you can wait for it.\n\nWrite the words for the three slots, three times. A title and a quiet line are one line each. A button has four words at the most.", note: "If you want to change the card for one of them, change the words instead." } }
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
  CR.lesson({ id: "D7.2", unit: "D7", title: "A system, not a pile", min: 55, skill: "a few decisions, named and used again everywhere",
    studies: [
      { id: "a", t: "Twenty numbers", min: 20, tool: "outside",
        give: "A list of three loans whose cards were made on three different days, with all twenty numbers and the short lists on the notes page \"Material for the studies\"", vary: "Only the NUMBERS, in " + FREE + ": give each job one value from the short lists, the same on all three cards. Write your seven numbers beside the page, save before and after in one picture and add it here" },
      { id: "b", t: "The same screen at night", min: 14, tool: "outside",
        give: "Your tidy screen, the codes for its light theme and most of the codes for its dark one, on the notes page \"Material for the studies\"", vary: "Only the colour CODES, in " + FREE + ". You choose two of them, the accent and the words on it, and every size stays as it is. Save light and dark side by side in one picture and add it here" },
      { id: "c", t: "One card, three places", min: 12, tool: "outside",
        give: "One finished card with three slots, and three situations for the same ladder, on the notes page \"Material for the studies\"", vary: "Only the WORDS in the slots, in " + FREE + ". The card itself is the same all three times. Save the page as a picture and add it here" }
    ],
    check: { skill: "Few decisions, used the same way everywhere", rows: ["Does every text size, gap, corner, button height and colour come from the short lists you were given or wrote down?", "Do things with the same job look the same each time?"],
      good: "Your choices may not be the best ones on the lists, and the screen may look stiff. That is fine. Pass if you could name every number and colour, and the same kind of part never appears in two styles by accident. Ignore whether the look is exciting, and what happens with very long words or an empty list: that is the next lesson.",
      ignore: IGNORE } });

  /* ================= D7.3 · Every state ================= */
  C["creatives:D7.3"] = {
    pages: [
      { t: "The screens nobody draws", blocks: [
        { p: "You have drawn a list with three neat loans in it. That is a good day. Real lists have other days:" },
        { list: ["Empty: there is nothing in it yet.", "Loading: it is still on its way.", "Broken: something went wrong.", "Too much: forty loans, or one with a very long name."] },
        { p: "These are called states: the same screen at different moments. If you don't design them, the app shows something anyway, and it is usually a blank page." },
        { pair: { before: "\"The design is finished: here is the list with three loans.\"", after: "\"Here is the list, and here is what it looks like empty, loading and broken.\"", why: "A new member sees the empty one FIRST. For them, it is the app." } },
        { p: "The job sentence from lesson 1 still leads. Somebody came to see what has to go back. Each state has to answer them as well as it can." },
        { callout: { t: "This lesson's skill", body: "On any day, it is clear what is going on and what to do next, and nothing gets cut off by accident." } }
      ] },
      { t: "Empty", blocks: [
        { p: "An empty screen has three things to say: what goes here, why there is nothing yet, and how to begin." },
        { ex: { label: "The list of loans, empty", text: "Your loans\n\nNothing borrowed yet\nTools you borrow show up here, with the day they go back.\n█ Find a tool █", note: "A short title, one line and the main action. No sad face, and no \"Oops\"." } },
        { p: "But there are three kinds of empty, and they need different words. These three are from KurenaiOS:" },
        { ex: { label: "Three kinds of empty", text: "Never used\n\"Add your first exam\"\n\nNothing found\n\"Nothing matches these filters\", with a button: Clear filters\n\nAll done\n\"Nothing due right now. Reviews come back on their own schedule.\"", note: "The first invites you, the second helps you out, and the third tells you that you may stop. \"No data\" would fit all three, and help nobody." } },
        { callout: { t: "Keep it small", body: "On KurenaiOS's Home, an empty part stays compact. A giant picture where a list should be pushes everything else away." } }
      ] },
      { t: "Loading", blocks: [
        { p: "Waiting is easier when you know that something is happening. How much to show depends on how long it takes:" },
        { list: ["Under 1 second: nothing special. A flash of \"Loading\" only distracts.", "1 to 10 seconds: show that it is working.", "Over 10 seconds: show how far it has got, and give people a way to stop it."] },
        { p: "Those limits come from research on how long people keep their attention on a task." },
        { ex: { label: "The list of loans, loading", text: "Your loans\n\n████████████\n████████\n\n████████████\n████████\n\nGetting your loans…", note: "The title is already real. The bars stand for pale shapes, where the cards will be and as big as the cards, so nothing jumps when they arrive." } },
        { p: "A button can load too. When you save a drawing in KurenaiOS's sketchbook, the button says \"Saving…\" and can't be pressed a second time." },
        { pair: { before: "A spinning circle in the middle of a white page.", after: "The title, pale card shapes, and \"Getting your loans…\"", why: "The first could be any app. The second tells you that you are in the right place." } }
      ] },
      { t: "Broken", blocks: [
        { p: "A good error message answers two questions: what happened, and what now?" },
        { pair: { before: "\"Error 503. Request failed.\"", after: "\"We can't reach the shed. Check your connection, then try again.\"", why: "The number is for whoever repairs the app. The person holding the phone needs a sentence and a next step." } },
        { list: ["Say it in words, near the thing that went wrong. A red outline alone isn't enough: WCAG asks for the mistake to be described in text.", "Don't blame. \"That date has already passed\", not \"You entered an invalid date\".", "Say what is safe: \"What you wrote is still here.\"", "Give one button that helps: Try again."] },
        { p: "Two from KurenaiOS: \"Couldn't rename that file. Try again.\" and \"That assessment is gone. It may have been deleted on another device.\" The first can be tried again. The second can't, so it explains instead." },
        { callout: { t: "Broken doesn't have to mean blank", body: "If the app remembers an older list, show it and say how old it is: \"From this morning, 8.10\". An old answer often beats none." } }
      ] },
      { t: "The states of one part", blocks: [
        { p: "Parts have states as well. A button or a tab may be:" },
        { list: ["Ready: its normal look.", "Pressed: it changes at once, so your finger knows.", "Selected: this is the one you are on.", "Off: it can't be pressed now.", "In focus: chosen with the keyboard's Tab key."] },
        { ex: { label: "How KurenaiOS shows three of them", text: "Selected tab: near-white behind it, with dark bold words\n#0D0E12 on #EDEEF2 is 16.64 : 1\n\nOff: the whole button at half strength\n\nIn focus: a line 2 pixels thick, 2 pixels away from the button", note: "The selected tab changes its fill AND its weight. In black and white you can still find it, as Design 4 asked." } },
        { p: "WCAG lets a button that is off have low contrast. So a pale button passes the rule, and can still puzzle everybody. Say why it is off, or leave it on and explain when it is pressed:" },
        { pair: { before: "A pale button that says \"Keep it another week\", and nothing else.", after: "The same pale button, and under it: \"Somebody is waiting for it, so it has to go back.\"", why: "People press a dead button again and again, because they think they missed." } }
      ] },
      { t: "Fingers are big", blocks: [
        { p: "A mouse points at one pixel. A fingertip covers a whole patch of the screen, and hides what is under it." },
        { list: ["WCAG, level AA: at least 24 by 24 for things you press, with a few exceptions, such as a link inside a sentence.", "WCAG, the stricter level AAA: at least 44 by 44.", "Apple, for iPhone and iPad: 44 by 44 as a general rule.", "Google, for Android: at least 48 by 48."] },
        { p: "KurenaiOS makes a button at least 32 high for a mouse. On a touch screen the same button grows to 44." },
        { p: "Drawing and target aren't the same thing. In KurenaiOS an icon is drawn 20 wide, in the middle of a round button 38 wide, or 44 on a touch screen. The drawing can be delicate. The target can't." },
        { pair: { before: "A small ✕ in the corner of a card, 16 by 16.", after: "The same ✕, 16 wide, in the middle of an empty square 44 by 44.", why: "It looks the same, and it is much easier to hit." } },
        { callout: { t: "Leave a gap too", body: "Two targets side by side need space between them. Google suggests 8 or more. Otherwise a slightly wrong tap does the wrong thing." } }
      ] },
      { t: "Words you didn't choose", blocks: [
        { p: "You design with \"Saw\". Then somebody adds \"Extension lead, 20 metres, for outdoors\". Try every part with the shortest and the longest words it could get." },
        { p: "There are three ways to cope. Choose one for each slot, and use it everywhere:" },
        { list: ["Let it run on to a second line, and let the card grow.", "Cut it at the end with … if the start is enough and the rest is one tap away.", "Move something: put the button under the words, not beside them."] },
        { ex: { label: "One name, three ways", text: "Second line:\nExtension lead, 20 metres,\nfor outdoors\n\nCut:\nExtension lead, 20 met…\n\nCut too early:\nExtension…", note: "The third could be a lead, a ladder or a pole. A cut has to leave enough to tell things apart." } },
        { p: "KurenaiOS cuts titles with … in lists where you can open the thing. Don't cut a price, a date or a warning. Those have to be read in full." },
        { callout: { t: "Never shrink the text to make it fit", body: "Then the longest name has the smallest letters, and the cards stop matching." } }
      ] },
      { t: "More screen isn't just bigger", blocks: [
        { p: "Your phone page is 390 wide. An 11-inch tablet held upright is 820. If you stretch the phone screen to fit, you get buttons as wide as a ruler and lines too long to read." },
        { p: "Use the extra width for something else:" },
        { list: ["Two columns: the list on the left, and the thing you chose on the right.", "Keep lines of text at 45 to 75 characters, as in Design 2.", "Keep the text sizes and the 48 high buttons. The tablet is held in the same hands.", "Show which item in the list is open, and not by colour alone."] },
        { ex: { label: "A choir's song book, on twelve columns", text: "On a phone, two screens\n████████████  the songs\n████████████  the words of one song\n\nOn a tablet, one\n████▁▁▁▁▁▁▁▁  the songs\n▁▁▁▁████████  the words of one song", note: "The parts are the same. The columns decide where they stand, as in Design 3." } },
        { p: "KurenaiOS does this with its menu. On an iPad it stands down the left side. Once a screen is 700 pixels wide or less, it becomes a row of tabs along the bottom." },
        { callout: { t: "One part leads on both", body: "The main action is the same on the phone and on the tablet. Only its place may change." } }
      ] },
      { t: "Material for the studies", blocks: [
        { p: "Use the short lists from lesson 2, and its light colours: page #F4F2EE, cards #FFFFFF, text #1F1F1F, quiet text #595959, outline #767676, accent #1F4E5F with #FFFFFF words on it. For alarm, #A8432F: it is 5.98 : 1 on a card and 5.35 : 1 on the page." },
        { ex: { label: "D7.3·a · Three bad days", text: "Page: 1234 wide and 844 high, #D9D9D9. On it, three phone pages side by side, each 390 by 844 in the page colour, with their left sides at 0, 422 and 844.\n\nThe search screen. The same on all three, measured from each phone page's own left side:\nFind a tool (28, bold): left 16, top 56, 40 high\nThe search box: white with a thin outline, left 16, top 112, 358 wide, 48 high. In it, the word somebody typed (16)\n\nOn a normal day, white cards come below that, from top 176, each 358 wide and 80 high.\n\nPhone 1, empty: the word is chainsaw. The shed doesn't have one. It has a hand saw and a hedge trimmer.\nPhone 2, loading: the word is ladder. The answer is on its way, and takes about four seconds.\nPhone 3, broken: the word is drill. There is no connection. The app still has yesterday evening's list, and one tool on it fits: Hand drill, on shelf 2.\n\nFill each phone from top 176 down: a few words, shapes if you need them, and a button if there is something to press.", note: "Nothing above 176 changes. Write the words first, then lay them out." } },
        { ex: { label: "D7.3·b · The longest name", text: "One phone page. Three white cards, corners 16, 358 wide, at left 16, with 16 between them. The first is at top 56.\n\nInside each card: 16 of space all round, a title (18, bold), a quiet line (14) and an outlined button, 150 wide and 48 high, that says Keep it longer. For now the cards are 80 high and the button is on the right, so the words have 160 of width.\n\nCard 1: Hand drill. Due back in 9 days\nCard 2: Cordless hedge trimmer with the long blade. Due back tomorrow, before the shed closes at 12\nCard 3: Saw. Due back today\n\nType the words in first and see what breaks. Then write ONE rule for long words. It may use a second line, a cut with …, a taller card, the button under the words, or several of these together.", note: "The rule is for all three cards, even the one that says Saw. Write it under the cards in one sentence." } },
        { ex: { label: "D7.3·c · From phone to tablet", text: "A tablet page, 820 by 1180, in the page colour. Margins 32, so there is 756 for everything. Leave the top 56 empty.\n\nThe parts, at the sizes they had on the phone:\nYour loans (28, bold), 40 high\nFind a tool, in its outlined box, 48 high\nThree white cards, 80 high, corners 16, each with a title (18, bold) and a quiet line (14):\nStep ladder: OPEN · Due back tomorrow. It also has a bar 4 wide in the accent down its left side\nHand drill: Due back in 9 days\nSaw: Due back today\n\nThe step ladder itself, from top to bottom:\nStep ladder (28, bold), 40 high\nA flat picture box, #D9D9D9, 180 high\nHow to carry it (18, bold)\nFold it flat first. It weighs nine kilos, so take a friend. Open the feet before the steps, and check that both red clips are closed before you climb. (16)\nKeep it another week, a filled button 48 high\n\nWidths that fill 756 with a gap of 32:\n250 and 474\n300 and 424\n362 and 362", note: "Text sizes, heights and words stay as they are. You choose the columns, and which part goes where. The lower part of the page may stay empty." } }
      ] },
      { t: "Expected beginner output", blocks: [
        { p: "A usual first go at \"Three bad days\". It passes this unit's check." },
        { beginner: { text: "Phone 1: \"No chainsaw in the shed. Try another word.\" Then a filled button: See all tools.\nPhone 2: three pale boxes where the cards go, and \"Looking for ladders…\"\nPhone 3: \"No connection. This is yesterday evening's list.\" Under it the hand drill's card, and an outlined button: Try again.\nThe words are in the middle on phone 1 and on the left on the other two.", note: "The three phones don't line their words up the same way, and phone 1 never mentions the hand saw. But on each phone you know what has happened and what to do, nothing is cut off, and the buttons are all 48 high: a pass for this unit." } }
      ] },
      { t: "Quick reference", blocks: [
        { list: ["Draw the bad days: empty, loading, broken, too much.", "Empty: what goes here, why not yet, how to begin.", "Loading: under 1 second nothing, then a sign, over 10 how far.", "Broken: what happened, what now. No blame.", "Selected and off need more than a colour. Off needs a reason.", "Anything you press: 44 by 44 or more.", "Try the shortest and the longest words. Wrap, cut or move.", "Never cut a date, a price or a warning.", "Tablet: a second column, not a stretched phone."] }
      ] }
    ],
    flashcards: [
      ["In screen design, what is a state?", "The same screen or part at a different moment: empty, loading, broken, selected or off."],
      ["What three things should an empty screen tell people?", "What goes here, why there is nothing yet, and how to begin."],
      ["Something takes about five seconds to load. What should the screen do?", "Show that it is working, for example with pale shapes where the content will be."],
      ["Something takes longer than ten seconds. What should the screen add?", "How far it has got, and a way to stop it."],
      ["What two questions does a good error message answer?", "What happened, and what can I do now?"],
      ["How big should a button's target be on a phone, as a safe rule?", "At least 44 by 44, even if the drawing inside it is smaller."],
      ["A button is switched off and looks pale. What should the screen also show?", "Why it is off, in words, or people will keep pressing it."],
      ["Which kinds of text should never be cut off with …?", "Anything that has to be read in full, such as a date, a price or a warning."],
      ["You move a phone screen to a tablet. What do you do with the extra width?", "Add a second column, such as the list beside the open item. Don't stretch the lines and buttons."]
    ]
  };
  CR.lesson({ id: "D7.3", unit: "D7", title: "Every state", min: 55, skill: "a screen that stays clear on its bad days, and at another size",
    studies: [
      { id: "a", t: "Three bad days", min: 18, tool: "outside",
        give: "Three phones with the top of the search screen finished, and three situations: empty, loading and broken. It is all on the notes page \"Material for the studies\"", vary: "Only the STATE: what fills each phone under the search box, in " + FREE + ". Save all three in one picture and add it here" },
      { id: "b", t: "The longest name", min: 12, tool: "outside",
        give: "A loan card that works for a short name, and three sets of words for it, one of them far too long. They are on the notes page \"Material for the studies\"", vary: "Only the RULE for long words, in " + FREE + ": a second line, a cut, the button moved, or several of these together, but the same rule on all three cards. Save the page as a picture and add it here" },
      { id: "c", t: "From phone to tablet", min: 18, tool: "outside",
        give: "Every part of two phone screens, with the size of the tablet page and three ways to split its width, on the notes page \"Material for the studies\"", vary: "Only the ARRANGEMENT, in " + FREE + ": which column each part stands in, and where. Save the page as a picture and add it here" }
    ],
    check: { skill: "Clear on every day, at every size", rows: ["In everything you made, is it clear what is going on and what you can do next?", "Does everything fit: no words lost by accident, and everything you press at least 44 by 44?"],
      good: "Your messages may be a bit long, and one screen may have a hole in it. That is fine. Pass if somebody who has never seen the app would know what has happened, could read every date, and could hit every button with a thumb. Ignore how things would move from one state to the next, and whether the pictures are nice.",
      ignore: IGNORE } });

  CR.unit("D7", { project: { t: "One screen, redesigned", after: "D7.3",
    brief: "Choose one screen of an app you use, or one page of KurenaiOS, and design it again in " + FREE + ", as a still picture. Give it one job, one main action and a small system of its own. Make it for a phone, 390 by 844, and for a tablet, 820 by 1180, and show it on a bad day too. It is practice, so use made-up words instead of anybody's real messages or names, and don't redraw the app's logo.",
    milestones: ["The screen as it is now, with any real names covered: its job in one sentence, and three things that get in the way", "The phone page in greys: the right order, and one filled button", "Your system in a box: the short lists, and the colours with their contrasts. Then the page made from it", "The tablet page, and two bad days for the phone: empty or loading, and broken"] } });

  CR.spine();
})();
