namespace Study.Core;

/// <summary>One file of notes. The id is its path inside the notes folder, such as "cs/sorting.md".</summary>
public record Note(string Id, string Text);

/// <summary>A part of a note that is found and sent by itself. The id is the note's, "#" and the part's number: "cs/sorting.md#2".</summary>
public record Chunk(string Id, string Heading, string Text)
{
    /// <summary>What is embedded: the headings, a new line, the text.</summary>
    public string Content => $"{Heading}\n{Text}";

    /// <summary>The id of the note that it was cut from.</summary>
    public string Note => Id[..Id.LastIndexOf('#')];
}

/// <summary>A chunk that a search found, with its cosine similarity.</summary>
public record Found(Chunk Chunk, float Score);

/// <summary>What the model is asked for: statements, each with one source and a quote from it.</summary>
/// <remarks>A model's reply may leave anything out. Then it is null here, whatever the type says.</remarks>
public record Grounded(IReadOnlyList<Statement> Statements);

/// <summary>One statement. Source is the number of a source in the prompt, from 1.</summary>
public record Statement(string Text, int Source, string Quote);

/// <summary>What the person gets: the statements that hold, the chunks that were sent (source 1 first), and how many statements were taken out.</summary>
public record Answer(IReadOnlyList<Statement> Statements, IReadOnlyList<Chunk> Sources, int Dropped)
{
    /// <summary>What to say when no statement is left.</summary>
    public const string Refusal = "Not in your notes.";

    public bool Refused => Statements.Count == 0;
}

/// <summary>A question of the fixed set: the note that answers it and what a right answer says. Both are null when the notes do not answer it.</summary>
public record TestQuestion(string Text, string? Note = null, string? MustSay = null);

/// <summary>A question that went wrong, and where: "search", "refused", "wrong" or "invented".</summary>
public record Miss(string Question, string Why);

/// <summary>What an evaluation counted. BRIEF.md says how.</summary>
public record Report(int InNotes, int Found, int Right, int NotInNotes, int Refused, int Statements, int Faithful, IReadOnlyList<Miss> Misses);
