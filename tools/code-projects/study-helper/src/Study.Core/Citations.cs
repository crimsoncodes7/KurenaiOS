namespace Study.Core;

/// <summary>Checks what a model says against what it was sent. Milestone 4 in BRIEF.md.</summary>
public static class Citations
{
    /// <summary>True when the statement names a source that was sent, and its quote is in that source.</summary>
    public static bool Holds(Statement? statement, IReadOnlyList<Chunk> sources)
    {
        throw new NotImplementedException();
    }
}
