namespace Indexer.Acceptance;

/// <summary>Milestone 1 · the race in WordIndex: no file is lost when many threads add at once.</summary>
public class Milestone1
{
    [Fact]
    public void One_thread_finds_every_file()
    {
        var index = new WordIndex();
        index.Add("b", "Tea and toast");
        index.Add("a", "More tea");
        Assert.Equal(["a", "b"], index.Find("TEA"));
        Assert.Equal(["b"], index.Find("toast"));
        Assert.Empty(index.Find("milk"));
        Assert.Equal(4, index.Words);
    }

    [Fact]
    public void Eight_threads_lose_no_file()
    {
        const int threads = 8, rounds = 200;
        string text = string.Join(' ', Enumerable.Range(1, 100).Select(i => $"w{i}"));
        for (int round = 1; round <= rounds; round++)
        {
            var index = new WordIndex();
            using var start = new Barrier(threads);
            Thread[] all = Enumerable.Range(1, threads).Select(t => new Thread(() =>
            {
                start.SignalAndWait();           // all eight begin together
                index.Add($"file{t}", text);
            })).ToArray();
            foreach (Thread t in all) t.Start();
            foreach (Thread t in all) t.Join();
            int lost = Enumerable.Range(1, 100).Sum(i => threads - index.Find($"w{i}").Count);
            Assert.True(lost == 0, $"Round {round}: {lost} of {100 * threads} entries are missing from the index.");
        }
    }
}
