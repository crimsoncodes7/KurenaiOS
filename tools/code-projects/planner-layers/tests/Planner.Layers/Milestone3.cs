namespace Planner.Layers;

/// <summary>Milestone 3 · Settings from outside, and logs beside the output.</summary>
public class Milestone3
{
    static readonly string[] Two = ["add cs Arrays", "add cs Trees", "rate 1 1", "next 2"];
    static readonly string[] TreesFirst = ["1. #2 cs: Trees (confidence 1)", "2. #1 cs: Arrays (confidence 1)"];
    static readonly string[] ArraysFirst = ["1. #1 cs: Arrays (confidence 1)", "2. #2 cs: Trees (confidence 1)"];

    [Fact]
    public async Task The_data_file_is_a_setting()
    {
        using var terminal = new Terminal();
        string other = Path.Combine(terminal.Folder, "elsewhere", "mine.json");
        var run = await terminal.RunWithAsync(["--Planner:DataFile=" + other], "add cs Big O", "list");
        Assert.Equal(["Added #1 cs: Big O", "#1 cs: Big O (confidence 1)"], run.Lines);
        Assert.True(File.Exists(other), "Planner:DataFile names the file that is written");
        Assert.False(File.Exists(terminal.TopicsFile), "the default file is not used as well");
    }

    [Fact]
    public async Task The_days_of_a_topic_never_studied_are_a_setting()
    {
        using var terminal = new Terminal();
        Assert.Equal(TreesFirst, (await terminal.RunAsync(Two)).Lines[3..]);
        await terminal.RunAsync("clear");
        terminal.Environment["Planner__DaysWhenNew"] = "0";      // now both score 100: the name decides
        Assert.Equal(ArraysFirst, (await terminal.RunAsync(Two)).Lines[3..]);
    }

    [Fact]
    public async Task The_most_days_that_count_are_a_setting()
    {
        using var terminal = new Terminal();
        var run = await terminal.RunWithAsync(["--Planner:MostDays=0"], Two);
        Assert.Equal(ArraysFirst, run.Lines[3..]);
    }

    [Theory]
    [InlineData("--Planner:DaysWhenNew=-1", "Planner:DaysWhenNew")]
    [InlineData("--Planner:MostDays=-5", "Planner:MostDays")]
    [InlineData("--Planner:DataFile= ", "Planner:DataFile")]
    public async Task A_bad_setting_stops_the_program_before_it_reads_a_line(string argument, string names)
    {
        using var terminal = new Terminal();
        var run = await terminal.RunWithAsync([argument], "add cs Big O", "quit");
        Assert.Equal(2, run.ExitCode);
        Assert.Empty(run.Lines);
        Assert.Contains(names, run.Error);
        Assert.False(Directory.Exists(Path.Combine(terminal.Folder, "planner-data")), "nothing is written");
    }

    [Fact]
    public async Task Every_bad_setting_gets_a_line_of_its_own()
    {
        using var terminal = new Terminal();
        var run = await terminal.RunWithAsync(["--Planner:DaysWhenNew=-1", "--Planner:MostDays=-5"], "quit");
        Assert.Equal(2, run.ExitCode);
        string[] faults = run.Error.Split('\n').Where(l => l.Contains("Planner:")).ToArray();
        Assert.Single(faults, l => l.Contains("Planner:DaysWhenNew") && !l.Contains("Planner:MostDays"));
        Assert.Single(faults, l => l.Contains("Planner:MostDays") && !l.Contains("Planner:DaysWhenNew"));
    }

    [Fact]
    public async Task By_default_the_log_is_quiet_from_any_folder()
    {
        using var terminal = new Terminal();
        var run = await terminal.RunAsync("add cs Big O", "rate 1 3");
        Assert.Equal("", run.Error);
    }

    [Fact]
    public async Task At_Information_each_change_is_logged_and_the_output_is_the_same()
    {
        using var terminal = new Terminal();
        string[] input = ["add cs Big O", "rate 1 3", "list", "quit"];
        var quiet = await terminal.RunAsync(input);
        await terminal.RunAsync("clear");
        var loud = await terminal.RunWithAsync(["--Logging:LogLevel:Default=Information"], input);
        Assert.Equal(quiet.Lines, loud.Lines);
        Assert.Equal(2, loud.Error.Split("info: Planner.Core.StudyPlanner[").Length - 1);
    }

    [Fact]
    public async Task A_broken_file_is_logged_with_its_exception()
    {
        using var terminal = new Terminal();
        terminal.Seed("{ this is not json");
        var run = await terminal.RunAsync("list");
        Assert.Equal(["Error: The topics file is not valid JSON."], run.Lines);
        Assert.Contains("fail: Planner.", run.Error);
        Assert.Contains("JsonException", run.Error);
    }
}
