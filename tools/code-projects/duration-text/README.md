# Publish a NuGet package

The project of D6, *Tooling, Git and collaboration*, from KurenaiOS (Code →
Module D6). A small library that writes and reads lengths of time such as
`1h 25m`, taken all the way: tests, analyzers, a package, a program that uses
the package, checks on every push, and a tagged version 1.0.0.

- `src/DurationText` — the library. `Duration.cs` is a stub: yours to write.
  `Durations.cs` is finished, in a style of its own.
- `src/Kitchen` — a console program that will use the **package**.
- `feed` — the folder that your package goes into.
- `tests/DurationText.Tests` — YOUR tests. It starts with two examples.
- `tests/DurationText.Acceptance` — Kurenai's acceptance tests for milestones
  1, 3 and 4. The ones for 3 pack your library and open the package.

## Work on it

1. Open `DurationText.sln` in JetBrains Rider (or run `dotnet test` here).
2. Before you change anything: `git init -b main`, `git add -A`,
   `git commit -m "The scaffold"`.
3. Do the milestones in `BRIEF.md`, in order.
4. Validate: run the **Kurenai Validate** configuration in Rider's toolbar, or
   `dotnet run .kurenai/validate.cs` in a terminal.
5. Import the newest file in `.kurenai/reports/` into KurenaiOS
   (Code → Publish a NuGet package → Validation).

You need no account and you publish nothing. The package stays in a folder.

`Directory.Build.props`, `tests/DurationText.Acceptance/` and
`.kurenai/validate.cs` are protected: change them and the report counts as
practice only.
