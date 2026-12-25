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

## 1. Japanese F3 to F6: 5 pictures to edit

All 16 were made and reviewed on 25 December 2026. Eleven are finished and in the lessons (the fake
writing on three of them was painted out; the untouched originals are in `art-source/ja/inbox/orig/`).
These five need one more pass in Gemini. Each is an **edit of the picture you already have**: the prompt
sheet marks them "Redo", says why, and shows the picture to attach. Save over the same file name.

| # | Picture | What to change | Until then |
|---|---|---|---|
| 1 | `ja.panel.room.1` (3.2) | the cat sits ON the phone; no shoes indoors; the flowers on the desk | not in the lesson; **F3 waits for it** |
| 2 | `ja.bg.park` (4.4) | the cat further back, between the two characters | in the lesson; the text box hides the cat, except on a phone |
| 3 | `ja.bg.kitchen` (6.3) | the cat up on the worktop | in the lesson; Yōta hides the cat |
| 4 | `ja.bg.room` (3.1) | the television under the window | in the lesson; Yōta hides the television |
| 5 | `ja.panel.class.1` (6.4) | the cookery book hidden inside the textbook | in the lesson, with a description that fits it |

After an edit: import it by name (`python3 -I prototypes/japanese-space/art_import.py art-source/ja <folder> <id>`),
check the panel's `h`, balloons and `alt`, and take its `redo` out of the manifest. Panel 3.2 also takes
F3 out of `WRITTEN_FIRST`; the park, kitchen and class pictures change their `alt`.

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

Done: every line of Stage 0 and Stage 1 is recorded (25 December 2026): the narrator's 1,253 on VOICEVOX,
and the cast's 739 on ElevenLabs' free plan (Akari 297, Yōta 335, Makoto 107). Nobody has listened to the
new ones yet.
