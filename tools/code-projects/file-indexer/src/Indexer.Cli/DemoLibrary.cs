using System.Runtime.CompilerServices;
using Indexer;

/// <summary>Eight small files in memory, so that the program runs without a folder. One of them is locked.</summary>
public sealed class DemoLibrary : IFileSource
{
    private static readonly Dictionary<string, string> Files = new()
    {
        ["bees.txt"] = "A bee flies a long way for a little honey.",
        ["garden.txt"] = "Mint, thyme and lavender. The bees like the lavender best.",
        ["kitchen.txt"] = "Tea at four: one pot, two cups and a plate of biscuits.",
        ["letter.txt"] = "Dear Ada, the tea was good and the train was late. Yours, Ben",
        ["locked.txt"] = "",
        ["shop.txt"] = "To buy: tea, milk, honey, a new pot.",
        ["station.txt"] = "The train to York leaves at four.",
        ["weather.txt"] = "Rain until four, then sun over York."
    };

    public async IAsyncEnumerable<string> PathsAsync([EnumeratorCancellation] CancellationToken token = default)
    {
        foreach (string path in Files.Keys)
        {
            await Task.Delay(5, token);
            yield return path;
        }
    }

    public async Task<string> ReadAsync(string path, CancellationToken token = default)
    {
        await Task.Delay(20, token);
        return path == "locked.txt" ? throw new UnauthorizedAccessException("Access to locked.txt is denied.") : Files[path];
    }
}
