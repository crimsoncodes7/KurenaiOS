namespace Notes.Search;

/// <summary>Reads a folder of Markdown files. Given to you; nothing to do here.</summary>
public static class NoteFolder
{
    /// <summary>Every .md file under the folder, in the order of the ids. The title is the first
    /// "# " line, or the file's name when there is none.</summary>
    public static List<Note> Read(string folder)
    {
        List<Note> notes = [];
        foreach (string path in Directory.EnumerateFiles(folder, "*.md", SearchOption.AllDirectories))
        {
            string id = Path.GetRelativePath(folder, path).Replace('\\', '/');
            string[] lines = File.ReadAllText(path).ReplaceLineEndings("\n").Split('\n');
            int heading = Array.FindIndex(lines, l => l.StartsWith("# ", StringComparison.Ordinal));
            string title = heading < 0 ? Path.GetFileNameWithoutExtension(path) : lines[heading][2..].Trim();
            string text = string.Join('\n', lines.Where((_, i) => i != heading)).Trim();
            notes.Add(new Note(id, title, text));
        }
        return [.. notes.OrderBy(n => n.Id, StringComparer.Ordinal)];
    }
}
