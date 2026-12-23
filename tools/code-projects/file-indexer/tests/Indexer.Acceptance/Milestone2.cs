namespace Indexer.Acceptance;

/// <summary>Milestone 2 · a producer and several consumers over a bounded channel.</summary>
public class Milestone2
{
    private static IndexerOptions Of(int workers, int capacity) => new() { Workers = workers, Capacity = capacity };

    [Fact]
    public async Task Every_file_is_indexed_once()
    {
        var source = new FakeSource(FakeSource.Names(50));
        IndexResult result = await new FileIndexer(source, Of(4, 3)).RunAsync().OrFail("the run of 50 files ends");
        Assert.Equal(50, result.Files);
        Assert.Equal(50, source.Begun.Count);
        Assert.Equal(50, result.Index.Find("all").Count);
        Assert.Equal(["file7"], result.Index.Find("file7"));
        Assert.False(result.Cancelled);
        Assert.Empty(result.Failures);
    }

    [Fact]
    public async Task No_files_make_an_empty_index()
    {
        IndexResult result = await new FileIndexer(new FakeSource(), Of(4, 3)).RunAsync().OrFail("a run without files ends");
        Assert.Equal((0, 0), (result.Files, result.Index.Words));
    }

    [Theory]
    [InlineData(1)]
    [InlineData(3)]
    public async Task As_many_reads_at_once_as_there_are_workers_and_no_more(int workers)
    {
        TaskCompletionSource gate = Waiting.Gate();
        var source = new FakeSource(FakeSource.Names(40)) { DuringRead = (_, _) => gate.Task };
        Task<IndexResult> run = new FileIndexer(source, Of(workers, 50)).RunAsync();
        await source.Begun.Reached(workers).OrFail($"{workers} reads are under way together");
        gate.SetResult();
        await run.OrFail("the run ends after the gate has opened");
        Assert.Equal(workers, source.MostInside);
    }

    [Fact]
    public async Task A_full_queue_holds_the_producer_back()
    {
        const int workers = 2, capacity = 3;
        TaskCompletionSource gate = Waiting.Gate();
        var source = new FakeSource(FakeSource.Names(500)) { DuringRead = (_, _) => gate.Task };
        Task<IndexResult> run = new FileIndexer(source, Of(workers, capacity)).RunAsync();
        await source.Taken.Reached(workers + capacity).OrFail("the queue fills up");
        gate.SetResult();
        await run.OrFail("the run ends after the gate has opened");
        // the workers' files, the queue, and one path in the producer's hand
        Assert.InRange(source.MostAhead, workers + capacity, workers + capacity + 1);
    }

    [Fact]
    public async Task The_first_file_is_read_before_the_last_path_is_known()
    {
        TaskCompletionSource firstRead = Waiting.Gate();
        var source = new FakeSource("early", "late")
        {
            BeforePath = (number, _) => number == 1 ? Task.CompletedTask : firstRead.Task,
            DuringRead = (path, _) => { if (path == "early") firstRead.SetResult(); return Task.CompletedTask; }
        };
        IndexResult result = await new FileIndexer(source, Of(2, 4)).RunAsync().OrFail("the first file is read while the source still looks for the second");
        Assert.Equal(2, result.Files);
    }
}
