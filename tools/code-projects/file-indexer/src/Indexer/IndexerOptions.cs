namespace Indexer;

/// <summary>How hard the indexer works.</summary>
public sealed record IndexerOptions
{
    /// <summary>How many files are read at the same time, at most.</summary>
    public int Workers { get; init; } = 4;

    /// <summary>How many paths may wait in the queue.</summary>
    public int Capacity { get; init; } = 16;
}
