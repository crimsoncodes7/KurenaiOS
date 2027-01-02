Continue the approved KurenaiOS design in this project. The newest approved frames are the style to follow: Home (Desk and Screens), Review and its finished dialog (61), the subject desks (66), the topic page (67) and Files (68). Older frames are out of date where they differ. The GitHub repository is linked: the app on `main` is the source of truth for what exists, and docs/invariants/ for its rules. Where this prompt asks for something different from a rule there, this prompt wins. I have attached screenshots of the live pages with sample data.

HOW TO WORK. First draw ONLY the frame marked "versions A and B", in two clearly different versions, on the Mac. Say in one line each what is different. Then stop and ask me which to continue. After I choose, draw the other frames in that version.

SIZES. Mac 1470 × 832, iPad landscape 1180 × 820, iPad portrait 820 × 1180, iPhone 402 × 874. Every frame is drawn at Mac and iPhone; frames marked (all sizes) at all four. Draw the main frame again in Dawn. The layout may change only at 1240, 1080, 860, 700 and 560 px wide, and the phone layout starts at 700.

KEEP THE LOOK. Use the tokens in css/tokens.css and css/themes.css: no new colours. The page's painting stays visible behind glass panels (the Governor's glass: ground 74%, 10 px blur, gold hairline, radius 22; Dawn has its own). Long reading sits on 88% or more. The painted card is the shared object for "the next thing". Onest for the interface, JetBrains Mono for figures and dates, Newsreader italic for the quiet voice, Shippori Mincho for kanji.

THE TOP BAR IS BUILT AND FIXED. Draw it exactly as in the screenshots. There is no left rail. At the top of a page the section's tabs are the row below the bar. Once scrolled, one 60 px bar holds the tabs on the left and the section menu on the right. An upright iPad names only the current page, and the iPhone keeps its bottom tabs.

TEXT SIZES. Only these: 12 small label · 14 detail · 16 row title, body and input · 18 card title · 22 section title · 28 page title · 40 one big number. Nothing below 12. At most a quarter of the words on a page may be 12.

RULES FOR EVERY PAGE
1. One crimson button at most, and none when there is nothing to start. Subject actions take the subject's colour. The rest is a quiet button, a link or a menu.
2. Say a fact once.
3. No dead space and no card inside a card. Cards in a row start and end together because their contents fill them. One column never stretches the others: the long one scrolls inside itself or folds. A side column is never taller than the main card beside it.
4. Nothing cut or overlapping. Row titles may take two lines. Draw the long titles I give you.
5. Few words. A label, not a sentence. Nothing that explains how the app works.
6. Touch targets are at least 44 px on iPad and iPhone. Nothing is available only on hover. Colour never carries a meaning alone.
7. Text on a painting sits on glass or on a fade that covers only the words.
8. Show zero only when zero is the answer. Hide filters, charts and figures until there is something in them.
9. "Start focus" belongs at the right-hand end of the tab row, never inside a hero.
10. Empty, busy, finished and first-day are designed states. An empty page is never one strip above a blank screen.
11. A menu never holds one thing, and never appears while its items would fit in the row.
12. Every finished session ends in the finished dialog (61h). Every form follows 65f: label above the field, choices of five or fewer as chips, buttons always in view. If 65 is not drawn yet, follow those words.
13. No mascot, slogan, badge, new streak, reward or currency.

WHEN YOU FINISH, list beside the frames: every control in "MUST SURVIVE" and where it went; anything you removed; and any shared part you changed.
