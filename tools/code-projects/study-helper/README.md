# A RAG study helper

The capstone of Track T3, *AI in .NET apps*, from KurenaiOS (Code → Track T3).
It answers questions from a folder of notes, with a checked source for each
statement, and measures itself on a fixed set of questions. It works offline
and needs no key.

- `src/Study.Core` — the helper. `Chunker`, `ChunkIndex`, `StudyHelper`,
  `Citations` and `Evaluation` are stubs, yours to build. The rest is given.
- `src/Study.Cli` — the command line.
- `notes`, `questions.json` — five made-up notes, and the fixed set: nine
  questions that they answer and three that they do not. Leave both as they
  are: milestone 5 is checked on them.
- `tests/Study.Tests` — YOUR tests. It starts with one example.
- `tests/Study.Acceptance` — Kurenai's acceptance tests for milestones 1–5.
  Their vectors and their models' replies were written by hand
  (`StandIns.cs`).

## Work on it

1. Open `StudyHelper.sln` in JetBrains Rider (or run `dotnet test` here).
2. Do the milestones in `BRIEF.md`, in order.
3. Validate: run the **Kurenai Validate** configuration in Rider's toolbar, or
   `dotnet run .kurenai/validate.cs` in a terminal.
4. Import the newest file in `.kurenai/reports/` into KurenaiOS
   (Code → A RAG study helper → Validation).

## What the stand-ins can do

`LocalEmbeddings` counts words and parts of words, and has ten short lists of
words that belong together. `DemoModel` copies the sentence that shares most
words with the question. Neither is a trained model, and the evaluation shows
it. With everything built as the brief says, it misses two of the twelve: one
is lost in the search and one is invented. One statement does not hold, and
your check takes it out.

Once the milestones are done, try to do better. Change `floor`, `top` or the
limit for a chunk, run `:evaluate`, and look at what was fixed **and** what
broke. Put the default values back before you validate again.

The floor of 0.2 suits these twelve closely: two right chunks score only 0.201
and 0.203. So expect worse results on questions that you add.

## Your own notes and questions

```sh
dotnet run --project src/Study.Cli -- ~/my-notes ~/my-questions.json
```

Write the questions before you try the helper on them. About a quarter should
have no answer in the notes: leave out `note` and `mustSay` for those.

## A real model (optional; Kurenai does not test it)

Your code asks for an `IEmbeddingGenerator<string, Embedding<float>>` and an
`IChatClient`, so only the two lines in `Program.cs` that make them have to
change. Milestone 5 is checked with the stand-ins, so put those lines back
before you validate again.

**On your own machine, with Ollama.** Install Ollama, and download an
embedding model and a chat model from its library. Nothing leaves your
computer.

```sh
dotnet add src/Study.Cli package OllamaSharp
```

```csharp
var ollama = new Uri("http://localhost:11434");
string embeds = Environment.GetEnvironmentVariable("AI__EmbeddingModel") ?? "the model's name";
string chats = Environment.GetEnvironmentVariable("AI__ChatModel") ?? "the model's name";
IEmbeddingGenerator<string, Embedding<float>> generator = new OllamaSharp.OllamaApiClient(ollama, embeds);
IChatClient model = new OllamaSharp.OllamaApiClient(ollama, chats);
```

**At a provider.** This costs money: `:evaluate` is up to one paid answer for
each question in the set, and one paid vector if the embedding model is a
provider's too. The question and the chunks that were found are sent to that
company. With its embedding model, **every** chunk of your notes is sent, at
each start of the program. So use notes that you may send. The key goes in user secrets
or an environment variable, never in a file of this project. T3.1 has the code
for one provider.

Scores differ from one embedding model to the next, so choose the floor again.
Choose it on one half of your questions and report the results on the other
half: a floor always looks good on the questions that it was chosen on. And a
real model does not say the same thing every time: run the set more than once,
and as often before a change as after it.

## A model that you trained in Python (optional; Kurenai does not test it)

T3.6 runs `forget.onnx`, a small model trained with scikit-learn. From the days
since you last saw a card, the times you forgot it and the seconds you took, it
gives the chance that you have forgotten it. The Python path's AI track shows
how such a model is made. A use for one here: keep a small file with the day of
each question and the note that answered it, and let `:revise` list the notes
that you have most likely forgotten. `Microsoft.ML.OnnxRuntime` goes in
`Study.Cli`, and T3.6's class falls back to a rule when the file is missing.

`Directory.Build.props`, `tests/Study.Acceptance/` and `.kurenai/validate.cs`
are protected: change them and the report counts as practice only.
