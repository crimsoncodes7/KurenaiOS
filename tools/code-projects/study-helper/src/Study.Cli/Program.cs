// Milestone 5 (BRIEF.md): make the generator and the model in one place each, cut and index the notes,
// then answer one question a line. ":evaluate" runs the fixed set, and ":quit" ends.
using Study.Core;

string notesFolder = args.Length > 0 ? args[0] : Path.Combine(AppContext.BaseDirectory, "notes");
string questionFile = args.Length > 1 ? args[1] : Path.Combine(AppContext.BaseDirectory, "questions.json");
Console.WriteLine($"Not written yet. {Files.ReadNotes(notesFolder).Count} notes and {Files.ReadQuestions(questionFile).Count} questions are waiting.");
