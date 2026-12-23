using System.Runtime.CompilerServices;

namespace Indexer.Acceptance;

/// <summary>Files in memory. A test can hold every path and every read at a gate, and the source
/// remembers how many were under way at the same time. Nothing here sleeps.</summary>
public sealed class FakeSource(params string[] paths) : IFileSource
{
    private readonly Lock _lock = new();
    private int _inside, _finished;

    /// <summary>What happens before a path is handed over, given its number from 1.</summary>
    public Func<int, CancellationToken, Task> BeforePath { get; init; } = (_, _) => Task.CompletedTask;

    /// <summary>What happens inside a read, before the text is returned.</summary>
    public Func<string, CancellationToken, Task> DuringRead { get; init; } = (_, _) => Task.CompletedTask;

    /// <summary>Counts the paths handed over.</summary>
    public Turnstile Taken { get; } = new();

    /// <summary>Counts the reads begun.</summary>
    public Turnstile Begun { get; } = new();

    /// <summary>Reads under way at this moment.</summary>
    public int Inside { get { lock (_lock) return _inside; } }

    /// <summary>The most reads that were ever under way at the same time.</summary>
    public int MostInside { get; private set; }

    /// <summary>The most paths that were ever handed over but not yet read.</summary>
    public int MostAhead { get; private set; }

    /// <summary>file1, file2, … each holding the word "all" and its own name.</summary>
    public static string[] Names(int count) => Enumerable.Range(1, count).Select(i => $"file{i}").ToArray();

    public async IAsyncEnumerable<string> PathsAsync([EnumeratorCancellation] CancellationToken token = default)
    {
        for (int i = 0; i < paths.Length; i++)
        {
            token.ThrowIfCancellationRequested();
            await BeforePath(i + 1, token);
            lock (_lock) MostAhead = Math.Max(MostAhead, i + 1 - _finished);
            Taken.Pass();
            yield return paths[i];
        }
    }

    public async Task<string> ReadAsync(string path, CancellationToken token = default)
    {
        lock (_lock) MostInside = Math.Max(MostInside, ++_inside);
        try
        {
            token.ThrowIfCancellationRequested();
            Begun.Pass();
            await Task.Yield();
            await DuringRead(path, token);
            return $"all {path}";
        }
        finally { lock (_lock) { _inside--; _finished++; } }
    }
}

/// <summary>Counts, and tells a waiting test when a number has been reached.</summary>
public sealed class Turnstile
{
    private readonly Lock _lock = new();
    private readonly List<(int Count, TaskCompletionSource Reached)> _waiting = [];
    private int _count;

    public int Count { get { lock (_lock) return _count; } }

    public void Pass()
    {
        lock (_lock)
        {
            _count++;
            foreach (var (count, reached) in _waiting)
                if (_count >= count) reached.TrySetResult();
        }
    }

    public Task Reached(int count)
    {
        lock (_lock)
        {
            if (_count >= count) return Task.CompletedTask;
            var reached = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
            _waiting.Add((count, reached));
            return reached.Task;
        }
    }
}

/// <summary>Remembers every report at once, on the thread that makes it.</summary>
public sealed class Reports : IProgress<IndexProgress>
{
    private readonly ConcurrentQueue<IndexProgress> _all = new();
    public Turnstile Seen { get; } = new();
    public IReadOnlyCollection<IndexProgress> All => _all;
    public void Report(IndexProgress value) { _all.Enqueue(value); Seen.Pass(); }
}

public static class Waiting
{
    public static TaskCompletionSource Gate() => new(TaskCreationOptions.RunContinuationsAsynchronously);

    /// <summary>Waits for something that must happen. The limit only turns a hang into a failed test.</summary>
    public static async Task OrFail(this Task task, string what)
    {
        try { await task.WaitAsync(TimeSpan.FromSeconds(20)); }
        catch (TimeoutException) when (!task.IsCompleted) { Assert.Fail($"Waited 20 seconds in vain: {what}."); }
    }

    public static async Task<T> OrFail<T>(this Task<T> task, string what)
    {
        await OrFail((Task)task, what);
        return await task;
    }
}
