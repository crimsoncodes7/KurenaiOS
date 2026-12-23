using System.Runtime.CompilerServices;

namespace Indexer;

/// <summary>The .txt and .md files of a folder and the folders inside it.</summary>
public sealed class FolderSource(string root) : IFileSource
{
    private static readonly EnumerationOptions Everywhere = new() { RecurseSubdirectories = true, IgnoreInaccessible = true };

    public async IAsyncEnumerable<string> PathsAsync([EnumeratorCancellation] CancellationToken token = default)
    {
        await Task.Yield();          // .NET has no async way to list a folder: at least give the caller its thread back
        foreach (string file in Directory.EnumerateFiles(root, "*", Everywhere))
        {
            token.ThrowIfCancellationRequested();
            if (Path.GetExtension(file).ToLowerInvariant() is ".txt" or ".md") yield return Path.GetRelativePath(root, file);
        }
    }

    public Task<string> ReadAsync(string path, CancellationToken token = default) =>
        File.ReadAllTextAsync(Path.Combine(root, path), token);
}
