# Test the Lending Library's API — brief

The code in `src` is right. Your job is to prove it, with tests that go red the
moment it is wrong. `README.md` says what right means.

For milestones 1 to 3 the validator plants one bug at a time in a throw-away
copy and runs your tests on it. It names the bugs you missed. For each one, do
what D5.9 asks: say **why** that would be wrong before you write the test. Then
plant it yourself, see your test go red, and take it out again.

Leave the code in `src` as it is, except `Popular.cs` in milestone 5: a planted
bug needs its line to be there. Keep the namespaces `Library.Tests` and
`Library.ApiTests`: the validator counts your tests by them.

## Milestones

1. **The whole app in a test.** In `tests/Library.ApiTests`, start the real app
   with `WebApplicationFactory<Program>` (D5.6). Every test gets a SQLite
   database of its own (D5.7; the app reads its address from
   `ConnectionStrings:Library`) and a clock that you set. At least six tests.
   They must catch **seven of eight** bugs in `LoanEndpoints.cs`.

   Ask of each request: what if the answer is right, and the database is not?

2. **One substitute.** Test `Reminders` in `tests/Library.Tests` with a
   substitute for `INotifier` (D5.5). Here the call **is** the result: check who
   was sent what, and who was sent nothing. **Four of five** bugs in
   `Reminders.cs`.

3. **A rule for every night file.** Older versions of `NightFile.cs` had these
   five bugs. All you get is what people said:

   | From | Message |
   |---|---|
   | Hill Road | A title with `C:\new` in it came back on two lines. |
   | Harbour | Our file was refused. The title was *Red; Blue*. |
   | Mill Lane | A title that starts with a space has lost it. |
   | Station | It says line 3 is wrong. Line 3 is fine! Line 4 is not. |
   | Old Town | Our computer is set to Thai. Our loans are due in 2569. |

   Write one **property** (D5.2) with the library **CsCheck**: any loans you
   like, written and read back, are the same loans. Give it the awkward letters
   often. Then see which messages it does not cover, and write an example for
   those. **Four of five** bugs.

   ```csharp
   Gen<string> word = Gen.Char["ab;"].Array[0, 6].Select(letters => new string(letters));
   Gen<(string, int)> pair = Gen.Select(word, Gen.Int[1, 9]);
   pair.Sample((text, number) => text.Length <= 6 && number > 0);    // true for a hundred pairs
   ```

   When it fails, CsCheck shows a small case and a `seed`. `Sample(…, seed: "…")`
   starts with that case again. Keep the case as a `[Fact]` of its own.

4. **The mutation score.** Stryker.NET makes the bugs now, about a hundred
   of them, in all of `src/Library` (D5.4). Its version is fixed in
   `.config/dotnet-tools.json`. Read the survivors in the HTML report, and
   write the tests that are missing, until the score is **80% or more**. Not
   100: some mutants are equivalent, and some only change the words of a
   message. The validator also wants at least eight tests in
   `tests/Library.Tests`; each row of a `[Theory]` counts as one.

   ```sh
   dotnet tool restore
   cd tests/Library.Tests
   dotnet stryker --output ../../StrykerOutput
   cd ../..
   mkdir -p reports
   cp StrykerOutput/reports/mutation-report.md reports/mutation.md
   ```

5. **Measure, then mend.** `Popular.Top` walks through the whole list once for
   every title. Copy it into `bench/Library.Bench` as the **baseline**, and
   write a benchmark with at least two sizes and the memory column (D5.10).
   Then make `Popular.Top` itself quicker: the same answers, and no item looked
   at more than five times. Looks at a copy of the list count too. Your tests from milestone 4 watch over you.

   ```sh
   dotnet run -c Release --project bench/Library.Bench -- --filter '*'
   cp BenchmarkDotNet.Artifacts/results/*-report-github.md reports/benchmark.md
   ```

   How does the ratio change with the size? Why?

6. **Steady, clean and committed.** No test sleeps, waits a guessed time or asks
   the real clock (D5.8). No compiler warnings. Both reports and all your work
   are committed with Git.

## Before you call it done

A test can pass by luck. Run them all twenty times:

```sh
dotnet build
for i in $(seq 20); do dotnet test --no-build -v q || break; done
```

(PowerShell: `1..20 | % { dotnet test --no-build -v q; if (!$?) { break } }`)
