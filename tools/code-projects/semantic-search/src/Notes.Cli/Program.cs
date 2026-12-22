// Milestone 6 (BRIEF.md): make the generator in one place, read the notes, load the index, bring
// it up to date and save it, then answer one search a line until ":quit".
string notesFolder = args.Length > 0 ? args[0] : Path.Combine(AppContext.BaseDirectory, "notes");
string indexFile = Path.Combine(AppContext.BaseDirectory, "notes-index.json");
Console.WriteLine($"Not written yet. Notes: {Path.GetFileName(notesFolder)}, index: {Path.GetFileName(indexFile)}.");
