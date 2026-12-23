using System.Collections.Concurrent;
using System.Collections.Immutable;

namespace Indexer;

/// <summary>For each word, the files it stands in. Many threads may call Add at the same time.</summary>
public sealed class WordIndex
{
    private static readonly ImmutableSortedSet<string> NoFiles = ImmutableSortedSet.Create<string>(StringComparer.Ordinal);

    private readonly ConcurrentDictionary<string, ImmutableSortedSet<string>> _files = new();

    /// <summary>How many different words there are.</summary>
    public int Words => _files.Count;

    /// <summary>Puts every word of a text into the index, under the path of its file.</summary>
    public void Add(string path, string text)
    {
        foreach (string word in Split(text))
        {
            // Milestone 1: this is a ConcurrentDictionary, and still files go missing. Why?
            ImmutableSortedSet<string> before = _files.GetValueOrDefault(word, NoFiles);
            _files[word] = before.Add(path);
        }
    }

    /// <summary>The files that contain the word, in order; capitals make no difference.</summary>
    public IReadOnlyList<string> Find(string word) => _files.GetValueOrDefault(word.Trim().ToLowerInvariant(), NoFiles);

    /// <summary>The words of a text, in lower case, each one once: runs of letters and digits.</summary>
    public static IEnumerable<string> Split(string text)
    {
        var seen = new HashSet<string>();
        int start = 0;
        for (int i = 0; i <= text.Length; i++)
        {
            if (i < text.Length && char.IsLetterOrDigit(text[i])) continue;
            if (i > start && seen.Add(text[start..i].ToLowerInvariant())) yield return text[start..i].ToLowerInvariant();
            start = i + 1;
        }
    }
}
