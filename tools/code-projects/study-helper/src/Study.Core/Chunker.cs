namespace Study.Core;

/// <summary>Cuts a note into chunks. Milestone 1 in BRIEF.md.</summary>
public static class Chunker
{
    /// <summary>One chunk for each heading's text; a text of more than maxWords words is cut between sentences.</summary>
    /// <exception cref="ArgumentOutOfRangeException">maxWords is less than 1.</exception>
    public static IReadOnlyList<Chunk> Cut(Note note, int maxWords = 60)
    {
        throw new NotImplementedException();
    }
}
