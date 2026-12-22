namespace Notes.Search;

/// <summary>One note. The id is its file's path inside the notes folder, such as "food/bread.md".</summary>
public record Note(string Id, string Title, string Text)
{
    /// <summary>What is embedded, and what the fingerprint is made from: the title, a new line, the text.</summary>
    public string Content => $"{Title}\n{Text}";
}

/// <summary>A note that a search by meaning found, with its cosine similarity.</summary>
public record Hit(string Id, float Score);

/// <summary>What one update of the index did.</summary>
public record IndexChanges(int Added, int Changed, int Removed, int Kept);
