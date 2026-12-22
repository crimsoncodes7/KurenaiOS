// Milestone 6 (BRIEF.md): make the model in one place, as an IChatClient. Then each line is a question,
// and each change that waits is a question for you, until ":quit".
using Assistant.Core;

HomeworkList homework = HomeworkList.Example();
Console.WriteLine($"Not written yet. {homework.All.Count} pieces of homework are waiting.");
