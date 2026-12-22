namespace Notes.Search;

/// <summary>How alike two vectors are. Milestone 1 in BRIEF.md.</summary>
public static class Similarity
{
    /// <summary>The cosine similarity, from -1 to 1. When either vector is all zeros, 0.</summary>
    /// <exception cref="ArgumentException">The vectors have different lengths.</exception>
    public static float Cosine(ReadOnlySpan<float> a, ReadOnlySpan<float> b)
    {
        throw new NotImplementedException();
    }
}
