# Publish a NuGet package — brief

```csharp
Duration.Format(TimeSpan.FromMinutes(85));           // "1h 25m"
Duration.TryParse("1h 25m", out TimeSpan time);      // true, and time is 85 minutes
Duration.TryParse("soon", out TimeSpan none);        // false, and none is TimeSpan.Zero
```

## How you work

One branch for each milestone, merged into `main` when it is green (D6.5). Work
in small commits.

The validator reads two things that Git keeps on **your** machine:

- the **reflog** (D6.4), Git's diary of what you did here;
- the tag `v1.0.0`.

A fresh clone has no diary of the old folder. So validate in the folder you
worked in.

The validator reads both as plain files. Git can also keep them in one packed
form, *reftable*, and Git 3.0 is going to do that by itself. If your folder has no
`.git/logs` after the first commit, run `git refs migrate --ref-format=files` once.

## Milestones

### 1. The library, to its tests

Start with `git switch -c library`. Then fill in `src/DurationText/Duration.cs`.

**`Format`** writes hours, minutes and seconds:

| Time | Text |
|---|---|
| 85 minutes | `1h 25m` |
| 1 hour and 5 seconds | `1h 5s` (a part that is 0 is left out) |
| nothing at all | `0s` |
| 26 hours | `26h` (there are no days) |
| 1.9 seconds | `1s` (part of a second is cut off) |
| less than zero | an `ArgumentOutOfRangeException` |

**`TryParse`** reads such a text. It never throws. When the answer is `false`,
`time` is `TimeSpan.Zero`.

- A part is a number and, directly after it, `h`, `m` or `s`. Capitals are fine.
- A number has one to six of the digits 0 to 9. `90m` is fine, and so is `007m`.
- The order is hours, minutes, seconds: each at most once, and at least one.
- Spaces may stand before, between and after the parts, or not at all: `1h25m`.
  A tab is not a space.
- Everything else is `false`: `null`, `""`, `25`, `1 h`, `25m 1h`, `1.5h`, `-5m`.

**`Parse`** gives the time. For a text that `TryParse` refuses, it throws a
`FormatException` whose message contains the text.

Then write tests of your own in `tests/DurationText.Tests`. At least five must
pass there. The three that came with the project count, and so does every
`[InlineData]` row.

### 2. Zero warnings, by one rule for all

Add a file `src/Directory.Build.props` for everything below `src`:

- It first imports the `Directory.Build.props` above it (D6.6: a second file
  hides the first).
- `AnalysisMode` is `Recommended`, and `EnforceCodeStyleInBuild` is on.
- `TreatWarningsAsErrors` is on for `Release`.

Add an `.editorconfig` beside the solution: `root = true` and, below a line
`[*.cs]`, `csharp_style_namespace_declarations = file_scoped:warning`. More is up
to you.

Now `dotnet build` has something to say about `Durations.cs`. Read each
message. Then mend: `dotnet format src/DurationText` does part of it, you do
the rest. `NoWarn`, `#pragma warning disable` and `SuppressMessage` are not
allowed in `src` this time, and neither is a line in `.editorconfig` that turns
one of these rules down.

Last, an experiment, and its undoing (D6.4):

1. Set `AnalysisMode` to `All`. Commit it as `Try every rule`.
2. Build in Debug, and read what it finds. Is any of it worth having?
3. Take the commit back with `git revert`.

### 3. A package that says who it is

On a branch `package`, give `src/DurationText/DurationText.csproj` what D6.9
asks for:

- `PackageId`: your name, a dot, `DurationText`. For example
  `AyaSato.DurationText`. The project, the namespace and the classes keep
  their names.
- `Version` `1.0.0`, `Authors`, and a `Description` of 20 characters or more.
- `PackageLicenseExpression`, such as `MIT`.
- `PackageReadmeFile`, and a readme in the package that shows an example in a
  code block (between lines of three backticks).
- `GenerateDocumentationFile`, and `///` text on everything public.
- `IncludeSymbols` `true` and `SymbolPackageFormat` `snupkg`. That makes a second
  file beside the package. In it is the `.pdb`, which tells a debugger the
  file and line of each instruction. From nuget.org, a user's debugger can fetch
  it. From a folder like ours, nobody does.

Start a `CHANGELOG.md` beside the solution, with a heading `## 1.0.0` and a
line about what the library can do.

**While that branch is open**, go back to `main` and commit the licence's text
there, in a file `LICENSE` beside the solution (D6.10). Now `main` has moved.
Put your branch on top of it with `git rebase main` (D6.3), run the tests again,
then merge.

Look at it with your own eyes: `dotnet pack src/DurationText -o ../try`, and open
the `.nupkg` as a zip file.

### 4. Use it, as a stranger would

On a branch `kitchen`:

1. `dotnet pack src/DurationText -o feed`
2. A `nuget.config` beside the solution, with the folder as a source. Its value
   is `./feed`, with a `/`, so that it works on every machine.
3. `dotnet add src/Kitchen package <your id>`. No reference to the project.
4. Write `src/Kitchen/Program.cs`. It reads one duration a line, until an empty
   line or the end of the input. Then it prints the total and the longest.

| When | Line |
|---|---|
| a line is not a duration | `soon is not a duration.` (the line as typed) |
| the end | `Total: 2h 5m` and, below it, `Longest: 1h 25m` |
| the end, and there was no duration | `Nothing to add up.` |

Add a line to `CHANGELOG.md`, directly under the last one, that says there is
an example program, `Kitchen`. Commit, the files in `feed` too. **Do not merge
yet**: milestone 5 needs this branch open.

*You mended the library and packed 1.0.0 again, and Kitchen still has the old
one?* D6.9 knows why. Delete `~/.nuget/packages/<your id in small letters>` and
run `dotnet restore --force`. Nobody has your 1.0.0 yet, so you may still
change it.

### 5. Checked on every push, and released

Go back to `main`, and start a branch `workflow` there:

- `.github/workflows/ci.yml` runs for a push to `main` and for a pull request. It
  checks the code out, sets up .NET 10, then builds, looks at the style, tests
  and packs: `dotnet build`, `dotnet format --verify-no-changes`, `dotnet test`,
  `dotnet pack`. Kurenai's test files are not yours to mend, so give the
  format step `--include src/`.
- Add a line to `CHANGELOG.md`, directly under the last one, that says a
  `workflow` now checks every push.

Merge `kitchen` into `main`, then `workflow`. Both wrote in the same place, so
the second merge stops with a **conflict** (D6.2). Keep both lines, take the
markers out, and finish the merge.

Then the release:

- `dotnet build -c Release --no-incremental` has no warnings, and all tests pass.
- Everything is committed.
- `git tag -a v1.0.0 -m "The first release"`, on that last commit.

Run the workflow's commands yourself in a fresh clone (D6.8). First delete the
package from `~/.nuget/packages`, as in milestone 4: GitHub's machine does not have
it, and yours would hide that you forgot to commit it. That is as near as you get
to GitHub's machine without GitHub.

## What is checked, and what is not

The validator reads the **text** of `ci.yml`. It does not run it. Only GitHub can
tell you that it works.

These are optional, and yours to tick. Kurenai does not check them, and no
milestone waits for them:

- [ ] The repository is on GitHub, and the run on the page **Actions** is green.
- [ ] One of the milestones went in through a pull request on your own
      repository, and somebody read it. You count, a day later.
- [ ] The package is on nuget.org. A version there can never be deleted
      (D6.9), so only do it if you want to look after it.
