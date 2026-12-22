namespace Study.Core;

/// <summary>Runs the helper on a fixed set of questions, and counts. Milestone 5 in BRIEF.md.</summary>
public static class Evaluation
{
    /// <summary>Asks every question once, in order.</summary>
    public static Task<Report> RunAsync(StudyHelper helper, IReadOnlyList<TestQuestion> questions, CancellationToken token = default)
    {
        throw new NotImplementedException();
    }

    /// <summary>The report as lines of text: four measures, then one line for each miss.</summary>
    public static IReadOnlyList<string> Lines(Report report)
    {
        throw new NotImplementedException();
    }
}
