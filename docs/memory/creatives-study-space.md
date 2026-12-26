---
name: creatives-study-space
description: "Creatives (roadmap 5.7 item 3) build state — branch feat/creatives, Platform 1 begun 2026-10-29, invariants 154–156, smoke108"
metadata:
  node_type: memory
  type: project
  originSessionId: eea9cc91-8a22-4666-af78-27b9cc4e2f98
  modified: 2026-10-29T16:13:55.072Z
---

Creatives implementation began 2026-10-29 on branch `feat/creatives` (from main 70def76). Design handoff: `~/Downloads/design_handoff_kurenaios_creatives` (turn 31, frames 31a–31t; served by launch.json "design-handoff-creatives", port 8133).

Built in the first session: Moegi hue `--cr` in every theme (themes where Code took the green-yellow slot give Moegi the sky 224), subject id `creatives`, `KOS.creatives` model, `kurenai-os-creatives` IDB, desk, lesson on topic page, check page, Practice Log, Portfolio, project, add, settings, Writing Desk, Writing units W1–W3 (3 lessons each), Assistant read tools, smoke108.

**Why:** the plan's draft invariants 142–144 collided with Routines (142–149) and Files (150–153), so Creatives took 154–156.

Done since: Design drills + D1–D2 (e78cc24), the reference generator (ca771e4), the critique dialog and the Goals/Reports joins (30 October).

Platform 1 finished in code 2026-10-30: phone desk (31s), opt-in "Made this month" strip, art manifest (art-source/creatives/manifest.json, 48 pictures, sheet prototypes/creatives-space/art.html; ids go into KOS_CR.ART once imported).

Art units 1–3 built 2026-10-30 on the new sketchbook (js/modules/crsketch.js, Momentum via inkPad.mount({momentum})); All 48 pictures imported (the 12 redos landed 2026-10-30, 3a777c4).

RELEASED 2026-12-22 as `kos-mind-2`: Writing 4-8 and Design 3-4 (21 lessons), each unit registering itself from its own lazy file; notes draw a chip for every colour code.

**How to apply:** for new pictures: review, import with `python3 -I prototypes/japanese-space/art_import.py art-source/creatives assets/creatives/img` (move report.json out of assets), add ids to KOS_CR.ART. Next build: Art 4–5, Editing or Design 5+. Ask before a production deploy ([[act-without-asking]]); never SVG stand-ins ([[user-made-assets]]).

DECIDED 2026-12-23: Editing's lessons teach DaVinci Resolve for iPad only (free version); verify its current free-tier pages and menus before writing. Not to be built until the user picks it.

RELEASED 2026-12-24 (kos-practice-1): Writing 9 and Design 5–8, so Writing and Graphic design are complete (60 lessons). Left: Art 4–13 (≈15 Gemini pictures a unit) and Editing.

Art 4 Value and Art 5 Colour basics WRITTEN 2026-12-25 on feat/art-a4-a5 (stacked on feat/ja-f3-f6), NOT merged or deployed: Construction is complete once its 30 pictures are made (batches 6–11; the one list is docs/assets-to-make.md). Value is hatched in the sketchbook on light paper (a study's `light`); colour studies are done in ibisPaint X (free). A missing picture keeps its place ("Picture to come", KOS.crArtWait).

ART 4–5 PICTURES IN 2026-12-25 (feat/art-a4-a5): all 30 imported. Gemini draws the look well but not exact geometry or exact colour: the shadow construction, the hatching density, the one-slider colour rows and a few drawn lines were corrected by program (docs/assets-to-make.md §2). **How to apply:** measure teaching pictures (lines through corners, sampled colours) before importing; fix those locally instead of asking for another prompt.

BUILT 2026-12-25 on `feat/creative-spaces` (from feat/art-a4-a5), RELEASED 2026-12-26 (kos-spaces-1) with Art 4–5: the user found one desk "far too cramped", so Creatives is now THREE SPACES behind a switch, Art, Graphic design and Writing, each with its own desk, colour (Art peach pink, Design spring green, Writing eggshell), Path, days, Practice Log and Portfolio (invariant 156a, smoke271). New pages: Art's Sketchbook, Design's Toolkit, Writing's Prompts. EDITING HAS NO DESK, PAGE OR PILL until it has content (the user's instruction). Waiting: three desk pictures, `app.hero.desk.art|design|write` in art-source/app/manifest.json; when they arrive, point DESK in js/core/art.js at them.
