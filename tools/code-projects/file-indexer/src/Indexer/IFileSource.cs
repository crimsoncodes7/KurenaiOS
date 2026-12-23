namespace Indexer;

/// <summary>Where the files come from: a folder on the disk, or a fake one in a test.</summary>
public interface IFileSource
{
    /// <summary>The paths, one at a time, as they are found.</summary>
    IAsyncEnumerable<string> PathsAsync(CancellationToken token = default);

    /// <summary>The text of one file. An IOException or UnauthorizedAccessException if it cannot be read.</summary>
    Task<string> ReadAsync(string path, CancellationToken token = default);
}
