using System.Diagnostics;

namespace Planner;

/// <summary>Runs the real program in an empty folder of its own, types lines
/// into it and reads what it prints: the way a person uses it. So these tests
/// do not care which class does what.</summary>
public sealed class Terminal : IDisposable
{
    /// <summary>What one run printed.</summary>
    public sealed record Output(string[] Lines, string Error, int ExitCode);

    /// <summary>The folder the program runs in.</summary>
    public string Folder { get; } = Path.Combine(Path.GetTempPath(), "kurenai-layers-" + Guid.NewGuid().ToString("N"));

    /// <summary>Where the topics are kept unless a setting says otherwise.</summary>
    public string TopicsFile => Path.Combine(Folder, "planner-data", "topics.json");

    /// <summary>Environment variables for the runs of this test.</summary>
    public Dictionary<string, string> Environment { get; } = [];

    public Terminal() => Directory.CreateDirectory(Folder);

    public void Dispose() => Directory.Delete(Folder, recursive: true);

    /// <summary>Puts topics in the file, as an earlier run would have left them.</summary>
    public void Seed(string json)
    {
        Directory.CreateDirectory(Path.GetDirectoryName(TopicsFile)!);
        File.WriteAllText(TopicsFile, json);
    }

    /// <summary>Runs the program with these lines as its input.</summary>
    public Task<Output> RunAsync(params string[] input) => RunWithAsync([], input);

    /// <summary>Runs the program with command-line arguments and these lines as its input.</summary>
    public async Task<Output> RunWithAsync(string[] arguments, params string[] input)
    {
        var start = new ProcessStartInfo("dotnet")
        {
            WorkingDirectory = Folder, RedirectStandardInput = true, RedirectStandardOutput = true, RedirectStandardError = true
        };
        start.ArgumentList.Add(Path.Combine(AppContext.BaseDirectory, "Planner.Cli.dll"));
        foreach (string a in arguments) start.ArgumentList.Add(a);

        // nothing from your own computer may change the answer
        foreach (string name in start.Environment.Keys.Where(k => k.StartsWith("Planner", StringComparison.OrdinalIgnoreCase)
                     || k.StartsWith("Logging", StringComparison.OrdinalIgnoreCase) || k.EndsWith("_ENVIRONMENT", StringComparison.OrdinalIgnoreCase)).ToList())
            start.Environment.Remove(name);
        foreach (var (name, value) in Environment) start.Environment[name] = value;

        using Process program = Process.Start(start)!;
        Task<string> output = program.StandardOutput.ReadToEndAsync(), error = program.StandardError.ReadToEndAsync();
        try
        {
            foreach (string line in input) await program.StandardInput.WriteLineAsync(line);
            program.StandardInput.Close();
        }
        catch (IOException) { }      // it ended before it had read every line

        using var limit = new CancellationTokenSource(TimeSpan.FromSeconds(30));
        try { await program.WaitForExitAsync(limit.Token); }
        catch (OperationCanceledException)
        {
            program.Kill(entireProcessTree: true);
            Assert.Fail("The program was still running after 30 seconds. It ends at quit, or when its input ends.");
        }
        string[] lines = (await output).ReplaceLineEndings("\n").Split('\n', StringSplitOptions.RemoveEmptyEntries);
        return new Output(lines, (await error).ReplaceLineEndings("\n"), program.ExitCode);
    }
}
