namespace Indexer;

/// <summary>Reads the files of a source, several at a time, and puts their words into an index.</summary>
public sealed class FileIndexer(IFileSource source, IndexerOptions options)
{
    /// <summary>Runs until every file is dealt with, or until the token is cancelled.</summary>
    public Task<IndexResult> RunAsync(IProgress<IndexProgress>? progress = null, CancellationToken token = default)
    {
        // Milestones 2 to 4: a producer, a bounded channel, options.Workers consumers.
        throw new NotImplementedException($"Milestone 2: index {source} with {options.Workers} workers.");
    }
}
