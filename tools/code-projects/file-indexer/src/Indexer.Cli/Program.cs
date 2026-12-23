using Indexer;

// Milestone 5: index the folder named on the command line, or the demo library without one;
// then answer one word a line (BRIEF.md has the exact texts).
IFileSource source = args is [string folder] ? new FolderSource(folder) : new DemoLibrary();
Console.WriteLine($"Nothing indexed yet: {source.GetType().Name} is waiting.");
