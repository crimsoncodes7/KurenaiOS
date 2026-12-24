# The Revision Planner, re-architected

The project of D4C, *Wiring it together*, from KurenaiOS (Code → Module D4).
A small program that works, all of it in one file. You move it into layers,
with a container, settings, logs and results, and it goes on doing exactly
what it did.

- `src/Planner.Cli` — the whole program, for now.
- `src/Planner.Core`, `src/Planner.Storage` — empty projects, waiting.
- `tests/Planner.Acceptance` — Kurenai's tests of what the program does. They
  start it, type into it and read what it prints. Green from the first day.
- `tests/Planner.Layers` — Kurenai's tests of how it is arranged, for
  milestones 1–4. They read the project files and the built assemblies. Red
  until you have done the work.
- `tests/Planner.Tests` — YOUR tests. It starts with one example.

## Work on it

1. Open `PlannerLayers.sln` in JetBrains Rider (or run `dotnet test` here).
   The first build fetches packages from nuget.org.
2. Do the milestones in `BRIEF.md`, in order. Run the acceptance tests after
   every move: `dotnet test tests/Planner.Acceptance`.
3. Validate: run the **Kurenai Validate** configuration in Rider's toolbar, or
   `dotnet run .kurenai/validate.cs` in a terminal.
4. Import the newest file in `.kurenai/reports/` into KurenaiOS
   (Code → The Revision Planner, re-architected → Validation).

Try it by hand: `dotnet run --project src/Planner.Cli`, then `help`.

`Directory.Build.props`, `tests/Planner.Acceptance/`, `tests/Planner.Layers/`
and `.kurenai/validate.cs` are protected: change them and the report counts as
practice only.
