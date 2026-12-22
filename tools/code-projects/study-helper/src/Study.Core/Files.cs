using System.Text.Json;

namespace Study.Core;

/// <summary>Reads the notes and the questions. Given to you; nothing to do here.</summary>
public static class Files
{
    /// <summary>Every .md file under the folder, in the order of the ids.</summary>
    public static List<Note> ReadNotes(string folder) =>
    [
        .. Directory.EnumerateFiles(folder, "*.md", SearchOption.AllDirectories)
            .Select(path => new Note(Path.GetRelativePath(folder, path).Replace('\\', '/'), File.ReadAllText(path)))
            .OrderBy(n => n.Id, StringComparer.Ordinal)
    ];

    /// <summary>The fixed set of questions, from a JSON file.</summary>
    public static List<TestQuestion> ReadQuestions(string path)
        => JsonSerializer.Deserialize<List<TestQuestion>>(File.ReadAllText(path), JsonSerializerOptions.Web) ?? [];
}
