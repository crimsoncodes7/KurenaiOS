---
name: mind-study-space
description: "Mind (psychology & philosophy) study space — roadmap 5.9; platform + unit F1 RELEASED 2026-10-29 (sw kos-mind-1, cc2bc15); next F2"
metadata:
  node_type: memory
  type: project
  originSessionId: 5950712e-1a62-44b6-8d1c-a89849b234a3
  modified: 2026-10-24T12:50:02.969Z
---

Mind is roadmap 5.9, docs/mind-plan.md revision 2, approved 24 October 2026 (decisions A–J, invariants 137–141). The plan docs were on `feat/mind-plan`; design prompt 16 produced turn 32.

Key choices made by the user:
- the name is "Mind" everywhere, with Psychology and Philosophy as headers inside it;
- 15 minutes a day, ADDED to the other spaces and done on a phone on the bus, so the phone is first-class here (unlike Creatives);
- ONE written prompt per lesson: an explain-back or a position, chosen by the lesson's kind, with bullets welcome;
- authored Socratic trees in the VN scene UI by default, with Ask Kurenai on request;
- the goal is curiosity, thinking and feeding their own VN/story writing, not a university degree.

Design turn 32 was received on 24 October 2026 at /Users/fj/Downloads/design_handoff_kurenaios_mind/ (frames 32a–32ac). The hue is Fuji, oklch 302. The frame notes are the spec. Its sample figures (Loftus & Palmer, serial position, Axelrod) must be checked by program. It is recorded in plan §18.

The second character is Ren (proposed, plan §19); the art prompts are in docs/mind-art.md and the images go to art-source/mind/inbox/. A free-plan ElevenLabs API key refuses ALL library voices (402 paid_plan_required, even ones saved to the account), but the 21 premade voices work and take no slot. For Ren, George (British) is recommended. Kurenai's existing cue voice is unrecorded.

Kurenai is being REDESIGNED (24 October 2026, plan §19.1): simplified to match the cast, in a new `cast` style (Ren's base pose and Akari's sprite are the style references). It knocks on to the Assistant's state images, the Live2D master (restart) and the style anchor. None of that is done yet. ALL 31 Mind art images were made by 24 October 2026 (the 15 F1 needs are imported to assets/mind/img). mind.card.beauvoir came from ChatGPT because Gemini refused it, so the credits must name both.

BUILD (started 2026-10-28, continued 2026-10-29): branch `feat/mind` in the worktree /Users/fj/Developer/KurenaiOS-mind, branched from main at 70def76. Platform + unit F1 RELEASED 2026-10-29 as sw kos-mind-1 (https://2f7e2aa8.kurenai-os.pages.dev, main fast-forwarded to cc2bc15). Smokes 109–111 (feat/integrations also uses 109: renumber when it merges); kos_mind migration applied. Lessons count by the shared four-check Completed status; finishing (read + check) pays and moves on. Edit on a Mind lesson adds the user's own notes as a last "Your notes" page.

The user's standing direction for the build (2026-10-29): don't match the Claude Design frames 1:1 where they don't fit the app, because Claude Design doesn't see every area. Example: the desk uses the shared mastery ring like every other subject, not the design's ladder ring. Also Mind has NO streak of its own (decision C).

RELEASED 2026-12-22 as `kos-mind-2` (main 193ed111, tagged, https://38090139.kurenai-os.pages.dev): F1's 16 concepts all reach four rungs, F2 (7 lessons) with the Bayes box, smokes 257-259. The user decided both checkpoint rules: a synthesis needs 20 words of its own (filler not counted), and a same-day retake never counts for Apply. Next: Y1.

**Why:** the user wants low friction and story-writing links.

**How to apply:** keep sittings short and phone-friendly, and never ask for two writing tasks in one lesson. Related: [[japanese-study-space]], [[user-made-assets]].

BUILT 2026-12-23 on `feat/f201-and-mind-y1` (not merged or released; needs the user's yes): Y1 Learning and memory, U1 (Y1.1–Y1.9) and U2 (Y1.10–Y1.16), 29 concepts, three memory labs (`#/mind/memory`), smokes 262–263. Next after it: P1.

Y1 RELEASED 2026-12-23 (kos-companions-1). P1 and X3 are on the backlog by the user's choice.

P1 Ethics RELEASED 2026-12-24 (kos-ethics-1): 24 lessons, 36 concepts, three checkpoints, all independently checked. X3 Happiness RELEASED the same day (kos-happiness-1), six lessons, independently checked. The agreed first paths (F, Y1, P1, X3) are complete: ask the user which unit is next (the plan suggests Y3.U2).
