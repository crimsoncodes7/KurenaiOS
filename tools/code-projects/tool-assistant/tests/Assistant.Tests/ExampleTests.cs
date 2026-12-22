namespace Assistant.Tests;

public class ExampleTests
{
    [Fact]
    public async Task The_stand_in_asks_for_a_tool()
    {
        IChatClient model = new DemoModel();
        var options = new ChatOptions { Tools = [AIFunctionFactory.Create(() => "nothing", "list_homework", "Lists homework.")] };
        ChatResponse response = await model.GetResponseAsync("what is there for maths?", options);
        var call = Assert.IsType<FunctionCallContent>(response.Messages[0].Contents[0]);
        Assert.Equal("list_homework", call.Name);
    }
}
