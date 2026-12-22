# Semantic search over your notes

The project of T3B, *Search by meaning*, from KurenaiOS (Code → Track T3). It
searches a folder of notes by meaning and by words, with one vector a note
kept in a file. It works offline and needs no key.

- `src/Notes.Search` — the search. `NoteFolder` and `LocalEmbeddings` are
  given; `Similarity`, `NoteIndex` and `Ranking` are stubs, yours to build.
- `src/Notes.Cli` — the command line.
- `notes` — eight made-up notes to search. Leave them as they are: milestone 6
  is checked on them. To search your own `.md` files, give their folder:
  `dotnet run --project src/Notes.Cli -- ~/my-notes`.
- `tests/Notes.Tests` — YOUR tests. It starts with one example.
- `tests/Notes.Acceptance` — Kurenai's acceptance tests for milestones 1–5.
  Their vectors were set by hand (`HandMade.cs`).

## Work on it

1. Open `SemanticSearch.sln` in JetBrains Rider (or run `dotnet test` here).
2. Do the milestones in `BRIEF.md`, in order.
3. Validate: run the **Kurenai Validate** configuration in Rider's toolbar, or
   `dotnet run .kurenai/validate.cs` in a terminal.
4. Import the newest file in `.kurenai/reports/` into KurenaiOS
   (Code → Semantic search over your notes → Validation).

## What the generator in the box can do

`LocalEmbeddings` counts words and parts of words, and has ten short lists of
words that belong together, written by hand. So `loaf` finds the note on bread
and `baking` is near `baker`. It is not a trained model. Search for something
outside its lists, in other words than the note's, and it will miss. That is
the reason to try the next step.

The search by words counts `the` as much as `Okafor`. Once the milestones are
done, try leaving out words that most of the notes have.

## A real model (optional; Kurenai does not test it)

Your code asks for an `IEmbeddingGenerator<string, Embedding<float>>`, so only
the line in `Program.cs` that makes one has to change, and the model's name
with it. The next run sees another name and embeds every note again. Scores
differ from model to model: try some searches, then choose the floor again.
Milestone 6 is checked with `LocalEmbeddings`, so put that line back before you
validate again.

**On your own machine, with Ollama.** Install Ollama and download an embedding
model from its library. Nothing leaves your computer.

```sh
dotnet add src/Notes.Cli package OllamaSharp
```

```csharp
string model = Environment.GetEnvironmentVariable("AI__EmbeddingModel") ?? "the model's name";
IEmbeddingGenerator<string, Embedding<float>> generator =
    new OllamaSharp.OllamaApiClient(new Uri("http://localhost:11434"), model);
```

**At a provider.** This costs money, and the text of every note is sent to
that company: use notes that you may send. The key goes in user secrets or an
environment variable, never in a file of this project. T3.4 has the code for
one provider.

**In the app, from an `.onnx` file.** T3.6 has the whole class.

`Directory.Build.props`, `tests/Notes.Acceptance/` and `.kurenai/validate.cs`
are protected: change them and the report counts as practice only.
