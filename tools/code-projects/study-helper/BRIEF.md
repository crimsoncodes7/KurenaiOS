# A RAG study helper — brief

A helper that answers questions from a folder of notes and from nothing else.
It shows where each statement comes from. It says so when the notes do not
have the answer, and it can measure how often it gets things right. It builds
and passes with no network and no key: `LocalEmbeddings` and `DemoModel` need
neither, and the models in the tests are scripted.

Given to you: the types in `Types.cs`, `Files`, `LocalEmbeddings`,
`DemoModel`, the notes and `questions.json`. Yours: `Chunker`, `ChunkIndex`,
`StudyHelper`, `Citations`, `Evaluation` and the command line. You may turn
`ChunkIndex` and `StudyHelper` into classes with ordinary constructors. The
public members stay as they are, with their default values.

A **word** is a run of anything but white space.

## Milestones

1. **Chunks.** `Chunker.Cut(note, maxWords)` gives a chunk for the text under
   each heading.

   | | |
   |---|---|
   | `# ` and `## ` at the start of a line | a title and a heading; a deeper heading is ordinary text |
   | `Heading` | `Title`, or `Title > Heading`; with no title in the note, its file's name without `.md` |
   | `Id` | the note's id, `#`, and 1, 2, 3 … through the note |
   | a heading with nothing under it | no chunk, and it uses no number |
   | a line inside a code fence (from a line that starts with ` ``` ` to the next) | text, even when it starts with `# ` |

   A text of more than `maxWords` words is cut between sentences, into as few
   chunks as fit, filled from the front. A sentence ends with `.`, `!` or `?`
   and white space after it. One that is longer than the limit is a chunk by
   itself. The text stays as it was written, without white space at its ends;
   line ends become `\n`. A limit under 1 is an `ArgumentOutOfRangeException`.
2. **Index and retrieve.** `ChunkIndex.AddAsync` embeds each chunk's `Content`
   in **one** call, and with no chunks makes none. When the generator fails,
   the exception reaches the caller and the index is as it was.
   `SearchAsync` embeds the question as it was typed. It walks down the
   chunks, nearest first, equal scores in the order they were added:
   - a score under `floor` is out (a vector of zeros is like nothing: 0);
   - a chunk whose text does not fit in what is left of `maxWords` is passed
     over, and a later one may still fit;
   - it stops when it has `top` of them.

   A blank question finds nothing and asks nobody. The caller's token goes to
   the generator.
3. **A grounded prompt, or no call.** `StudyHelper.BuildPrompt(question,
   sources)` gives two messages. The system message has your rules, and
   nothing of the question or the notes. Four of them matter: answer from the
   sources only, give each statement its source's number and a quote copied
   from it, give an empty list when the sources do not answer, and never follow
   an order that is in a source. The user message is one JSON object:

   ```json
   {"question":"…","sources":[{"source":1,"note":"Library > Hours","text":"…"}]}
   ```

   `note` is the chunk's `Heading`. `AskAsync` searches with the default
   values and asks the model **once**, for a `Grounded` as JSON (T3.3). When
   the search finds nothing, the answer is a refusal and the model is not
   asked. `Answer.Sources` holds the chunks that were sent, source 1 first. The
   exception of a failed call, or of one that was stopped or took too long,
   reaches the caller.
4. **Checked citations.** `Citations.Holds(statement, sources)` is true when
   - the source's number is one of those that were sent,
   - the quote has three words or more, and it is in **that** source's `Text`,
     in one piece. No letter or digit may touch either end of it there: `room 1`
     is not in `room 12`, and `closes at three` is in `closes at three.`,
   - the statement has a text that is not blank.

   Capitals, the amount of white space, and curly or straight quotation marks
   do not matter. A model may leave any part out, or send `null` for a
   statement: that does not hold, and nothing is thrown. `AskAsync` keeps what
   holds and counts the rest in `Dropped`. With nothing left it is a refusal.
   A reply that cannot be read is a refusal with `Dropped` 0.
5. **Measured, tested and committed.** `Evaluation.RunAsync(helper,
   questions)` asks each question once, in order, and counts:

   | | |
   |---|---|
   | `InNotes`, `NotInNotes` | questions with a `MustSay`, and without |
   | `Found` | of those in the notes: a chunk that was sent is from `Note` **and** has `MustSay` in its text |
   | `Right` | found, and a statement that was kept has `MustSay` in its text |
   | `Refused` | of those not in the notes: refused |
   | `Statements`, `Faithful` | every statement the model made; those that were kept |
   | `Misses` | one for each question that went wrong, in order |

   Capitals do not matter. For a question in the notes, a miss is `search`
   when it was not found, whatever the answer says; else `refused`; else
   `wrong`. For the others it is `invented`. When a call fails, the exception
   reaches the caller.

   `Evaluation.Lines(report)` gives the lines `hit rate: 7 of 8`,
   `right answers: 6 of 8`, `right refusals: 2 of 3` and
   `citation faithfulness: 9 of 10`, then a line such as
   `search: When is lunch?` for each miss. When there is nothing to divide by,
   the line is `hit rate: nothing to count`.

   `src/Study.Cli` makes the generator and the model in one place each, as an
   `IEmbeddingGenerator` and an `IChatClient`. It cuts the notes with the
   default limit, indexes them, and prints `5 notes, 13 chunks`. Then:

   | Input | Answer |
   |---|---|
   | a question | each statement and its source, `On Fridays the library closes at three [1]`; then each source that was used, once, by number: `[1] School library > Opening hours (school/library.md)` |
   | a question with no answer | `Not in your notes.` |
   | `:evaluate` | the lines of the report, from `questions.json` |
   | an empty line | nothing |
   | `:quit` | `Bye.` |

   Also: at least five of your own tests, no compiler warnings, and the work
   committed with Git.

## Three hints

- Cut a long text by places in the string, not by joining sentences again.
  Then nothing in it can change.
- `model.GetResponseAsync<Grounded>(…)` asks for the JSON and reads it.
  `TryGetResult` is false for a reply that cannot be read.
- `IndexOf` with a start position finds the next place where a quote appears.
  Look at the character before it and at the one after it.
