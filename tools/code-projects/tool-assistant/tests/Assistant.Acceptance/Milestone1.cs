namespace Assistant.Acceptance;

public class Milestone1
{
    private readonly HomeworkList list = new();
    private readonly HomeworkTools tools;

    public Milestone1()
    {
        list.Add("maths", "Exercise 4B", "Thursday");
        list.Add("history", "Essay on the Somme", "Monday");
        tools = new HomeworkTools(list);
    }

    private AIFunction Tool(string name) => Assert.IsAssignableFrom<AIFunction>(tools.All.Single(t => t.Name == name));

    private async Task<string> Run(string name, params (string Name, object? Value)[] arguments)
        => $"{await Tool(name).InvokeAsync(new AIFunctionArguments(arguments.ToDictionary(a => a.Name, a => a.Value)))}";

    private static FunctionCallContent Call(string name, params (string Name, object? Value)[] arguments) => ScriptedModel.Call("call_1", name, arguments);

    [Fact]
    public void There_are_three_tools_and_each_says_what_it_does()
    {
        Assert.Equal(["add_homework", "delete_homework", "list_homework"], tools.All.Select(t => t.Name).Order(StringComparer.Ordinal));
        Assert.All(tools.All, t => Assert.True(t.Description.Length >= 15, $"{t.Name} needs a description that a model can use."));
    }

    [Fact]
    public void Only_the_changing_ones_wait()
    {
        Assert.Null(tools.All.Single(t => t.Name == "list_homework").GetService(typeof(ApprovalRequiredAIFunction)));
        Assert.IsType<ApprovalRequiredAIFunction>(Tool("add_homework"));
        Assert.IsType<ApprovalRequiredAIFunction>(Tool("delete_homework"));
    }

    [Fact]
    public async Task Listing_gives_the_id_and_everything_else()
    {
        string all = await Run("list_homework");
        foreach (string part in new[] { "1", "maths", "Exercise 4B", "Thursday", "2", "history", "Essay on the Somme", "Monday" }) Assert.Contains(part, all);
    }

    [Fact]
    public async Task Listing_one_subject_leaves_the_others_out()
    {
        string maths = await Run("list_homework", ("subject", "Maths"));
        Assert.Contains("Exercise 4B", maths);
        Assert.DoesNotContain("Somme", maths);
        Assert.Equal("There is no homework.", await Run("list_homework", ("subject", "art")));
    }

    [Fact]
    public async Task Adding_and_deleting_do_it_and_say_so()
    {
        Assert.Contains("Lab report", await Run("add_homework", ("subject", "physics"), ("title", "Lab report"), ("due", "Friday")));
        Assert.Equal(new Homework(3, "physics", "Lab report", "Friday"), list.All[^1]);
        Assert.Contains("Exercise 4B", await Run("delete_homework", ("id", 1)));
        Assert.Null(list.Find(1));
        Assert.Equal(2, list.All.Count);
    }

    [Fact]
    public async Task What_cannot_be_done_is_a_ToolException_and_changes_nothing()
    {
        var e = await Assert.ThrowsAsync<ToolException>(() => Run("delete_homework", ("id", 99)));
        Assert.Contains("99", e.Message);
        await Assert.ThrowsAsync<ToolException>(() => Run("add_homework", ("subject", "maths"), ("title", "  "), ("due", "Friday")));
        Assert.Equal(2, list.All.Count);
    }

    [Fact]
    public void The_question_names_the_record_and_not_only_its_id()
    {
        string delete = tools.Question(Call("delete_homework", ("id", 2)));
        Assert.Contains("Essay on the Somme", delete);
        Assert.Contains("history", delete);
        Assert.Contains("Monday", delete);
        string add = tools.Question(Call("add_homework", ("subject", "art"), ("title", "Poster"), ("due", "Tuesday")));
        Assert.Contains("Poster", add);
        Assert.Contains("art", add);
        Assert.Contains("Tuesday", add);
        Assert.Equal(2, list.All.Count);
    }

    [Fact]
    public void A_call_that_makes_no_sense_has_no_question()
    {
        Assert.Contains("99", Assert.Throws<ToolException>(() => tools.Question(Call("delete_homework", ("id", 99)))).Message);
        Assert.Throws<ToolException>(() => tools.Question(Call("delete_homework")));
        Assert.Throws<ToolException>(() => tools.Question(Call("delete_homework", ("id", "the essay"))));
        Assert.Throws<ToolException>(() => tools.Question(Call("add_homework", ("subject", "art"), ("due", "Tuesday"))));
    }

    [Fact]
    public void An_id_may_arrive_as_JSON()
        => Assert.Contains("Somme", tools.Question(Call("delete_homework", ("id", System.Text.Json.JsonSerializer.SerializeToElement(2)))));
}
