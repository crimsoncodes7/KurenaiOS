namespace Planner.Acceptance;

/// <summary>What the planner does. Green before you begin, and green after
/// every milestone: moving code must not change it.</summary>
public class Milestone0
{
    static string Ago(int days) => DateTime.Today.AddDays(-days).ToString("yyyy-MM-dd");

    [Fact]
    public async Task Topics_are_added_rated_and_listed()
    {
        using var terminal = new Terminal();
        var run = await terminal.RunAsync("add cs Big O", "add Maths Vectors in 3D", "rate 1 4", "list", "quit");
        Assert.Equal(["Added #1 cs: Big O", "Added #2 maths: Vectors in 3D", "Rated #1: 4",
            "#1 cs: Big O (confidence 4)", "#2 maths: Vectors in 3D (confidence 1)", "Bye."], run.Lines);
        Assert.Equal(0, run.ExitCode);
    }

    [Fact]
    public async Task Topics_are_still_there_on_the_next_run()
    {
        using var terminal = new Terminal();
        await terminal.RunAsync("add cs Big O", "add cs Stacks");
        var run = await terminal.RunAsync("add cs Queues", "list");
        Assert.Equal(["Added #3 cs: Queues", "#1 cs: Big O (confidence 1)", "#2 cs: Stacks (confidence 1)", "#3 cs: Queues (confidence 1)"], run.Lines);
    }

    [Fact]
    public async Task Clear_forgets_them_all()
    {
        using var terminal = new Terminal();
        var run = await terminal.RunAsync("add cs Big O", "clear", "list", "next 3", "quit");
        Assert.Equal(["Added #1 cs: Big O", "Cleared.", "No topics yet.", "Nothing to study.", "Bye."], run.Lines);
    }

    [Fact]
    public async Task Next_puts_weak_topics_first_then_the_ones_left_longest()
    {
        using var terminal = new Terminal();
        terminal.Seed($$"""
            [ {"Id":1,"Subject":"cs","Name":"Stacks","Confidence":2,"LastStudied":"{{Ago(3)}}"},
              {"Id":2,"Subject":"cs","Name":"Big O","Confidence":1,"LastStudied":"{{Ago(0)}}"},
              {"Id":3,"Subject":"maths","Name":"Vectors","Confidence":2,"LastStudied":null},
              {"Id":4,"Subject":"cs","Name":"Hashing","Confidence":2,"LastStudied":"{{Ago(45)}}"},
              {"Id":5,"Subject":"maths","Name":"Proof","Confidence":5,"LastStudied":"{{Ago(30)}}"} ]
            """);
        var run = await terminal.RunAsync("next 4");
        Assert.Equal(["1. #2 cs: Big O (confidence 1)", "2. #4 cs: Hashing (confidence 2)",
            "3. #3 maths: Vectors (confidence 2)", "4. #1 cs: Stacks (confidence 2)"], run.Lines);
    }

    [Fact]
    public async Task A_rated_topic_goes_behind_one_that_was_never_studied()
    {
        using var terminal = new Terminal();
        var run = await terminal.RunAsync("add cs Arrays", "add cs Trees", "rate 1 1", "next 2");
        Assert.Equal(["1. #2 cs: Trees (confidence 1)", "2. #1 cs: Arrays (confidence 1)"], run.Lines[3..]);
    }

    [Fact]
    public async Task Every_refusal_says_what_is_wrong_and_the_program_goes_on()
    {
        using var terminal = new Terminal();
        var run = await terminal.RunAsync("add cs Big O", "add cs", "add CS big o", "rate 1 6", "rate 1 0", "rate 9 3", "next 0", "list", "quit");
        Assert.Equal(["Added #1 cs: Big O", "Error: Give the topic a name.", "Error: cs already has big o.", "Error: Confidence is 1 to 5.",
            "Error: Confidence is 1 to 5.", "Error: There is no topic 9.", "Error: Ask for at least one topic.", "#1 cs: Big O (confidence 1)", "Bye."], run.Lines);
    }

    [Fact]
    public async Task A_command_it_cannot_read_is_answered()
    {
        using var terminal = new Terminal();
        var run = await terminal.RunAsync("add", "rate one 4", "rate 1", "next many", "fly", "help");
        Assert.Equal(["Error: Try: add <subject> <name>", "Error: Try: rate <id> <1-5>", "Error: Try: rate <id> <1-5>", "Error: Try: next <n>",
            "Unknown command: fly", "Commands: clear, add <subject> <name>, rate <id> <1-5>, next <n>, list, help, quit"], run.Lines);
    }

    [Fact]
    public async Task A_broken_file_is_reported_and_left_alone()
    {
        using var terminal = new Terminal();
        terminal.Seed("{ this is not json");
        var run = await terminal.RunAsync("add cs Big O", "next 1", "quit");
        Assert.Equal(["Error: The topics file is not valid JSON.", "Error: The topics file is not valid JSON.", "Bye."], run.Lines);
        Assert.Equal("{ this is not json", File.ReadAllText(terminal.TopicsFile));
    }
}
