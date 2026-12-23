namespace Indexer.Acceptance;

/// <summary>Milestone 4 · cancelled in the middle: stop at once, and keep what is there.</summary>
public class Milestone4
{
    private static readonly IndexerOptions Two = new() { Workers = 2, Capacity = 2 };

    [Fact]
    public async Task A_cancelled_run_returns_what_it_has()
    {
        using var cts = new CancellationTokenSource();
        var reports = new Reports();
        // five files are read; every read after that waits for ever, or for the token
        var source = new FakeSource(FakeSource.Names(100))
        {
            DuringRead = (path, token) => int.Parse(path[4..]) <= 5 ? Task.CompletedTask : Task.Delay(Timeout.Infinite, token)
        };
        Task<IndexResult> run = new FileIndexer(source, Two).RunAsync(reports, cts.Token);
        await reports.Seen.Reached(5).OrFail("five files are read and reported");
        await source.Begun.Reached(7).OrFail("both workers are inside a read");
        cts.Cancel();

        IndexResult result = await run.OrFail("the run ends after the cancel; do the reads get the token?");
        Assert.True(result.Cancelled);
        Assert.Equal(5, result.Files);
        Assert.Equal(5, result.Index.Find("all").Count);
        Assert.Empty(result.Failures);             // cancelled is not failed
        Assert.Equal(5, reports.All.Count);
        Assert.Equal(0, source.Inside);            // nothing still runs behind your back
    }

    [Fact]
    public async Task A_cancel_reaches_a_source_that_is_still_looking()
    {
        using var cts = new CancellationTokenSource();
        var source = new FakeSource("one", "two") { BeforePath = (number, token) => number == 1 ? Task.CompletedTask : Task.Delay(Timeout.Infinite, token) };
        var reports = new Reports();
        Task<IndexResult> run = new FileIndexer(source, Two).RunAsync(reports, cts.Token);
        await reports.Seen.Reached(1).OrFail("the first file is read");
        cts.Cancel();
        IndexResult result = await run.OrFail("the run ends; does the source get the token?");
        Assert.True(result.Cancelled);
        Assert.Equal(1, result.Files);
    }

    [Fact]
    public async Task A_token_that_was_cancelled_before_indexes_nothing()
    {
        IndexResult result = await new FileIndexer(new FakeSource(FakeSource.Names(3)), Two).RunAsync(token: new CancellationToken(true)).OrFail("the run ends");
        Assert.True(result.Cancelled);
        Assert.Equal(0, result.Files);
    }

    [Fact]
    public async Task A_cancel_after_the_end_changes_nothing()
    {
        using var cts = new CancellationTokenSource();
        IndexResult result = await new FileIndexer(new FakeSource(FakeSource.Names(3)), Two).RunAsync(token: cts.Token).OrFail("the run ends");
        cts.Cancel();
        Assert.False(result.Cancelled);
        Assert.Equal(3, result.Files);
    }
}
