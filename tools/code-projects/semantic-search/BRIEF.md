# Semantic search over your notes — brief

A search that finds a note by what it is about, and by its words when the
words are the point. It keeps one vector a note in a file, and embeds a note
again only when it has changed. It builds and passes with no network and no
key: the generator in the box, `LocalEmbeddings`, needs neither.

Given to you: `Note`, `Hit`, `IndexChanges`, `NoteFolder` and
`LocalEmbeddings`. Yours: `Similarity`, `NoteIndex`, `Ranking` and the
command line.

## Milestones

1. **How alike?** `Similarity.Cosine(a, b)`: the dot product over both
   lengths. When either vector is all zeros it is 0, not `NaN`. Vectors of
   two lengths are an `ArgumentException`, whichever is longer.
2. **Index once, search often.** `NoteIndex.UpdateAsync(notes, token)` embeds
   each note's `Content` in **one** call. `SearchAsync(query, top, floor,
   token)` embeds the query as it was typed and nothing else. It gives at
   most `top` hits with a score of at least `floor`, nearest first, equal
   scores in the order of their ids (ordinal). A blank query finds nothing
   and asks nobody. The caller's token goes to the generator.
3. **Only what changed.** `UpdateAsync` brings the index into step with the
   notes it is given and says what it did:

   | | |
   |---|---|
   | `Added` | an id the index did not have: embedded |
   | `Changed` | its `Content` differs from last time: embedded |
   | `Removed` | the index had it, the notes do not: taken out |
   | `Kept` | the same as last time: not embedded |

   New and changed notes go in one call; with none, there is no call. When
   the generator fails, the exception reaches the caller and the index is as
   it was. Tell a change by a fingerprint of the content (`SHA256`), and keep
   the text itself out of the index.
4. **Saved in a file.** `SaveAsync(path)` writes the index as JSON, with the
   model's name: first to another file in the same folder, then moved over
   the old one (`File.Move`), so that no other file is left behind.
   `LoadAsync(path, generator, model)` reads it back. When the file is
   missing, is damaged, or was made by another model, the index is empty and
   the next update fills it.
5. **Words as well as meaning.** `Ranking.ByWords(notes, query)` gives the
   ids of the notes that share a word with the query, the most **different**
   shared words first, equals in the order of the notes. A word is a run of
   letters and digits, of three or more, in any case, in the title or the
   text. `Ranking.Join(rankings)` gives each id `1 / (60 + place)` points
   from each ranking it is in, the first place being 1, and sorts by the sum;
   equals keep the order they were first met in.
6. **The command line, tested and committed.** `src/Notes.Cli` makes the
   generator in one place, as an `IEmbeddingGenerator`. It reads the notes
   folder, loads `notes-index.json`, updates it, saves it, and prints
   `8 notes` (however many there are). You may print more lines, for example
   what changed. Then each line it reads is a search, by meaning **and** by
   words, joined:

   | Input | Answer |
   |---|---|
   | a search that finds something | up to three lines: `1. Bread (food/bread.md)` |
   | a search that finds nothing | `Nothing found.` |
   | an empty line | nothing |
   | `:quit` | `Bye.` |

   Also: at least five of your own tests, no compiler warnings, and the work
   committed with Git.
