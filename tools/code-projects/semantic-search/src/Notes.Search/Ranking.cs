namespace Notes.Search;

/// <summary>A search by words, and joining two rankings into one. Milestone 5 in BRIEF.md.</summary>
public static class Ranking
{
    /// <summary>The ids of the notes that share a word with the query, the most shared words first.</summary>
    public static IReadOnlyList<string> ByWords(IReadOnlyList<Note> notes, string query)
    {
        throw new NotImplementedException();
    }

    /// <summary>One ranking from several, by reciprocal rank fusion.</summary>
    public static IReadOnlyList<string> Join(params IReadOnlyList<string>[] rankings)
    {
        throw new NotImplementedException();
    }
}
