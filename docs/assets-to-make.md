# Assets still to make

Everything the unreleased study space units are waiting for, in the order to make it
(25 December 2026). Each picture's full prompt, and the files to attach to it, are on its prompt sheet.

- **Prompt sheets:** run `python3 tools/dev_server.py 8766` in this checkout, then open
  `http://127.0.0.1:8766/prototypes/japanese-space/art.html` (Japanese) and
  `http://127.0.0.1:8766/prototypes/creatives-space/art.html` (Art).
- **Save** each result as `<id>.png` in `art-source/ja/inbox/` or `art-source/creatives/inbox/`.
- **Never any text in a picture**, and every "Attach" file must exist first: the lists below are in an order that works.
- Importing them, listing Art's ids in `KOS_CR.ART` and taking the finished units out of
  `WRITTEN_FIRST` (`tools/smoke82.test.js`) is done in one pass at the end.

## 1. Japanese F3 to F6: 16 pictures

| # | Picture | Shape | Attach |
|---|---|---|---|
| 1 | `ja.bg.room` | 16:9 | style-anchor |
| 2 | `ja.bg.konbini` | 16:9 | style-anchor, ja.bg.room |
| 3 | `ja.panel.room.1` | 4:3 | ja.sheet.akari, ja.sheet.yota, ja.bg.room |
| 4 | `ja.panel.town.1` | 4:3 | ja.sheet.akari, ja.sheet.yota, ja.bg.room |
| 5 | `ja.bg.park` | 16:9 | style-anchor, ja.bg.room |
| 6 | `ja.panel.morning.1` | 4:3 | ja.sheet.akari, ja.sheet.yota |
| 7 | `ja.panel.weekend.1` | 4:3 | ja.sheet.akari, ja.sheet.yota, ja.bg.classroom |
| 8 | `ja.panel.invite.1` | 4:3 | ja.sheet.akari, ja.sheet.yota |
| 9 | `ja.bg.festival` | 16:9 | style-anchor |
| 10 | `ja.bg.stall` | 16:9 | style-anchor, ja.bg.festival |
| 11 | `ja.panel.festival.1` | 4:3 | ja.sheet.akari, ja.sheet.yota, ja.bg.festival, ja.bg.room |
| 12 | `ja.panel.family.1` | 4:3 | ja.sheet.akari, ja.sheet.yota, ja.bg.cafe |
| 13 | `ja.bg.kitchen` | 16:9 | style-anchor, ja.bg.cafe, ja.bg.room |
| 14 | `ja.panel.class.1` | 4:3 | ja.sheet.akari, ja.sheet.yota, ja.bg.classroom |
| 15 | `ja.panel.street.1` | 4:3 | ja.sheet.akari, ja.sheet.yota |
| 16 | `ja.panel.cook.1` | 4:3 | ja.sheet.akari, ja.sheet.yota, ja.bg.cafe, ja.bg.kitchen |

## 2. Art 4 and 5: 30 pictures

Six lessons, five pictures each. In a lesson make steps 1 to 4 in order, each attaching the one before it,
then the beginner page. Step 1 of every lesson attaches `cr.step.A3.1.3`, the look of the set. The lessons
do not depend on each other.

| Lesson | Steps | Beginner page |
|---|---|---|
| A4.1 Five values | `cr.step.A4.1.1` to `.4` | `cr.beginner.A4.1` |
| A4.2 One light | `cr.step.A4.2.1` to `.4` | `cr.beginner.A4.2` |
| A4.3 Three values, no lines | `cr.step.A4.3.1` to `.4` | `cr.beginner.A4.3` |
| A5.1 Hue, value, saturation | `cr.step.A5.1.1` to `.4` | `cr.beginner.A5.1` |
| A5.2 Light and shadow in colour | `cr.step.A5.2.1` to `.4` | `cr.beginner.A5.2` |
| A5.3 A palette from a frame | `cr.step.A5.3.1` to `.4` | `cr.beginner.A5.3` |

## 3. Voices

- **Narrator (VOICEVOX):** done, all 1,253 lines.
- **The cast (ElevenLabs):** 511 lines, 8,625 characters: Akari 196 lines (3,236), Yōta 223 (3,675), Makoto 92 (1,714).
  The saved API key is refused ("Invalid API key", 25 December 2026), so none is recorded yet. It needs a new key in
  `prototypes/japanese-space/voice/.env.local` of the main checkout (`ELEVENLABS_API_KEY=…`), with permission for
  Text to Speech and, to see the balance, User read. Then `node tools/bake_ja_audio.mjs --only akari,yota,makoto`: it
  stops by itself when the credits run out and carries on from there next time. The free plan's 10,000 credits a
  month cover all of it only if little has been used this month.
