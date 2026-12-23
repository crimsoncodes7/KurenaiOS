namespace Indexer;

/// <summary>One file has been dealt with, read or not. Done counts them: 1, 2, 3 …</summary>
public sealed record IndexProgress(int Done, string Path);

/// <summary>What a run has brought.</summary>
/// <param name="Index">The words of the files that were read.</param>
/// <param name="Files">How many files are in the index.</param>
/// <param name="Failures">The files that could not be read, each with its message.</param>
/// <param name="Cancelled">Whether the run was cancelled before it had finished.</param>
public sealed record IndexResult(WordIndex Index, int Files, IReadOnlyDictionary<string, string> Failures, bool Cancelled);
