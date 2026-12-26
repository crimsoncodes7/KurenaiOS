---
name: japanese-study-space
description: "Japanese study space (roadmap 5.5), plan rev 3.2; PLATFORM RELEASED 2026-10-22 (d061169, sw kos-japanese-1): backend, pages, Stage 0 kana lessons; next Stage 1 units"
metadata:
  node_type: memory
  type: project
  originSessionId: f8374df6-dc96-4ee0-a99a-7f4ee584945d
  modified: 2026-10-17T20:36:01.116Z
---

Japanese is the planned fifth subject (roadmap 5.5, asked 2026-10-17), built like Code ([[code-study-space]]). Plan: `docs/japanese-plan.md` revision 3.2; Claude Design prompt 12 (frames 28a–28p).

User: absolute zero in Japanese (cannot read kana, had never heard it), ~30–45 min/day. Goal: anime/J-drama/J-pop/manga/LN/VN without English.

Decisions the user made:
- Art: manual generation in the Gemini app only (NO API spend, NO automation of Gemini). Base poses + expressions as face swaps.
- Style anchor: Kurenai master art, but Kurenai NOT in lessons; new cast (akari, yota so far).
- Media: ship only licensed/original assets; the user's own clips stay on-device.

Slice state (branch claude/roadmap-code-study-space, not pushed; last commit bc75349, a voice bake-off of VOICEVOX, ElevenLabs and Gemini TTS after the 03505a9 close): all §16 criteria have evidence. Art all imported (art_import.py; panels trimmed), VN scene (vn.js), manga panels with live vertical balloons + "Fill the bubbles" (manga.js), "Your part" hub (results.html: speech/trace/media + one Download, import from another browser).

Measured on the user's real data (results file in ~/Downloads, not committed):
- Speech (decision D decided): browser recogniser (Chrome) = intelligibility check (sentences 10/10 ok, 3/10 mistakes passed: っ/long vowel/voicing; words 6/10, 0/10). Whisper base and the acoustic check FAILED on a beginner voice → acoustic is advisory length bar only; っ/long vowels/voicing trained by listening + self-marked shadowing.
- Handwriting: all 8 performed mistakes caught (7 right reason after the reversed-order fix).
- Real episode Frieren S1E17: 2.9% known after lesson 1.1; splitter bugs fixed (names, bogus joins, double count).

Gotchas: the app's service worker on localhost:8123 serves prototype files stale — reload twice after edits. Safari cannot cut clips (no captureStream) and Web Speech differs → user tests in Chrome. The user can't read kana: any speaking task needs ▶ Hear + a romaji guide.

**Why:** the user reviews plans first, then a throwaway slice, then integration.
**State 2026-10-22:** feat/japanese has the backend (6655440) and the pages from design turn 28 + Stage 0's 16 lessons (d5591f5; smoke80/82; gate 98/98). RELEASED 2026-10-22 as d061169 (sw kos-japanese-1, https://6a6bcfa7.kurenai-os.pages.dev); main fast-forwarded. Lesson leaves need non-empty `content` in KOS_DATA.ja or hub's BYREF skips them. Left: reader/media/immersion (28h/28i/28l), Stage 1 units one per release, baked audio packs.
**How to apply:** the plan §17 platform release (registry, hue, routes, desk, model, scheduler, validators, engine, audio, Stage 0 kana, smokes 80–83) — only when the user asks.

Voices (plan §4.4, rev 3.2, blind bake-off 2026-10-22): ElevenLabs for the cast's dialogue (voices DESIGNED on the website: "KOS Akari 2", "KOS Yota 2" (v2 prompts, approved 2026-10-22; account voice cap means old designs get deleted); the free plan's API refuses library voices and API voice design; Voice Design refuses prompts describing a minor → describe young adults), VOICEVOX for model audio (accent-correct, editable), Gemini TTS dropped — the user said never pick it. Bake-off tools: prototypes/japanese-space/voice/ (bake.mjs, design.mjs, keys in git-ignored voice/.env.local, never print them).

Integration started 2026-10-22 on branch feat/japanese (from main): BACKEND committed 6655440 — KOS.ja, KOS.jaSrs (on KOS.fsrs), jaKana/jaConj/jaValid/jaStroke, js/data/ja.js (Stage 0 spine, 16 lessons), js/data/ja-strokes.js (KanjiVG, generated), --ja token per theme (provisional), invariants 112–118, smoke81 + smoke83. Subject stays hidden until KOS_DATA.ja + pages. Next: pages from design turn 28 (user said Claude Design still working), Stage 0 lesson content (mnemonics/notes), smoke80 + smoke82. Pay: reviews +1 XP/facet cap 30/day, one ledger entry per session; lesson 15/2/+3; checkpoint 60/15/+5; gate 150/40/+10.



Review fixes 2026-10-22 (ee1a746, sw kos-japanese-2): the user wants NO Japanese rail item (a Study subject), subject pills grouped (A-levels alone on their pages; Code + Japanese together; one switch pill), ONE nav (no second tab bar), the core path inside the desk hero like Code, aligned rows everywhere.

Stage 1 started 2026-10-23 on branch feat/japanese-s1: unit F1 "First conversations" (lessons 1.1–1.6, js/data/ja-s1.js + js/data/content/ja-f1.js, 8-page contract, VN scenes + manga panels via KOS.jaUI.scene/panel, Makoto the café owner added to the cast). Syllabus F1–F6 in docs/japanese-plan.md §3.1. F1 is NOT released until the user's Makoto art (manifest batch 6) and panels (batch 7) arrive; smoke82 AWAITED_ART lists what is missing. Audio not baked yet (VOICEVOX must be open).
Audio (2026-10-23, user's choice): ElevenLabs for the cast's dialogue (KOS Akari 2, KOS Yota 2; Makoto's voice to be designed by the user on the website from design.mjs's prompt, then its voice_id goes in voices.json), VOICEVOX No.7 アナウンス for the narrator (words, examples, kana). tools/bake_ja_audio.mjs bakes into assets/ja/audio + js/data/ja-audio.js; it sends kanji text first and falls back to the reading when VOICEVOX misreads (はち was read ワチ in kana).
ElevenLabs free tier holds only THREE designed voices (2026-10-23: KOS Akari 2, KOS Yota 2, KOS Makoto; the user deleted the Kurenai Assistant voice to make room). Baked files keep working after a voice is deleted, but re-baking a deleted voice is impossible. Before introducing a 4th voiced character, tell the user the options (VOICEVOX for minor characters, rotate a voice out after its lines are baked, or upgrade). F1 art and voices all arrived 2026-10-23; panels intro.1 (1.2) and where.1 (1.5) added on Listen & notice.
F1 RELEASED 2026-10-23 (sw kos-japanese-3, https://40739699.kurenai-os.pages.dev); main fast-forwarded to feat/japanese-s1. Next: F2 Days and times (outline in plan §3.1).
F2 "Days and times" (2.1–2.6, cp-F2) complete on feat/japanese-f2 (0fe5538), not yet deployed. The ElevenLabs API key "KurenaiKey" has its own credit cap (was 2,000; user raised it 2026-10-23) — if a bake fails with quota_exceeded, ask the user to raise the key's limit.
F2 RELEASED 2026-10-24 (sw kos-japanese-4, https://e424163d.kurenai-os.pages.dev); main fast-forwarded to feat/japanese-f2. Next: F3 Things and places.
Lessons load on first use since kos-companions-1 (2026-12-23, bundle content-ja): a new unit file goes in that template block. F3–F6 are on the backlog by the user's choice.
F3–F6 WRITTEN 2026-12-24 on feat/ja-f3-f6 (from main at kos-bank-1), NOT merged or deployed: the user wants to sort out the assets first. Stage 1 in all: 388 words, 128 kanji, 115 grammar points. The 16 pictures (batches 9–12 of art-source/ja/manifest.json) were made on 25 December and 1,232 voice lines (tools/bake_ja_audio.mjs --dry counts them). When a unit's assets are in, take it out of smoke82's WRITTEN_FIRST; then bump sw.js, gate, and ask before deploying. A typed sentence is judged by KOS.jaRun.sayCheck, so typing, tiles and gaps agree (smoke270 D).

NARRATOR DONE 2026-12-25 (all 1,253 lines). VOICEVOX guesses accents badly from kana and reads a lone は/へ as wa/e, so tools/ja-voice.json states every single word's accent and spells out the lines it gets wrong; live F1–F2 recordings were corrected too and go out with the next release. The cast's 511 lines were recorded the same day on a new key from the user (8,625 of the free tier's 10,000 credits), so every Stage 1 line has a voice; free tier only, no spending. Left for the release: the 16 pictures. Nobody has listened to the new recordings yet.

PICTURES REVIEWED 2026-12-25 (on feat/art-a4-a5): 15 of 16 imported; F4, F5, F6 out of WRITTEN_FIRST. The user is to redo five by editing the current picture (docs/assets-to-make.md §1, `redo` in the manifest): ja.panel.room.1 (F3 waits for it), ja.bg.park, ja.bg.kitchen, ja.bg.room, ja.panel.class.1. What went wrong, for the next prompts: in a scene the two characters cover 14–36% and 66–84% of the width and the text box everything below 68% of the height, so anything a line mentions goes between 38% and 64% across and above 66% down; ask for no frame line; Gemini puts fake writing on blank signs (paint it out, originals in inbox/orig).

THE FIVE REDOS ARE IN 2026-12-25: WRITTEN_FIRST is empty and every Stage 1 asset is in. The class panel is the user's own second version (Yōta holds the cookery book up, cover in view): my prompt had asked for something impossible to draw from the front, a book showing both its cover and what is hidden inside it.

F3–F6 RELEASED 2026-12-26 (kos-spaces-1): Stage 1 is complete and live. Nobody has listened to every new voice line; Yōta's live 「ハート」 runs about 3 s.
