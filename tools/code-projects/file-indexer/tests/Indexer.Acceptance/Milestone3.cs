namespace Indexer.Acceptance;

/// <summary>Milestone 3 · progress, files that cannot be read, and errors that end the run.</summary>
public class Milestone3
{
    private static readonly IndexerOptions Three = new() { Workers = 3, Capacity = 2 };

    private static FakeSource Failing(int files, Func<string, Exception?> error) => new(FakeSource.Names(files))
    {
        DuringRead = (path, _) => error(path) is Exception e ? Task.FromException(e) : Task.CompletedTask
    };

    [Fact]
    public async Task Each_file_is_reported_once_and_each_number_too()
    {
        var reports = new Reports();
        await new FileIndexer(new FakeSource(FakeSource.Names(60)), Three).RunAsync(reports).OrFail("the run ends");
        Assert.Equal(Enumerable.Range(1, 60), reports.All.Select(r => r.Done).Order());
        Assert.Equal(FakeSource.Names(60).Order(StringComparer.Ordinal), reports.All.Select(r => r.Path).Order(StringComparer.Ordinal));
    }

    [Fact]
    public async Task A_file_that_cannot_be_read_does_not_stop_the_others()
    {
        FakeSource source = Failing(20, path => path switch
        {
            "file3" => new IOException("The disk is gone."),
            "file8" => new UnauthorizedAccessException("Not for you."),
            _ => null
        });
        var reports = new Reports();
        IndexResult result = await new FileIndexer(source, Three).RunAsync(reports).OrFail("the run ends in spite of two bad files");
        Assert.Equal(18, result.Files);
        Assert.Equal(["file3", "file8"], result.Failures.Keys.Order());
        Assert.Equal("The disk is gone.", result.Failures["file3"]);
        Assert.Empty(result.Index.Find("file8"));
        Assert.Equal(20, reports.All.Count);
        Assert.False(result.Cancelled);
    }

    [Fact]
    public async Task No_count_is_lost_when_eight_workers_finish_together()
    {
        const int workers = 8, files = 400, rounds = 600;
        for (int round = 1; round <= rounds; round++)
        {
            Func<Task> together = GroupsOf(workers);      // eight reads end at the same moment
            var source = new FakeSource(FakeSource.Names(files))
            {
                DuringRead = async (path, _) => { await together(); if (path[^1] is '0' or '5') throw new IOException("bad"); }
            };
            var reports = new Reports();
            IndexResult result = await new FileIndexer(source, new() { Workers = workers, Capacity = 2 * workers }).RunAsync(reports).OrFail("the run ends, with eight reads under way together");
            Assert.Equal((320, 80), (result.Files, result.Failures.Count));
            Assert.Equal(Enumerable.Range(1, files), reports.All.Select(r => r.Done).Order());
        }
    }

    private static Func<Task> GroupsOf(int size)
    {
        var key = new Lock();
        TaskCompletionSource gate = Waiting.Gate();
        int here = 0;
        return () =>
        {
            lock (key)
            {
                TaskCompletionSource mine = gate;
                if (++here == size) { here = 0; gate = Waiting.Gate(); mine.SetResult(); }
                return mine.Task;
            }
        };
    }

    [Fact]
    public async Task Any_other_exception_ends_the_run_and_does_not_hang_the_producer()
    {
        FakeSource source = Failing(200, _ => new InvalidOperationException("a bug"));
        var e = await Assert.ThrowsAsync<InvalidOperationException>(() => new FileIndexer(source, Three).RunAsync().OrFail("the run ends when its workers have failed"));
        Assert.Equal("a bug", e.Message);
        Assert.Equal(0, source.Inside);
    }

    [Fact]
    public async Task A_source_that_breaks_ends_the_run_with_its_exception()
    {
        var source = new FakeSource(FakeSource.Names(9))
        {
            BeforePath = (number, _) => number == 5 ? Task.FromException(new DirectoryNotFoundException("no such folder")) : Task.CompletedTask
        };
        var e = await Assert.ThrowsAsync<DirectoryNotFoundException>(() => new FileIndexer(source, Three).RunAsync().OrFail("the workers stop when the source has failed"));
        Assert.Equal("no such folder", e.Message);
        Assert.Equal(0, source.Inside);
    }
}
