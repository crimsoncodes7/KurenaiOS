# A parallel file indexer — brief

`FileIndexer.RunAsync(progress, token)` reads the files of an `IFileSource`,
several at a time, and puts their words into a `WordIndex`. Afterwards
`index.Find("tea")` names the files that contain the word.

```
source.PathsAsync ─▶ producer ─▶ [ bounded channel ] ─▶ worker 1 ─┐
                                                    ├─▶ worker 2 ─┼─▶ WordIndex
                                                    └─▶ worker 3 ─┘
```

## Milestones

1. **Find the race.** `WordIndex.Add` is written, and it is wrong: with one
   thread every file is found, with eight some go missing. No exception, no
   warning. Read `Add` and ask what a second thread can do between its two
   lines. Then repair it. `Find`, `Words` and `Split` stay as they are.
2. **A producer and workers.** One task walks `source.PathsAsync` and writes
   each path to a bounded channel of `options.Capacity`. `options.Workers`
   tasks read paths from it, call `source.ReadAsync` and add the text to the
   index. Never more reads at once than workers; a full queue holds the
   producer back; the first file is read before the last path is known.
   The result says how many files were indexed.
3. **Progress and failures.** After each file, report an `IndexProgress`: how
   many files are done so far (1, 2, 3 …, each number once) and which file it
   was. An `IOException` or `UnauthorizedAccessException` from a read is one
   file's trouble: put its message into `Failures`, count the file as done,
   and go on. Anything else, from a read or from the source, ends the run:
   `RunAsync` throws that exception when all its tasks have stopped. It never
   hangs.
4. **Cancellation.** The token reaches the source, the channel and every read.
   A cancelled run does not throw: it returns what it has, with `Cancelled`
   set. A file whose read was cancelled is neither indexed, nor failed, nor
   reported. When `RunAsync` returns, nothing of it is still running.
5. **The command line, tested and committed.** `src/Indexer.Cli` indexes the
   folder named as its argument, or `DemoLibrary` without one. Ctrl+C
   (`Console.CancelKeyPress`) cancels the run and not the program. Progress
   goes to the error stream (`Console.Error`), the rest to the output:

   | When | Line |
   |---|---|
   | the run has ended | `Indexed 7 files, 1 failed.` |
   | it was cancelled | `Stopped after 3 files, 0 failed.` |
   | a word it knows | `tea: kitchen.txt, letter.txt, shop.txt` (the word as typed) |
   | a word it does not | `unicorn: in no file` |
   | `quit` | `Bye.` |

   Also: at least five of your own tests, without `Thread.Sleep` or
   `Task.Delay` with a guessed time; no compiler warnings; and the work
   committed with Git.

## Before you call it done

A race can hide in a test that passes. Run the tests thirty times:

```sh
for i in $(seq 30); do dotnet test --no-build -v q || break; done
```

(PowerShell: `1..30 | % { dotnet test --no-build -v q; if (!$?) { break } }`)
