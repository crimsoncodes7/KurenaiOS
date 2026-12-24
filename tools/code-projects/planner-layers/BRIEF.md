# The Revision Planner, re-architected — brief

The planner of capstone 4 is back, and it works. But somebody has put all of
it into one file: `src/Planner.Cli/Program.cs` reads the commands, applies the
rule, writes the JSON, asks the computer for the date and throws an exception
for every small refusal.

Your job is to give it a shape **without changing what it does**.
`tests/Planner.Acceptance` runs the real program and reads what it prints.
Those tests are green now. They must be green after every milestone.

```
                 Planner.Cli          the commands, the container, Program.cs
                 │         │
                 ▼         ▼
       Planner.Storage ─▶ Planner.Core          the topics, the rule, the refusals
       (the JSON file)    (references nothing)
```

Work in small moves: move one thing, build, run the tests, commit.

## Milestones

### 1. Three projects, pointing inwards

`src/Planner.Core` and `src/Planner.Storage` are there and empty.

- **Planner.Core** references no project. It holds, all public: the record
  `Topic`, the interface `ITopicRepository` and the class `StudyPlanner` (add,
  rate, what is next). It does not use the console, the disk, JSON or the
  computer's date: `StudyPlanner` is given a repository and a `TimeProvider`,
  and today is the **local** day, as it was.
- **Planner.Storage** references Planner.Core only. A public class in it
  implements `ITopicRepository` with the JSON file.
- **Planner.Cli** references both. It reads lines and prints answers. It
  declares none of those types and does not touch `System.Text.Json`.
- Each project's types are in the namespace of its name (`Planner.Core`,
  `Planner.Storage`): the log names them by it.
- Packages in Planner.Core: at most `Microsoft.Extensions.Logging.Abstractions`
  and `Microsoft.Extensions.Options`, which you need in milestone 3.

```sh
dotnet add src/Planner.Storage reference src/Planner.Core
```

Name the version of every `Microsoft.Extensions` package you add: **10.0.11**,
the one the tests use. Without it you get the newest one, and the build stops
with NU1605, a package downgrade.

The methods of `ITopicRepository` are your choice. Ask what the planner needs
to say, not what a file can do.

### 2. The container

```sh
dotnet add src/Planner.Cli package Microsoft.Extensions.Hosting --version 10.0.11
```

- `Planner.Cli` has a static method `AddPlanner(this IServiceCollection services)`
  that registers everything: the repository, `StudyPlanner`, the clock
  (`TimeProvider.System`, as `TimeProvider`) and whatever else you made.
- `Program.cs` makes a host with `Host.CreateApplicationBuilder` and calls it.
  Nobody writes `new StudyPlanner(…)` in `src` any more.
- The container builds with `ValidateScopes` and `ValidateOnBuild` on. The
  tests ask for services inside a scope.
- Planner.Core and Planner.Storage do not know the container.

### 3. Settings and logs

The section `Planner` is bound to an options class. Its settings and their
defaults:

| Setting | Default | What it is |
|---|---|---|
| `Planner:DataFile` | `planner-data/topics.json` | the topics' file; a relative path starts at the current folder |
| `Planner:DaysWhenNew` | `30` | the days a topic counts as unstudied when it never was studied |
| `Planner:MostDays` | `30` | the most days that count for any topic |

- They come from `appsettings.json` (yours to add, beside `Program.cs`), the
  environment and the command line. The program finds its `appsettings.json`
  from **whatever folder** it is run in.
- A blank `DataFile`, or a negative number, stops the program **before it reads
  a line**: nothing on the output, one line for each fault on the error stream
  with the setting's full name (`Planner:MostDays`), exit code 2.
- `StudyPlanner` takes an `ILogger<StudyPlanner>`. Each topic added and each
  topic rated is one line at `Information`, with a template, not a `$` string.
  Nothing else logs from `StudyPlanner` at that level.
- A file that is not valid JSON is logged as an `Error`, with the
  `JsonException`, by the class that met it.
- The logs go to the **error stream**, in the console logger's usual format. By
  default only warnings and worse are shown, so an ordinary run writes nothing
  there; `--Logging:LogLevel:Default=Information` shows the rest.

### 4. Results at the edges

A topic that is there already is not a fault in the program. It is an answer.

- `Planner.Core` has a public `Result<T>` with `bool IsOk`, `T Value` and
  `string Error`.
  D4.9 wrote it as two records, `Ok` and `No`. The tests here need names to ask
  for: one class with all three will do, and so will D4.9's records with these
  added (`Error` for its `Why`).
- `StudyPlanner`'s three methods return one:

```csharp
Task<Result<Topic>> AddAsync(string subject, string name, CancellationToken ct = default)
Task<Result<Topic>> RateAsync(int id, int confidence, CancellationToken ct = default)
Task<Result<IReadOnlyList<Topic>>> NextAsync(int count, CancellationToken ct = default)
```

- `AddAsync` trims both words and stores the subject in lower case.
- A refusal has `IsOk` false, saves nothing, and `Error` is one of these, which
  the program prints after `Error: `

| When | `Error` |
|---|---|
| the name is blank | `Give the topic a name.` |
| the subject has it, in any case | `cs already has Big O.` (the name as given this time) |
| the confidence is not 1 to 5 | `Confidence is 1 to 5.` |
| no topic has the id | `There is no topic 9.` |
| fewer than one is asked for | `Ask for at least one topic.` |

- `src/Planner.Core/StudyPlanner.cs` has no `throw` in it. The check reads the
  text of the file, so not in a comment either.
- A broken file is still an exception, an `InvalidDataException` from the
  repository. It passes through the planner, and `src/Planner.Cli` catches it
  in one place.

### 5. Written down, tested and committed

- `docs/decisions/0001-layers.md`: a decision record on why the planner is in
  three projects. A line that starts `Status:`, then `## Context`,
  `## Decision` and `## Consequences`, each with something under it, and at
  least one consequence you do not like.
- `Planner.Core.csproj` sets `GenerateDocumentationFile`, and every public
  member of Planner.Core has an XML doc that says something its name does not.
  The compiler warns about each one that is missing (CS1591). Do not switch
  the warning off.
- At least eight of your own tests in `tests/Planner.Tests`, with a repository
  in memory and a `FakeTimeProvider`: no disk, no real date.
- No compiler warnings anywhere, and the work committed with Git.

## The file

The program must still read files it has written before: a JSON array, and in
each topic `Id`, `Subject`, `Name`, `Confidence` and `LastStudied`
(`"2026-05-01"` or `null`).
