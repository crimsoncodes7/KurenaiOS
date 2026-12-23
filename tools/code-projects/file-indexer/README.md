# A parallel file indexer

The project of D2B, *Working in parallel*, from KurenaiOS (Code → Module D2).
An index of the words in a folder, built by several readers at a time: a
producer and consumers over a bounded channel, with progress, with
cancellation in the middle, and with one race that is there on purpose.

- `src/Indexer` — `IFileSource` and `FolderSource` (finished), `WordIndex`
  (finished, with the race) and `FileIndexer` (a stub: yours to build).
- `src/Indexer.Cli` — the command line. `DemoLibrary.cs` holds eight small
  files in memory, so it runs without a folder.
- `tests/Indexer.Tests` — YOUR tests. It starts with one example.
- `tests/Indexer.Acceptance` — Kurenai's acceptance tests for milestones 1–4.
  `FakeSource.cs` holds reads at a gate instead of sleeping: worth reading.

## Work on it

1. Open `FileIndexer.sln` in JetBrains Rider (or run `dotnet test` here).
2. Do the milestones in `BRIEF.md`, in order.
3. Validate: run the **Kurenai Validate** configuration in Rider's toolbar, or
   `dotnet run .kurenai/validate.cs` in a terminal.
4. Import the newest file in `.kurenai/reports/` into KurenaiOS
   (Code → A parallel file indexer → Validation).

An acceptance test that waits for something that never comes fails after
20 seconds and says what it waited for.

`Directory.Build.props`, `tests/Indexer.Acceptance/` and `.kurenai/validate.cs`
are protected: change them and the report counts as practice only.
